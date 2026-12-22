/**
 * Sending the Apply form and essay subscriptions.
 *
 * Three ways to deliver, in order of preference, decided by the settings in .env:
 * 1. a newsletter service (subscriptions only): the browser posts the sign-up form to it in a new tab;
 * 2. a form service: the details are posted to it with fetch;
 * 3. neither: the visitor's own email app opens with the message filled in.
 */
import type { SiteConfig } from "@/types/config";

export const MESSAGES = {
  sending: "Sending…",
  previewForm: "Preview only: this form is not connected yet. Nothing was sent.",
  previewSubscribe: "Preview only: subscriptions are not connected yet. Nothing was sent.",
  formSent: "Thank you. Your note has reached me, and I will reply personally.",
  subscribed: "Thank you. You are on the list for new essays.",
  confirmSubscription: "Almost done. Check your inbox and confirm your subscription.",
  failed: (email: string) => `That did not go through. Please write to ${email} instead.`,
  mailtoForm: (email: string) =>
    `Your email app should open with the note ready to send. If it does not, write to ${email}.`,
  mailtoSubscribe: (email: string) =>
    `Your email app should open with the request ready to send. If it does not, write to ${email}.`,
} as const;

export const DEFAULT_SUBJECT = "Hello from shronventures.com";

export type Delivery =
  | { readonly kind: "preview"; readonly message: string }
  | { readonly kind: "newsletter"; readonly action: string; readonly field: string; readonly message: string }
  | { readonly kind: "endpoint"; readonly endpoint: string }
  | { readonly kind: "mailto"; readonly href: string; readonly message: string };

export class DeliveryError extends Error {
  readonly status: number | undefined;

  constructor(status?: number) {
    super(status === undefined ? "The form service could not be reached." : `The form service answered ${status}.`);
    this.name = "DeliveryError";
    this.status = status;
  }
}

function mailto(email: string, subject: string, body: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Lists the filled-in fields as "name: value" lines, for the email fallback. */
export function formDataToLines(data: FormData): string {
  const lines: string[] = [];
  data.forEach((value, key) => {
    if (typeof value === "string" && value) lines.push(`${key}: ${value}`);
  });
  return lines.join("\n");
}

/** Decides how a contact-form message is delivered. */
export function planContactDelivery(config: SiteConfig, data: FormData, subject = DEFAULT_SUBJECT): Delivery {
  if (config.preview) return { kind: "preview", message: MESSAGES.previewForm };
  if (config.formEndpoint) return { kind: "endpoint", endpoint: config.formEndpoint };
  return {
    kind: "mailto",
    href: mailto(config.email, subject, formDataToLines(data)),
    message: MESSAGES.mailtoForm(config.email),
  };
}

/** Decides how an essay subscription is delivered. */
export function planSubscribeDelivery(config: SiteConfig, address: string): Delivery {
  if (config.preview) return { kind: "preview", message: MESSAGES.previewSubscribe };
  if (config.subscribeEndpoint) {
    return {
      kind: "newsletter",
      action: config.subscribeEndpoint,
      field: config.subscribeField,
      message: MESSAGES.confirmSubscription,
    };
  }
  if (config.formEndpoint) return { kind: "endpoint", endpoint: config.formEndpoint };
  return {
    kind: "mailto",
    href: mailto(config.email, "Please subscribe me to your essays", `Please send new essays to: ${address}`),
    message: MESSAGES.mailtoSubscribe(config.email),
  };
}

/** Posts form data to the form service. Throws DeliveryError when it does not accept the message. */
export async function postToEndpoint(endpoint: string, data: FormData, fetchImpl: typeof fetch = fetch): Promise<void> {
  let response: Response;
  try {
    response = await fetchImpl(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
  } catch {
    throw new DeliveryError();
  }
  if (!response.ok) throw new DeliveryError(response.status);
}

/** The form data sent to the form service for an essay subscription. */
export function subscriptionFormData(address: string): FormData {
  const data = new FormData();
  data.append("email", address);
  data.append("request", "Subscribe to essays");
  return data;
}

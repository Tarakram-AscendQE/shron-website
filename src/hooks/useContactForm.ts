import type { SubmitEvent } from "react";
import { useCallback, useState } from "react";
import { config } from "@/config/env";
import { DeliveryError, MESSAGES, planContactDelivery, postToEndpoint } from "@/services/forms";
import { openExternal } from "@/services/navigation";
import { hasEmailDomain } from "@/utils/email";
import { useFormStatusMessage } from "./useFormStatusMessage";

/** Submit handling for the Apply form: validation, delivery, and the status message. */
export function useContactForm(subject: string) {
  const [status, say] = useFormStatusMessage();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const onSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = event.currentTarget;

      const limits = [
        { key: "name", selector: 'input[name="name"]', label: "Your name", max: 30 },
        { key: "email", selector: 'input[name="email"]', label: "Email address", max: 40 },
        { key: "role", selector: 'input[name="role"]', label: "Your role", max: 40 },
        { key: "organization", selector: 'input[name="organization"]', label: "Organization", max: 40 },
        { key: "country", selector: 'input[name="country"]', label: "Country and time zone", max: 40 },
        {
          key: "message",
          selector: 'textarea[name="message"]',
          label: "Your work, and what you want to change",
          max: 2000,
        },
      ];

      const errors: Record<string, string> = {};
      let firstInvalid: HTMLInputElement | HTMLTextAreaElement | null = null;

      for (const { key, selector, label, max } of limits) {
        const field = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector);

        if (
          key === "email" &&
          field instanceof HTMLInputElement &&
          field.value !== "" &&
          (field.validity.typeMismatch || !hasEmailDomain(field.value))
        ) {
          errors[key] = "Please enter a valid email address.";
          firstInvalid ??= field;
          continue;
        }

        if (field?.required && field.value.trim() === "") {
  errors[key] = "Please fill out this field.";
  firstInvalid ??= field;
  continue;
}

  if (field?.required && field.value.trim() === "") {
  errors[key] = "Your name";
  firstInvalid ??= field;
  continue;
}

  if (field?.required && field.value.trim() === "") {
  errors[key] = "Your role";
  firstInvalid ??= field;
  continue;
}

 if (field?.required && field.value.trim() === "") {
  errors[key] = "Organization";
  firstInvalid ??= field;
  continue;
}

if (field?.required && field.value.trim() === "") {
  errors[key] = "Country and time zone";
  firstInvalid ??= field;
  continue;
}






        if (field && field.value.length > max) {
          errors[key] = `${label} max ${max} characters.`;
          firstInvalid ??= field;
        }
      }

      setFieldErrors(errors);
      say(""); // clear the message from an earlier send, so it never sits beside a new error

      if (Object.keys(errors).length > 0) {
        firstInvalid?.focus();
        return;
      }

      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const delivery = planContactDelivery(config, data, subject);
      switch (delivery.kind) {
        case "preview":
          say(delivery.message);
          return;
        case "endpoint":
          say(MESSAGES.sending);
          postToEndpoint(delivery.endpoint, data)
            .then(() => {
              form.reset();
              say(MESSAGES.formSent);
            })
            .catch((error: unknown) => {
              if (!(error instanceof DeliveryError)) console.error(error);
              say(MESSAGES.failed(config.email));
            });
          return;
        case "mailto":
          openExternal(delivery.href);
          say(delivery.message);
          return;
        case "newsletter":
          return;
      }
    },
    [say, setFieldErrors, subject],
  );

  return { status, onSubmit, fieldErrors } as const;
}

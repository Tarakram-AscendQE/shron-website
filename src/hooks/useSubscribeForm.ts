import type { SubmitEvent } from "react";
import { useCallback } from "react";
import { config } from "@/config/env";
import { DeliveryError, MESSAGES, planSubscribeDelivery, postToEndpoint, subscriptionFormData } from "@/services/forms";
import { openExternal } from "@/services/navigation";
import { useFormStatusMessage } from "./useFormStatusMessage";

/**
 * Submit handling for the essay subscription box. With a newsletter service connected, the form
 * itself posts to the service in a new tab (the service asks the visitor to confirm); see SubscribeForm.
 */
export function useSubscribeForm() {
  const [status, say] = useFormStatusMessage();

  const onSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>) => {
      const form = event.currentTarget;
      if (!form.reportValidity()) {
        event.preventDefault();
        return;
      }
      const field = form.querySelector<HTMLInputElement>("input[type=email]");
      const address = field?.value ?? "";
      const delivery = planSubscribeDelivery(config, address);

      if (delivery.kind === "newsletter") {
        say(delivery.message);
        return; // let the browser post the form to the newsletter service
      }
      event.preventDefault();
      switch (delivery.kind) {
        case "preview":
          say(delivery.message);
          return;
        case "endpoint":
          say(MESSAGES.sending);
          postToEndpoint(delivery.endpoint, subscriptionFormData(address))
            .then(() => {
              form.reset();
              say(MESSAGES.subscribed);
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
      }
    },
    [say],
  );

  /** Clears the message from an earlier send, so it never sits beside a new error. */
  const clearStatus = useCallback(() => {
    say("");
  }, [say]);

  return { status, onSubmit, clearStatus } as const;
}

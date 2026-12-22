import type { SubmitEvent } from "react";
import { useCallback } from "react";
import { config } from "@/config/env";
import { DeliveryError, MESSAGES, planContactDelivery, postToEndpoint } from "@/services/forms";
import { openExternal } from "@/services/navigation";
import { useFormStatusMessage } from "./useFormStatusMessage";

/** Submit handling for the Apply form: validation, delivery, and the status message. */
export function useContactForm(subject: string) {
  const [status, say] = useFormStatusMessage();

  const onSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = event.currentTarget;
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
    [say, subject],
  );

  return { status, onSubmit } as const;
}

import { config } from "@/config/env";
import { useSubscribeForm } from "@/hooks/useSubscribeForm";
import { Button } from "./Button";
import { FormStatus } from "./Form";

/**
 * The essay subscription box. With a newsletter service connected, the form posts straight to
 * that service in a new tab, using the service's own field name for the address.
 */
export function SubscribeForm({ id, button = "Subscribe" }: { readonly id: string; readonly button?: string }) {
  const { status, onSubmit, clearStatus } = useSubscribeForm();
  const newsletter = config.subscribeEndpoint && !config.preview;
  const inputId = `sub-email-${id}`;

  return (
    <form
      className="flex w-full max-w-[560px] flex-wrap gap-3"
      noValidate
      onSubmit={onSubmit}
      {...(newsletter ? { action: config.subscribeEndpoint, method: "post", target: "_blank" } : {})}
    >
      <label className="sr-only" htmlFor={inputId}>
        Email address
      </label>
      <input
        id={inputId}
        name={newsletter ? config.subscribeField : "email"}
        type="email"
        autoComplete="email"
        placeholder="Your email address"
        required
        className="min-h-[52px] flex-[1_1_240px] rounded-full border-2 border-ink bg-white px-[22px] py-3.5 text-ink [font:inherit]"
      />
      <Button type="submit" arrow onClick={clearStatus}>
        {button}
      </Button>
      <FormStatus message={status} className="basis-full" />
    </form>
  );
}

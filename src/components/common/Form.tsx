import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

const CONTROL =
  "w-full min-h-[54px] rounded-[14px] border-2 border-line bg-white px-4 py-3.5 [font:inherit] text-ink focus:border-cobalt focus:outline-none";

interface FieldProps {
  readonly id: string;
  readonly label: string;
  /** Span both columns of the form. */
  readonly full?: boolean;
}

function Field({ id, label, full, children }: FieldProps & { readonly children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-2", full && "col-span-full")}>
      <label htmlFor={id} className="text-[0.95rem] font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}

export function TextField({ id, label, full, ...input }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field id={id} label={label} full={full ?? false}>
      <input id={id} className={CONTROL} {...input} />
    </Field>
  );
}

export function TextAreaField({ id, label, full, ...input }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field id={id} label={label} full={full ?? false}>
      <textarea id={id} className={cn(CONTROL, "min-h-[150px] resize-y")} {...input} />
    </Field>
  );
}

/**
 * The browser makes an open list as wide as its longest option, whatever the width of the field. On narrow
 * screens the option text shrinks to fit, so the list stays inside the page. The 24.6 is the width of the
 * longest option ("Program waitlist: Leading Quality in the Age of AI") in ems: raise it for a longer one.
 */
const OPTIONS_FIT = "[&_option]:text-[length:min(1em,calc((95vw-30px)/24.6))]";

export function SelectField({
  id,
  label,
  full,
  options,
  ...select
}: FieldProps &
  SelectHTMLAttributes<HTMLSelectElement> & { readonly options: readonly { value: string; label: string }[] }) {
  return (
    <Field id={id} label={label} full={full ?? false}>
      <select id={id} className={cn(CONTROL, OPTIONS_FIT)} {...select}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** The live message under a form: "Sending…", "Thank you…". Announced to screen readers. */
export function FormStatus({ message, className }: { readonly message: string; readonly className?: string }) {
  return (
    <p className={cn("col-span-full min-h-[1.6em] font-semibold", className)} role="status" aria-live="polite">
      {message}
    </p>
  );
}

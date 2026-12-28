import { useId } from "react";
import type { ReactNode } from "react";

export type FieldProps = {
  label?: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  id?: string;
  required?: boolean;
  "aria-describedby"?: string;
};
export function useField({
  id,
  label,
  helperText,
  error,
  required,
  "aria-describedby": description,
}: FieldProps) {
  const auto = useId();
  const key = id ?? auto;
  const described =
    [description, helperText && key + "-help", error && key + "-error"]
      .filter(Boolean)
      .join(" ") || undefined;
  const caption = label && (
    <>
      {label}
      {required && (
        <span aria-hidden className="text-error-text">
          {" "}
          *
        </span>
      )}
    </>
  );
  return {
    attrs: {
      id: key,
      "aria-describedby": described,
      ...(error ? { "aria-invalid": true as const } : {}),
    },
    caption,
    label: caption && (
      <label className="type-label" htmlFor={key}>
        {caption}
      </label>
    ),
    messages: (
      <>
        {helperText && (
          <p className="type-helper" id={key + "-help"}>
            {helperText}
          </p>
        )}
        {error && (
          <p role="alert" className="type-error" id={key + "-error"}>
            {error}
          </p>
        )}
      </>
    ),
  };
}
export const control =
  "rq-focus w-full min-w-0 rounded-md border border-muted bg-surface px-3 text-base text-foreground placeholder:text-secondary-foreground aria-invalid:border-error disabled:cursor-not-allowed disabled:bg-surface-secondary disabled:text-secondary-foreground";
export type Option<T extends string | number = string | number> = {
  value: T;
  label: string;
  disabled?: boolean;
};

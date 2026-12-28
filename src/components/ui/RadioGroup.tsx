import { cn } from "@/utils/cn";
import type { ComponentProps } from "react";
import { useField, type FieldProps, type Option } from "./Field";
export function RadioGroup<T extends string | number>({
  label,
  error,
  helperText,
  options,
  className,
  id,
  value,
  defaultValue,
  ref,
  ...props
}: Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "checked" | "defaultChecked"
> &
  FieldProps & {
    name: string;
    label: string;
    options: readonly Option<T>[];
    value?: T;
    defaultValue?: T;
  }) {
  const field = useField({ ...props, id, label, error, helperText });
  return (
    <fieldset className={cn("space-y-2", className)} disabled={props.disabled}>
      <legend className="type-label mb-2">{field.caption}</legend>
      {options.map((o, i) => (
        <label
          key={o.value}
          className="flex min-h-8 items-center gap-2 type-body-sm"
        >
          <input
            {...props}
            {...field.attrs}
            ref={ref}
            id={field.attrs.id + "-" + i}
            type="radio"
            className="rq-focus size-icon-md accent-primary"
            disabled={props.disabled || o.disabled}
            value={o.value}
            checked={value === undefined ? undefined : value === o.value}
            defaultChecked={
              defaultValue === undefined ? undefined : defaultValue === o.value
            }
          />
          {o.label}
        </label>
      ))}
      {field.messages}
    </fieldset>
  );
}

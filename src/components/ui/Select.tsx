import { cn } from "@/utils/cn";
import type { ComponentProps } from "react";
import { useField, type FieldProps, type Option, control } from "./Field";
export function Select<T extends string | number>({
  label,
  error,
  helperText,
  className,
  options,
  placeholder,
  ...props
}: ComponentProps<"select"> &
  FieldProps & { options: readonly Option<T>[]; placeholder?: string }) {
  const field = useField({ ...props, label, error, helperText });
  return (
    <div className="grid min-w-0 gap-1">
      {field.label}
      <select
        {...props}
        {...field.attrs}
        className={cn(control, "h-control-md", className)}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
      {field.messages}
    </div>
  );
}

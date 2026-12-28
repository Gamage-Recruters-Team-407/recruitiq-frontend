import { cn } from "@/utils/cn";
import type { ComponentProps } from "react";
import { useField, type FieldProps } from "./Field";
export function Checkbox({
  label,
  error,
  helperText,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type"> & FieldProps) {
  const field = useField({ ...props, label, error, helperText });
  return (
    <div className="grid min-w-0 gap-1">
      <div className="flex items-center gap-2">
        <input
          {...props}
          {...field.attrs}
          type="checkbox"
          className={cn(
            "rq-focus size-icon-md accent-primary disabled:cursor-not-allowed",
            className,
          )}
        />{" "}
        {field.label}
      </div>
      {field.messages}
    </div>
  );
}

import { cn } from "@/utils/cn";
import type { ComponentProps } from "react";
import { useField, type FieldProps, control } from "./Field";
export function Textarea({
  label,
  error,
  helperText,
  className,
  rows = 4,
  ...props
}: ComponentProps<"textarea"> & FieldProps) {
  const field = useField({ ...props, label, error, helperText });
  return (
    <div className="grid min-w-0 gap-1">
      {field.label}
      <textarea
        {...props}
        {...field.attrs}
        rows={rows}
        className={cn(control, "py-2", className)}
      />{" "}
      {field.messages}
    </div>
  );
}

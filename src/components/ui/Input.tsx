"use client";
import { cn } from "@/utils/cn";
import type { ComponentProps, ReactNode } from "react";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useField, control, type FieldProps } from "./Field";
export type InputProps = ComponentProps<"input"> &
  FieldProps & { leadingIcon?: ReactNode; trailingIcon?: ReactNode };
export function Input({
  label,
  error,
  helperText,
  leadingIcon,
  trailingIcon,
  className,
  type = "text",
  ...props
}: InputProps) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const field = useField({ ...props, label, error, helperText });
  return (
    <div className="grid min-w-0 gap-1">
      {field.label}
      <div className="relative flex items-center">
        {leadingIcon && (
          <span
            aria-hidden
            className="pointer-events-none absolute left-3 text-secondary-foreground [&_svg]:size-icon-md"
          >
            {leadingIcon}
          </span>
        )}
        <input
          {...props}
          {...field.attrs}
          type={password && visible ? "text" : type}
          className={cn(
            control,
            "h-control-md",
            !!leadingIcon && "pl-10",
            password && trailingIcon
              ? "pr-20"
              : password || trailingIcon
                ? "pr-12"
                : "",
            className,
          )}
        />
        {trailingIcon && (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute text-secondary-foreground [&_svg]:size-icon-md",
              password ? "right-12" : "right-3",
            )}
          >
            {trailingIcon}
          </span>
        )}
        {password && (
          <button
            type="button"
            disabled={props.disabled}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-controls={field.attrs.id}
            onClick={() => setVisible(!visible)}
            className="rq-focus absolute right-1 grid size-9 place-items-center rounded-sm"
          >
            {visible ? (
              <EyeOff size={20} aria-hidden />
            ) : (
              <Eye size={20} aria-hidden />
            )}
          </button>
        )}
      </div>
      {field.messages}
    </div>
  );
}

import { cn } from "@/utils/cn";
import type { ComponentProps, ReactNode } from "react";
import { Spinner } from "./Spinner";
const variants = {
  primary:
    "bg-primary text-inverse enabled:hover:bg-primary-hover enabled:active:bg-primary-active",
  secondary: "bg-secondary text-inverse enabled:hover:bg-secondary-foreground",
  outline:
    "border border-muted bg-surface text-foreground enabled:hover:bg-surface-secondary",
  ghost: "text-foreground enabled:hover:bg-surface-secondary",
  danger: "bg-error text-inverse enabled:hover:bg-error-text",
  success: "bg-success-text text-inverse enabled:hover:bg-secondary",
  link: "text-primary-hover underline underline-offset-4 enabled:hover:text-primary-active",
};
const sizes = {
  sm: "min-h-control-sm px-3 text-sm",
  md: "min-h-control-md px-4 text-sm",
  lg: "min-h-control-lg px-5 text-base",
};
export type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
};
export function Button({
  variant = "primary",
  size = "md",
  loading,
  disabled,
  leftIcon,
  rightIcon,
  fullWidth,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "rq-focus inline-flex items-center justify-center gap-2 rounded-md font-semibold enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 motion-safe:transition-colors duration-fast [&_svg]:size-icon-md",
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className,
      )}
    >
      {loading ? (
        <Spinner aria-hidden />
      ) : (
        leftIcon && <span aria-hidden>{leftIcon}</span>
      )}
      {children}
      {rightIcon && <span aria-hidden>{rightIcon}</span>}
    </button>
  );
}

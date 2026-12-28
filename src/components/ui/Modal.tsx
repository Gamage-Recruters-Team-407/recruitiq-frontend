"use client";
import { cn } from "@/utils/cn";
import type { ReactNode } from "react";
import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";
const sizes = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};
let locks = 0,
  previousOverflow = "";
export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: keyof typeof sizes;
  className?: string;
};
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null),
    id = useId();
  useEffect(() => {
    const node = ref.current;
    if (!open || !node) return;
    const previous = document.activeElement;
    node.showModal();
    const root = document.documentElement;
    if (locks++ === 0) {
      previousOverflow = root.style.overflow;
      root.style.overflow = "hidden";
    }
    return () => {
      node.close();
      if (--locks === 0) root.style.overflow = previousOverflow;
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, [open]);
  if (!open) return null;
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby={id}
      aria-describedby={description ? id + "-desc" : undefined}
      className={cn(
        "m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-xl bg-surface p-6 text-foreground shadow-modal backdrop:bg-secondary/60",
        sizes[size],
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="type-h4" id={id}>
          {title}
        </h2>
        <Button
          aria-label="Close dialog"
          size="sm"
          variant="ghost"
          onClick={onClose}
        >
          <X aria-hidden />
        </Button>
      </div>
      {description && (
        <p className="type-helper mt-2" id={id + "-desc"}>
          {description}
        </p>
      )}
      {children && <div className="mt-4">{children}</div>}
      {footer && (
        <div className="mt-6 flex flex-wrap justify-end gap-3">{footer}</div>
      )}
    </dialog>
  );
}

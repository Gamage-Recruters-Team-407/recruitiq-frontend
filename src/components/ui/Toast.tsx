"use client";
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import { Alert, type Status } from "./Alert";
import { Button } from "./Button";
import { cn } from "@/utils/cn";
type Notice = {
  message: string;
  variant?: Status;
  duration?: number;
  className?: string;
};
type Item = Notice & { id: number };
const Context = createContext<((notice: Notice) => void) | null>(null);
export function useToast() {
  const notify = useContext(Context);
  if (!notify) throw new Error("Wrap this component in ToastProvider");
  return notify;
}
export function Toast({
  message,
  variant = "information",
  duration = variant === "error" ? 0 : 6000,
  onDismiss,
  className,
}: Notice & { onDismiss: () => void }) {
  const [hover, setHover] = useState(false),
    [focus, setFocus] = useState(false);
  const dismiss = useRef(onDismiss);
  useEffect(() => {
    dismiss.current = onDismiss;
  }, [onDismiss]);
  useEffect(() => {
    if (hover || focus || duration <= 0) return;
    const timer = setTimeout(() => dismiss.current(), duration);
    return () => clearTimeout(timer);
  }, [hover, focus, duration]);
  return (
    <div
      className={cn("rounded-lg bg-surface shadow-dropdown", className)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
    >
      <Alert variant={variant}>
        <div className="flex items-center justify-between gap-2">
          {message}
          <Button
            aria-label="Dismiss notification"
            variant="ghost"
            size="sm"
            onClick={onDismiss}
          >
            <X aria-hidden />
          </Button>
        </div>
      </Alert>
    </div>
  );
}
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const next = useRef(0);
  const notify = useCallback((notice: Notice) => {
    const item = { ...notice, id: next.current++ };
    setItems((list) => [...list, item]);
  }, []);
  return (
    <Context.Provider value={notify}>
      {children}
      <div
        aria-live="polite"
        aria-relevant="additions"
        className="fixed right-4 bottom-4 z-50 grid max-h-[80dvh] w-[calc(100%-2rem)] max-w-sm gap-3 overflow-auto empty:hidden"
      >
        {items.map((item) => (
          <Toast
            key={item.id}
            {...item}
            onDismiss={() =>
              setItems((list) => list.filter((x) => x.id !== item.id))
            }
          />
        ))}
      </div>
    </Context.Provider>
  );
}

import { cn } from "@/utils/cn";
import type { ComponentProps, ReactNode } from "react";
import { Spinner } from "./Spinner";
export function Table({
  className,
  children,
  loading,
  empty,
  emptyMessage = "No records",
  columns = 1,
  ...props
}: ComponentProps<"table"> & {
  loading?: boolean;
  empty?: boolean;
  emptyMessage?: ReactNode;
  columns?: number;
}) {
  return (
    <div
      className="rq-focus overflow-x-auto rounded-lg border border-border"
      tabIndex={0}
      role="region"
      aria-label={props["aria-label"] ?? "Scrollable table"}
    >
      <table
        {...props}
        className={cn("w-full bg-surface text-left text-sm", className)}
      >
        {loading || empty ? (
          <tbody>
            <tr>
              <td className="p-6 text-center" colSpan={columns}>
                {loading ? (
                  <Spinner />
                ) : (
                  <span role="status">{emptyMessage}</span>
                )}
              </td>
            </tr>
          </tbody>
        ) : (
          children
        )}
      </table>
    </div>
  );
}
export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead className={cn("bg-surface-secondary", className)} {...props} />;
}
export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <tbody className={cn("divide-y divide-border", className)} {...props} />
  );
}
export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("border-b border-border", className)} {...props} />;
}
export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return <th className={cn("px-4 py-3 font-semibold", className)} {...props} />;
}
export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td className={cn("px-4 py-3", className)} {...props} />;
}

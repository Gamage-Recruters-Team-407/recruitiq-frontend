import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { PublicNavbar } from "@/components/navigation/PublicNavbar";
import { PublicFooter } from "@/components/layouts/PublicFooter";
import { cn } from "@/utils/cn";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

interface PublicLayoutProps {
  children: ReactNode;
  className?: string;
}

export function PublicLayout({ children, className }: PublicLayoutProps) {
  return (
    <div
      className={cn(
        inter.variable,
        "min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] font-[family-name:var(--font-inter)]",
      )}
    >
      <PublicNavbar />
      <main className={cn("flex-1", className)}>{children}</main>
      <PublicFooter />
    </div>
  );
}

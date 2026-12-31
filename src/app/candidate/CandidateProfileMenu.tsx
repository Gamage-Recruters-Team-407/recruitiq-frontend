"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, UserRound, Settings, LockKeyhole, LogOut } from "lucide-react";
import { Button, useToast } from "@/components/ui";
import { authService } from "@/features/auth/services/authService";
import { clearAuthSession, getStoredUser } from "@/features/auth/utils/session";
import type { AuthUser } from "@/features/auth/types";

export default function CandidateProfileMenu() {
  const router = useRouter();
  const toast = useToast();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        setUser(getStoredUser());
      } catch {
        setUser(null);
      }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  async function handleLogout() {
    setLoggingOut(true);
    let serverLogoutFailed = false;

    try {
      await authService.logout();
    } catch {
      serverLogoutFailed = true;
    } finally {
      clearAuthSession();
      setOpen(false);
      setUser(null);
      toast({
        variant: "information",
        message: serverLogoutFailed
          ? "Signed out locally. Server logout could not be confirmed."
          : "You have been logged out.",
      });
      router.replace("/login");
    }
  }

  if (!user) return null;

  const fullName = user.name?.trim() || "Candidate";
  const initials = fullName.split(/\s+/).slice(0, 2)
    .map((name) => name.charAt(0)).join("").toUpperCase();

  const links = [
    { href: "/candidate/profile", label: "Personal profile", icon: UserRound },
    { href: "/settings/account", label: "Account settings", icon: Settings },
    { href: "/candidate/settings/privacy", label: "Privacy & consent", icon: LockKeyhole },
  ];

  return (
    <div className="relative" ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Candidate profile menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-lg p-1.5 text-left cursor-pointer transition-all duration-200 hover:bg-slate-100 motion-safe:active:scale-95"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#101d36] text-xs font-semibold text-white">
          {initials}
        </span>
        <span className="hidden text-xs sm:block">
          <strong className="block text-slate-900">{fullName}</strong>
          <span className="text-slate-500">Candidate</span>
        </span>
        <ChevronDown
          size={15}
          className={"text-slate-500 transition-transform " + (open ? "rotate-180" : "")}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-slate-700 transition-all duration-200 hover:bg-blue-50 hover:text-blue-600 motion-safe:active:scale-[0.98]"
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </Link>
          ))}
          <div className="my-1 border-t border-slate-200" />
          <Button
            variant="ghost"
            size="sm"
            fullWidth
            loading={loggingOut}
            leftIcon={<LogOut size={16} />}
            onClick={handleLogout}
            className="justify-start text-red-600 hover:bg-red-50"
          >
            Log out
          </Button>
        </div>
      )}
    </div>
  );
}


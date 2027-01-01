"use client";

export function PublicFooter() {
  return (
    <footer
      style={{ backgroundColor: "#101D36" }}
      className="flex min-h-12 w-full shrink-0 items-end justify-between gap-4 px-4 py-2.5 text-[11px] text-[#CBD5E1] sm:px-6"
    >
      <span className="shrink-0 font-medium text-white">
        © 2026 Gamage Recruiters (Pvt) Ltd
      </span>
      <span className="truncate text-right text-[#94A3B8]">
        · AI recruitment &amp; skill gap platform
      </span>
    </footer>
  );
}

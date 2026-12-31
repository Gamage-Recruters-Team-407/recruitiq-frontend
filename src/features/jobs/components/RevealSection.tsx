"use client";

import { useEffect, useRef, type ReactNode } from "react";
import motion from "./jobMotion.module.css";

export function RevealSection({
  children,
}: {
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element || typeof IntersectionObserver === "undefined") {
      return;
    }

    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (
      media.matches ||
      element.getBoundingClientRect().top < window.innerHeight
    ) {
      return;
    }

    const show = () => {
      element.dataset.reveal = "shown";
      observer.disconnect();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          show();
        }
      },
      { threshold: 0 }
    );

    const preferenceChanged = () => {
      if (media.matches) {
        show();
      }
    };

    element.dataset.reveal = "pending";

    observer.observe(element);

    element.addEventListener("focusin", show);
    media.addEventListener("change", preferenceChanged);

    return () => {
      observer.disconnect();

      element.removeEventListener("focusin", show);
      media.removeEventListener("change", preferenceChanged);

      delete element.dataset.reveal;
    };
  }, []);

  return (
    <div ref={ref} className={motion.reveal}>
      {children}
    </div>
  );
}
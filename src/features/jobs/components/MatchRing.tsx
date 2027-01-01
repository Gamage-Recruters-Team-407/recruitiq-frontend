"use client";

import { useEffect, useRef } from "react";
import motion from "./jobMotion.module.css";

type Props = {
  score: number;
  size?: number;
  strokeWidth?: number;
  animateCount?: boolean;
};

export function MatchRing({
  score,
  size = 60,
  strokeWidth = 4.5,
  animateCount = false,
}: Props) {
  const value = Number.isFinite(score)
    ? Math.round(Math.max(0, Math.min(100, score)))
    : 0;

  const number = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = number.current;

    if (!element) return;

    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let frame = 0;
    let start: number | undefined;

    const finish = () => {
      cancelAnimationFrame(frame);
      element.textContent = `${value}%`;
    };

    const tick = (now: number) => {
      start ??= now;

      const t = Math.min(1, (now - start) / 680);

      const result = Math.round(
        value * (1 - Math.pow(1 - t, 3))
      );

      element.textContent = `${result}%`;

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    const preferenceChanged = () => {
      if (media.matches) finish();
    };

    if (animateCount && !media.matches) {
      frame = requestAnimationFrame(tick);
    } else {
      finish();
    }

    media.addEventListener("change", preferenceChanged);

    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", preferenceChanged);
    };
  }, [value, animateCount]);

  return (
    <div
      role="img"
      aria-label={`Demo match: ${value}%`}
      className="
        relative grid shrink-0 place-items-center
      "
      style={{
        width: size,
        height: size,
      }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        className="absolute inset-0 size-full -rotate-90"
      >
        {/* Background ring */}
        <circle
          cx="32"
          cy="32"
          r="28"
          fill="none"
          stroke="var(--color-border)"
          strokeWidth={strokeWidth}
        />

        {/* Percentage ring */}
        <circle
          cx="32"
          cy="32"
          r="28"
          fill="none"
          stroke="var(--color-teal-hover)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100"
          style={{
            strokeDashoffset: 100 - value,
          }}
          className={animateCount ? motion.ring : undefined}
        />
      </svg>

      {/* Responsive percentage label */}
      <span
        ref={number}
        aria-hidden="true"
        className="
          relative z-10 whitespace-nowrap
          font-bold tabular-nums text-navy
        "
        style={{
          fontSize: `${Math.round(size * (value === 100 ? 0.21 : 0.26))}px`,
          lineHeight: 1,
        }}
      >
        {value}%
      </span>
    </div>
  );
}
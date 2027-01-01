/**
 * Circular SVG metric ring matching Figma frame 175:2 (Overall, Skills, Exp., Edu.).
 */
export function ScoreRing({
  value,
  label,
  tone = "teal",
  size = 54,
}: {
  value: number;
  label: string;
  tone?: "emerald" | "teal" | "blue" | "amber" | "violet";
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const strokeWidth = 4.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColors: Record<typeof tone, string> = {
    emerald: "#16A34A",
    teal: "#14B8A6",
    blue: "#2563EB",
    amber: "#F59E0B",
    violet: "#8B5CF6",
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColors[tone]}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute text-xs font-bold tabular-nums text-[#0F172A]">
          {Math.round(clamped)}
        </span>
      </div>
      <span className="text-[11px] font-medium text-[#64748B]">{label}</span>
    </div>
  );
}

export type RecordItem = { id: string; [key: string]: string };

export function isRecordList(value: unknown): value is RecordItem[] {
  return Array.isArray(value) && value.every((item) =>
    typeof item === "object" && item !== null &&
    typeof item.id === "string" &&
    Object.values(item).every((field) => typeof field === "string")
  );
}

export function validMonth(value: string) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function validDate(value: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(value) || value.startsWith("0000")) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function localDateString(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export function dateAfter(first: string, second: string) {
  // Month-only drafts do not specify a day: compare only their known precision.
  return first.length === 7 || second.length === 7
    ? first.slice(0, 7) > second.slice(0, 7)
    : first > second;
}

export function formatRecordDate(value: string) {
  const full = validDate(value);
  if (!full && !validMonth(value)) return value;
  const date = new Date((full ? value : value + "-01") + "T00:00:00Z");
  return new Intl.DateTimeFormat("en-GB", {
    ...(full ? { day: "numeric" } : {}),
    month: "short", year: "numeric", timeZone: "UTC",
  }).format(date);
}

export function monthIndex(value: string) {
  const [year, month] = value.split("-").map(Number);
  return year * 12 + month - 1;
}

export function experiencePeriods(records: RecordItem[], currentMonth: string) {
  if (!validMonth(currentMonth)) return [];
  const current = monthIndex(currentMonth);
  return records
    .filter(item =>
      (validMonth(item.start) || validDate(item.start)) &&
      (item.current === "true" ||
        ((validMonth(item.end) || validDate(item.end)) && !dateAfter(item.start, item.end)))
    )
    .map(item => ({
      item,
      start: monthIndex(item.start),
      end: Math.min(current, item.current === "true" ? current : monthIndex(item.end)),
    }))
    .filter(({ start, end }) => start <= end)
    .sort((a, b) => a.start - b.start);
}

export function totalExperience(records: RecordItem[], currentMonth: string) {
  const periods = experiencePeriods(records, currentMonth);
  let total = 0;
  let previousEnd = -Infinity;
  for (const { start, end } of periods) {
    total += Math.max(0, end - Math.max(start, previousEnd + 1) + 1);
    previousEnd = Math.max(end, previousEnd);
  }
  return total;
}

export function validLink(value: string) {
  if (!value.trim()) return true;
  try {
    const url = new URL(value.includes("://") ? value : "https://" + value);
    return ["https:", "http:"].includes(url.protocol) &&
      url.hostname.includes(".") && !/\s/.test(value) && !url.username && !url.password;
  } catch {
    return false;
  }
}

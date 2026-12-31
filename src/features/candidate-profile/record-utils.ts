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

export function totalExperience(records: RecordItem[], currentMonth: string) {
  if (!validMonth(currentMonth)) return 0;
  const monthIndex = (value: string) => {
    const [year, month] = value.split("-").map(Number);
    return year * 12 + month - 1;
  };
  const current = monthIndex(currentMonth);
  const periods = records
    .filter((item) => validMonth(item.start) && (item.current === "true" || validMonth(item.end)))
    .map((item) => [
      monthIndex(item.start),
      Math.min(current, item.current === "true" ? current : monthIndex(item.end)),
    ])
    .filter(([start, end]) => start <= end)
    .sort((a, b) => a[0] - b[0]);

  let total = 0;
  let previousEnd = -Infinity;
  for (const [start, end] of periods) {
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

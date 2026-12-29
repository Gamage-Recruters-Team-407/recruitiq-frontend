/**
 * Shared display formatting helpers for DEV-16 evaluation screens.
 */
export function getNameInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "CD"
  );
}

export function getCandidateAvatarText(
  candidateLabel: string,
  fullName?: string,
  blindModeActive = true,
): string {
  if (!blindModeActive && fullName) {
    return getNameInitials(fullName);
  }
  const match = candidateLabel.match(/#([A-Z0-9-]+)/);
  return match ? match[1]!.slice(0, 2) : "CD";
}

export function formatDisplayDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

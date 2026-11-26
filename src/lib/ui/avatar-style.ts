export const AVATAR_COLORS = [
  { bg: "#EEF2FF", fg: "#4338CA" },
  { bg: "#F5F3FF", fg: "#6D28D9" },
  { bg: "#F0F9FF", fg: "#0369A1" },
  { bg: "#ECFEFF", fg: "#0E7490" },
  { bg: "#FDF2F8", fg: "#BE185D" },
  { bg: "#FFF7ED", fg: "#C2410C" },
  { bg: "#ECFDF5", fg: "#047857" },
  { bg: "#FEF3C7", fg: "#B45309" },
] as const;

export function getInitials(name: string) {
  const parts = name.split(" ").filter(Boolean);
  if (parts.length >= 2) return (parts.at(-2)![0] + parts.at(-1)![0]).toUpperCase();
  return (parts[0]?.slice(0, 2) ?? "?").toUpperCase();
}

export function avatarStyle(name: string) {
  const sum = Array.from(name).reduce((total, char) => total + char.charCodeAt(0), 0);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

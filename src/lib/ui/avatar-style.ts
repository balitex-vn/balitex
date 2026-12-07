/** Muted, paper-friendly avatar tints (Concept 1): hsl(h 30% 92%) on hsl(h 35% 32%). */
export const AVATAR_COLORS = [
  { bg: "hsl(18 30% 92%)", fg: "hsl(18 35% 32%)" },
  { bg: "hsl(38 30% 92%)", fg: "hsl(38 35% 32%)" },
  { bg: "hsl(96 30% 92%)", fg: "hsl(96 35% 32%)" },
  { bg: "hsl(152 30% 92%)", fg: "hsl(152 35% 32%)" },
  { bg: "hsl(196 30% 92%)", fg: "hsl(196 35% 32%)" },
  { bg: "hsl(222 30% 92%)", fg: "hsl(222 35% 32%)" },
  { bg: "hsl(262 30% 92%)", fg: "hsl(262 35% 32%)" },
  { bg: "hsl(330 30% 92%)", fg: "hsl(330 35% 32%)" },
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

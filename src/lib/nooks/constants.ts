export const NOOK_EMOJIS = [
  "🪴",
  "🎞️",
  "🏺",
  "🥖",
  "🎹",
  "☕",
  "📚",
  "🥾",
  "🎨",
  "🌙",
  "🚲",
  "🍜",
];

export const NOOK_VIBES = [
  "Cozy",
  "Golden Hour",
  "Earthy & Calm",
  "Warm Kitchen",
  "Late Night",
  "Weekend Walk",
  "Studio Table",
];

export const INTEREST_SUGGESTIONS = [
  "Film",
  "Photography",
  "Walks",
  "Ceramics",
  "Cooking",
  "Baking",
  "Music",
  "Books",
  "Art",
  "Outdoors",
  "Neighborhood",
];

export function slugifyNookName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  const safeBase = base.length >= 2 ? base : "nook";
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${safeBase}-${suffix}`;
}

/** Keep this in sync with public.nook_member_limit() in the database. */
export const NOOK_MEMBER_LIMIT = 30;

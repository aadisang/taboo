import type { TabooCardTuple } from "@/data/taboo-cards";

function isWord(value: unknown): value is string {
  return typeof value === "string" && value.length <= 80 && value.trim().length > 0;
}

export function isDeck(value: unknown): value is TabooCardTuple[] {
  if (!Array.isArray(value) || value.length < 2) return false;
  const targets = new Set<string>();
  for (const row of value) {
    if (!Array.isArray(row) || row.length !== 2) return false;
    const [target, bans] = row;
    if (!isWord(target) || !Array.isArray(bans) || bans.length !== 5 || !bans.every(isWord)) {
      return false;
    }
    const word = target.trim().toUpperCase();
    if (targets.has(word)) return false;
    const traps = new Set(bans.map((ban) => ban.trim().toUpperCase()));
    if (traps.size !== 5 || traps.has(word)) return false;
    targets.add(word);
  }
  return true;
}

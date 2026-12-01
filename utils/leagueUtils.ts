export type LeagueName = "Bronze" | "Silver" | "Gold" | "Sapphire" | "Obsidian";

export interface LeagueTier {
  name: LeagueName;
  minXP: number;
  color: string;
  emoji: string;
}

export const LEAGUE_TIERS: LeagueTier[] = [
  { name: "Bronze", minXP: 0, color: "#CD7F32", emoji: "🥉" },
  { name: "Silver", minXP: 250, color: "#C0C0C0", emoji: "🥈" },
  { name: "Gold", minXP: 600, color: "#FFD700", emoji: "🥇" },
  { name: "Sapphire", minXP: 1200, color: "#1CB0F6", emoji: "💎" },
  { name: "Obsidian", minXP: 2500, color: "#9B59B6", emoji: "👑" },
];

export interface LeagueStatus {
  tier: LeagueTier;
  nextTier: LeagueTier | null;
  xpToNext: number;
}

export function getLeagueForXP(xp: number): LeagueStatus {
  let current = LEAGUE_TIERS[0];
  let next: LeagueTier | null = LEAGUE_TIERS[1];

  for (let i = 0; i < LEAGUE_TIERS.length; i++) {
    if (xp >= LEAGUE_TIERS[i].minXP) {
      current = LEAGUE_TIERS[i];
      next = LEAGUE_TIERS[i + 1] ?? null;
    }
  }

  return {
    tier: current,
    nextTier: next,
    xpToNext: next ? Math.max(0, next.minXP - xp) : 0,
  };
}

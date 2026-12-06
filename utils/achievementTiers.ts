export type BadgeTierName =
  | "Locked"
  | "Bronze"
  | "Silver"
  | "Gold"
  | "Emerald"
  | "Obsidian";

export const TIER_NAMES: BadgeTierName[] = [
  "Locked",
  "Bronze",
  "Silver",
  "Gold",
  "Emerald",
  "Obsidian",
];

export const TIER_COLORS: Record<BadgeTierName, string> = {
  Locked: "#6E7A8A",
  Bronze: "#CD7F32",
  Silver: "#C0C0C0",
  Gold: "#FFC800",
  Emerald: "#58CC02",
  Obsidian: "#CE82FF",
};

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
  metric: "streakDays" | "xp" | "lessonsCompleted" | "gems" | "level";
  thresholds: [number, number, number, number, number];
}

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    id: "wildfire",
    title: "Wildfire",
    description: "Maintain your daily AWS learning streak",
    icon: "🔥",
    metric: "streakDays",
    thresholds: [3, 7, 14, 30, 100],
  },
  {
    id: "cloud_sage",
    title: "Cloud Sage",
    description: "Earn total XP across AWS lessons & stories",
    icon: "⚡",
    metric: "xp",
    thresholds: [100, 500, 1500, 3500, 7500],
  },
  {
    id: "scholar",
    title: "AWS Scholar",
    description: "Complete AWS architecture & service lessons",
    icon: "📚",
    metric: "lessonsCompleted",
    thresholds: [2, 5, 15, 30, 60],
  },
  {
    id: "gem_collector",
    title: "Gem Collector",
    description: "Accumulate Gems from lessons & quests",
    icon: "💎",
    metric: "gems",
    thresholds: [250, 600, 1200, 2500, 5000],
  },
  {
    id: "level_climber",
    title: "Cloud Architect",
    description: "Reach higher Nimbus mastery levels",
    icon: "🏆",
    metric: "level",
    thresholds: [2, 5, 10, 15, 25],
  },
];

export interface AchievementMetrics {
  streakDays: number;
  xp: number;
  lessonsCompleted: number;
  gems: number;
  level: number;
}

export interface AchievementProgress {
  id: string;
  title: string;
  description: string;
  icon: string;
  current: number;
  tierLevel: number; // 0..5
  tierName: BadgeTierName;
  tierColor: string;
  nextTierName: BadgeTierName | null;
  nextTarget: number;
  progressPct: number;
}

export const computeAchievementProgress = (
  metrics: AchievementMetrics
): AchievementProgress[] => {
  return ACHIEVEMENT_DEFINITIONS.map((def) => {
    const current = Math.max(0, metrics[def.metric] ?? 0);
    let tierLevel = 0;
    for (let i = 0; i < def.thresholds.length; i++) {
      if (current >= def.thresholds[i]) {
        tierLevel = i + 1;
      }
    }

    const tierName = TIER_NAMES[tierLevel];
    const nextTierName = tierLevel < 5 ? TIER_NAMES[tierLevel + 1] : null;
    const nextTarget =
      tierLevel < 5
        ? def.thresholds[tierLevel]
        : def.thresholds[def.thresholds.length - 1];
    const progressPct =
      tierLevel >= 5
        ? 100
        : Math.min(100, Math.round((current / nextTarget) * 100));

    return {
      id: def.id,
      title: def.title,
      description: def.description,
      icon: def.icon,
      current,
      tierLevel,
      tierName,
      tierColor: TIER_COLORS[tierName],
      nextTierName,
      nextTarget,
      progressPct,
    };
  });
};

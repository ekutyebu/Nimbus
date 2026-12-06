import { computeAchievementProgress } from "../achievementTiers";
import { PLACEMENT_QUESTIONS, getPlacementTier } from "../placementQuiz";

describe("Tiered Achievements & Placement Quiz", () => {
  it("computes Bronze through Obsidian tiers accurately", () => {
    const low = computeAchievementProgress({
      streakDays: 1,
      xp: 120,
      lessonsCompleted: 5,
      gems: 1200,
      level: 25,
    });

    const wildfire = low.find((a) => a.id === "wildfire")!;
    expect(wildfire.tierName).toBe("Locked");
    expect(wildfire.nextTierName).toBe("Bronze");
    expect(wildfire.nextTarget).toBe(3);

    const sage = low.find((a) => a.id === "cloud_sage")!;
    expect(sage.tierName).toBe("Bronze");
    expect(sage.nextTierName).toBe("Silver");

    const scholar = low.find((a) => a.id === "scholar")!;
    expect(scholar.tierName).toBe("Silver");

    const gems = low.find((a) => a.id === "gem_collector")!;
    expect(gems.tierName).toBe("Gold");

    const architect = low.find((a) => a.id === "level_climber")!;
    expect(architect.tierName).toBe("Obsidian");
    expect(architect.nextTierName).toBeNull();
    expect(architect.progressPct).toBe(100);
  });

  it("provides 5 valid placement questions and tiers", () => {
    expect(PLACEMENT_QUESTIONS).toHaveLength(5);
    for (const q of PLACEMENT_QUESTIONS) {
      expect(q.options).toContain(q.correctAnswer);
    }
    expect(getPlacementTier(5).label).toBe("AWS Architect");
    expect(getPlacementTier(5).xpBonus).toBe(125);
    expect(getPlacementTier(0).label).toBe("Cloud Explorer");
  });
});

export function computeAwsMasteryScore(
  xp: number,
  completedLessonsCount = 0
): number {
  const safeXp = Math.max(0, Number.isFinite(xp) ? xp : 0);
  const safeLessons = Math.max(
    0,
    Number.isFinite(completedLessonsCount) ? completedLessonsCount : 0
  );
  return Math.min(100, Math.floor(safeXp / 50) + safeLessons * 2);
}

export function getMasteryLevelLabel(score: number): string {
  if (score >= 75) return "Architect";
  if (score >= 50) return "Practitioner";
  if (score >= 25) return "Builder";
  return "Beginner";
}

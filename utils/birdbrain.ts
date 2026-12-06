import { Lesson, LessonProgress } from "../types/lesson";

export interface ReviewState {
  lessonId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lastReviewedAt: string;
  nextReviewAt: string;
  lastScore: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * SM-2-inspired adaptive spaced repetition scheduler ("AWS Birdbrain").
 * Maps lesson accuracy (0-100) into a 0-5 recall quality score and computes
 * the next review interval.
 */
export const computeNextReview = (
  lessonId: string,
  score: number,
  previous?: ReviewState,
  now: Date = new Date()
): ReviewState => {
  const safeScore = Math.max(0, Math.min(100, score));
  // Convert percentage to SM-2 quality (0-5)
  const quality =
    safeScore >= 95
      ? 5
      : safeScore >= 80
      ? 4
      : safeScore >= 65
      ? 3
      : safeScore >= 40
      ? 2
      : 1;

  const prevEF = previous?.easeFactor ?? 2.5;
  const prevReps = previous?.repetitions ?? 0;
  const prevInterval = previous?.intervalDays ?? 0;

  let repetitions = prevReps;
  let intervalDays = 1;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 3;
    } else {
      intervalDays = Math.round(prevInterval * prevEF);
    }
    repetitions += 1;
  }

  const nextEF = Math.max(
    1.3,
    Number((prevEF + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2))
  );

  const nextReviewDate = new Date(now.getTime() + intervalDays * DAY_MS);

  return {
    lessonId,
    easeFactor: nextEF,
    intervalDays,
    repetitions,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextReviewDate.toISOString(),
    lastScore: safeScore,
  };
};

/**
 * Returns completed lessons that are due for spaced-repetition review,
 * ordered by most overdue and lowest recent score first.
 */
export const getDueReviewLessons = (
  allLessons: Lesson[],
  progress: Record<string, LessonProgress>,
  reviewMap: Record<string, ReviewState>,
  now: Date = new Date(),
  limit: number = 5
): Lesson[] => {
  const nowMs = now.getTime();
  const candidates: { lesson: Lesson; overdueMs: number; score: number }[] = [];

  for (const lesson of allLessons) {
    const prog = progress[lesson.lessonId];
    if (!prog?.completed) continue;

    const review = reviewMap[lesson.lessonId];
    const nextMs = review ? new Date(review.nextReviewAt).getTime() : 0;
    const score = review?.lastScore ?? prog.score ?? 100;

    if (!review || nextMs <= nowMs || score < 80) {
      candidates.push({
        lesson,
        overdueMs: Math.max(0, nowMs - nextMs),
        score,
      });
    }
  }

  candidates.sort((a, b) => {
    if (a.score !== b.score) return a.score - b.score;
    return b.overdueMs - a.overdueMs;
  });

  return candidates.slice(0, limit).map((c) => c.lesson);
};

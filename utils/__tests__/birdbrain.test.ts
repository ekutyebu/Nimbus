import { computeNextReview, getDueReviewLessons } from "../birdbrain";
import { Lesson } from "../../types/lesson";

describe("AWS Birdbrain Spaced Repetition", () => {
  it("computes increasing intervals for high-accuracy reviews and resets on low score", () => {
    const day0 = new Date("2026-12-01T10:00:00Z");
    const first = computeNextReview("rds_lesson_1", 100, undefined, day0);
    expect(first.repetitions).toBe(1);
    expect(first.intervalDays).toBe(1);

    const day1 = new Date("2026-12-02T10:00:00Z");
    const second = computeNextReview("rds_lesson_1", 90, first, day1);
    expect(second.repetitions).toBe(2);
    expect(second.intervalDays).toBe(3);

    const day4 = new Date("2026-12-05T10:00:00Z");
    const failed = computeNextReview("rds_lesson_1", 40, second, day4);
    expect(failed.repetitions).toBe(0);
    expect(failed.intervalDays).toBe(1);
  });

  it("prioritizes lowest-scoring and overdue completed lessons for review", () => {
    const now = new Date("2026-12-06T10:00:00Z");
    const lessons: Lesson[] = [
      {
        lessonId: "l1",
        title: "L1",
        service: "rds",
        roles: ["solutions_architect"],
        durationSeconds: 180,
        difficulty: "easy",
        xpReward: 50,
        isAdventure: false,
        content: [{ type: "text", text: "A" }],
      },
      {
        lessonId: "l2",
        title: "L2",
        service: "kms",
        roles: ["solutions_architect"],
        durationSeconds: 180,
        difficulty: "medium",
        xpReward: 60,
        isAdventure: false,
        content: [{ type: "text", text: "B" }],
      },
    ];

    const progress = {
      l1: { lessonId: "l1", completed: true, xpEarned: 50, score: 95 },
      l2: { lessonId: "l2", completed: true, xpEarned: 60, score: 60 },
    };

    const reviewMap = {
      l1: computeNextReview("l1", 95, undefined, new Date("2026-12-06T09:00:00Z")),
      l2: computeNextReview("l2", 60, undefined, new Date("2026-12-04T09:00:00Z")),
    };

    const due = getDueReviewLessons(lessons, progress, reviewMap, now);
    expect(due.map((l) => l.lessonId)).toEqual(["l2"]);
  });
});

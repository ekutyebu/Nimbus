import { lessons } from "../lessons";
import { adventures } from "../adventures";

describe("AWS Curriculum Content Integrity", () => {
  it("all lessons have unique lessonIds, valid metadata, and valid interactive steps", () => {
    const seenIds = new Set<string>();

    for (const lesson of lessons) {
      expect(lesson.lessonId).toBeTruthy();
      expect(seenIds.has(lesson.lessonId)).toBe(false);
      seenIds.add(lesson.lessonId);

      expect(lesson.title.trim().length).toBeGreaterThan(0);
      expect(lesson.service.trim().length).toBeGreaterThan(0);
      expect(["easy", "medium", "hard"]).toContain(lesson.difficulty);
      expect(lesson.xpReward).toBeGreaterThan(0);
      expect(lesson.content.length).toBeGreaterThan(0);

      for (const item of lesson.content) {
        if (item.type === "quiz" || item.type === "iam_bug_hunt") {
          expect(item.question).toBeTruthy();
          expect(Array.isArray(item.options)).toBe(true);
          expect(item.options!.length).toBeGreaterThanOrEqual(2);
          expect(item.options).toContain(item.correctAnswer);
        }
        if (item.type === "cli_builder" || item.type === "architecture_builder") {
          expect(Array.isArray(item.tokens)).toBe(true);
          expect(item.tokens!.length).toBeGreaterThan(0);
          expect(Array.isArray(item.expectedTokens)).toBe(true);
          expect(item.expectedTokens!.length).toBeGreaterThan(0);
        }
        if (item.type === "match_pairs") {
          expect(Array.isArray(item.pairs)).toBe(true);
          expect(item.pairs!.length).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it("all adventures have unique adventureIds and at least one step", () => {
    const seenIds = new Set<string>();

    for (const adventure of adventures) {
      expect(adventure.adventureId).toBeTruthy();
      expect(seenIds.has(adventure.adventureId)).toBe(false);
      seenIds.add(adventure.adventureId);
      expect(adventure.steps.length).toBeGreaterThan(0);
      expect(adventure.xpReward).toBeGreaterThan(0);
    }
  });
});

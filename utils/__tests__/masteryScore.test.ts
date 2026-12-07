import { computeAwsMasteryScore, getMasteryLevelLabel } from "../masteryScore";

describe("masteryScore", () => {
  it("computes bounded 0-100 AWS Mastery Score from XP and completed lessons", () => {
    expect(computeAwsMasteryScore(0, 0)).toBe(0);
    expect(computeAwsMasteryScore(-100, -3)).toBe(0);
    expect(computeAwsMasteryScore(500, 5)).toBe(20);
    expect(computeAwsMasteryScore(10000, 50)).toBe(100);
  });

  it("maps score tiers to mastery level labels", () => {
    expect(getMasteryLevelLabel(0)).toBe("Beginner");
    expect(getMasteryLevelLabel(25)).toBe("Builder");
    expect(getMasteryLevelLabel(50)).toBe("Practitioner");
    expect(getMasteryLevelLabel(75)).toBe("Architect");
  });
});

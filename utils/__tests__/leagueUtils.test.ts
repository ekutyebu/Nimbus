import { getLeagueForXP } from "../leagueUtils";

describe("leagueUtils", () => {
  it("maps XP to the correct Duolingo-style League tier", () => {
    expect(getLeagueForXP(0).tier.name).toBe("Bronze");
    expect(getLeagueForXP(0).xpToNext).toBe(250);

    expect(getLeagueForXP(250).tier.name).toBe("Silver");
    expect(getLeagueForXP(600).tier.name).toBe("Gold");
    expect(getLeagueForXP(1200).tier.name).toBe("Sapphire");

    const top = getLeagueForXP(3000);
    expect(top.tier.name).toBe("Obsidian");
    expect(top.nextTier).toBeNull();
    expect(top.xpToNext).toBe(0);
  });
});

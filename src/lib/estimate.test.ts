import { describe, expect, it } from "vitest";
import { PRICE_ROUNDING_USD, PROJECT_SIZES, PROJECT_TYPES } from "@/data/pricing";
import {
  DEFAULT_PROJECT_SELECTION,
  estimateProject,
  estimateTeam,
  getStartingEstimate,
  type ProjectSelection,
} from "./estimate";

const baseProject: ProjectSelection = DEFAULT_PROJECT_SELECTION;

describe("estimateProject", () => {
  it("advertises the lowest rounded minimum with its matching scope", () => {
    const prices = PROJECT_TYPES.flatMap((type) =>
      PROJECT_SIZES.map((size) =>
        estimateProject({
          mode: "project", type, size, addons: [], pace: "standard",
        }).cost.min,
      ),
    );
    expect(getStartingEstimate()).toEqual({
      type: "landing", size: "s", price: Math.min(...prices),
    });
  });

  it.each([
    ["landing", 200, 500],
    ["webApp", 800, 1900],
  ] as const)("prices the simple %s example without extras", (type, min, max) => {
    const { cost } = estimateProject({
      mode: "project", type, size: "s", addons: [], pace: "standard",
    });
    expect(cost).toEqual({ min, max });
  });

  // The studio's reference price: change this only when the pricing is meant to change.
  it("prices a car dealer's site (medium catalog, admin, integrations) at $1,100–2,500", () => {
    const { cost } = estimateProject({
      ...baseProject,
      type: "catalog",
      size: "m",
      addons: ["admin", "integrations"],
    });

    expect(cost).toEqual({ min: 1100, max: 2500 });
  });

  it("returns a rounded range with min below max", () => {
    const { cost } = estimateProject(baseProject);
    expect(cost.min).toBeLessThan(cost.max);
    expect(cost.min % PRICE_ROUNDING_USD).toBe(0);
    expect(cost.max % PRICE_ROUNDING_USD).toBe(0);
  });

  it("grows the price with project size", () => {
    const small = estimateProject({ ...baseProject, size: "s" });
    const medium = estimateProject({ ...baseProject, size: "m" });
    const large = estimateProject({ ...baseProject, size: "l" });
    expect(small.cost.max).toBeLessThan(medium.cost.max);
    expect(medium.cost.max).toBeLessThan(large.cost.max);
  });

  it("adds cost for each add-on and counts a repeated add-on once", () => {
    const plain = estimateProject(baseProject);
    const withAi = estimateProject({ ...baseProject, addons: ["ai"] });
    const withAiTwice = estimateProject({
      ...baseProject,
      addons: ["ai", "ai"],
    });
    expect(withAi.cost.max).toBeGreaterThan(plain.cost.max);
    expect(withAiTwice).toEqual(withAi);
  });

  it("makes a fast pace cost more, with a bigger team and no longer schedule", () => {
    const standard = estimateProject(baseProject);
    const fast = estimateProject({ ...baseProject, pace: "fast" });
    expect(fast.cost.min).toBeGreaterThan(standard.cost.min);
    expect(fast.teamSize).toBe(standard.teamSize + 1);
    expect(fast.weeks.max).toBeLessThanOrEqual(standard.weeks.max);
  });

  it("never reports less than one week", () => {
    const tiny = estimateProject({
      ...baseProject,
      type: "landing",
      size: "s",
      pace: "fast",
    });
    expect(tiny.weeks.min).toBeGreaterThanOrEqual(1);
    expect(tiny.weeks.max).toBeGreaterThan(tiny.weeks.min);
  });
});

describe("estimateTeam", () => {
  it("scales the total with the number of months", () => {
    const half = estimateTeam({ mode: "team", developers: 2, months: 6 });
    const full = estimateTeam({ mode: "team", developers: 2, months: 12 });
    expect(full.monthly).toEqual(half.monthly);
    expect(full.total.min).toBeGreaterThan(half.total.min);
  });

  it("recommends staff augmentation for one developer and a team for more", () => {
    expect(
      estimateTeam({ mode: "team", developers: 1, months: 3 }).engagement,
    ).toBe("staffAug");
    expect(
      estimateTeam({ mode: "team", developers: 3, months: 3 }).engagement,
    ).toBe("dedicatedTeam");
  });
});

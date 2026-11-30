import { describe, expect, it } from "vitest";
import type { EstimateSelection } from "./estimate";
import { parseEstimateSearchParams, toEstimateSearchParams } from "./estimate-params";

describe("estimate search params", () => {
  it.each<EstimateSelection>([
    { mode: "project", type: "webApp", size: "l", addons: ["payments", "ai"], pace: "fast" },
    { mode: "project", type: "landing", size: "s", addons: [], pace: "standard" },
    { mode: "team", developers: 3, months: 12 },
  ])("round-trips $mode selection", (selection) => {
    expect(parseEstimateSearchParams(toEstimateSearchParams(selection))).toEqual(selection);
  });

  it("returns null when the link carries no selection", () => {
    expect(parseEstimateSearchParams(new URLSearchParams())).toBeNull();
  });

  it.each([
    "mode=project&type=rocket&size=m&pace=standard",
    "mode=project&type=webApp&size=m&pace=standard&addons=ai,crypto",
    "mode=team&developers=40&months=6",
    "mode=team&developers=two&months=6",
    "mode=admin",
  ])("rejects a tampered link: %s", (query) => {
    expect(parseEstimateSearchParams(new URLSearchParams(query))).toBeNull();
  });

  it("drops repeated add-ons", () => {
    const parsed = parseEstimateSearchParams(
      new URLSearchParams("mode=project&type=webApp&size=m&pace=standard&addons=ai,ai"),
    );
    expect(parsed).toEqual({
      mode: "project",
      type: "webApp",
      size: "m",
      addons: ["ai"],
      pace: "standard",
    });
  });
});

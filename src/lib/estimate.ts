import {
  ADDON_SHARE,
  BASE_HOURS,
  ESTIMATE_SPREAD,
  FAST_PACE,
  HOURLY_RATE_USD,
  MONTHLY_DEVELOPER_RATE_USD,
  PRICE_ROUNDING_USD,
  PROJECT_SIZES,
  PROJECT_TEAM_SIZE,
  PROJECT_TYPES,
  WEEKLY_HOURS_PER_PERSON,
  type ProjectAddon,
  type ProjectPace,
  type ProjectSize,
  type ProjectType,
  type TeamMonths,
  type TeamSize,
} from "@/data/pricing";

export interface Range {
  readonly min: number;
  readonly max: number;
}

/** Matches the engagement model keys in services.engagement messages. */
export type EngagementKey = "projectBased" | "dedicatedTeam" | "staffAug";

export interface ProjectSelection {
  readonly mode: "project";
  readonly type: ProjectType;
  readonly size: ProjectSize;
  readonly addons: readonly ProjectAddon[];
  readonly pace: ProjectPace;
}

export interface TeamSelection {
  readonly mode: "team";
  readonly developers: TeamSize;
  readonly months: TeamMonths;
}

export type EstimateSelection = ProjectSelection | TeamSelection;

export interface ProjectEstimate {
  readonly mode: "project";
  readonly cost: Range;
  readonly weeks: Range;
  readonly teamSize: number;
  readonly engagement: EngagementKey;
}

export interface TeamEstimate {
  readonly mode: "team";
  readonly monthly: Range;
  readonly total: Range;
  readonly engagement: EngagementKey;
}

export type Estimate = ProjectEstimate | TeamEstimate;

export const DEFAULT_PROJECT_SELECTION: ProjectSelection = {
  mode: "project",
  type: "catalog",
  size: "m",
  addons: [],
  pace: "standard",
};

export const DEFAULT_TEAM_SELECTION: TeamSelection = {
  mode: "team",
  developers: 2,
  months: 6,
};

function roundDownTo(value: number, step: number): number {
  return Math.floor(value / step) * step;
}

function roundUpTo(value: number, step: number): number {
  return Math.ceil(value / step) * step;
}

/** Rounds outward so the shown range always contains the computed one. */
function toPriceRange(min: number, max: number): Range {
  return {
    min: Math.max(PRICE_ROUNDING_USD, roundDownTo(min, PRICE_ROUNDING_USD)),
    max: roundUpTo(max, PRICE_ROUNDING_USD),
  };
}

function projectHours(selection: ProjectSelection): number {
  const baseHours = BASE_HOURS[selection.type][selection.size];
  const uniqueAddons = new Set(selection.addons);
  const addonShare = [...uniqueAddons].reduce(
    (sum, addon) => sum + ADDON_SHARE[addon],
    0,
  );
  return baseHours * (1 + addonShare);
}

export function estimateProject(selection: ProjectSelection): ProjectEstimate {
  const isFast = selection.pace === "fast";
  const hours = projectHours(selection);
  const teamSize =
    PROJECT_TEAM_SIZE[selection.size] + (isFast ? FAST_PACE.extraPeople : 0);
  const costMultiplier = isFast ? FAST_PACE.costMultiplier : 1;
  const pointCost = hours * HOURLY_RATE_USD * costMultiplier;
  const weeklyCapacity = teamSize * WEEKLY_HOURS_PER_PERSON;
  const minWeeks = Math.max(
    1,
    Math.floor((hours * ESTIMATE_SPREAD.low) / weeklyCapacity),
  );

  return {
    mode: "project",
    cost: toPriceRange(
      pointCost * ESTIMATE_SPREAD.low,
      pointCost * ESTIMATE_SPREAD.high,
    ),
    weeks: {
      min: minWeeks,
      // Always a real range: "1–1 weeks" reads like a typo.
      max: Math.max(
        minWeeks + 1,
        Math.ceil((hours * ESTIMATE_SPREAD.high) / weeklyCapacity),
      ),
    },
    teamSize,
    engagement: "projectBased",
  };
}

/** Keep the advertised scope and price together, independent of the form defaults. */
export function getStartingEstimate() {
  return PROJECT_TYPES.flatMap((type) =>
    PROJECT_SIZES.map((size) => {
      const { cost } = estimateProject({
        mode: "project",
        type,
        size,
        pace: "standard",
        addons: [],
      });
      return { type, size, price: cost.min };
    }),
  ).reduce((best, next) => (next.price < best.price ? next : best));
}

export function formatEstimateUsd(amount: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function estimateTeam(selection: TeamSelection): TeamEstimate {
  const monthlyMin = selection.developers * MONTHLY_DEVELOPER_RATE_USD.min;
  const monthlyMax = selection.developers * MONTHLY_DEVELOPER_RATE_USD.max;

  return {
    mode: "team",
    monthly: toPriceRange(monthlyMin, monthlyMax),
    total: toPriceRange(
      monthlyMin * selection.months,
      monthlyMax * selection.months,
    ),
    // A single engineer joins the client's team; two or more form a team of their own.
    engagement: selection.developers === 1 ? "staffAug" : "dedicatedTeam",
  };
}

export function estimate(selection: EstimateSelection): Estimate {
  return selection.mode === "project"
    ? estimateProject(selection)
    : estimateTeam(selection);
}

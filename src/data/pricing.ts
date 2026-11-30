/**
 * Inputs for the services-page estimator. Every number here is a PLACEHOLDER until the
 * studio's real rates replace it; the estimator only ever shows ranges built from them.
 */

export const ESTIMATE_MODES = ["project", "team"] as const;
export type EstimateMode = (typeof ESTIMATE_MODES)[number];

export const PROJECT_TYPES = ["landing", "catalog", "webApp", "mobile"] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const PROJECT_SIZES = ["s", "m", "l"] as const;
export type ProjectSize = (typeof PROJECT_SIZES)[number];

export const PROJECT_ADDONS = ["design", "admin", "payments", "integrations", "ai", "i18n"] as const;
export type ProjectAddon = (typeof PROJECT_ADDONS)[number];

export const PROJECT_PACES = ["standard", "fast"] as const;
export type ProjectPace = (typeof PROJECT_PACES)[number];

export const TEAM_SIZES = [1, 2, 3, 4, 5, 6] as const;
export type TeamSize = (typeof TEAM_SIZES)[number];

export const TEAM_MONTHS = [1, 3, 6, 12] as const;
export type TeamMonths = (typeof TEAM_MONTHS)[number];

/** Blended hourly rate across roles, in USD. */
export const HOURLY_RATE_USD = 32;

/**
 * Effort for the core product, before add-ons, in hours. Kept deliberately low while the
 * studio is starting out: a medium catalog site with an admin panel and integrations (say,
 * a car dealer's site) shows about $1–2.5k.
 */
export const BASE_HOURS: Readonly<Record<ProjectType, Readonly<Record<ProjectSize, number>>>> = {
  landing: { s: 12, m: 20, l: 35 },
  catalog: { s: 30, m: 50, l: 90 },
  webApp: { s: 45, m: 80, l: 150 },
  mobile: { s: 60, m: 110, l: 200 },
};

/** Each add-on grows the core effort by this share, so it scales with the product. */
export const ADDON_SHARE: Readonly<Record<ProjectAddon, number>> = {
  design: 0.15,
  admin: 0.1,
  payments: 0.08,
  integrations: 0.1,
  ai: 0.15,
  i18n: 0.05,
};

/** People on a project of each size at the standard pace. */
export const PROJECT_TEAM_SIZE: Readonly<Record<ProjectSize, number>> = { s: 1, m: 1, l: 2 };

/** A faster schedule adds one person and costs more for the coordination it takes. */
export const FAST_PACE = { extraPeople: 1, costMultiplier: 1.2 } as const;

/** Productive hours one person delivers in a week. */
export const WEEKLY_HOURS_PER_PERSON = 32;

/**
 * The low end is the leanest take on the scope (simpler design, more reuse); the high end
 * allows for the scope growing once the details are known.
 */
export const ESTIMATE_SPREAD = { low: 0.6, high: 1.3 } as const;

/** Monthly cost of one full-time developer on a dedicated team or augmentation, in USD. */
export const MONTHLY_DEVELOPER_RATE_USD = { min: 3000, max: 4500 } as const;

/** Shown prices round to this step so a range never looks more precise than it is. */
export const PRICE_ROUNDING_USD = 100;

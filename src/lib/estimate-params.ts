import { z } from "zod/v4";
import {
  PROJECT_ADDONS,
  PROJECT_PACES,
  PROJECT_SIZES,
  PROJECT_TYPES,
  TEAM_MONTHS,
  TEAM_SIZES,
} from "@/data/pricing";
import type { EstimateSelection } from "./estimate";

/**
 * The estimator hands its selection to the contact page through the URL. Only the
 * choices travel, never the computed prices, so a crafted link cannot put a made-up
 * figure into the visitor's message.
 */

const addonsSchema = z
  .string()
  .optional()
  .transform((raw) => (raw ? raw.split(",") : []))
  .pipe(z.array(z.enum(PROJECT_ADDONS)))
  .transform((addons) => [...new Set(addons)]);

const projectParamsSchema = z.object({
  mode: z.literal("project"),
  type: z.enum(PROJECT_TYPES),
  size: z.enum(PROJECT_SIZES),
  addons: addonsSchema,
  pace: z.enum(PROJECT_PACES),
});

function numberLiteralSchema<const T extends readonly number[]>(allowed: T) {
  return z.coerce
    .number()
    .refine((value): value is T[number] => allowed.includes(value));
}

const teamParamsSchema = z.object({
  mode: z.literal("team"),
  developers: numberLiteralSchema(TEAM_SIZES),
  months: numberLiteralSchema(TEAM_MONTHS),
});

const selectionParamsSchema = z.discriminatedUnion("mode", [
  projectParamsSchema,
  teamParamsSchema,
]);

export function toEstimateSearchParams(selection: EstimateSelection): URLSearchParams {
  if (selection.mode === "team") {
    return new URLSearchParams({
      mode: "team",
      developers: String(selection.developers),
      months: String(selection.months),
    });
  }
  const params = new URLSearchParams({
    mode: "project",
    type: selection.type,
    size: selection.size,
    pace: selection.pace,
  });
  return selection.addons.length > 0
    ? new URLSearchParams([...params, ["addons", selection.addons.join(",")]])
    : params;
}

/** Returns the selection a link carries, or null when it carries none or a broken one. */
export function parseEstimateSearchParams(
  params: Pick<URLSearchParams, "get">,
): EstimateSelection | null {
  const raw = {
    mode: params.get("mode") ?? undefined,
    type: params.get("type") ?? undefined,
    size: params.get("size") ?? undefined,
    addons: params.get("addons") ?? undefined,
    pace: params.get("pace") ?? undefined,
    developers: params.get("developers") ?? undefined,
    months: params.get("months") ?? undefined,
  };
  const result = selectionParamsSchema.safeParse(raw);
  return result.success ? result.data : null;
}

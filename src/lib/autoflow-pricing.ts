import { z } from "zod";

export const AUTOFLOW_PRICES = {
  launchUsd: 300,
  standardLaunchUsd: 500,
  hostingUah: 1500,
  subscriptionUsd: 60,
  prepaidMonths: 3,
  customDesignUah: 10000,
} as const;

const selectionSchema = z.object({
  plan: z.enum(["launch", "subscription"]),
  design: z.enum(["ready", "custom"]),
  crm: z.enum(["0", "1"]),
});
export type AutoFlowSelection = z.infer<typeof selectionSchema>;
export const DEFAULT_AUTOFLOW_SELECTION: AutoFlowSelection = {
  plan: "launch", design: "ready", crm: "0",
};

export function parseAutoFlowSelection(params: Pick<URLSearchParams, "get">): AutoFlowSelection | null {
  if (params.get("af") !== "1") return null;
  const parsed = selectionSchema.safeParse({
    plan: params.get("plan"), design: params.get("design"), crm: params.get("crm"),
  });
  return parsed.success ? parsed.data : null;
}

/** Only choices travel. Amounts always come from the current price configuration. */
export function autoFlowParams(selection: AutoFlowSelection): URLSearchParams {
  return new URLSearchParams({ af: "1", ...selectionSchema.parse(selection) });
}

export function autoFlowQuote(selection: AutoFlowSelection) {
  const subscription = selection.plan === "subscription";
  return {
    launchUsd: subscription ? 0 : AUTOFLOW_PRICES.launchUsd,
    prepaidUsd: subscription ? AUTOFLOW_PRICES.subscriptionUsd * AUTOFLOW_PRICES.prepaidMonths : 0,
    monthlyUsd: subscription ? AUTOFLOW_PRICES.subscriptionUsd : 0,
    monthlyUah: subscription ? 0 : AUTOFLOW_PRICES.hostingUah,
    designUah: selection.design === "custom" ? AUTOFLOW_PRICES.customDesignUah : 0,
    needsCrmQuote: selection.crm === "1",
  };
}

/** Same grouping the estimate shows on the page: 1,500 in English, 1 500 in Ukrainian. */
export function formatAutoFlowAmount(locale: string, amount: number): string {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "uk-UA").format(amount);
}

export function autoFlowSharePath(locale: string, selection: AutoFlowSelection): string {
  const safeLocale = locale === "en" ? "en" : "uk";
  return `/${safeLocale}/projects/autoflow?${autoFlowParams(selection)}#pricing`;
}

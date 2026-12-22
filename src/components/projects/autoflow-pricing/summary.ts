import { autoFlowQuote, autoFlowSharePath, type AutoFlowSelection } from "@/lib/autoflow-pricing";
import { getPricingCopy } from "./copy";

export function autoFlowContactMessage(locale: string, selection: AutoFlowSelection): string {
  const copy = getPricingCopy(locale);
  const quote = autoFlowQuote(selection);
  return [
    copy.messageIntro,
    `${copy.plan}: ${selection.plan === "launch" ? copy.launch : copy.subscription}`,
    quote.launchUsd ? `${copy.launchCost}: $${quote.launchUsd}. ${copy.promo}` : `${copy.prepaid}: $${quote.prepaidUsd}`,
    `${copy.recurring}: ${quote.monthlyUsd ? `$${quote.monthlyUsd}` : `${quote.monthlyUah} UAH`}/${copy.month}`,
    quote.designUah ? `${copy.custom}: ≈ ${quote.designUah} UAH` : copy.includedDesign,
    ...(quote.needsCrmQuote ? [copy.crmExcluded] : []),
    ...(selection.plan === "subscription" ? [copy.ownership] : []),
    copy.conditions,
    `https://flux-lab.dev${autoFlowSharePath(locale, selection)}`,
    "",
  ].join("\n");
}

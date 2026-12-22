import {
  AUTOFLOW_PRICES, autoFlowQuote, autoFlowSharePath, formatAutoFlowAmount, type AutoFlowSelection,
} from "@/lib/autoflow-pricing";
import { getPricingCopy } from "./copy";

/** The inquiry the "Discuss launch" button drops into the contact form: one fact per line. */
export function autoFlowContactMessage(locale: string, selection: AutoFlowSelection): string {
  const copy = getPricingCopy(locale);
  const quote = autoFlowQuote(selection);
  const amount = (value: number) => formatAutoFlowAmount(locale, value);
  const isSubscription = selection.plan === "subscription";

  const upfront = isSubscription
    ? `${copy.prepaid}: $${quote.prepaidUsd}`
    : `${copy.launchCost}: $${quote.launchUsd} (${copy.earlyPrice}, ${copy.standardPrice} $${AUTOFLOW_PRICES.standardLaunchUsd})`;
  const recurring = isSubscription
    ? `${copy.subscriptionCost}: $${quote.monthlyUsd}/${copy.month}, ${copy.then}`
    : `${copy.hosting}: ${amount(quote.monthlyUah)} UAH/${copy.month}`;
  const design = quote.designUah ? `${copy.design}: ≈ ${amount(quote.designUah)} UAH` : copy.includedDesign;

  return [
    copy.messageIntro,
    "",
    `${copy.planName}: ${isSubscription ? copy.subscription : copy.launch}`,
    upfront,
    recurring,
    design,
    ...(quote.needsCrmQuote ? [copy.crmExcluded] : []),
    "",
    ...(isSubscription ? [copy.ownership] : []),
    copy.conditions,
    `https://flux-lab.dev${autoFlowSharePath(locale, selection)}`,
    "",
  ].join("\n");
}

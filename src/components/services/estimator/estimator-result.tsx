"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card, buttonStyles } from "@/components/ui";
import { trackEvent } from "@/lib/analytics";
import { estimate, type EstimateSelection } from "@/lib/estimate";
import { toEstimateSearchParams } from "@/lib/estimate-params";
import { useEstimateCopy } from "./use-estimate-copy";

interface EstimatorResultProps {
  readonly selection: EstimateSelection;
}

export function EstimatorResult({ selection }: EstimatorResultProps) {
  const t = useTranslations("services.estimator");
  const copy = useEstimateCopy();
  const result = estimate(selection);
  const query = Object.fromEntries(toEstimateSearchParams(selection));

  return (
    <Card className="flex flex-col lg:sticky lg:top-24">
      <div className="font-mono text-xs font-medium uppercase tracking-widest text-brand">
        {t("result.label")}
      </div>
      {/* Announces the new figure when a choice changes it, without moving focus. */}
      <div aria-live="polite">
        <p className="mt-3 text-3xl font-bold tabular-nums text-foreground sm:text-4xl">
          {copy.headline(result)}
        </p>
        <ul className="mt-3 space-y-1 text-gray-600 tabular-nums dark:text-gray-300">
          {copy.details(result, selection).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
      <div className="mt-6 border-t border-gray-200 pt-4 dark:border-gray-800">
        <div className="text-sm text-gray-500 dark:text-gray-400">{t("result.engagement")}</div>
        <div className="mt-1 font-medium text-foreground">{copy.engagement(result)}</div>
      </div>
      <Link
        href={{ pathname: "/contact", query }}
        onClick={() => trackEvent("estimate_to_contact", { mode: selection.mode })}
        className={buttonStyles({ size: "lg", className: "mt-6 w-full" })}
      >
        {t("cta")}
      </Link>
      <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{t("result.disclaimer")}</p>
    </Card>
  );
}

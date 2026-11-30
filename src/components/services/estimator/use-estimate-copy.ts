"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Estimate, EstimateSelection, Range } from "@/lib/estimate";

export interface SummaryLine {
  readonly label: string;
  readonly value: string;
}

export interface EstimateCopy {
  /** The selection as label/value rows, for the result panel and the contact message. */
  readonly describeSelection: (
    selection: EstimateSelection,
  ) => readonly SummaryLine[];
  /** The main figure: the project price range, or the team's monthly cost. */
  readonly headline: (estimate: Estimate) => string;
  /** Secondary figures under the headline: schedule and team, or the total. */
  readonly details: (
    estimate: Estimate,
    selection: EstimateSelection,
  ) => readonly string[];
  readonly engagement: (estimate: Estimate) => string;
  /** A short label for the contact form's subject line. */
  readonly subject: (selection: EstimateSelection) => string;
}

/** Shared by the estimator and the contact form, so both describe a selection the same way. */
export function useEstimateCopy(): EstimateCopy {
  const t = useTranslations("services.estimator");
  const tEngagement = useTranslations("services.engagement");
  const locale = useLocale();

  return useMemo(() => {
    const money = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
      // uk-UA otherwise spells the currency out as "USD"; a plain "$" reads better in a range.
      currencyDisplay: "narrowSymbol",
      maximumFractionDigits: 0,
    });
    const formatRange = (range: Range) =>
      t("result.range", {
        min: money.format(range.min),
        max: money.format(range.max),
      });

    const describeSelection = (
      selection: EstimateSelection,
    ): readonly SummaryLine[] => {
      if (selection.mode === "team") {
        return [
          {
            label: t("summary.developers"),
            value: String(selection.developers),
          },
          {
            label: t("summary.months"),
            value: t("monthsValue", { count: selection.months }),
          },
        ];
      }
      const addons = selection.addons.map((addon) => t(`addons.${addon}.title`));
      return [
        { label: t("summary.type"), value: t(`types.${selection.type}.title`) },
        { label: t("summary.size"), value: t(`sizes.${selection.size}.title`) },
        {
          label: t("summary.addons"),
          value: addons.length > 0 ? addons.join(", ") : t("noAddons"),
        },
        { label: t("summary.pace"), value: t(`paces.${selection.pace}.title`) },
      ];
    };

    const headline = (estimate: Estimate): string =>
      estimate.mode === "project"
        ? formatRange(estimate.cost)
        : t("result.monthly", { range: formatRange(estimate.monthly) });

    const details = (
      estimate: Estimate,
      selection: EstimateSelection,
    ): readonly string[] => {
      if (estimate.mode === "project") {
        return [
          t("result.weeks", {
            min: estimate.weeks.min,
            max: estimate.weeks.max,
          }),
          t("result.team", { count: estimate.teamSize }),
        ];
      }
      const months = selection.mode === "team" ? selection.months : 1;
      return [
        t("result.total", {
          range: formatRange(estimate.total),
          months: t("monthsValue", { count: months }),
        }),
      ];
    };

    const subject = (selection: EstimateSelection): string =>
      selection.mode === "team"
        ? t("prefill.teamSubject", { count: selection.developers })
        : t("prefill.projectSubject", {
            type: t(`types.${selection.type}.title`),
            size: t(`sizes.${selection.size}.title`),
          });

    return {
      describeSelection,
      headline,
      details,
      engagement: (estimate: Estimate) => tEngagement(estimate.engagement),
      subject,
    };
  }, [locale, t, tEngagement]);
}

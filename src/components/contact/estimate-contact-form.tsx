"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEstimateCopy } from "@/components/services/estimator/use-estimate-copy";
import { estimate } from "@/lib/estimate";
import { parseEstimateSearchParams } from "@/lib/estimate-params";
import { ContactForm } from "./contact-form";

/**
 * The contact form, started from the services estimator's choices when the link carries
 * them. The figures are recomputed here from the choices, never read from the URL.
 */
export function EstimateContactForm() {
  const searchParams = useSearchParams();
  const t = useTranslations("services.estimator.prefill");
  const copy = useEstimateCopy();
  const selection = parseEstimateSearchParams(searchParams);

  if (!selection) {
    return <ContactForm />;
  }

  const result = estimate(selection);
  const message = [
    t("intro"),
    ...copy.describeSelection(selection).map((line) => `${line.label}: ${line.value}`),
    `${t("estimateLabel")}: ${[copy.headline(result), ...copy.details(result, selection)].join(", ")}`,
    "",
    t("outro"),
    "",
  ].join("\n");

  return <ContactForm defaultSubject={copy.subject(selection)} defaultMessage={message} />;
}

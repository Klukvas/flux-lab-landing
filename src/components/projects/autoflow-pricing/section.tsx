import { Suspense } from "react";
import { Container } from "@/components/ui";
import { AutoFlowPricing } from "./pricing-section";
import { getPricingCopy } from "./copy";
import styles from "./pricing.module.css";

/** The anchor exists in the HTML before the query-aware calculator hydrates. */
export function AutoFlowPricingSection({ locale }: { locale: string }) {
  const copy = getPricingCopy(locale);
  return (
    <section id="pricing" aria-labelledby="autoflow-pricing-title" className={styles.section}>
      <Container>
        <p className={styles.eyebrow}>{copy.eyebrow}</p>
        <h2 id="autoflow-pricing-title" className={styles.title}>{copy.title}</h2>
        <p className={styles.intro}>{copy.intro}</p>
        <Suspense fallback={<div className={styles.skeleton} aria-busy="true" aria-label={copy.summary}><div /><div /></div>}>
          <AutoFlowPricing />
        </Suspense>
      </Container>
    </section>
  );
}

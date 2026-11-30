import { getTranslations } from "next-intl/server";
import { Container, Reveal, SectionHeading } from "@/components/ui";
import { Estimator } from "./estimator";

interface EstimatorSectionProps {
  /** The section number in the page's running "01 ·" eyebrow sequence. */
  readonly index: string;
}

export async function EstimatorSection({ index }: EstimatorSectionProps) {
  const t = await getTranslations("services.estimator");

  return (
    <section id="estimate" className="scroll-mt-24 py-24">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow={`${index} · ${t("eyebrow")}`}
            title={t("title")}
            subtitle={t("subtitle")}
          />
        </Reveal>
        <Estimator />
      </Container>
    </section>
  );
}

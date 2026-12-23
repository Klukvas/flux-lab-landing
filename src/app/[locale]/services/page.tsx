import { getTranslations, setRequestLocale } from "next-intl/server";
import { Container, SectionHeading, RevealGroup, RevealItem } from "@/components/ui";
import { CtaPanel } from "@/components/layout/cta-panel";
import { ServiceCard } from "@/components/services/service-card";
import { Playbook } from "@/components/home/playbook";
import { EngagementModels } from "@/components/services/engagement-models";
import { FAQ } from "@/components/services/faq";
import { EstimatorSection } from "@/components/services/estimator/estimator-section";
import { FaqJsonLd } from "@/components/seo/faq-json-ld";
import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-json-ld";
import { ServicesJsonLd } from "@/components/seo/services-json-ld";
import { services } from "@/data/services";
import { estimateProject, formatEstimateUsd } from "@/lib/estimate";
import { generatePageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "services" });
  return generatePageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: "/services",
    locale,
  });
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("services");
  const tNav = await getTranslations("nav");

  const { cost } = estimateProject({
    mode: "project",
    type: "webApp",
    size: "s",
    addons: [],
    pace: "standard",
  });
  const faqItems = [
    { question: t("faq.q1"), answer: t("faq.a1") },
    { question: t("faq.q2"), answer: t("faq.a2") },
    { question: t("faq.q3"), answer: t("faq.a3") },
    { question: t("faq.q4"), answer: t("faq.a4") },
    { question: t("faq.q5"), answer: t("faq.a5") },
    {
      question: t("faq.q6"),
      answer: t("faq.a6", {
        min: formatEstimateUsd(cost.min, locale),
        max: formatEstimateUsd(cost.max, locale),
      }),
    },
    { question: t("faq.q7"), answer: t("faq.a7") },
  ];

  return (
    <>
      <FaqJsonLd items={faqItems} />
      <ServicesJsonLd locale={locale} />
      <BreadcrumbJsonLd
        locale={locale}
        items={[
          { name: tNav("home"), path: "" },
          { name: t("title"), path: "/services" },
        ]}
      />
      <section className="py-24">
        <Container>
          <SectionHeading as="h1" title={t("title")} subtitle={t("subtitle")} />
          <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <RevealItem key={service.id} className="grid">
                <ServiceCard service={service} />
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>
      <EngagementModels />
      <Playbook
        eyebrow={`02 · ${t("process.eyebrow")}`}
        title={t("process.title")}
      />
      <EstimatorSection index="03" />
      <FAQ items={faqItems} />
      <CtaPanel />
    </>
  );
}

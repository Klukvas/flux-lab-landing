import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Container, SectionHeading, RevealGroup, RevealItem } from "@/components/ui";
import { ContactForm } from "@/components/contact/contact-form";
import { EstimateContactForm } from "@/components/contact/estimate-contact-form";
import { ContactInfo } from "@/components/contact/contact-info";
import { generatePageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return generatePageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: "/contact",
    locale,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("contact");

  return (
    <section className="py-24">
      <Container>
        <SectionHeading as="h1" title={t("title")} subtitle={t("subtitle")} />
        <RevealGroup className="grid gap-12 lg:grid-cols-2" staggerSeconds={0.12}>
          <RevealItem>
            {/* Reading the query keeps the page static: the plain form ships in the HTML,
                and the estimator's choices fill it in once the client takes over. */}
            <Suspense fallback={<ContactForm />}>
              <EstimateContactForm />
            </Suspense>
          </RevealItem>
          <RevealItem>
            <ContactInfo />
          </RevealItem>
        </RevealGroup>
      </Container>
    </section>
  );
}

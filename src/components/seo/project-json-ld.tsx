import { SITE_URL } from "@/lib/constants";
import { organizationReference } from "@/lib/structured-data";
import type { Project } from "@/types";
import { BreadcrumbJsonLd } from "./breadcrumb-json-ld";
import { JsonLdScript } from "./json-ld-script";

interface ProjectJsonLdProps {
  readonly project: Pick<
    Project,
    "slug" | "name" | "description" | "tags" | "applicationCategory" | "offers"
  >;
  readonly locale: string;
  readonly labels: { readonly home: string; readonly projects: string };
}

type ProjectOffers = NonNullable<Project["offers"]>;

function offerSchema({ name, priceUsd, isMonthly }: ProjectOffers[number]) {
  return {
    "@type": "Offer",
    name,
    price: priceUsd,
    priceCurrency: "USD",
    ...(isMonthly && {
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: priceUsd,
        priceCurrency: "USD",
        unitCode: "MON",
      },
    }),
  };
}

export function ProjectJsonLd({ project, locale, labels }: ProjectJsonLdProps) {
  const path = `/projects/${project.slug}`;
  const isProduct = project.tags.includes("Template");
  // applicationCategory isn't a Product property, so templates go without it.
  const schema = {
    "@context": "https://schema.org",
    "@type": isProduct ? "Product" : "SoftwareApplication",
    name: project.name,
    description: project.description,
    url: `${SITE_URL}/${locale}${path}`,
    publisher: organizationReference,
    ...(!isProduct && project.applicationCategory && {
      applicationCategory: project.applicationCategory,
      operatingSystem: "Web",
    }),
    ...(project.offers && { offers: project.offers.map(offerSchema) }),
  };

  return (
    <>
      <JsonLdScript data={schema} />
      <BreadcrumbJsonLd
        locale={locale}
        items={[
          { name: labels.home, path: "" },
          { name: labels.projects, path: "/projects" },
          { name: project.name, path },
        ]}
      />
    </>
  );
}

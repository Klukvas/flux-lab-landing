import {
  SITE_NAME,
  SITE_URL,
  SITE_DESCRIPTION,
  CONTACT_EMAIL,
  CONTACT_LOCATION,
  CONTACT_COUNTRY_CODE,
  FOUNDED_YEAR,
} from "@/lib/constants";
import { locales } from "@/i18n/config";
import {
  LOGO_URL,
  ORGANIZATION_ID,
  WEBSITE_ID,
  organizationReference,
  targetMarketsSchema,
} from "@/lib/structured-data";
import { JsonLdScript } from "./json-ld-script";

/**
 * Site-wide entities, rendered on every page. Reviews and ratings are deliberately
 * absent: Google ignores self-serving reviews of an organization on its own site and
 * treats markup for content that isn't visible on the page as spam.
 */
export function JsonLd() {
  const [addressLocality] = CONTACT_LOCATION.split(", ");

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...organizationReference,
        alternateName: ["flux-lab", "Flux Lab", "fluxLab"],
        logo: { "@type": "ImageObject", url: LOGO_URL },
        description: SITE_DESCRIPTION,
        email: CONTACT_EMAIL,
        address: {
          "@type": "PostalAddress",
          addressLocality,
          addressCountry: CONTACT_COUNTRY_CODE,
        },
        foundingDate: String(FOUNDED_YEAR),
        areaServed: targetMarketsSchema,
        knowsAbout: [
          "Software Development Outsourcing",
          "Custom Software Development",
          "SaaS Development",
          "Dedicated Development Teams",
          "Staff Augmentation",
          "Web Development",
          "React",
          "Next.js",
          "TypeScript",
          "Go",
          "Node.js",
          "PostgreSQL",
        ],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: { "@id": ORGANIZATION_ID },
        inLanguage: [...locales],
      },
    ],
  };

  return <JsonLdScript data={graph} />;
}

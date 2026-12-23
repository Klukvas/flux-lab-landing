export const SITE_NAME = "fluxLab.dev";
export const SITE_URL = "https://flux-lab.dev";
export const SITE_DESCRIPTION =
  "Kyiv-based software development studio building digital products. React, Next.js, TypeScript, Go, PostgreSQL.";

export const CONTACT_EMAIL = "hello@flux-lab.dev";
export const CONTACT_LOCATION = "Kyiv, Ukraine";
/** ISO 3166-1 alpha-2, the form schema.org addressCountry expects. */
export const CONTACT_COUNTRY_CODE = "UA";

export type SocialNetwork = "github" | "linkedin" | "twitter";

/**
 * Official company profiles only. They feed the footer, the contact page and the
 * schema.org sameAs list, which tells Google these accounts are this company, so a
 * network stays out until its profile exists.
 */
export const SOCIAL_LINKS: Readonly<Partial<Record<SocialNetwork, string>>> =
  {};

export const FOUNDED_YEAR = 2023;

export const STATS = {
  technologies: 25,
  users: 46000,
  companies: 800,
} as const;

export const PROJECT_TAGS = [
  "Web App",
  "Mobile",
  "SaaS",
  "E-Commerce",
  "FinTech",
  "HealthTech",
  "IoT",
  "AI/ML",
] as const;

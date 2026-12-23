import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getAllProjects } from "@/data/projects";
import { locales } from "@/i18n/config";
import en from "@/i18n/messages/en.json";
import uk from "@/i18n/messages/uk.json";
import { AUTOFLOW_PRICES } from "@/lib/autoflow-pricing";
import { SITE_URL } from "@/lib/constants";
import { organizationReference } from "@/lib/structured-data";
import { ProjectJsonLd } from "./project-json-ld";

const offer = (name: string, price: number) => ({
  "@type": "Offer",
  name,
  price,
  priceCurrency: "USD",
});

// Only prices the project page shows. Everything else stays without offers.
const expectedOffers: Record<string, unknown[]> = {
  fluxradar: [offer("Basic", 39), offer("Complete", 87)],
  autoflow: [
    offer("Launch", AUTOFLOW_PRICES.launchUsd),
    {
      ...offer("Subscription", AUTOFLOW_PRICES.subscriptionUsd),
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: AUTOFLOW_PRICES.subscriptionUsd,
        priceCurrency: "USD",
        unitCode: "MON",
      },
    },
  ],
};

const expectedCategory: Record<string, string> = {
  fluxradar: "BusinessApplication",
  washflow: "BusinessApplication",
  jobber: "BusinessApplication",
  receiptmaster: "BusinessApplication",
  lifespan: "LifestyleApplication",
};

describe.each(locales)("project markup in %s", (locale) => {
  const messages = { en, uk }[locale];
  const translations: Record<string, unknown> = messages.projects;

  it.each([...getAllProjects()])("describes $slug and its breadcrumb trail", (project) => {
    const copy = translations[project.slug] as { description?: string } | undefined;
    const description = copy?.description ?? project.description;
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(
      <ProjectJsonLd
        project={{ ...project, description }}
        locale={locale}
        labels={messages.nav}
      />,
    );
    const scripts = container.querySelectorAll("script[type='application/ld+json']");
    expect(scripts).toHaveLength(2);
    const [entity, breadcrumbs] = Array.from(scripts, (s) => JSON.parse(s.textContent!));
    const home = `${SITE_URL}/${locale}`;
    const url = `${home}/projects/${project.slug}`;
    const template = ["autoflow", "fluxkit"].includes(project.slug);

    const category = expectedCategory[project.slug];
    const offers = expectedOffers[project.slug];

    // Exact fields also exclude release dates, offers and public app URLs for LifeSpan.
    expect(entity).toEqual({
      "@context": "https://schema.org",
      "@type": template ? "Product" : "SoftwareApplication",
      name: project.name,
      description,
      url,
      publisher: organizationReference,
      ...(category && { applicationCategory: category, operatingSystem: "Web" }),
      ...(offers && { offers }),
    });
    expect(breadcrumbs["@type"]).toBe("BreadcrumbList");
    expect(breadcrumbs.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: messages.nav.home, item: home },
      { "@type": "ListItem", position: 2, name: messages.nav.projects, item: `${home}/projects` },
      { "@type": "ListItem", position: 3, name: project.name, item: url },
    ]);
  });

  it("gives every application a category and keeps it off products", () => {
    for (const project of getAllProjects()) {
      const container = document.createElement("div");
      container.innerHTML = renderToStaticMarkup(
        <ProjectJsonLd project={project} locale={locale} labels={messages.nav} />,
      );
      const entity = JSON.parse(
        container.querySelector("script[type='application/ld+json']")!.textContent!,
      );

      if (entity["@type"] === "Product") {
        expect(entity).not.toHaveProperty("applicationCategory");
        expect(entity).not.toHaveProperty("operatingSystem");
      } else {
        expect(entity.applicationCategory).toEqual(expect.any(String));
        expect(entity.operatingSystem).toBe("Web");
      }
    }
  });
});

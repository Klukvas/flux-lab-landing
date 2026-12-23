import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getAllProjects } from "@/data/projects";
import { locales } from "@/i18n/config";
import en from "@/i18n/messages/en.json";
import uk from "@/i18n/messages/uk.json";
import { SITE_URL } from "@/lib/constants";
import { organizationReference } from "@/lib/structured-data";
import { ProjectJsonLd } from "./project-json-ld";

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

    // Exact fields also exclude release dates, offers and public app URLs for LifeSpan.
    expect(entity).toEqual({
      "@context": "https://schema.org",
      "@type": template ? "Product" : "SoftwareApplication",
      name: project.name,
      description,
      url,
      publisher: organizationReference,
    });
    expect(breadcrumbs["@type"]).toBe("BreadcrumbList");
    expect(breadcrumbs.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: messages.nav.home, item: home },
      { "@type": "ListItem", position: 2, name: messages.nav.projects, item: `${home}/projects` },
      { "@type": "ListItem", position: 3, name: project.name, item: url },
    ]);
  });
});

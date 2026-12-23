import { SITE_URL } from "@/lib/constants";
import { organizationReference } from "@/lib/structured-data";
import type { Project } from "@/types";
import { BreadcrumbJsonLd } from "./breadcrumb-json-ld";
import { JsonLdScript } from "./json-ld-script";

interface ProjectJsonLdProps {
  readonly project: Pick<Project, "slug" | "name" | "description" | "tags">;
  readonly locale: string;
  readonly labels: { readonly home: string; readonly projects: string };
}

export function ProjectJsonLd({ project, locale, labels }: ProjectJsonLdProps) {
  const path = `/projects/${project.slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@type": project.tags.includes("Template") ? "Product" : "SoftwareApplication",
    name: project.name,
    description: project.description,
    url: `${SITE_URL}/${locale}${path}`,
    publisher: organizationReference,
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

import { AutoFlowPricingSection } from "@/components/projects/autoflow-pricing/section";
import { getPricingCopy } from "@/components/projects/autoflow-pricing/copy";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getProjectBySlug, getProjectSlugs } from "@/data/projects";
import { localizeScreenshot } from "@/lib/localized-screenshot";
import { generatePageMetadata } from "@/lib/metadata";
import { locales } from "@/i18n/config";
import type {
  ProjectDesign,
  ProjectScreenshot,
  ProjectFeature,
  ProjectHighlight,
} from "@/types";
import { ProjectJsonLd } from "@/components/seo/project-json-ld";
import { ProjectHero } from "@/components/projects/project-hero";
import { ProjectOverview } from "@/components/projects/project-overview";
import { ProjectChallenge } from "@/components/projects/project-challenge";
import { ProjectFeatures } from "@/components/projects/project-features";
import { ProjectHighlights } from "@/components/projects/project-highlights";
import { ProjectCta } from "@/components/projects/project-cta";
import { ProjectShowcase } from "@/components/projects/project-showcase";
import { ProjectDesigns } from "@/components/projects/project-designs";
import {
  ProjectSectionNav,
  type SectionLink,
} from "@/components/projects/project-section-nav";

export async function generateStaticParams() {
  const slugs = getProjectSlugs();
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  const t = await getTranslations({ locale, namespace: "projects" });
  const tagline = tGet(t, `${slug}.tagline`, project.tagline);
  const description = tGet(t, `${slug}.description`, project.description);

  return generatePageMetadata({
    title: `${project.name} — ${tagline}`,
    description,
    path: `/projects/${slug}`,
    locale,
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function tGet(t: any, key: string, fallback: string): string {
  return t.has(key) ? t(key) : fallback;
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const t = await getTranslations("projects");
  const tNav = await getTranslations("nav");
  const p = slug;

  // Localize project text fields
  const tagline = tGet(t, `${p}.tagline`, project.tagline);
  const description = tGet(t, `${p}.description`, project.description);
  const overview = tGet(t, `${p}.overview`, project.overview);
  const challenge = tGet(t, `${p}.challenge`, project.challenge);
  const solution = tGet(t, `${p}.solution`, project.solution);
  const targetAudience = tGet(t, `${p}.targetAudience`, project.targetAudience);

  // Localize features
  const features: ProjectFeature[] = project.features.map((f, idx) => ({
    title: tGet(t, `${p}.features.${idx}.title`, f.title),
    description: tGet(t, `${p}.features.${idx}.description`, f.description),
    icon: f.icon,
  }));

  // Localize highlights
  const highlights: ProjectHighlight[] = project.highlights.map((h, idx) => ({
    label: tGet(t, `${p}.highlights.${idx}.label`, h.label),
    value: tGet(t, `${p}.highlights.${idx}.value`, h.value),
  }));

  // Localize screenshots
  const scrKey = `${p}Screenshots`;
  const localizedScreenshots: ProjectScreenshot[] = project.screenshots.map(
    (original, idx) => {
      const screenshot = localizeScreenshot(original, locale);
      const hasIt = t.has(`${scrKey}.${idx}` as Parameters<typeof t>[0]);
      if (!hasIt) return screenshot;

      const feats: string[] = [];
      for (let i = 0; i < screenshot.features.length; i++) {
        feats.push(
          tGet(t, `${scrKey}.${idx}.features.${i}`, screenshot.features[i]),
        );
      }

      return {
        ...screenshot,
        title: tGet(t, `${scrKey}.${idx}.title`, screenshot.title),
        description: tGet(
          t,
          `${scrKey}.${idx}.description`,
          screenshot.description,
        ),
        features: feats,
      };
    },
  );

  // Localize design concepts
  const designKey = `${p}Designs`;
  const localizedDesigns: ProjectDesign[] = (project.designs?.items ?? []).map(
    (design, idx) => ({
      src: design.src,
      name: tGet(t, `${designKey}.${idx}.name`, design.name),
      description: tGet(
        t,
        `${designKey}.${idx}.description`,
        design.description,
      ),
    }),
  );
  const designsIntro = tGet(
    t,
    `${p}.designsIntro`,
    project.designs?.intro ?? "",
  );

  // Build localized hero project
  const localizedProject = {
    ...project,
    tagline,
    description,
  };

  const projectJsonLd = (
    <ProjectJsonLd
      project={localizedProject}
      locale={locale}
      labels={{ home: tNav("home"), projects: tNav("projects") }}
    />
  );

  // Only sections that render get a link, in the order they appear on the page.
  const sections: SectionLink[] = [
    { id: "overview", label: t("overview") },
    ...(slug === "autoflow" ? [{ id: "pricing", label: getPricingCopy(locale).nav }] : []),
    ...(localizedScreenshots.length > 0
      ? [{ id: "screenshots", label: t("screenshots") }]
      : []),
    ...(localizedDesigns.length > 0
      ? [{ id: "designs", label: t("designs") }]
      : []),
    ...(challenge || solution
      ? [{ id: "challenge", label: t("challenge") }]
      : []),
    ...(features.length > 0 ? [{ id: "features", label: t("features") }] : []),
    ...(highlights.length > 0
      ? [{ id: "highlights", label: t("highlights") }]
      : []),
  ];

  if (project.status === "in-development") {
    return (
      <>
        {projectJsonLd}
        <ProjectHero
          project={localizedProject}
          visitSiteLabel={t("visitSite")}
          viewCodeLabel={t("viewCode")}
          usersLabel={t("users")}
          companiesLabel={t("companies")}
        />
        <ProjectCta
          title={t("getStarted")}
          description={description}
          buttonLabel={t("contactUs")}
        />
      </>
    );
  }

  return (
    <>
      {projectJsonLd}
      <ProjectHero
        project={localizedProject}
        visitSiteLabel={t("visitSite")}
        viewCodeLabel={t("viewCode")}
        usersLabel={t("users")}
        companiesLabel={t("companies")}
      />
      <ProjectSectionNav sections={sections} title={t("onThisPage")} />
      <ProjectOverview
        overview={overview}
        targetAudience={targetAudience}
        launchDate={project.launchDate}
        title={t("overview")}
        targetAudienceLabel={t("targetAudience")}
        launchedLabel={t("launched")}
      />
      {slug === "autoflow" && <AutoFlowPricingSection locale={locale} />}
      {localizedScreenshots.length > 0 && (
        <ProjectShowcase
          screenshots={localizedScreenshots}
          title={t("screenshots")}
          color={project.color}
          url={project.url}
        />
      )}
      {localizedDesigns.length > 0 && (
        <ProjectDesigns
          designs={localizedDesigns}
          title={t("designs")}
          intro={designsIntro}
          projectName={project.name}
          color={project.color}
        />
      )}
      {(challenge || solution) && (
        <ProjectChallenge
          challenge={challenge}
          solution={solution}
          challengeLabel={t("challenge")}
          solutionLabel={t("solution")}
        />
      )}
      {features.length > 0 && (
        <ProjectFeatures features={features} title={t("features")} />
      )}
      {highlights.length > 0 && (
        <ProjectHighlights highlights={highlights} title={t("highlights")} />
      )}
      <ProjectCta
        title={t("getStarted")}
        description={t("getStartedDesc")}
        buttonLabel={t("contactUs")}
      />
    </>
  );
}

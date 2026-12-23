import { useTranslations } from "next-intl";
import type { Project } from "@/types";
import { Container, Badge, buttonStyles } from "@/components/ui";

function formatStat(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K+`;
  return `${n}+`;
}

interface ProjectHeroProps {
  readonly project: Project;
  readonly visitSiteLabel: string;
  readonly viewCodeLabel: string;
  readonly usersLabel: string;
  readonly companiesLabel: string;
}

export function ProjectHero({
  project,
  visitSiteLabel,
  viewCodeLabel,
  usersLabel,
  companiesLabel,
}: ProjectHeroProps) {
  const t = useTranslations("projects.status");
  const statusVariant = {
    active: "success" as const,
    beta: "warning" as const,
    "coming-soon": "default" as const,
    "in-development": "default" as const,
    archived: "default" as const,
  };

  return (
    <section className="relative py-12 sm:py-16">
      <div className="absolute inset-0 -z-10 grid-bg opacity-40 dark:opacity-15" />
      <div className="absolute inset-0 -z-10 glow" />
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <div className="rise-in flex flex-wrap items-center justify-center gap-3">
            <span className="flex h-10 max-w-10 flex-[1_1_2.375rem] items-center justify-center rounded-xl border border-gray-200 text-sm font-bold text-foreground dark:border-gray-800">
              {project.icon}
            </span>
            <h1 className="gradient-text min-w-0 text-3xl font-bold [overflow-wrap:anywhere] sm:text-4xl">
              {project.name}
            </h1>
            <Badge variant={statusVariant[project.status]}>
              {t(project.status)}
            </Badge>
          </div>
          <p className="rise-in mt-2 text-lg text-gray-500 [--rise-delay:80ms] dark:text-gray-300">
            {project.tagline}
          </p>
          <p className="rise-in mt-4 text-sm text-gray-500 [--rise-delay:160ms] dark:text-gray-300">
            {project.description}
          </p>

          <div className="rise-in mt-6 flex flex-wrap items-center justify-center gap-4 [--rise-delay:240ms]">
            {project.stats && (
              <>
                <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 dark:border-gray-800">
                  <span className="text-lg font-bold text-foreground">
                    {formatStat(project.stats.users)}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-300">
                    {usersLabel}
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 dark:border-gray-800">
                  <span className="text-lg font-bold text-foreground">
                    {formatStat(project.stats.companies)}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-300">
                    {companiesLabel}
                  </span>
                </div>
              </>
            )}
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles({
                  className: "dark:bg-brand-dark dark:hover:bg-brand-dim",
                })}
              >
                {visitSiteLabel}
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles({ variant: "outline" })}
              >
                {viewCodeLabel}
              </a>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

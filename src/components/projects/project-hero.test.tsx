import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getProjectBySlug } from "@/data/projects";
import type { Project } from "@/types";
import { ProjectHero } from "./project-hero";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

function renderHero(slug: string, overrides: Partial<Project> = {}) {
  const project = { ...getProjectBySlug(slug)!, ...overrides };
  render(
    <ProjectHero
      project={project}
      visitSiteLabel="Visit Site"
      viewCodeLabel="View Code"
      usersLabel="Users"
      companiesLabel="Companies"
    />,
  );
  return project;
}

describe("ProjectHero", () => {
  it("renders Visit Site as a single keyboard stop", () => {
    const project = renderHero("jobber");
    const link = screen.getByRole("link", { name: "Visit Site" });

    expect(link).toHaveAttribute("href", project.url);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveClass("dark:bg-brand-dark");
    expect(link.tabIndex).toBe(0);
    expect(link.querySelector("button, a[href], [tabindex]")).toBeNull();
  });

  it("renders View Code as one outline link with no button inside", () => {
    const github = "https://github.com/example/repo";
    renderHero("jobber", { github });
    const link = screen.getByRole("link", { name: "View Code" });

    expect(link).toHaveAttribute("href", github);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link.querySelector("button, a[href], [tabindex]")).toBeNull();
    expect(screen.queryByRole("button", { name: "View Code" })).toBeNull();
    expect(link).toHaveClass("border-gray-300");
  });

  it.each(["receiptmaster", "lifespan"])(
    "lets the icon shrink before the %s status wraps",
    (slug) => {
      const project = renderHero(slug);
      const heading = screen.getByRole("heading", { name: project.name });

      expect(heading.parentElement).toHaveClass("flex-wrap");
      expect(heading.previousElementSibling).toHaveClass(
        "flex-[1_1_2.375rem]",
        "max-w-10",
      );
    },
  );

  it("dims the grid behind the hero text in dark mode", () => {
    const project = renderHero("jobber");
    const hero = screen.getByText(project.description).closest("section");

    expect(hero?.querySelector(".grid-bg")).toHaveClass(
      "opacity-40",
      "dark:opacity-15",
    );
  });

  it("uses gray-300 in dark mode for both statistics labels", () => {
    renderHero("jobber");

    for (const label of ["Users", "Companies"]) {
      expect(screen.getByText(label)).toHaveClass("text-gray-500", "dark:text-gray-300");
    }
  });

  it("uses gray-300 in dark mode for the tagline and description", () => {
    const project = renderHero("lifespan");

    for (const text of [project.tagline, project.description]) {
      expect(screen.getByText(text)).toHaveClass("text-gray-500", "dark:text-gray-300");
    }
  });
});

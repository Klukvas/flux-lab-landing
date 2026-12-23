import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getProjectBySlug } from "@/data/projects";
import { ProjectHero } from "./project-hero";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

function renderHero(slug: string) {
  const project = getProjectBySlug(slug)!;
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

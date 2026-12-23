import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CarouselSlide, ProjectCarousel } from "./project-carousel";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: { page: number }) =>
    values ? `${key} ${values.page}` : key,
}));

// jsdom has no layout, so give the scroller two pages' worth of width.
const layout = { clientWidth: 300, scrollWidth: 600 };

describe("ProjectCarousel dots", () => {
  beforeEach(() => {
    for (const [key, value] of Object.entries(layout)) {
      vi.spyOn(HTMLElement.prototype, key as keyof typeof layout, "get").mockReturnValue(value);
    }
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private readonly callback: () => void) {}
        observe() {
          this.callback();
        }
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("draws inactive dots in gray-400 so they meet 3:1 in both themes", () => {
    render(
      <ProjectCarousel>
        <CarouselSlide>One</CarouselSlide>
        <CarouselSlide>Two</CarouselSlide>
      </ProjectCarousel>,
    );

    const active = screen.getByRole("button", { name: "page 1" });
    const inactive = screen.getByRole("button", { name: "page 2" });

    expect(active).toHaveAttribute("aria-current", "true");
    expect(active).toHaveClass("bg-brand");
    expect(inactive).not.toHaveAttribute("aria-current");
    expect(inactive).toHaveClass("bg-gray-400", "dark:bg-gray-400");
    expect(inactive).not.toHaveClass("bg-gray-200", "dark:bg-gray-600");
  });

  it("gives every dot a 24px hit area without overlapping its neighbours", () => {
    render(
      <ProjectCarousel>
        <CarouselSlide>One</CarouselSlide>
        <CarouselSlide>Two</CarouselSlide>
      </ProjectCarousel>,
    );

    const dots = [
      screen.getByRole("button", { name: "page 1" }),
      screen.getByRole("button", { name: "page 2" }),
    ];

    for (const dot of dots) {
      expect(dot).toHaveClass("relative", "after:absolute", "after:-inset-2");
    }
    expect(dots[0].closest("ol")).toHaveClass("gap-4");
  });
});

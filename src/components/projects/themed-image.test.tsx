import { NextIntlClientProvider } from "next-intl";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { projects } from "@/data/projects";
import messages from "@/i18n/messages/en.json";
import { ProjectShowcase } from "./project-showcase";
import { ThemedImage } from "./themed-image";

function renderImage(preload: boolean, srcDark?: string) {
  const html = renderToStaticMarkup(
    <ThemedImage
      src="/light.png"
      srcDark={srcDark}
      alt="Preview"
      sizes="682px"
      preload={preload}
    />,
  );
  const page = document.createElement("div");
  page.innerHTML = html;
  return page;
}

describe("ThemedImage", () => {
  it("preloads the responsive single source only when requested", () => {
    const first = renderImage(true);
    const link = first.querySelector('link[rel="preload"][as="image"]');
    expect(link?.getAttribute("imagesizes")).toBe("682px");
    expect(link?.getAttribute("imagesrcset")).toBe(first.querySelectorAll("img")[0].srcset);
    expect(first.querySelectorAll("img")[0]).not.toHaveAttribute("loading", "lazy");

    const later = renderImage(false);
    expect(later.querySelector("link")).toBeNull();
    expect(later.querySelectorAll("img")[0]).toHaveAttribute("loading", "lazy");
  });

  it("lets CSS select between lazy variants without preloading either", () => {
    const page = renderImage(true, "/dark.png");
    expect(page.querySelector("link")).toBeNull();
    expect(page.querySelectorAll("img")).toHaveLength(2);
    expect(page.querySelectorAll("img")[0]).toHaveClass("dark:hidden");
    expect(page.querySelectorAll("img")[1]).toHaveClass("hidden", "dark:block");
    for (const image of Array.from(page.querySelectorAll("img"))) {
      expect(image).toHaveAttribute("loading", "lazy");
      expect(image).toHaveAttribute("sizes", "682px");
    }
  });
});

describe("ProjectShowcase slide numbers", () => {
  it.each(projects)("uses the higher-contrast foreground for $slug", ({ slug, color }) => {
    const page = document.createElement("div");
    page.innerHTML = renderToStaticMarkup(
      <NextIntlClientProvider locale="en" messages={messages}>
        <ProjectShowcase
          title="Screenshots"
          color={color}
          screenshots={[
            { src: "/preview.png", title: "Preview", description: "", features: [] },
          ]}
        />
      </NextIntlClientProvider>,
    );
    const badge = page.querySelector("article h3")?.previousElementSibling;
    expect(badge).toHaveTextContent("1");
    const lightText = slug === "autoflow" || slug === "receiptmaster";
    expect(badge).toHaveClass(lightText ? "text-white" : "text-black");
  });
});

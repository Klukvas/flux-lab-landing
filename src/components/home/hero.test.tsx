import { within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { getLiveProjects } from "@/data/projects";
import en from "@/i18n/messages/en.json";
import uk from "@/i18n/messages/uk.json";
import { FOUNDED_YEAR, STATS } from "@/lib/constants";
import { formatNumber } from "@/lib/utils";
import { Hero } from "./hero";

vi.mock("@/i18n/navigation", () => ({
  Link: (props: ComponentProps<"a">) => <a {...props} />,
}));

const locales = [
  {
    locale: "en", messages: en,
    title: "We build web and mobile products for startups and businesses",
    price: "Simple landing page estimates from $200",
  },
  {
    locale: "uk", messages: uk,
    title: "Розробляємо вебпродукти й мобільні застосунки для стартапів і бізнесу",
    price: "Простий лендінг — орієнтовно від 200 $",
  },
];

describe.each(locales)("Hero ($locale)", ({ locale, messages, title, price }) => {
  function renderHero() {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(
      <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
        <Hero productCount={getLiveProjects().length} />
      </NextIntlClientProvider>,
    );
    return within(container);
  }

  it("renders a single static offer and scoped estimate before hydration", () => {
    const hero = renderHero();
    expect(hero.getByRole("heading", { level: 1 })).toHaveTextContent(title);
    expect(hero.getByText(price)).toBeTruthy();
  });

  it("passes the estimator and catalog destinations to the localized Link", () => {
    const hero = renderHero();
    const { cta, secondaryCta } = messages.home.hero;
    expect(hero.getByRole("link", { name: cta })).toHaveAttribute(
      "href", "/services#estimate",
    );
    expect(hero.getByRole("link", { name: secondaryCta })).toHaveAttribute(
      "href", "/projects",
    );
  });

  it("separates adoption figures from the exact live count and founding year", () => {
    const hero = renderHero();
    const metrics = hero.getAllByRole("listitem");
    expect(metrics[0]).toHaveTextContent(formatNumber(STATS.users));
    expect(metrics[1]).toHaveTextContent(formatNumber(STATS.companies));
    expect(metrics[2].firstElementChild?.textContent).toBe(String(getLiveProjects().length));
    expect(metrics[3].firstElementChild?.textContent).toBe(String(FOUNDED_YEAR));
  });
});

import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import { PROJECT_TYPES } from "@/data/pricing";
import { getAllProjects } from "@/data/projects";
import { timelineEvents } from "@/data/team";
import { FOUNDED_YEAR } from "@/lib/constants";
import en from "./messages/en.json";
import uk from "./messages/uk.json";

describe("live product copy", () => {
  it.each([
    ["en", 1, "1 live product"],
    ["en", 6, "6 live products"],
    ["uk", 1, "1 активний продукт"],
    ["uk", 2, "2 активні продукти"],
    ["uk", 6, "6 активних продуктів"],
    ["uk", 11, "11 активних продуктів"],
    ["uk", 21, "21 активний продукт"],
  ] as const)("uses the correct %s form for %i", (locale, count, expected) => {
    const t = createTranslator({ locale, messages: locale === "uk" ? uk : en });
    for (const key of ["home.featuredProjects.subtitle", "home.whyUs.productBuildersDesc"] as const) {
      expect(t(key, { count })).toContain(expected);
      expect(t(key, { count })).not.toContain("SaaS");
    }
  });
});

describe.each([["en", en], ["uk", uk]] as const)("%s messages", (locale, messages) => {
  it("provides a matching name for each possible minimum-price selection", () => {
    for (const type of PROJECT_TYPES) {
      expect(messages.home.hero.types[type]).toBeTruthy();
    }
  });

  it("covers every portfolio tag", () => {
    const tags: Record<string, string> = messages.projects.tags;
    for (const project of getAllProjects()) {
      for (const tag of project.tags) {
        expect(tags[tag], tag).toBeTruthy();
        if (locale === "uk" && tag !== "SaaS") {
          expect(tags[tag]).toMatch(/[а-яіїєґ]/i);
        }
      }
    }
  });

  it("keeps the team's earlier collaboration separate from the founding", () => {
    const t = createTranslator({ locale, messages: { timeline: messages.about.timeline } });
    const founding = timelineEvents.filter((event) => event.titleKey === "timeline.founded.title");
    expect(founding).toHaveLength(1);
    expect(founding[0].year).toBe(FOUNDED_YEAR);
    expect(timelineEvents[0].year).toBeLessThan(FOUNDED_YEAR);
    for (const event of timelineEvents) {
      const title = event.titleKey as Parameters<typeof t>[0];
      const description = event.descriptionKey as Parameters<typeof t>[0];
      expect(t.has(title)).toBe(true);
      expect(t.has(description)).toBe(true);
      expect(t(description)).not.toMatch(/Market|LifeSpan/);
    }
  });
});

describe("Ukrainian interface", () => {
  it("uses localized controls, contact information and diagram labels", () => {
    expect(uk.contact.info.city).toBe("Київ, Україна");
    expect(uk.nav.home).toBe("Головна");
    expect(uk.nav.openMenu).toBe("Відкрити меню");
    expect(uk.nav.closeMenu).toBe("Закрити меню");
    expect(uk.nav.scrollToTop).toBe("Прокрутити вгору");
    expect(uk.nav.switchLanguage.en).toContain("англійську");
    for (const label of Object.values(uk.home.capabilities.diagram)) {
      expect(label).toMatch(/[а-яіїєґ]/i);
    }
  });

  it("uses sentence case in navigation, headings, forms and calls to action", () => {
    expect(uk.home.hero.secondaryCta).toBe("Наші роботи");
    expect(uk.services.engagement.title).toBe("Моделі співпраці");
    expect(uk.services.faq.title).toBe("Часті запитання");
    expect(uk.about.title).toBe("Про нас");
    expect(uk.contact.form.name).toBe("Ваше ім'я");
    expect(uk.careers.form.submit).toBe("Надіслати заявку");
    expect(JSON.stringify(uk.home)).not.toMatch(/Без передач/i);
  });
});

describe("support widget copy", () => {
  function flatten(tree: object, prefix = ""): Record<string, unknown> {
    return Object.fromEntries(
      Object.entries(tree).flatMap(([key, value]) =>
        typeof value === "object" && value !== null
          ? Object.entries(flatten(value, `${prefix}${key}.`))
          : [[`${prefix}${key}`, value]],
      ),
    );
  }

  it("has the same non-empty keys in English and Ukrainian", () => {
    const enSupport = flatten(en.support);
    const ukSupport = flatten(uk.support);
    expect(Object.keys(ukSupport).sort()).toEqual(Object.keys(enSupport).sort());
    for (const value of [...Object.values(enSupport), ...Object.values(ukSupport)]) {
      expect(typeof value === "string" && value.trim().length > 0).toBe(true);
    }
  });
});

import { createTranslator } from "next-intl";
import { Children, isValidElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import ServicesPage from "@/app/[locale]/services/page";
import { FaqJsonLd } from "@/components/seo/faq-json-ld";
import en from "@/i18n/messages/en.json";
import uk from "@/i18n/messages/uk.json";
import { FAQ } from "./faq";

const request = vi.hoisted(() => ({ locale: "en" }));

vi.mock("@/i18n/navigation", () => ({ Link: "a" }));

vi.mock("next-intl/server", () => ({
  setRequestLocale: (locale: string) => {
    request.locale = locale;
  },
  getTranslations: async (namespace: "services" | "services.faq" | "nav") => {
    const { locale } = request;
    const messages = locale === "uk" ? uk : en;
    return createTranslator({
      locale,
      messages: namespace === "services.faq" ? messages.services.faq : messages[namespace],
    });
  },
}));

async function renderFaq(locale: string) {
  const page = await ServicesPage({ params: Promise.resolve({ locale }) });
  const children = Children.toArray(page.props.children);
  const faq = children.find((child) => isValidElement(child) && child.type === FAQ);
  const schema = children.find((child) => isValidElement(child) && child.type === FaqJsonLd);
  if (
    !isValidElement<ComponentProps<typeof FAQ>>(faq) ||
    !isValidElement<ComponentProps<typeof FaqJsonLd>>(schema)
  ) {
    throw new Error("Missing services FAQ or structured data");
  }
  expect(faq.props.items).toBe(schema.props.items);

  const container = document.createElement("div");
  container.innerHTML =
    renderToStaticMarkup(await FAQ(faq.props)) + renderToStaticMarkup(schema);
  const items = Array.from(container.querySelectorAll("details"), (row) => ({
    question: row.querySelector("summary")?.firstChild?.textContent,
    answer: row.querySelector("div")?.textContent,
  }));
  const script = container.querySelector('script[type="application/ld+json"]');
  const json = JSON.parse(script?.textContent ?? "");
  return { items, json };
}

describe.each(["en", "uk"])("Services FAQ (%s)", (locale) => {
  it("renders the same seven questions and answers in the page and JSON-LD", async () => {
    const { items, json } = await renderFaq(locale);
    expect(items).toHaveLength(7);
    expect(new Set(items.map((item) => item.question)).size).toBe(7);
    expect(json["@type"]).toBe("FAQPage");
    expect(json.mainEntity).toEqual(items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })));
  });

  it("qualifies the example estimate and locates the remote team", async () => {
    const { items } = await renderFaq(locale);
    const isUk = locale === "uk";
    expect(items[5].question).toBe(isUk ? "Скільки коштує MVP?" : "How much does an MVP cost?");
    expect(items[5].answer).toMatch(isUk ? /800\s*\$–1\s?900\s*\$/ : /\$800–\$1,900/);
    expect(items[5].answer).toContain(isUk ? "після узгодження" : "confirm the scope");
    expect(items[6].question).toBe(isUk ? "Де ви розташовані?" : "Where are you located?");
    expect(items[6].answer).toMatch(isUk ? /Києві.*України.*Дистанційно.*світу/ : /Kyiv, Ukraine.*remotely.*worldwide/);
  });
});

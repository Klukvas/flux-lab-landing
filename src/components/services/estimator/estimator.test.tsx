import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import {
  PROJECT_ADDONS,
  PROJECT_PACES,
  PROJECT_SIZES,
  PROJECT_TYPES,
} from "@/data/pricing";
import en from "@/i18n/messages/en.json";
import uk from "@/i18n/messages/uk.json";
import { Estimator } from "./estimator";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...props }: { href: { pathname: string; query: Record<string, string> }; children: React.ReactNode }) => (
    <a href={`${href.pathname}?${new URLSearchParams(href.query)}`} {...props}>
      {children}
    </a>
  ),
}));

const copy = en.services.estimator;

function renderEstimator() {
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <Estimator />
    </NextIntlClientProvider>,
  );
}

function headline(): string {
  return screen.getByText(/\$[\d,]+ – \$[\d,]+/).textContent ?? "";
}

describe("Estimator", () => {
  it("has copy in both languages for every option", () => {
    for (const messages of [en, uk]) {
      const estimator = messages.services.estimator;
      for (const type of PROJECT_TYPES) expect(estimator.types[type].title, type).toBeTruthy();
      for (const size of PROJECT_SIZES) expect(estimator.sizes[size].title, size).toBeTruthy();
      for (const addon of PROJECT_ADDONS) expect(estimator.addons[addon].title, addon).toBeTruthy();
      for (const pace of PROJECT_PACES) expect(estimator.paces[pace].title, pace).toBeTruthy();
    }
  });

  it("updates the price range when a choice changes", () => {
    renderEstimator();
    const before = headline();

    fireEvent.click(screen.getByRole("radio", { name: new RegExp(copy.sizes.l.title) }));

    expect(headline()).not.toBe(before);
  });

  it("carries the choices, not the prices, to the contact page", () => {
    renderEstimator();
    fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(copy.addons.ai.title) }));

    const href = screen.getByRole("link", { name: copy.cta }).getAttribute("href") ?? "";
    const params = new URLSearchParams(href.split("?")[1]);

    expect(href.startsWith("/contact?")).toBe(true);
    expect(params.get("addons")).toBe("ai");
    expect(href).not.toMatch(/\$|cost|price/);
  });

  it("switches to team mode and back without losing choices", () => {
    renderEstimator();
    fireEvent.click(screen.getByRole("radio", { name: new RegExp(copy.types.webApp.title) }));

    fireEvent.click(screen.getByRole("radio", { name: copy.modes.team }));
    expect(screen.getByText(/\/ month/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: copy.modes.project }));
    expect(screen.getByRole("radio", { name: new RegExp(copy.types.webApp.title) })).toBeChecked();
  });
});

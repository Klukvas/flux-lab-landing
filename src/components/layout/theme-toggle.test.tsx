import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/i18n/messages/en.json";
import uk from "@/i18n/messages/uk.json";
import { ThemeToggle } from "./theme-toggle";

const themeState = vi.hoisted(() => ({
  theme: "system",
  resolvedTheme: "dark",
  setTheme: vi.fn(),
}));

vi.mock("next-themes", () => ({ useTheme: () => themeState }));

function toggle(locale: "en" | "uk") {
  return (
    <NextIntlClientProvider locale={locale} messages={locale === "uk" ? uk : en}>
      <ThemeToggle />
    </NextIntlClientProvider>
  );
}

describe("ThemeToggle", () => {
  beforeEach(() => {
    themeState.setTheme.mockClear();
  });

  it("offers light mode when the system setting makes the page dark", () => {
    themeState.resolvedTheme = "dark";
    render(toggle("en"));

    fireEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));

    expect(themeState.setTheme).toHaveBeenCalledWith("light");
  });

  it("offers dark mode when the system setting makes the page light", () => {
    themeState.resolvedTheme = "light";
    render(toggle("en"));

    fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));

    expect(themeState.setTheme).toHaveBeenCalledWith("dark");
  });

  it("localizes the placeholder button before hydration", () => {
    expect(renderToStaticMarkup(toggle("uk"))).toContain('aria-label="Змінити тему"');
  });

  it.each([
    ["dark", "Увімкнути світлу тему"],
    ["light", "Увімкнути темну тему"],
  ])("labels the Ukrainian switch from %s mode", (theme, name) => {
    themeState.resolvedTheme = theme;
    render(toggle("uk"));
    expect(screen.getByRole("button", { name })).toBeInTheDocument();
  });
});

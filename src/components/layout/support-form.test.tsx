import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import en from "@/i18n/messages/en.json";
import uk from "@/i18n/messages/uk.json";
import { SupportForm } from "./support-form";

const FIELDS = ["email", "subject", "message"] as const;

function renderForm(locale: "en" | "uk", errors: Record<string, string> = {}) {
  const messages = locale === "uk" ? uk : en;
  render(
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
      <SupportForm status="idle" errors={errors} onSubmit={() => {}} />
    </NextIntlClientProvider>,
  );
  return messages.support;
}

describe.each(["en", "uk"] as const)("SupportForm (%s)", (locale) => {
  it("gives every field a visible label instead of an aria-label", () => {
    const copy = renderForm(locale);
    for (const name of FIELDS) {
      const field = screen.getByLabelText(copy[name]);
      expect(field).toHaveAttribute("id", `support-${name}`);
      expect(field).toHaveAccessibleName(copy[name]);
      expect(field).not.toHaveAttribute("aria-label");
      expect(screen.getByText(copy[name]).tagName).toBe("LABEL");
    }
  });

  it("uses a placeholder only as an example on the message field", () => {
    const copy = renderForm(locale);
    expect(screen.getByLabelText(copy.email)).not.toHaveAttribute("placeholder");
    expect(screen.getByLabelText(copy.subject)).not.toHaveAttribute("placeholder");
    expect(screen.getByLabelText(copy.message)).toHaveAttribute("placeholder", copy.messageHint);
  });

  it("links each error to its field", () => {
    const errors = { email: "Bad email", subject: "Short subject", message: "Short message" };
    const copy = renderForm(locale, errors);
    for (const name of FIELDS) {
      const field = screen.getByLabelText(copy[name]);
      expect(field).toHaveAttribute("aria-invalid", "true");
      expect(field).toHaveAttribute("aria-describedby", `support-${name}-error`);
      expect(field).toHaveAccessibleDescription(errors[name]);
    }
  });
});

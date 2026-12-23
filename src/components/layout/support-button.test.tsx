import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import en from "@/i18n/messages/en.json";
import uk from "@/i18n/messages/uk.json";
import { SupportButton } from "./support-button";

function renderWidget(locale: "en" | "uk") {
  const messages = locale === "uk" ? uk : en;
  render(
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
      <SupportButton />
    </NextIntlClientProvider>,
  );
  const copy = messages.support;
  return {
    copy,
    field: (name: "email" | "subject" | "message") =>
      screen.getByLabelText(copy[name]),
    // Submitting the form directly skips the browser's own required/email checks, so the
    // schema's messages are what the visitor sees.
    submit: () => {
      const form = screen.getByLabelText(copy.email).closest("form");
      if (!form) throw new Error("support form not rendered");
      fireEvent.submit(form);
    },
  };
}

describe("SupportButton validation", () => {
  it("shows Ukrainian errors on an empty submission", () => {
    const { field, submit } = renderWidget("uk");
    submit();
    const expected = {
      email: "Введіть коректну адресу електронної пошти.",
      subject: "Введіть щонайменше 3 символи.",
      message: "Введіть щонайменше 10 символів.",
    };
    for (const name of Object.keys(expected) as (keyof typeof expected)[]) {
      expect(field(name)).toHaveAttribute("aria-invalid", "true");
      expect(field(name)).toHaveAccessibleDescription(expected[name]);
    }
  });

  it("shows Ukrainian errors when the visitor presses submit on an empty form", () => {
    const { copy, field } = renderWidget("uk");
    const form = field("email").closest("form");
    // Without noValidate the browser blocks the submit with its own untranslated bubble.
    expect(form).toHaveAttribute("novalidate");
    fireEvent.click(
      screen.getByRole("button", { name: copy.submit, hidden: true }),
    );
    expect(field("email")).toHaveAccessibleDescription(
      "Введіть коректну адресу електронної пошти.",
    );
    expect(field("subject")).toHaveAccessibleDescription(
      "Введіть щонайменше 3 символи.",
    );
    expect(field("message")).toHaveAccessibleDescription(
      "Введіть щонайменше 10 символів.",
    );
  });

  it("moves focus to the first invalid field after an empty submit", () => {
    const { copy } = renderWidget("en");
    fireEvent.click(screen.getByRole("button", { name: copy.aria }));
    const send = screen.getByRole("button", { name: copy.submit });
    send.focus();
    fireEvent.click(send);
    expect(document.activeElement).toBe(
      document.getElementById("support-email"),
    );
  });

  it("localizes the maximum length", () => {
    const { field, submit } = renderWidget("uk");
    fireEvent.change(field("subject"), { target: { value: "а".repeat(201) } });
    submit();
    expect(field("subject")).toHaveAccessibleDescription(
      "Введіть не більше ніж 200 символів.",
    );
  });

  it("uses the English catalog on the English widget", () => {
    const { field, submit } = renderWidget("en");
    submit();
    expect(field("email")).toHaveAccessibleDescription(
      "Please enter a valid email address.",
    );
    expect(field("subject")).toHaveAccessibleDescription(
      "Enter at least 3 characters.",
    );
  });

  it("scrolls inside the panel instead of clipping on short viewports", () => {
    renderWidget("en");
    const panel = screen.getByRole("dialog", { hidden: true });
    expect(panel).toHaveClass(
      "max-h-[calc(100dvh-7rem)]",
      "overflow-y-auto",
      "overscroll-contain",
    );
  });
});

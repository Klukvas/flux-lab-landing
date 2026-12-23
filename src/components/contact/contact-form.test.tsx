import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import en from "@/i18n/messages/en.json";
import uk from "@/i18n/messages/uk.json";
import { ContactForm } from "./contact-form";

function renderForm(locale: "uk" | "en") {
  const messages = locale === "uk" ? uk : en;
  render(
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
      <ContactForm />
    </NextIntlClientProvider>,
  );
  return screen.getByRole("button", { name: messages.contact.form.submit });
}

describe("ContactForm validation", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows Ukrainian length and email errors on an empty submission", () => {
    const submit = renderForm("uk");
    submit.focus();
    fireEvent.click(submit);
    const expected = {
      name: "Введіть щонайменше 2 символи.",
      email: "Введіть коректну адресу електронної пошти.",
      subject: "Введіть щонайменше 3 символи.",
      message: "Введіть щонайменше 10 символів.",
    };
    for (const key of Object.keys(expected) as (keyof typeof expected)[]) {
      const field = screen.getByLabelText(uk.contact.form[key]);
      expect(field).toHaveAttribute("aria-invalid", "true");
      expect(field).toHaveAttribute("aria-describedby", screen.getByText(expected[key]).id);
      expect(field).toHaveAccessibleDescription(expected[key]);
    }

    const name = screen.getByLabelText(uk.contact.form.name);
    expect(name).toHaveFocus();
    fireEvent.change(name, { target: { value: "Олена" } });
    submit.focus();
    fireEvent.click(submit);
    expect(name).toHaveAttribute("aria-invalid", "false");
    expect(name).not.toHaveAttribute("aria-describedby");
    expect(screen.getByLabelText(uk.contact.form.email)).toHaveFocus();
  });

  it("announces a failed request in the current locale", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    const submit = renderForm("uk");
    const labels = uk.contact.form;
    for (const [label, value] of [
      [labels.name, "Олена"],
      [labels.email, "olena@example.com"],
      [labels.subject, "Проєкт"],
      [labels.message, "Потрібна консультація"],
    ]) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
    fireEvent.click(submit);
    expect(await screen.findByRole("alert")).toHaveTextContent(labels.error);
  });

  it("localizes maximum lengths and malformed email addresses", () => {
    const submit = renderForm("uk");
    fireEvent.change(screen.getByLabelText(uk.contact.form.name), {
      target: { value: "а".repeat(101) },
    });
    fireEvent.change(screen.getByLabelText(uk.contact.form.email), {
      target: { value: "abc@" },
    });
    fireEvent.click(submit);
    expect(screen.getByText("Введіть не більше ніж 100 символів.")).toBeInTheDocument();
    expect(screen.getByText("Введіть коректну адресу електронної пошти.")).toBeInTheDocument();
  });

  it("uses the English catalog on the English form", () => {
    fireEvent.click(renderForm("en"));
    expect(screen.getByText("Enter at least 2 characters.")).toBeInTheDocument();
    expect(screen.getByText("Please enter a valid email address.")).toBeInTheDocument();
  });
});

import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import messages from "@/i18n/messages/en.json";
import uk from "@/i18n/messages/uk.json";
import { MAX_FILE_SIZE } from "@/lib/validation";
import { ApplicationForm } from "./application-form";

const consentLabel = messages.careers.form.marketingConsent;

function renderConsentCheckbox(): HTMLInputElement {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <ApplicationForm />
    </NextIntlClientProvider>,
  );
  return screen.getByRole("checkbox", { name: consentLabel });
}

function submittedConsent(checkbox: HTMLInputElement) {
  if (!checkbox.form) {
    throw new Error("The consent checkbox is not inside the form");
  }
  return new FormData(checkbox.form).get("marketingConsent");
}

describe("ApplicationForm", () => {
  it("offers the mailing list as an unticked, optional checkbox", () => {
    const consent = renderConsentCheckbox();

    expect(consent).not.toBeChecked();
    expect(consent).not.toBeRequired();
  });

  // The API route treats only the exact value "yes" as consent.
  it("submits consent only once the applicant ticks the box", () => {
    const consent = renderConsentCheckbox();
    expect(submittedConsent(consent)).toBeNull();

    fireEvent.click(consent);

    expect(submittedConsent(consent)).toBe("yes");
  });
});

function resumeOfSize(size: number): File {
  return new File([new Uint8Array(size)], "cv.pdf", {
    type: "application/pdf",
  });
}

// jsdom cannot put a file into a file input, so the form's FormData gets the
// resume through a spy on `get`.
function submitApplication(locale: "en" | "uk", resume: File) {
  const catalog = locale === "uk" ? uk : messages;
  const labels = catalog.careers.form;
  render(
    <NextIntlClientProvider locale={locale} messages={catalog} timeZone="UTC">
      <ApplicationForm />
    </NextIntlClientProvider>,
  );
  for (const [label, value] of [
    [labels.name, "Olena Koval"],
    [labels.email, "olena@example.com"],
    [labels.position, "Frontend Developer"],
    [labels.message, "I would love to join the team."],
  ]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  const originalGet = FormData.prototype.get;
  vi.spyOn(FormData.prototype, "get").mockImplementation(function (
    this: FormData,
    name: string,
  ) {
    return name === "resume" ? resume : originalGet.call(this, name);
  });
  const form = screen.getByRole("button", { name: labels.submit }).closest("form");
  if (!form) {
    throw new Error("The submit button is not inside the form");
  }
  // Submitting the form directly skips jsdom's check of the empty required file input.
  fireEvent.submit(form);
  return labels;
}

describe("ApplicationForm resume size", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([
    ["en", "File must be under 10 MB"],
    ["uk", "Розмір файлу не може перевищувати 10 МБ"],
  ] as const)("rejects an oversized resume before sending it (%s)", (locale, text) => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const labels = submitApplication(locale, resumeOfSize(MAX_FILE_SIZE + 1));

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(text);
    const resumeInput = screen.getByLabelText(labels.resume);
    expect(resumeInput).toHaveAttribute("aria-invalid", "true");
    expect(resumeInput).toHaveAttribute("aria-describedby", alert.id);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows the size message in Ukrainian when the server answers 413", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 413 }),
    );

    const labels = submitApplication("uk", resumeOfSize(1024));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Розмір файлу не може перевищувати 10 МБ",
    );
    expect(screen.getByRole("button", { name: labels.submit })).toBeEnabled();
    expect(screen.getByLabelText(labels.name)).toHaveValue("Olena Koval");
    expect(screen.queryByText(labels.error)).not.toBeInTheDocument();
  });

  it("keeps the general error for other failed requests", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 500 }),
    );

    const labels = submitApplication("en", resumeOfSize(1024));

    expect(await screen.findByText(labels.error)).toBeInTheDocument();
    expect(screen.queryByText("File must be under 10 MB")).not.toBeInTheDocument();
  });
});

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from "./input";
import { Textarea } from "./textarea";

const fields = [
  ["Input", Input],
  ["Textarea", Textarea],
] as const;

describe.each(fields)("%s", (_, Field) => {
  it("shows an error in the error colour and links it to the field", () => {
    render(<Field id="email" label="Email" error="Enter an email" />);
    const field = screen.getByLabelText("Email");
    const message = screen.getByText("Enter an email");

    expect(field).toHaveClass("border-error", "focus:ring-error");
    expect(field).not.toHaveClass("border-border-input");
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(message).toHaveClass("text-error");
    expect(message).toHaveAttribute("id", "email-error");
    expect(field).toHaveAccessibleDescription("Enter an email");
  });

  it("links the error even when the field has no id", () => {
    render(<Field label="Name" error="Enter a name" aria-describedby="hint" />);
    const field = screen.getByLabelText("Name");
    const message = screen.getByText("Enter a name");

    expect(field.getAttribute("aria-describedby")?.split(" ")).toEqual([
      "hint",
      message.id,
    ]);
  });

  it("uses the error border when the caller marks the field invalid", () => {
    render(<Field id="subject" label="Subject" aria-invalid aria-describedby="subject-error" />);
    const field = screen.getByLabelText("Subject");

    expect(field).toHaveClass("border-error");
    expect(field).not.toHaveClass("border-border-input");
    expect(field).toHaveAttribute("aria-describedby", "subject-error");
  });

  it("uses the shared 3:1 input border on a valid field", () => {
    render(<Field id="name" label="Name" aria-invalid={false} />);
    const field = screen.getByLabelText("Name");

    expect(field).toHaveClass("border-border-input", "focus:border-foreground", "focus:ring-foreground");
    expect(field).not.toHaveClass("border-gray-300", "dark:border-gray-700");
    expect(field).not.toHaveClass("border-error");
    expect(field).toHaveAttribute("aria-invalid", "false");
    expect(field).not.toHaveAttribute("aria-describedby");
  });
});

describe.each(fields)("%s placeholder", (_, Field) => {
  it("uses the shared placeholder token instead of fixed grays", () => {
    render(<Field id="hint" label="Hint" placeholder="Example" />);
    const field = screen.getByLabelText("Hint");

    expect(field).toHaveClass("placeholder:text-placeholder");
    expect(field).not.toHaveClass("placeholder-gray-400", "dark:placeholder-gray-500");
  });
});

const globalsCss = readFileSync(join(__dirname, "../../app/globals.css"), "utf8");

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function placeholderIn(selector: string): string {
  const block = globalsCss.match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`))?.[1] ?? "";
  const value = block.match(/--placeholder:\s*(#[0-9A-Fa-f]{6});/)?.[1];
  if (!value) throw new Error(`--placeholder not set in ${selector}`);
  return value;
}

describe("placeholder token", () => {
  it("is exposed as a Tailwind colour", () => {
    expect(globalsCss).toContain("--color-placeholder: var(--placeholder);");
  });

  it.each([
    [":root", "#FFFFFF"],
    ["\\.dark", "#04030A"],
  ])("meets 4.5:1 on the %s field background", (selector, background) => {
    expect(contrast(placeholderIn(selector), background)).toBeGreaterThanOrEqual(4.5);
  });
});

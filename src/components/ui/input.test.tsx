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

import { describe, expect, it } from "vitest";
import { contactFormSchema } from "./validation";

const minimum = {
  name: "Jo",
  email: "jo@example.com",
  subject: "MVP",
  message: "0123456789",
};

describe("contactFormSchema contract", () => {
  it("accepts inclusive limits and strips unknown fields", () => {
    const maximum = {
      ...minimum,
      name: "a".repeat(100),
      subject: "b".repeat(200),
      message: "c".repeat(3000),
    };
    for (const data of [minimum, maximum]) {
      expect(contactFormSchema.parse({ ...data, locale: "uk" })).toEqual(data);
    }
  });

  it.each([
    ["name", "J", "Name must be at least 2 characters"],
    ["email", "jo@", "Please enter a valid email address"],
    ["subject", "ab", "Subject must be at least 3 characters"],
    ["message", "123456789", "Message must be at least 10 characters"],
  ])("preserves the shared %s error", (field, value, message) => {
    const result = contactFormSchema.safeParse({ ...minimum, [field]: value });
    expect(result.error?.issues).toMatchObject([{ path: [field], message }]);
  });

  it.each([
    ["name", 101],
    ["subject", 201],
    ["message", 3001],
  ] as const)("rejects an oversized %s", (field, length) => {
    const result = contactFormSchema.safeParse({ ...minimum, [field]: "a".repeat(length) });
    expect(result.error?.issues).toMatchObject([{ path: [field], code: "too_big" }]);
  });
});

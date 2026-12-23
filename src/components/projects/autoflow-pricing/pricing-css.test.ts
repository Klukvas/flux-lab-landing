import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const pricingCss = readFileSync(join(__dirname, "pricing.module.css"), "utf8");
const globalsCss = readFileSync(join(__dirname, "../../../app/globals.css"), "utf8");

describe("AutoFlow pricing styles", () => {
  it("uses the defined mono font variable", () => {
    expect(pricingCss).not.toContain("--font-dm-mono");
    expect(pricingCss).toMatch(/\.eyebrow\s*\{[^}]*font-family:\s*var\(--font-mono\)/);
  });

  it("gives the copy-link fallback field the shared input border", () => {
    expect(pricingCss).toMatch(/\.fallback input\s*\{[^}]*border:\s*1px solid var\(--border-input\)/);
  });
});

describe("input border token", () => {
  it("is gray-400 and exposed as a Tailwind colour", () => {
    expect(globalsCss).toContain("--border-input: var(--gray-400);");
    expect(globalsCss).toContain("--color-border-input: var(--border-input);");
  });
});

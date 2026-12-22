import { describe, expect, it } from "vitest";
import { autoFlowParams, autoFlowQuote, autoFlowSharePath, DEFAULT_AUTOFLOW_SELECTION, formatAutoFlowAmount, parseAutoFlowSelection } from "./autoflow-pricing";
import { autoFlowContactMessage } from "@/components/projects/autoflow-pricing/summary";

describe("AutoFlow pricing", () => {
  it("keeps launch, recurring costs and custom design in their own currencies", () => {
    expect(autoFlowQuote({ plan: "launch", design: "custom", crm: "1" })).toEqual({
      launchUsd: 300, prepaidUsd: 0, monthlyUsd: 0, monthlyUah: 1500, designUah: 10000, needsCrmQuote: true,
    });
  });
  it("requires three prepaid months without adding a launch fee", () => {
    expect(autoFlowQuote({ plan: "subscription", design: "ready", crm: "0" })).toEqual({
      launchUsd: 0, prepaidUsd: 180, monthlyUsd: 60, monthlyUah: 0, designUah: 0, needsCrmQuote: false,
    });
  });
  it.each(["launch", "subscription"] as const)("round trips every %s combination", (plan) => {
    for (const design of ["ready", "custom"] as const) for (const crm of ["0", "1"] as const) {
      const selection = { plan, design, crm };
      expect(parseAutoFlowSelection(autoFlowParams(selection))).toEqual(selection);
    }
  });
  it.each(["", "af=2&plan=launch&design=ready&crm=0", "af=1&plan=other&design=ready&crm=0", "af=1&plan=launch&design=custom&crm=yes", "af=1&plan=launch"])("rejects absent or malformed selection: %s", (query) => {
    expect(parseAutoFlowSelection(new URLSearchParams(query))).toBeNull();
  });
  it("ignores supplied amounts and excludes unknown parameters from share links", () => {
    const parsed = parseAutoFlowSelection(new URLSearchParams("af=1&plan=launch&design=ready&crm=0&price=1&email=private"));
    expect(parsed).toEqual(DEFAULT_AUTOFLOW_SELECTION);
    expect(autoFlowParams(parsed ?? DEFAULT_AUTOFLOW_SELECTION).toString()).toBe("af=1&plan=launch&design=ready&crm=0");
    expect(autoFlowQuote(parsed ?? DEFAULT_AUTOFLOW_SELECTION).launchUsd).toBe(300);
  });
  it("limits locale and restores the pricing anchor", () => {
    expect(autoFlowSharePath("ru", DEFAULT_AUTOFLOW_SELECTION)).toBe("/uk/projects/autoflow?af=1&plan=launch&design=ready&crm=0#pricing");
  });
  it("prefills choices, prepaid amount, CRM exclusion and reconstructable URL", () => {
    const message = autoFlowContactMessage("en", { plan: "subscription", design: "custom", crm: "1" });
    expect(message).toContain("$180");
    expect(message).toContain("Payment plan: No setup fee");
    expect(message).toContain("Subscription: $60/mo, from month 4");
    expect(message).toContain("Custom design: ≈ 10,000 UAH");
    expect(message).toContain("CRM is excluded");
    expect(message).toContain("af=1&plan=subscription&design=custom&crm=1#pricing");
    expect(message).not.toContain("$300");
    expect(message).not.toMatch(/^\d\./m);
  });
  it("states the launch price once, with the standard price beside it", () => {
    const message = autoFlowContactMessage("en", { plan: "launch", design: "ready", crm: "0" });
    expect(message).toContain("Launch: $300 (early-client price, standard $500)");
    expect(message.match(/\$300/g)).toHaveLength(1);
    expect(message).toContain("Hosting and updates: 1,500 UAH/mo");
    expect(message).toContain("Ready-made design included");
    expect(message).not.toContain("CRM");
  });
  it("groups Ukrainian amounts the way the page shows them", () => {
    const message = autoFlowContactMessage("uk", { plan: "launch", design: "custom", crm: "0" });
    expect(message).toContain("Спосіб оплати: Запуск + хостинг");
    expect(message).toContain(`≈ ${formatAutoFlowAmount("uk", 10000)} UAH`);
    expect(message).not.toContain("10000");
  });
});

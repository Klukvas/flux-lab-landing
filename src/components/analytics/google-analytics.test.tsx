import { render } from "@testing-library/react";
import type { ScriptProps } from "next/script";
import { afterEach, describe, expect, it, vi } from "vitest";
import { trackFormSubmitted, updateAnalyticsConsent } from "@/lib/analytics";
import { CONSENT_COOKIE_NAME, toGtagConsentParams } from "@/lib/cookie-consent";
import { GoogleAnalytics } from "./google-analytics";

vi.mock("next/script", () => ({
  default: ({ id, strategy, src, dangerouslySetInnerHTML }: ScriptProps) => (
    <div id={id} data-strategy={strategy} data-src={src}>
      {dangerouslySetInnerHTML?.__html.toString()}
    </div>
  ),
}));

describe("GoogleAnalytics", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    delete window.gtag;
  });

  it("renders nothing without a measurement ID", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "");
    expect(render(<GoogleAnalytics />).container).toBeEmptyDOMElement();
  });

  it("initializes after interaction and defers the external tag", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-ABC123");
    const { container } = render(<GoogleAnalytics />);
    expect(container.querySelector("#ga-init")).toHaveAttribute(
      "data-strategy",
      "afterInteractive",
    );
    const tag = container.querySelector("#ga-tag");
    expect(tag).toHaveAttribute("data-strategy", "lazyOnload");
    expect(tag).toHaveAttribute(
      "data-src",
      "https://www.googletagmanager.com/gtag/js?id=G-ABC123",
    );
  });

  it.each(["", "granted", "denied"] as const)(
    "queues defaults, config, updates and conversions before load with choice '%s'",
    (choice) => {
      vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-ABC123");
      const { container } = render(<GoogleAnalytics />);
      const init = container.querySelector("#ga-init")!.textContent;
      const dataLayer: IArguments[] = [];
      const run = new Function(
        "window",
        "document",
        "dataLayer",
        init + "\nreturn gtag;",
      );
      window.gtag = run(
        { dataLayer },
        { cookie: choice ? `other=1; ${CONSENT_COOKIE_NAME}=${choice}` : "" },
        dataLayer,
      );

      updateAnalyticsConsent("granted");
      trackFormSubmitted("contact");
      updateAnalyticsConsent("denied");
      expect(dataLayer.map((args) => Array.from(args))).toEqual([
        ["consent", "default", toGtagConsentParams(choice || "denied")],
        ["js", expect.any(Date)],
        ["config", "G-ABC123"],
        ["consent", "update", toGtagConsentParams("granted")],
        ["event", "generate_lead", { form_name: "contact" }],
        ["consent", "update", toGtagConsentParams("denied")],
      ]);
    },
  );
});

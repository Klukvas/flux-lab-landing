import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JsonLd } from "@/components/seo/json-ld";
import { FOUNDED_YEAR, SITE_NAME, SITE_URL } from "./constants";
import {
  ORGANIZATION_ID,
  WEBSITE_ID,
  organizationReference,
  serializeJsonLd,
} from "./structured-data";

describe("site-wide structured data", () => {
  it("keeps the studio and website connected by their original IDs", () => {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(createElement(JsonLd));
    const [studio, website] = JSON.parse(
      container.querySelector("script[type='application/ld+json']")!.textContent!,
    )["@graph"];

    expect(ORGANIZATION_ID).toBe(`${SITE_URL}/#organization`);
    expect(WEBSITE_ID).toBe(`${SITE_URL}/#website`);
    expect(organizationReference).toEqual({
      "@type": "ProfessionalService",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      url: SITE_URL,
    });
    expect(studio).toMatchObject({
      ...organizationReference,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
      foundingDate: String(FOUNDED_YEAR),
    });
    expect(studio.alternateName).toEqual(["flux-lab", "Flux Lab", "fluxLab"]);
    expect(studio.address).toEqual({
      "@type": "PostalAddress",
      addressLocality: "Kyiv",
      addressCountry: "Ukraine",
    });
    for (const key of ["sameAs", "telephone", "aggregateRating", "review"]) {
      expect(studio).not.toHaveProperty(key);
    }
    expect(website).toMatchObject({
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      publisher: { "@id": ORGANIZATION_ID },
    });
  });

  it("escapes inline script boundaries without changing the parsed text", () => {
    const data = { name: "</script><script>1 < 2</script>" };
    const serialized = serializeJsonLd(data);
    expect(serialized).not.toContain("<");
    expect(JSON.parse(serialized)).toEqual(data);
  });
});

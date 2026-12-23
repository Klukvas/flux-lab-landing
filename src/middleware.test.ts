// @vitest-environment node
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { getProjectSlugs } from "@/data/projects";
import { SITE_URL } from "@/lib/constants";
import middleware, { config } from "./middleware";

const handleLocale = vi.hoisted(() => vi.fn(() => new Response(null)));
vi.mock("next-intl/middleware", () => ({ default: () => handleLocale }));

describe("retired project routing", () => {
  it.each(["", "/en", "/uk"])("returns Gone under '%s' before localization", (prefix) => {
    for (const suffix of ["", "/", "?ref=old", "/?ref=old"]) {
      const url = `${SITE_URL}${prefix}/projects/accounting${suffix}`;
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
      const response = middleware(new NextRequest(url));
      expect(response.status).toBe(410);
      expect(response.headers.has("location")).toBe(false);
    }
  });

  it.each([
    "/en/projects/accounting-tools",
    "/uk/projects/accounting/details",
    "/projects/Accounting",
    "/fr/projects/accounting",
    "/en/blog/accounting",
    "/projects?slug=accounting",
    "/en/projects/market",
    "/uk/projects/efluxcom",
    ...getProjectSlugs().flatMap((slug) =>
      ["", "/en", "/uk"].map((prefix) => `${prefix}/projects/${slug}`),
    ),
  ])("passes %s through to next-intl", (path) => {
    const request = new NextRequest(`${SITE_URL}${path}`);
    const response = middleware(request);
    expect(handleLocale).toHaveBeenLastCalledWith(request);
    expect(response).toBe(handleLocale.mock.results.at(-1)?.value);
  });
});

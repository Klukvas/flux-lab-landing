import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { goneResponse } from "@/lib/gone-page";

const handleLocale = createMiddleware(routing);
const retiredProject = /^\/(?:(?:en|uk)\/)?projects\/accounting\/?$/;

export default function middleware(request: NextRequest) {
  if (retiredProject.test(request.nextUrl.pathname)) {
    return goneResponse(request.nextUrl.pathname);
  }

  return handleLocale(request);
}

export const config = {
  // Everything except API routes, Next internals and files, so unprefixed paths
  // such as /careers redirect to a locale instead of returning 404.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};

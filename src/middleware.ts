import { NextRequest, NextResponse } from "next/server";

const CANONICAL_HOST = "www.physiosphere.in";
const APEX_HOST = "physiosphere.in";

export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") || "").toLowerCase().split(":")[0];

  // Permanent redirect from non-www apex domain to canonical www domain
  if (host === APEX_HOST) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.hostname = CANONICAL_HOST;
    url.port = "";
    return NextResponse.redirect(url, 308);
  }

  const response = NextResponse.next();

  // Prevent duplicate indexing on Vercel preview, staging, or localhost deployments
  if (
    host &&
    host !== CANONICAL_HOST &&
    host !== APEX_HOST
  ) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.png|images/).*)",
  ],
};

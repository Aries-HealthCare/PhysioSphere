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

  const pathname = request.nextUrl.pathname.toLowerCase();
  const isPrivateOrAuthRoute =
    pathname.startsWith("/student") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/verify-email") ||
    pathname.startsWith("/verify-id") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password");

  // Prevent duplicate indexing on Vercel preview/staging/localhost or private portal/auth routes
  if (
    isPrivateOrAuthRoute ||
    (host && host !== CANONICAL_HOST && host !== APEX_HOST)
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

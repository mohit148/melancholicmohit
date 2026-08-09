import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth";
import { getLockedPageKeys, LOCKABLE_PAGES } from "@/lib/pageLocks";

const COOKIE_NAME = "qi_admin_session";

// Admin is available only when BOTH of these hold:
//  1. ADMIN_ENABLED=true is set in the environment (kept in .env.local, which is
//     gitignored and never reaches Vercel unless you explicitly add it in the
//     Vercel project's env var settings), and
//  2. the request's Host header is actually localhost/127.0.0.1.
// Two independent checks rather than one: (2) means admin stays blocked even if
// (1) ever got set on the deployed environment by mistake, and (1) means a
// stray "host: localhost" header can't be spoofed to unlock it on its own. Both
// run before auth on purpose — this is a hard kill switch, not a login gate.
const ADMIN_ENABLED = process.env.ADMIN_ENABLED === "true";

function isLocalhostRequest(req: NextRequest) {
  const host = (req.headers.get("host") || "").split(":")[0];
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const touchesAdmin = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");
  const isAdminPage = pathname.startsWith("/admin") && pathname !== "/admin/login";
  const isAdminApi = pathname.startsWith("/api/admin") && pathname !== "/api/admin/login";
  const isWriteApi =
    (pathname.startsWith("/api/books") ||
      pathname.startsWith("/api/sketches") ||
      pathname.startsWith("/api/journal") ||
      pathname.startsWith("/api/goals") ||
      pathname.startsWith("/api/things") ||
      pathname.startsWith("/api/page-text") ||
      pathname.startsWith("/api/artists") ||
      pathname.startsWith("/api/page-locks") ||
      pathname.startsWith("/api/upload")) &&
    req.method !== "GET";

  if (!(ADMIN_ENABLED && isLocalhostRequest(req)) && (touchesAdmin || isWriteApi)) {
    if (pathname.startsWith("/api")) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    return new NextResponse("not found", { status: 404 });
  }

  if (isAdminPage || isAdminApi || isWriteApi) {
    const token = req.cookies.get(COOKIE_NAME)?.value;
    if (!(await verifySessionToken(token))) {
      if (pathname.startsWith("/api")) {
        return NextResponse.json({ error: "unauthorized" }, { status: 401 });
      }
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    // Admins can always reach a locked page directly — fall through, skip the lock check below.
    return NextResponse.next();
  }

  // Public page lock check — enforced here rather than per-page so it's
  // guaranteed regardless of whether a given page is a server or client
  // component, and can't be bypassed by visiting the URL directly.
  const match = LOCKABLE_PAGES.find((p) => pathname === p.prefix || pathname.startsWith(p.prefix + "/"));
  if (match) {
    const locked = await getLockedPageKeys();
    if (locked.has(match.key)) {
      const lockedUrl = new URL("/locked", req.url);
      lockedUrl.searchParams.set("page", match.key);
      return NextResponse.rewrite(lockedUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/api/books/:path*",
    "/api/sketches/:path*",
    "/api/journal/:path*",
    "/api/goals/:path*",
    "/api/things/:path*",
    "/api/page-text/:path*",
    "/api/artists/:path*",
    "/api/page-locks/:path*",
    "/api/upload/:path*",
    "/mood/:path*",
    "/things/:path*",
    "/moments/:path*",
    "/sketchbook/:path*",
    "/books/:path*",
    "/goals/:path*"
  ]
};

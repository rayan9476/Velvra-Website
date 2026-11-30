import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(request) {
  const { pathname, search } = request.nextUrl;

  // 1. Static files, images, Next.js internals, and API routes are never blocked
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico" ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // 2. Read and verify JWT token from cookie
  const token = request.cookies.get("token")?.value;
  let user = null;

  if (token && process.env.JWT_SECRET) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(token, secret);
      user = payload;
    } catch {
      user = null;
    }
  }

  const isAdminRoute = pathname.startsWith("/admin");
  const isAdminAuthPage =
    pathname === "/admin/signin" || pathname === "/admin/signup";
  const isUserAuthPage =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  // 2.5 Studio routes (public / embedded Sanity Studio)
  if (pathname.startsWith("/studio")) {
    return NextResponse.next();
  }

  // 2.6 v2 storefront routes
  if (pathname.startsWith("/v2")) {
    const isV2AuthPage = pathname === "/v2/login" || pathname === "/v2/register";
    if (isV2AuthPage) {
      if (user) {
        if (user.role === "admin") {
          return NextResponse.redirect(new URL("/admin", request.url));
        }
        return NextResponse.redirect(new URL("/v2", request.url));
      }
      return NextResponse.next();
    }

    const isV2ProtectedRoute =
      pathname === "/v2/checkout" ||
      pathname.startsWith("/v2/checkout/") ||
      pathname.startsWith("/v2/account");

    if (isV2ProtectedRoute) {
      if (!user) {
        const originalPath = pathname + (search || "");
        const loginUrl = new URL("/v2/login", request.url);
        loginUrl.searchParams.set("redirect", originalPath);
        return NextResponse.redirect(loginUrl);
      }
      return NextResponse.next();
    }

    // Public browsing routes (/v2, /v2/shop, /v2/product/*, /v2/order-success, etc.)
    return NextResponse.next();
  }

  // 3. Admin routes protection
  if (isAdminRoute) {
    // Admin login page
    if (isAdminAuthPage) {
      if (user && user.role === "admin") {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      return NextResponse.next();
    }

    // Protected admin routes (/admin/*)
    if (!user) {
      return NextResponse.redirect(new URL("/admin/signin", request.url));
    }

    if (user.role !== "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
  }

  // 4. Public auth pages for store users
  if (isUserAuthPage) {
    if (user) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  // 5. Store pages protection
  // No valid user cookie: redirect any store page to /login?redirect=<original path>
  if (!user) {
    const originalPath = pathname + (search || "");
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", originalPath);
    return NextResponse.redirect(loginUrl);
  }

  // Logged-in user or admin is allowed
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};

import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl, auth: session } = req;
  const isLoggedIn = !!session;
  const isAdmin = session?.user?.role === "admin";
  const isLoginRestricted = session?.user?.isLoginRestricted === true;
  console.log("Middleware: isLoginRestricted:", isLoginRestricted);

  const isDashboard =
    nextUrl.pathname.startsWith("/dashboard") ||
    nextUrl.pathname.startsWith("/transactions") ||
    nextUrl.pathname.startsWith("/transfer") ||
    nextUrl.pathname.startsWith("/profile") ||
    nextUrl.pathname.startsWith("/beneficiaries") ||
    nextUrl.pathname.startsWith("/restricted") ||
    nextUrl.pathname.startsWith("/suspended");

  const isAdminRoute = nextUrl.pathname.startsWith("/admin");

  if (isAdminRoute) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", nextUrl));
    }
    if (!isAdmin) {
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }
  }

  if (isDashboard && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  // Kill an already-active session the moment it becomes restricted,
  if (isLoggedIn && isLoginRestricted && nextUrl.pathname !== "/login") {
    return NextResponse.redirect(
      new URL("/login?reason=login-restricted", nextUrl),
    );
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/transactions/:path*",
    "/transfer/:path*",
    "/profile/:path*",
    "/beneficiaries/:path*",
    "/restricted/:path*",
    "/suspended/:path*",
    "/admin/:path*",
  ],
};

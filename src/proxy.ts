import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl, auth: session } = req;
  const isLoggedIn = !!session;
  const isAdmin = session?.user?.role === "admin";

  const isDashboard = nextUrl.pathname.startsWith("/dashboard") ||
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

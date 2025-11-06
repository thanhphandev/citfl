import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export async function middleware(request: NextRequest) {
  const session = getSessionCookie(request, {
    cookiePrefix: "citfl_",
  });

  const { pathname } = request.nextUrl;

  const publicRoutes = [
    "/login",
    "/forgot-password",
    "/reset-password",
  ];

  const isPublic = publicRoutes.some((r) => pathname.startsWith(r));
  const redirectTo = (url: string) => {
    const target = new URL(url, request.url);
    const current = `${pathname}${request.nextUrl.search || ""}`;
    target.searchParams.set("redirect_url", current);
    return NextResponse.redirect(target);
  };

  if (!session && !isPublic) {
    return redirectTo("/login");
  }

  if (session && ["/login", "/forgot-password"].includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/manage/:path*",
    "/me/:path*",
    "/login",
    "/forgot-password",
    "/reset-password",
  ],
};

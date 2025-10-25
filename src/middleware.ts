import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export async function middleware(request: NextRequest) {
	const sessionCookie = getSessionCookie(request, {
    cookiePrefix: "citfl_",
  });

  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/forgot-password', '/reset-password', '/verify-2fa'];
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));

  // If trying to access protected route without session, redirect to login
  if (!sessionCookie && !isPublicRoute) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If user is logged in and trying to access auth pages, redirect to dashboard
  if (sessionCookie && (pathname === '/login' || pathname === '/forgot-password')) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

	return NextResponse.next();
}

export const config = {
	matcher: [
    "/dashboard/:path*",
    "/me/:path*", 
    "/login",
    "/forgot-password",
    "/reset-password"
  ],
};
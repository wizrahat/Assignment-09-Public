import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

export async function middleware(req) {
  // Exclude the NextAuth routes from the middleware
  const isNextAuthRequest = req.url.includes("/api/auth");
  if (isNextAuthRequest) {
    return NextResponse.next(); // Allow the NextAuth routes to bypass the middleware
  }

  const token = await getToken({ req, secret: process.env.AUTH_SECRET });

  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url)); // Redirect to login if no token
  }

  return NextResponse.next(); // Allow access if authenticated
}

export const config = {
  matcher: ["/api/:path*"], // Protect all API routes
};

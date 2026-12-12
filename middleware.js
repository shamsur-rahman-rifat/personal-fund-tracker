import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Routes that require a logged-in user
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/transactions(.*)",
  "/reports(.*)",
  "/settings(.*)",
  "/api/transactions(.*)",
  "/api/mcp-key(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
  // Do NOT return NextResponse.next() here.
  // clerkMiddleware handles the response itself, including the
  // client-trust handshake cookies that Clerk needs to set.
});

export const config = {
  matcher: [
    // Run on all routes except Next.js internals and static assets
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
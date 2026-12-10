// Keeps the /admin pages to the admin: without the admin's session they send you to /login,
// which brings you back to the page you asked for once you've signed in.
export { auth as middleware } from "@/auth";

export const config = { matcher: ["/admin/:path*"] };

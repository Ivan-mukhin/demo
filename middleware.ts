// middleware.ts
export { auth as middleware } from '@/lib/auth';

// Run middleware ONLY on these routes
export const config = {
  matcher: [
    '/dashboard/:path*',  // all dashboard pages
    '/api/pdfs/:path*',   // your upload/list/delete endpoints
  ],
};

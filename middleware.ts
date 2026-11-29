import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const ADMIN_EMAIL = 'johndmtn@gmail.com';

export function middleware(req: NextRequest) {
  // Protect /admin and /api/admin routes - check header x-user-email
  if (req.nextUrl.pathname.startsWith('/api/admin')) {
    const email = req.headers.get('x-user-email');
    if (!email || email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      return NextResponse.json({ error: 'Access Denied: Only johndmtn@gmail.com has administrator rights' }, { status: 403 });
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/api/admin/:path*']
};

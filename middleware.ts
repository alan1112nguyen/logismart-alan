import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Role-based route protection map
const ROUTE_ROLE_MAP: Record<string, string[]> = {
  '/api/shipments': ['Admin', 'Manager', 'Ops', 'Doc', 'Sales', 'Accounting', 'Shipper', 'Consignee'],
  '/api/customers': ['Admin', 'Manager', 'Sales'],
  '/api/users': ['Admin', 'Manager'],
  '/api/notifications': ['Admin', 'Manager', 'Ops', 'Doc', 'Sales', 'Accounting', 'Shipper', 'Consignee'],
  '/api/ai': ['Admin', 'Manager', 'Ops', 'Doc', 'Sales', 'Accounting', 'Shipper', 'Consignee'],
};

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip non-API routes and health checks
  if (!pathname.startsWith('/api/')) return NextResponse.next();

  // Extract mock user from header (production: validate JWT/session cookie)
  const mockUserId = req.headers.get('x-user-id') || 'user-1';
  const mockUserRole = req.headers.get('x-user-role') || 'Admin';

  // Find matching route pattern
  const matchedPattern = Object.keys(ROUTE_ROLE_MAP).find(pattern =>
    pathname.startsWith(pattern)
  );

  if (matchedPattern) {
    const allowedRoles = ROUTE_ROLE_MAP[matchedPattern];
    if (!allowedRoles.includes(mockUserRole)) {
      return NextResponse.json(
        { error: 'Forbidden', message: `Role "${mockUserRole}" cannot access ${pathname}` },
        { status: 403 }
      );
    }
  }

  // Attach user context to downstream headers
  const response = NextResponse.next();
  response.headers.set('x-authenticated-user-id', mockUserId);
  response.headers.set('x-authenticated-user-role', mockUserRole);
  return response;
}

export const config = {
  matcher: ['/api/:path*'],
};

import { type NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, CLIENT_COOKIE_NAME, verifyToken, verifyClientToken } from './lib/auth/session';
import { guardSession } from './lib/auth/middleware-guard';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminPage = pathname.startsWith('/admin') && pathname !== '/admin/login';
  const isAdminApi = pathname.startsWith('/api/admin');
  const isClientPage = pathname.startsWith('/client') && pathname !== '/client/login';

  if (isClientPage) {
    const response = await guardSession(request, {
      cookieName: CLIENT_COOKIE_NAME,
      loginPath: '/client/login',
      verify: verifyClientToken,
    });
    return response || NextResponse.next();
  }

  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  const response = await guardSession(request, {
    cookieName: ADMIN_COOKIE_NAME,
    loginPath: '/admin/login',
    verify: verifyToken,
    api: isAdminApi,
  });
  return response || NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*', '/client/:path*'],
};

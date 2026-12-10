import { type NextRequest, NextResponse } from 'next/server';
import { buildLoginRedirect } from './session';

type GuardSessionOptions = {
  cookieName: string;
  loginPath: string;
  verify: (token: string) => Promise<{ isValid: boolean }>;
  api?: boolean;
};

/** Shared middleware guard for both roles; handlers still enforce their own session checks. */
export async function guardSession(request: NextRequest, options: GuardSessionOptions): Promise<NextResponse | null> {
  const token = request.cookies.get(options.cookieName)?.value;
  const { isValid } = token ? await options.verify(token) : { isValid: false };
  if (isValid) return null;

  if (options.api) {
    const response = NextResponse.json(
      { error: 'Unauthorized: Valid administrator authentication required.' },
      { status: token ? 403 : 401 }
    );
    if (token) response.cookies.delete(options.cookieName);
    return response;
  }

  const response = NextResponse.redirect(
    buildLoginRedirect(request.url, request.nextUrl.pathname, token ? 'invalid_session' : undefined, options.loginPath)
  );
  if (token) response.cookies.delete(options.cookieName);
  return response;
}

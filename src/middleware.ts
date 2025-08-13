// middleware.ts

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// ESTA CHAVE DEVE SER IDÊNTICA À DO BACKEND
const SECRET_KEY = new TextEncoder().encode('your_very_secure_and_long_secret_key_here_1234567890');

export async function middleware(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  const url = req.nextUrl.clone();

  if (url.pathname.startsWith('/_next') || url.pathname === '/favicon.ico') {
    return NextResponse.next();
  }

  if (url.pathname === '/login') {
    if (token) {
      try {
        await jwtVerify(token, SECRET_KEY, { algorithms: ['HS256'] });
        url.pathname = '/';
        return NextResponse.redirect(url);
      } catch {
        return NextResponse.next();
      }
    }
    return NextResponse.next();
  }

  if (url.pathname.startsWith('/')) {
    if (!token) {
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }

    try {
      const { payload } = await jwtVerify(token, SECRET_KEY, { algorithms: ['HS256'] });
      const exp = payload.exp;
      const now = Math.floor(Date.now() / 1000);
      if (exp && exp < now) {
        url.pathname = '/login';
        return NextResponse.redirect(url);
      }
      return NextResponse.next();
    } catch {
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/login', '/:path*', '/'],
};

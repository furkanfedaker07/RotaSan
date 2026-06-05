import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes - middleware sadece temel kontrol yapar
  // Detaylı kontrol client-side ProtectedRoute component'inde yapılır
  if (pathname === '/login' || pathname === '/register' || pathname === '/unauthorized') {
    return NextResponse.next();
  }

  // API routes ve static files için middleware çalışmasın
  if (pathname.startsWith('/api') || pathname.startsWith('/_next')) {
    return NextResponse.next();
  }

  // Diğer tüm route'lar için client-side kontrol yapılacak
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};









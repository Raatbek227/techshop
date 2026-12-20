import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const LANGS = ['ru', 'ky', 'en'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Админ-панель: сессияны жаңыртып, кирбегендерди login'ге жиберет
  if (pathname.startsWith('/admin')) {
    let response = NextResponse.next({ request });

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return response;
    }

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          },
        },
      },
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const isLogin = pathname.startsWith('/admin/login');
    if ((!user || user.is_anonymous) && !isLogin) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      return NextResponse.redirect(url);
    }

    return response;
  }

  // Сайт: тил жок болсо /ru'га багыттайт
  const first = pathname.split('/')[1];
  if (!LANGS.includes(first)) {
    const url = request.nextUrl.clone();
    url.pathname = `/ru${pathname === '/' ? '' : pathname}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|api|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)'],
};

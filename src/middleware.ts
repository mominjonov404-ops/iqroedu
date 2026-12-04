import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const protectedRoutes = ["/dashboard", "/courses", "/tests", "/ai-tutor", "/essay", "/subscription", "/profile", "/super-admin"];
function isProtectedPath(pathname: string) {
  return protectedRoutes.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    if (isProtectedPath(pathname)) return NextResponse.redirect(new URL("/setup", request.url));
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookieOptions: { sameSite: "none", secure: true },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, { ...options, sameSite: "none", secure: true }));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  if (isProtectedPath(pathname) && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }
  if (pathname.startsWith("/super-admin") && user?.email?.toLowerCase() !== "mominjonov404@gmail.com") {
    return new NextResponse("Forbidden", { status: 403 });
  }
  return response;
}

export const config = { matcher: ["/dashboard/:path*", "/courses/:path*", "/tests/:path*", "/ai-tutor/:path*", "/essay/:path*", "/subscription/:path*", "/profile/:path*", "/super-admin/:path*"] };

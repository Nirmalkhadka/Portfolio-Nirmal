import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnv } from "@/lib/supabase/env";

const LOGIN = "/admin/login";

/**
 * Runs for /admin only (see matcher). It refreshes the Supabase session cookie
 * so Server Components see a valid token, and does the early redirects:
 *
 * - not signed in             -> /admin/login
 * - signed in, not an admin   -> signed out, /admin/login?error=no_access
 * - signed-in admin on login  -> /admin
 *
 * This is an optimistic check. Every admin page and action verifies the
 * session again (src/lib/admin/auth.ts), and RLS enforces it in the database.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const onLogin = pathname === LOGIN;
  const env = supabaseEnv();

  if (!env) {
    return onLogin ? NextResponse.next() : redirectTo(request, LOGIN);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
      },
    },
  });

  // Keep this call directly after createServerClient: it refreshes the token.
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (!userId) {
    return onLogin ? noStore(response) : withCookies(redirectTo(request, LOGIN), response);
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!adminRow) {
    await supabase.auth.signOut({ scope: "local" });
    const target = request.nextUrl.clone();
    target.pathname = LOGIN;
    target.search = "?error=no_access";
    return withCookies(NextResponse.redirect(target), response);
  }

  if (onLogin) return withCookies(redirectTo(request, "/admin"), response);
  return noStore(response);
}

function redirectTo(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  return NextResponse.redirect(url);
}

/** Carry refreshed or cleared session cookies over to a redirect. */
function withCookies(target: NextResponse, source: NextResponse) {
  for (const cookie of source.cookies.getAll()) target.cookies.set(cookie);
  return noStore(target);
}

function noStore(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};

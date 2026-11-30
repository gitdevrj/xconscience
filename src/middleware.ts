import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session-token";

// Rotas que exigem cadastro
const MEMBER_PATHS = ["/conta", "/membros", "/checkout"];
const ADMIN_PATHS = ["/admin"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const needsMember = MEMBER_PATHS.some((p) => pathname.startsWith(p));
  const needsAdmin = ADMIN_PATHS.some((p) => pathname.startsWith(p));
  if (!needsMember && !needsAdmin) return NextResponse.next();

  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = "/entrar";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  if (needsAdmin && session.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/conta/:path*", "/membros/:path*", "/checkout/:path*", "/admin/:path*"],
};

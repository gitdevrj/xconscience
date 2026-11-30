// Assinatura/verificação do token de sessão (compatível com Edge — usado no middleware)
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "xc_session";
export const SESSION_DAYS = 30;

export type SessionPayload = {
  sub: string;
  name: string;
  email: string;
  role: "MEMBER" | "ADMIN";
};

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) {
    if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET não configurado");
    return new TextEncoder().encode("dev-only-secret-xconscience-change-me");
  }
  return new TextEncoder().encode(s);
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());
}

export async function verifySession(token?: string): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

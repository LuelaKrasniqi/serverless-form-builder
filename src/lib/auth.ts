import { cookies } from "next/headers";
import { createHmac, randomBytes, timingSafeEqual, pbkdf2Sync } from "crypto";
import { AppUser, SafeUser, UserRole } from "./types";

const sessionCookie = "serverless_form_session";
const jwtSecret = process.env.JWT_SECRET || "dev-only-serverless-form-builder-secret";
const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

type SessionPayload = {
  sub: string;
  email: string;
  role: UserRole;
  exp: number;
};

function base64Url(input: string | Buffer) {
  return Buffer.from(input).toString("base64url");
}

function sign(value: string) {
  return base64Url(createHmac("sha256", jwtSecret).update(value).digest());
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = pbkdf2Sync(password, salt, 120000, 32, "sha256").toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;

  const candidate = pbkdf2Sync(password, salt, 120000, 32, "sha256");
  const expected = Buffer.from(hash, "hex");
  return expected.length === candidate.length && timingSafeEqual(expected, candidate);
}

export function toSafeUser(user: AppUser): SafeUser {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

export function createSessionToken(user: SafeUser) {
  const payload: SessionPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8
  };

  const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64Url(JSON.stringify(payload));
  const signature = sign(`${header}.${body}`);
  return `${header}.${body}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;
  const expected = sign(`${header}.${body}`);
  const provided = Buffer.from(signature);
  const signed = Buffer.from(expected);

  if (provided.length !== signed.length || !timingSafeEqual(provided, signed)) return null;

  const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
  if (payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookie)?.value;
  return token ? verifySessionToken(token) : null;
}

export async function setSessionCookie(user: SafeUser) {
  const cookieStore = await cookies();
  cookieStore.set(sessionCookie, createSessionToken(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(sessionCookie);
}

export async function requireAdmin() {
  const session = await getSession();
  return session?.role === "admin" ? session : null;
}

export function createDefaultAdmin(): AppUser {
  return {
    id: `user_${Date.now().toString(36)}_${randomBytes(4).toString("hex")}`,
    name: "Administrator",
    email: adminEmail.toLowerCase(),
    passwordHash: hashPassword(adminPassword),
    role: "admin",
    createdAt: new Date().toISOString()
  };
}

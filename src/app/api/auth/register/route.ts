import { NextRequest, NextResponse } from "next/server";
import { hashPassword, setSessionCookie, toSafeUser } from "@/lib/auth";
import { createId, createUser, getUserByEmail } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!name || !email || password.length < 6) {
    return NextResponse.json({ error: "Name, email and a 6+ character password are required." }, { status: 400 });
  }

  const existing = await getUserByEmail(email);
  if (existing) {
    return NextResponse.json({ error: "This email is already registered." }, { status: 409 });
  }

  const user = await createUser({
    id: createId("user"),
    name,
    email,
    passwordHash: hashPassword(password),
    role: "user",
    createdAt: new Date().toISOString()
  });

  const safeUser = toSafeUser(user);
  await setSessionCookie(safeUser);
  return NextResponse.json({ user: safeUser }, { status: 201 });
}

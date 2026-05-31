import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie, toSafeUser, verifyPassword } from "@/lib/auth";
import { getUserByEmail } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const user = await getUserByEmail(email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  const safeUser = toSafeUser(user);
  await setSessionCookie(safeUser);
  return NextResponse.json({ user: safeUser });
}

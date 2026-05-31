import { NextResponse } from "next/server";
import { getSession, toSafeUser } from "@/lib/auth";
import { getUserById } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null }, { status: 401 });

  const user = await getUserById(session.sub);
  if (!user) return NextResponse.json({ user: null }, { status: 401 });

  return NextResponse.json({ user: toSafeUser(user) });
}

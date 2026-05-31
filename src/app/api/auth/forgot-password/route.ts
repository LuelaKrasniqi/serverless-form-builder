import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createId, createPasswordReset, getUserByEmail } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const email = String(body.email ?? "").trim().toLowerCase();

  if (email) {
    const user = await getUserByEmail(email);
    if (user) {
      await createPasswordReset({
        id: createId("reset"),
        email,
        token: randomBytes(24).toString("hex"),
        createdAt: new Date().toISOString()
      });
    }
  }

  return NextResponse.json({
    ok: true,
    message: "If the account exists, a password reset request has been created."
  });
}

import { NextRequest, NextResponse } from "next/server";
import { addSubmission, getFormBySlug } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const form = await getFormBySlug(slug);

  if (!form) {
    return NextResponse.json({ error: "Form not found or not published." }, { status: 404 });
  }

  const body = await request.json();
  const data: Record<string, string> = {};

  for (const field of form.fields) {
    const value = String(body[field.id] ?? "").trim();
    if (field.required && !value) {
      return NextResponse.json({ error: `${field.label} is required.` }, { status: 400 });
    }
    data[field.id] = value;
  }

  const submission = await addSubmission({
    formId: form.id,
    slug: form.slug,
    data,
    userAgent: request.headers.get("user-agent") ?? undefined
  });

  return NextResponse.json({ ok: true, submissionId: submission.id }, { status: 201 });
}

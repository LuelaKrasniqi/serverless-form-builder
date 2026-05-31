import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { readStorage } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const data = await readStorage();
  const forms = data.forms.map((form) => {
    const submissions = data.submissions.filter((submission) => submission.formId === form.id);
    const lastSubmissionAt = submissions
      .map((submission) => submission.createdAt)
      .sort((a, b) => b.localeCompare(a))[0] ?? null;

    return {
      id: form.id,
      title: form.title,
      slug: form.slug,
      submissions: submissions.length,
      lastSubmissionAt
    };
  });

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    totalForms: data.forms.length,
    totalSubmissions: data.submissions.length,
    forms
  });
}

export async function POST() {
  return GET();
}

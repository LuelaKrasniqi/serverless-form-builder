import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { buildSubmissionCsv } from "@/lib/csv";
import { getFormById, listSubmissions } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await params;
  const form = await getFormById(id);
  if (!form) return NextResponse.json({ error: "Form not found." }, { status: 404 });

  const csv = buildSubmissionCsv(form, await listSubmissions(id));

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${form.slug}-submissions.csv"`
    }
  });
}

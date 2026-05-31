import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listForms, saveForm } from "@/lib/storage";
import { FormField } from "@/lib/types";

export const dynamic = "force-dynamic";

function validFields(fields: unknown): fields is FormField[] {
  return Array.isArray(fields) && fields.length > 0 && fields.every((field) => {
    if (!field || typeof field !== "object") return false;
    const item = field as Partial<FormField>;
    return Boolean(item.id && item.label && item.type);
  });
}

export async function GET() {
  return NextResponse.json(await listForms());
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const body = await request.json();

  if (!body.title || !validFields(body.fields)) {
    return NextResponse.json({ error: "Title and at least one field are required." }, { status: 400 });
  }

  const form = await saveForm({
    title: String(body.title),
    description: String(body.description ?? ""),
    slug: String(body.slug ?? body.title),
    isPublished: Boolean(body.isPublished ?? true),
    fields: body.fields
  });

  return NextResponse.json(form, { status: 201 });
}

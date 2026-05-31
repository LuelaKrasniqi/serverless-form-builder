import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteForm, getFormById, updateForm } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const form = await getFormById(id);
  if (!form) return NextResponse.json({ error: "Form not found." }, { status: 404 });
  return NextResponse.json(form);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await params;
  const patch = await request.json();
  const form = await updateForm(id, patch);
  if (!form) return NextResponse.json({ error: "Form not found." }, { status: 404 });
  return NextResponse.json(form);
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await params;
  const deleted = await deleteForm(id);
  if (!deleted) return NextResponse.json({ error: "Form not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

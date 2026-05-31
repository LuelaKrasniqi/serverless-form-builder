import { FormDefinition, Submission } from "./types";

function escapeCsv(value: unknown) {
  const text = String(value ?? "");
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function buildSubmissionCsv(form: FormDefinition, submissions: Submission[]) {
  const headers = ["submission_id", "created_at", ...form.fields.map((field) => field.label)];
  const rows = submissions.map((submission) => [
    submission.id,
    submission.createdAt,
    ...form.fields.map((field) => submission.data[field.id] ?? "")
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
}

import { neon } from "@neondatabase/serverless";
import { AppUser, FormDefinition, PasswordReset, Submission } from "./types";

const connectionString = process.env.DATABASE_URL;
const sql = connectionString ? neon(connectionString) : null;

async function ensureCloudStorage() {
  if (!sql) throw new Error("DATABASE_URL is not configured.");

  await sql`
    CREATE TABLE IF NOT EXISTS forms (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      is_published BOOLEAN NOT NULL DEFAULT TRUE,
      fields JSONB NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS submissions (
      id TEXT PRIMARY KEY,
      form_id TEXT NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
      slug TEXT NOT NULL,
      data JSONB NOT NULL,
      created_at TEXT NOT NULL,
      user_agent TEXT
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS app_users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS password_resets (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      token TEXT NOT NULL,
      created_at TEXT NOT NULL,
      used_at TEXT
    )
  `;
}

function toForm(row: Record<string, unknown>): FormDefinition {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    slug: String(row.slug),
    isPublished: Boolean(row.is_published),
    fields: row.fields as FormDefinition["fields"],
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function toSubmission(row: Record<string, unknown>): Submission {
  return {
    id: String(row.id),
    formId: String(row.form_id),
    slug: String(row.slug),
    data: row.data as Submission["data"],
    createdAt: String(row.created_at),
    userAgent: row.user_agent ? String(row.user_agent) : undefined
  };
}

function toUser(row: Record<string, unknown>): AppUser {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    role: row.role === "admin" ? "admin" : "user",
    createdAt: String(row.created_at)
  };
}

export async function readCloudStorage() {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();

  const forms = await sql`SELECT * FROM forms ORDER BY updated_at DESC`;
  const submissions = await sql`SELECT * FROM submissions ORDER BY created_at DESC`;
  const users = await sql`SELECT * FROM app_users ORDER BY created_at DESC`;

  return {
    forms: forms.map(toForm),
    submissions: submissions.map(toSubmission),
    users: users.map(toUser)
  };
}

export async function listCloudForms() {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();
  const rows = await sql`SELECT * FROM forms ORDER BY updated_at DESC`;
  return rows.map(toForm);
}

export async function getCloudFormById(id: string) {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();
  const rows = await sql`SELECT * FROM forms WHERE id = ${id} LIMIT 1`;
  return rows[0] ? toForm(rows[0]) : null;
}

export async function getCloudFormBySlug(slug: string) {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();
  const rows = await sql`SELECT * FROM forms WHERE slug = ${slug} AND is_published = TRUE LIMIT 1`;
  return rows[0] ? toForm(rows[0]) : null;
}

export async function saveCloudForm(form: FormDefinition) {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();

  await sql`
    INSERT INTO forms (id, title, description, slug, is_published, fields, created_at, updated_at)
    VALUES (
      ${form.id},
      ${form.title},
      ${form.description},
      ${form.slug},
      ${form.isPublished},
      ${JSON.stringify(form.fields)},
      ${form.createdAt},
      ${form.updatedAt}
    )
  `;

  return form;
}

export async function updateCloudForm(id: string, patch: Partial<FormDefinition>) {
  const current = await getCloudFormById(id);
  if (!current || !sql) return null;

  const next = {
    ...current,
    ...patch,
    id,
    updatedAt: new Date().toISOString()
  };

  await sql`
    UPDATE forms
    SET title = ${next.title},
        description = ${next.description},
        slug = ${next.slug},
        is_published = ${next.isPublished},
        fields = ${JSON.stringify(next.fields)},
        updated_at = ${next.updatedAt}
    WHERE id = ${id}
  `;

  return next;
}

export async function deleteCloudForm(id: string) {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();
  const rows = await sql`DELETE FROM forms WHERE id = ${id} RETURNING id`;
  return rows.length > 0;
}

export async function addCloudSubmission(submission: Submission) {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();

  await sql`
    INSERT INTO submissions (id, form_id, slug, data, created_at, user_agent)
    VALUES (
      ${submission.id},
      ${submission.formId},
      ${submission.slug},
      ${JSON.stringify(submission.data)},
      ${submission.createdAt},
      ${submission.userAgent ?? null}
    )
  `;

  return submission;
}

export async function listCloudSubmissions(formId: string) {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();
  const rows = await sql`SELECT * FROM submissions WHERE form_id = ${formId} ORDER BY created_at DESC`;
  return rows.map(toSubmission);
}

export async function listCloudUsers() {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();
  const rows = await sql`SELECT * FROM app_users ORDER BY created_at DESC`;
  return rows.map(toUser);
}

export async function getCloudUserByEmail(email: string) {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();
  const rows = await sql`SELECT * FROM app_users WHERE LOWER(email) = LOWER(${email}) LIMIT 1`;
  return rows[0] ? toUser(rows[0]) : null;
}

export async function getCloudUserById(id: string) {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();
  const rows = await sql`SELECT * FROM app_users WHERE id = ${id} LIMIT 1`;
  return rows[0] ? toUser(rows[0]) : null;
}

export async function saveCloudUser(user: AppUser) {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();

  await sql`
    INSERT INTO app_users (id, name, email, password_hash, role, created_at)
    VALUES (${user.id}, ${user.name}, ${user.email}, ${user.passwordHash}, ${user.role}, ${user.createdAt})
  `;

  return user;
}

export async function addCloudPasswordReset(reset: PasswordReset) {
  if (!sql) throw new Error("DATABASE_URL is not configured.");
  await ensureCloudStorage();

  await sql`
    INSERT INTO password_resets (id, email, token, created_at, used_at)
    VALUES (${reset.id}, ${reset.email}, ${reset.token}, ${reset.createdAt}, ${reset.usedAt ?? null})
  `;

  return reset;
}

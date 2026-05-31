import { promises as fs } from "fs";
import path from "path";
import { AppUser, FormDefinition, PasswordReset, StorageShape, Submission } from "./types";

const storagePath = path.join(process.cwd(), "data", "storage.json");

const emptyStorage: StorageShape = {
  forms: [],
  submissions: [],
  users: [],
  passwordResets: []
};

async function ensureStorage() {
  await fs.mkdir(path.dirname(storagePath), { recursive: true });

  try {
    await fs.access(storagePath);
  } catch {
    await fs.writeFile(storagePath, JSON.stringify(emptyStorage, null, 2), "utf8");
  }
}

export async function readLocalStorage(): Promise<StorageShape> {
  await ensureStorage();
  const raw = await fs.readFile(storagePath, "utf8");
  return JSON.parse(raw) as StorageShape;
}

export async function writeLocalStorage(data: StorageShape) {
  await ensureStorage();
  await fs.writeFile(storagePath, JSON.stringify(data, null, 2), "utf8");
}

export async function listLocalForms() {
  const data = await readLocalStorage();
  return data.forms.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getLocalFormById(id: string) {
  const data = await readLocalStorage();
  return data.forms.find((form) => form.id === id) ?? null;
}

export async function getLocalFormBySlug(slug: string) {
  const data = await readLocalStorage();
  return data.forms.find((form) => form.slug === slug && form.isPublished) ?? null;
}

export async function saveLocalForm(form: FormDefinition) {
  const data = await readLocalStorage();
  data.forms.push(form);
  await writeLocalStorage(data);
  return form;
}

export async function updateLocalForm(id: string, patch: Partial<FormDefinition>) {
  const data = await readLocalStorage();
  const index = data.forms.findIndex((form) => form.id === id);

  if (index === -1) return null;

  data.forms[index] = {
    ...data.forms[index],
    ...patch,
    id,
    updatedAt: new Date().toISOString()
  };

  await writeLocalStorage(data);
  return data.forms[index];
}

export async function deleteLocalForm(id: string) {
  const data = await readLocalStorage();
  const nextForms = data.forms.filter((form) => form.id !== id);

  if (nextForms.length === data.forms.length) return false;

  data.forms = nextForms;
  data.submissions = data.submissions.filter((submission) => submission.formId !== id);
  await writeLocalStorage(data);
  return true;
}

export async function addLocalSubmission(submission: Submission) {
  const data = await readLocalStorage();
  data.submissions.push(submission);
  await writeLocalStorage(data);
  return submission;
}

export async function listLocalSubmissions(formId: string) {
  const data = await readLocalStorage();
  return data.submissions
    .filter((submission) => submission.formId === formId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listLocalUsers() {
  const data = await readLocalStorage();
  return data.users ?? [];
}

export async function getLocalUserByEmail(email: string) {
  const users = await listLocalUsers();
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function getLocalUserById(id: string) {
  const users = await listLocalUsers();
  return users.find((user) => user.id === id) ?? null;
}

export async function saveLocalUser(user: AppUser) {
  const data = await readLocalStorage();
  data.users = data.users ?? [];
  data.users.push(user);
  await writeLocalStorage(data);
  return user;
}

export async function addLocalPasswordReset(reset: PasswordReset) {
  const data = await readLocalStorage();
  data.passwordResets = data.passwordResets ?? [];
  data.passwordResets.push(reset);
  await writeLocalStorage(data);
  return reset;
}

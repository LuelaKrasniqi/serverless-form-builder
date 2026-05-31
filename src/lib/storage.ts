import { FormDefinition, StorageShape, Submission } from "./types";
import {
  addCloudPasswordReset,
  addCloudSubmission,
  deleteCloudForm,
  getCloudFormById,
  getCloudFormBySlug,
  getCloudUserByEmail,
  getCloudUserById,
  listCloudForms,
  listCloudSubmissions,
  listCloudUsers,
  readCloudStorage,
  saveCloudForm,
  saveCloudUser,
  updateCloudForm
} from "./cloud-storage";
import {
  addLocalPasswordReset,
  addLocalSubmission,
  deleteLocalForm,
  getLocalFormById,
  getLocalFormBySlug,
  getLocalUserByEmail,
  getLocalUserById,
  listLocalForms,
  listLocalSubmissions,
  listLocalUsers,
  readLocalStorage,
  saveLocalForm,
  saveLocalUser,
  updateLocalForm
} from "./local-storage";
import { createDefaultAdmin } from "./auth";
import { AppUser, PasswordReset } from "./types";

const useCloudStorage = Boolean(process.env.DATABASE_URL);

export async function readStorage(): Promise<StorageShape> {
  return useCloudStorage ? readCloudStorage() : readLocalStorage();
}

export function createId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function listForms() {
  return useCloudStorage ? listCloudForms() : listLocalForms();
}

export async function getFormById(id: string) {
  return useCloudStorage ? getCloudFormById(id) : getLocalFormById(id);
}

export async function getFormBySlug(slug: string) {
  return useCloudStorage ? getCloudFormBySlug(slug) : getLocalFormBySlug(slug);
}

export async function saveForm(input: Omit<FormDefinition, "id" | "createdAt" | "updatedAt">) {
  const forms = await listForms();
  const now = new Date().toISOString();
  const baseSlug = slugify(input.slug || input.title) || "form";
  let slug = baseSlug;
  let counter = 2;

  while (forms.some((form) => form.slug === slug)) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const form: FormDefinition = {
    ...input,
    id: createId("form"),
    slug,
    createdAt: now,
    updatedAt: now
  };

  return useCloudStorage ? saveCloudForm(form) : saveLocalForm(form);
}

export async function updateForm(id: string, patch: Partial<FormDefinition>) {
  return useCloudStorage ? updateCloudForm(id, patch) : updateLocalForm(id, patch);
}

export async function deleteForm(id: string) {
  return useCloudStorage ? deleteCloudForm(id) : deleteLocalForm(id);
}

export async function addSubmission(input: Omit<Submission, "id" | "createdAt">) {
  const submission: Submission = {
    ...input,
    id: createId("sub"),
    createdAt: new Date().toISOString()
  };

  return useCloudStorage ? addCloudSubmission(submission) : addLocalSubmission(submission);
}

export async function listSubmissions(formId: string) {
  return useCloudStorage ? listCloudSubmissions(formId) : listLocalSubmissions(formId);
}

export async function ensureDefaultAdmin() {
  const users = useCloudStorage ? await listCloudUsers() : await listLocalUsers();
  if (users.some((user) => user.role === "admin")) return;

  const admin = createDefaultAdmin();
  await (useCloudStorage ? saveCloudUser(admin) : saveLocalUser(admin));
}

export async function getUserByEmail(email: string) {
  await ensureDefaultAdmin();
  return useCloudStorage ? getCloudUserByEmail(email) : getLocalUserByEmail(email);
}

export async function getUserById(id: string) {
  await ensureDefaultAdmin();
  return useCloudStorage ? getCloudUserById(id) : getLocalUserById(id);
}

export async function createUser(user: AppUser) {
  return useCloudStorage ? saveCloudUser(user) : saveLocalUser(user);
}

export async function createPasswordReset(reset: PasswordReset) {
  return useCloudStorage ? addCloudPasswordReset(reset) : addLocalPasswordReset(reset);
}

export type FieldType = "text" | "email" | "number" | "textarea" | "select";

export type FormField = {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
};

export type FormDefinition = {
  id: string;
  title: string;
  description: string;
  slug: string;
  isPublished: boolean;
  fields: FormField[];
  createdAt: string;
  updatedAt: string;
};

export type Submission = {
  id: string;
  formId: string;
  slug: string;
  data: Record<string, string>;
  createdAt: string;
  userAgent?: string;
};

export type StorageShape = {
  forms: FormDefinition[];
  submissions: Submission[];
  users?: AppUser[];
  passwordResets?: PasswordReset[];
};

export type UserRole = "admin" | "user";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
};

export type SafeUser = Omit<AppUser, "passwordHash">;

export type PasswordReset = {
  id: string;
  email: string;
  token: string;
  createdAt: string;
  usedAt?: string;
};

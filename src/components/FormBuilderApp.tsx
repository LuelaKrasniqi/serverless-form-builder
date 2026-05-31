"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Download, ExternalLink, Lock, LogOut, Plus, RefreshCw, Trash2 } from "lucide-react";
import { FieldType, FormDefinition, FormField, SafeUser, Submission } from "@/lib/types";

const fieldTypes: FieldType[] = ["text", "email", "number", "textarea", "select"];

function newField(): FormField {
  return {
    id: `field_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    label: "New field",
    type: "text",
    required: false,
    placeholder: ""
  };
}

export function FormBuilderApp() {
  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot">("login");
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<SafeUser | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [forms, setForms] = useState<FormDefinition[]>([]);
  const [title, setTitle] = useState("Customer Feedback");
  const [description, setDescription] = useState("Tell us what worked and what we can improve.");
  const [fields, setFields] = useState<FormField[]>([
    { id: "name", label: "Full name", type: "text", required: true, placeholder: "Your name" },
    { id: "email", label: "Email", type: "email", required: true, placeholder: "you@example.com" },
    { id: "message", label: "Message", type: "textarea", required: true, placeholder: "Write your feedback" }
  ]);
  const [selectedForm, setSelectedForm] = useState<FormDefinition | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [status, setStatus] = useState("");

  const publicOrigin = useMemo(() => {
    if (typeof window === "undefined") return "";
    return window.location.origin;
  }, []);

  useEffect(() => {
    async function loadSession() {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      if (response.ok) {
        const data = (await response.json()) as { user: SafeUser };
        setUser(data.user);
      }
      setAuthLoading(false);
    }

    loadSession();
  }, []);

  async function loadForms() {
    const response = await fetch("/api/forms", { cache: "no-store" });
    const data = (await response.json()) as FormDefinition[];
    setForms(data);
    if (!selectedForm && data.length > 0) {
      setSelectedForm(data[0]);
    }
  }

  async function loadSubmissions(formId: string) {
    const response = await fetch(`/api/forms/${formId}/submissions`, { cache: "no-store" });
    setSubmissions((await response.json()) as Submission[]);
  }

  useEffect(() => {
    if (user) {
      loadForms();
    }
  }, [user?.id]);

  useEffect(() => {
    if (selectedForm) {
      loadSubmissions(selectedForm.id);
    } else {
      setSubmissions([]);
    }
  }, [selectedForm?.id]);

  function updateField(id: string, patch: Partial<FormField>) {
    setFields((current) => current.map((field) => (field.id === id ? { ...field, ...patch } : field)));
  }

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");

    if (authMode === "forgot") {
      await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      setLoginError("If the account exists, a password reset request was created.");
      return;
    }

    const response = await fetch(authMode === "register" ? "/api/auth/register" : "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json();
    if (!response.ok) {
      setLoginError(data.error ?? "Authentication failed.");
      return;
    }

    setUser(data.user);
    setPassword("");
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setName("");
    setEmail("");
    setPassword("");
    setForms([]);
    setSelectedForm(null);
    setSubmissions([]);
  }

  async function createForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("Publishing form...");

    const response = await fetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        slug: title,
        isPublished: true,
        fields
      })
    });

    if (!response.ok) {
      setStatus("Could not publish the form.");
      return;
    }

    const form = (await response.json()) as FormDefinition;
    setSelectedForm(form);
    setStatus("Form published successfully.");
    await loadForms();
  }

  async function deleteSelected(id: string) {
    await fetch(`/api/forms/${id}`, { method: "DELETE" });
    setSelectedForm(null);
    setStatus("Form deleted.");
    await loadForms();
  }

  if (authLoading) {
    return (
      <main className="login-shell">
        <section className="login-card">
          <p className="card-meta">Loading session...</p>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="login-shell">
        <form className="login-card form-stack" onSubmit={submitAuth}>
          <div className="login-icon">
            <Lock size={24} />
          </div>
          <div>
            <h1>Serverless Form Builder</h1>
            <p className="card-meta">
              {authMode === "register"
                ? "Create a user account."
                : authMode === "forgot"
                  ? "Request a password reset."
                  : "Login to open your dashboard."}
            </p>
          </div>
          <div className="auth-tabs">
            <button className={authMode === "login" ? "active" : ""} type="button" onClick={() => setAuthMode("login")}>
              Login
            </button>
            <button className={authMode === "register" ? "active" : ""} type="button" onClick={() => setAuthMode("register")}>
              Register
            </button>
            <button className={authMode === "forgot" ? "active" : ""} type="button" onClick={() => setAuthMode("forgot")}>
              Forgot
            </button>
          </div>
          {authMode === "register" && (
            <div className="field-row">
              <label htmlFor="register-name">Name</label>
              <input id="register-name" className="input" value={name} onChange={(event) => setName(event.target.value)} />
            </div>
          )}
          <div className="field-row">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              className="input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
            />
          </div>
          {authMode !== "forgot" && (
            <div className="field-row">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                className="input"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={authMode === "register" ? "new-password" : "current-password"}
              />
            </div>
          )}
          <button className="btn primary" type="submit">
            <Lock size={18} /> {authMode === "register" ? "Register" : authMode === "forgot" ? "Send reset request" : "Log in"}
          </button>
          {loginError && <p className={authMode === "forgot" ? "success" : "error"}>{loginError}</p>}
          <p className="card-meta">Admin demo: admin@example.com / admin123</p>
        </form>
      </main>
    );
  }

  if (user.role === "user") {
    return (
      <main className="shell">
        <header className="topbar">
          <div className="brand">
            <h1>User Dashboard</h1>
            <p>Welcome, {user.name}. Open a published form and submit your response.</p>
          </div>
          <button className="btn" type="button" onClick={logout}>
            <LogOut size={18} /> Log out
          </button>
        </header>
        <section className="panel" style={{ maxWidth: 920, margin: "0 auto" }}>
          <div className="actions" style={{ justifyContent: "space-between", marginBottom: 14 }}>
            <h2 style={{ margin: 0 }}>Available forms</h2>
            <button className="btn icon-btn" type="button" title="Refresh" onClick={loadForms}>
              <RefreshCw size={18} />
            </button>
          </div>
          <div className="cards">
            {forms.length === 0 && <p className="card-meta">No published forms yet.</p>}
            {forms.map((form) => (
              <article className="card" key={form.id}>
                <div>
                  <h3>{form.title}</h3>
                  <p className="card-meta">{form.description}</p>
                </div>
                <a className="btn primary" href={`/f/${form.slug}`} target="_blank">
                  <ExternalLink size={18} /> Open form
                </a>
              </article>
            ))}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">
          <h1>Admin Dashboard</h1>
          <p>Build forms, publish hosted endpoints, collect submissions, export CSV.</p>
        </div>
        <button className="btn" type="button" onClick={logout}>
          <LogOut size={18} /> Log out
        </button>
      </header>

      <section className="dashboard">
        <form className="panel form-stack" onSubmit={createForm}>
          <h2>Form builder</h2>
          <div className="field-row">
            <label htmlFor="title">Title</label>
            <input id="title" className="input" value={title} onChange={(event) => setTitle(event.target.value)} />
          </div>
          <div className="field-row">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              className="textarea"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <h3>Fields</h3>
          {fields.map((field) => (
            <div className="field-editor" key={field.id}>
              <div className="field-editor-header">
                <strong>{field.label || "Untitled field"}</strong>
                <button
                  className="btn icon-btn danger"
                  type="button"
                  title="Remove field"
                  onClick={() => setFields((current) => current.filter((item) => item.id !== field.id))}
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <div className="grid-2">
                <div className="field-row">
                  <label>Label</label>
                  <input className="input" value={field.label} onChange={(event) => updateField(field.id, { label: event.target.value })} />
                </div>
                <div className="field-row">
                  <label>Type</label>
                  <select className="select" value={field.type} onChange={(event) => updateField(field.id, { type: event.target.value as FieldType })}>
                    {fieldTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field-row">
                <label>Placeholder / options</label>
                <input
                  className="input"
                  value={field.type === "select" ? field.options?.join(", ") ?? "" : field.placeholder ?? ""}
                  onChange={(event) =>
                    field.type === "select"
                      ? updateField(field.id, { options: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) })
                      : updateField(field.id, { placeholder: event.target.value })
                  }
                  placeholder={field.type === "select" ? "Small, Medium, Large" : "Placeholder text"}
                />
              </div>
              <label className="actions">
                <input
                  type="checkbox"
                  checked={field.required}
                  onChange={(event) => updateField(field.id, { required: event.target.checked })}
                />
                Required field
              </label>
            </div>
          ))}

          <div className="actions">
            <button className="btn" type="button" onClick={() => setFields((current) => [...current, newField()])}>
              <Plus size={18} /> Add field
            </button>
            <button className="btn primary" type="submit">
              <ExternalLink size={18} /> Publish hosted form
            </button>
          </div>
          {status && <p className="success">{status}</p>}
        </form>

        <section className="panel">
          <div className="actions" style={{ justifyContent: "space-between", marginBottom: 14 }}>
            <h2 style={{ margin: 0 }}>Published forms</h2>
            <button className="btn icon-btn" type="button" title="Refresh" onClick={loadForms}>
              <RefreshCw size={18} />
            </button>
          </div>

          <div className="cards">
            {forms.length === 0 && <p className="card-meta">No forms yet. Publish one from the builder.</p>}
            {forms.map((form) => (
              <article className="card" key={form.id}>
                <div>
                  <h3>{form.title}</h3>
                  <p className="card-meta">{form.description}</p>
                  <p className="card-meta">Endpoint: /api/submit/{form.slug}</p>
                </div>
                <div className="actions">
                  <button className="btn" type="button" onClick={() => setSelectedForm(form)}>
                    View submissions
                  </button>
                  <a className="btn" href={`/f/${form.slug}`} target="_blank">
                    <ExternalLink size={18} /> Open hosted form
                  </a>
                  <a className="btn" href={`/api/forms/${form.id}/export`}>
                    <Download size={18} /> CSV
                  </a>
                  <button className="btn icon-btn danger" title="Delete form" type="button" onClick={() => deleteSelected(form.id)}>
                    <Trash2 size={18} />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {selectedForm && (
            <div className="preview-box" style={{ marginTop: 16 }}>
              <h3>{selectedForm.title} submissions</h3>
              <p className="card-meta">
                Public URL: {publicOrigin}/f/{selectedForm.slug}
              </p>
              {submissions.length === 0 ? (
                <p className="card-meta">No submissions yet.</p>
              ) : (
                <div className="cards">
                  {submissions.map((submission) => (
                    <div className="card" key={submission.id}>
                      <strong>{new Date(submission.createdAt).toLocaleString()}</strong>
                      {selectedForm.fields.map((field) => (
                        <p key={field.id} className="card-meta">
                          <strong>{field.label}:</strong> {submission.data[field.id] || "-"}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

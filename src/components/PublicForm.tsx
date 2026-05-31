"use client";

import { FormEvent, useState } from "react";
import { FormDefinition } from "@/lib/types";

export function PublicForm({ form }: { form: FormDefinition }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    const response = await fetch(`/api/submit/${form.slug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    setStatus(response.ok ? "sent" : "error");
    if (response.ok) {
      event.currentTarget.reset();
    }
  }

  return (
    <form className="google-form-stack" onSubmit={submitForm}>
      {form.fields.map((field) => (
        <div className="google-question" key={field.id}>
          <label htmlFor={field.id}>
            {field.label}
            {field.required && <span aria-label="required"> *</span>}
          </label>
          {field.type === "textarea" ? (
            <textarea id={field.id} name={field.id} className="google-input google-textarea" required={field.required} placeholder={field.placeholder} />
          ) : field.type === "select" ? (
            <select id={field.id} name={field.id} className="google-input" required={field.required}>
              <option value="">Choose an option</option>
              {(field.options ?? []).map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : (
            <input id={field.id} name={field.id} className="google-input" type={field.type} required={field.required} placeholder={field.placeholder} />
          )}
        </div>
      ))}
      <div className="google-form-footer">
        <button className="google-submit" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending..." : "Submit"}
        </button>
        {status === "sent" && <p className="success">Submission saved successfully.</p>}
        {status === "error" && <p className="error">Something went wrong. Please try again.</p>}
      </div>
    </form>
  );
}

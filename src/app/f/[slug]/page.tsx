import { notFound } from "next/navigation";
import { PublicForm } from "@/components/PublicForm";
import { getFormBySlug } from "@/lib/storage";

export default async function HostedFormPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const form = await getFormBySlug(slug);

  if (!form) {
    notFound();
  }

  return (
    <main className="google-form-shell">
      <section className="google-form-wrap">
        <header className="google-form-title">
          <div className="google-form-accent" />
          <h1>{form.title}</h1>
          <p>{form.description}</p>
        </header>
        <PublicForm form={form} />
      </section>
    </main>
  );
}

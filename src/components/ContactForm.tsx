"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { contactSchema } from "@/lib/rfq-schema";

type Errors = Record<string, string[] | undefined>;

async function submit(data: Record<string, string>) {
  const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) {
    const e = new Error(json.message ?? "Submission failed") as Error & { fields?: Errors };
    e.fields = json.errors;
    throw e;
  }
}

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const m = useMutation({ mutationFn: submit, onError: (e: Error & { fields?: Errors }) => setErrors(e.fields ?? {}), onSuccess: () => setErrors({}) });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    const check = contactSchema.safeParse(data);
    if (!check.success) { setErrors(check.error.flatten().fieldErrors); return; }
    setErrors({});
    m.mutate(data);
  }

  if (m.isSuccess)
    return (
      <div role="status" className="border-l-4 border-amber bg-mist p-6">
        <h3>Message sent</h3>
        <p className="mt-2 text-slate-muted">The team will reply by email.</p>
      </div>
    );

  const f = (n: string) => ({ id: n, name: n, className: "field", "aria-invalid": errors[n] ? true : undefined, "aria-describedby": errors[n] ? `${n}-err` : undefined });
  const err = (n: string) => (errors[n] ? <p id={`${n}-err`} className="mt-1 text-xs text-red-700">{errors[n]![0]}</p> : null);

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 md:grid-cols-2">
      <div className="hidden" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div><label htmlFor="fullName" className="label">Full name</label><input {...f("fullName")} autoComplete="name" />{err("fullName")}</div>
      <div><label htmlFor="email" className="label">Email</label><input {...f("email")} type="email" autoComplete="email" />{err("email")}</div>
      <div><label htmlFor="company" className="label">Company (optional)</label><input {...f("company")} autoComplete="organization" />{err("company")}</div>
      <div><label htmlFor="phone" className="label">Phone (optional)</label><input {...f("phone")} type="tel" autoComplete="tel" />{err("phone")}</div>
      <div className="md:col-span-2"><label htmlFor="subject" className="label">Subject</label><input {...f("subject")} />{err("subject")}</div>
      <div className="md:col-span-2"><label htmlFor="message" className="label">Message</label><textarea {...f("message")} rows={5} />{err("message")}</div>
      {m.isError && !Object.keys(errors).length && <p role="alert" className="md:col-span-2 text-sm text-red-700">{m.error.message}</p>}
      <div className="md:col-span-2"><button type="submit" disabled={m.isPending} className="btn-primary disabled:opacity-60">{m.isPending ? "Sending…" : "Send message"}</button></div>
    </form>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { submitContact } from "./submitContact";

type Errors = Record<string, string[] | undefined>;

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = submitContact(Object.fromEntries(new FormData(e.currentTarget)));
    setErrors(result.ok ? {} : result.errors);
  }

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
      <div className="md:col-span-2"><button type="submit" className="btn-primary">Continue in Gmail</button></div>
    </form>
  );
}
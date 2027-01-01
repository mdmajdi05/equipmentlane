"use client";

import { useState, type FormEvent } from "react";
import { submitContact } from "./submitContact";

type Errors = Record<string, string[] | undefined>;

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      const result = submitContact(Object.fromEntries(new FormData(form)));
      if (result.ok) {
        setErrors({});
        setFormError("");
        setSent(true);
      } else {
        setSent(false);
        setErrors(result.errors ?? {});
        setFormError("Please check the highlighted fields and try again.");
      }
    } catch {
      setSent(false);
      setFormError("We could not open the mail composer. Please email sales@equipmentlane.com directly.");
    }
  }

  const f = (n: string) => ({
    id: n,
    name: n,
    className: "field",
    "aria-invalid": errors[n] ? true : undefined,
    "aria-describedby": errors[n] ? `${n}-err` : undefined,
    required: n === "fullName" || n === "email" || n === "subject" || n === "message",
  });
  const err = (n: string) => (errors[n] ? <p id={`${n}-err`} className="mt-1 text-xs font-medium text-red-700">{errors[n]![0]}</p> : null);

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 md:grid-cols-2">
      <div className="hidden" aria-hidden>
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {sent && (
        <div role="status" className="md:col-span-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          A pre-filled Gmail draft has opened in a new tab. Review the message and press Send to deliver it to sales@equipmentlane.com.
        </div>
      )}
      {formError && (
        <p role="alert" className="md:col-span-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </p>
      )}
      <div>
        <label htmlFor="fullName" className="label">Full name <span className="text-red-600" aria-hidden>*</span></label>
        <input {...f("fullName")} autoComplete="name" placeholder="Your name" />
        {err("fullName")}
      </div>
      <div>
        <label htmlFor="email" className="label">Business email <span className="text-red-600" aria-hidden>*</span></label>
        <input {...f("email")} type="email" autoComplete="email" placeholder="name@company.com" />
        {err("email")}
      </div>
      <div>
        <label htmlFor="company" className="label">Company <span className="font-normal text-slate-muted">(optional)</span></label>
        <input {...f("company")} autoComplete="organization" placeholder="Company name" />
        {err("company")}
      </div>
      <div>
        <label htmlFor="phone" className="label">Phone <span className="font-normal text-slate-muted">(optional)</span></label>
        <input {...f("phone")} type="tel" autoComplete="tel" placeholder="+1 000 000 0000" />
        {err("phone")}
      </div>
      <div className="md:col-span-2">
        <label htmlFor="subject" className="label">Subject <span className="text-red-600" aria-hidden>*</span></label>
        <input {...f("subject")} placeholder="Part enquiry, AOG request or general question" />
        {err("subject")}
      </div>
      <div className="md:col-span-2">
        <label htmlFor="message" className="label">Message <span className="text-red-600" aria-hidden>*</span></label>
        <textarea {...f("message")} rows={5} placeholder="Part number, quantity, condition, documentation needs and delivery country" className="field" />
        {err("message")}
      </div>
      <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs leading-relaxed text-slate-muted">
          Submitting opens a pre-filled Gmail compose window addressed to sales@equipmentlane.com. You review and send the email yourself.
        </p>
        <button type="submit" className="btn-primary shrink-0 !rounded-full !px-7">
          {sent ? "Open Gmail compose again" : "Continue in Gmail"}
        </button>
      </div>
    </form>
  );
}

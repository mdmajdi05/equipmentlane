"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { INQUIRY_TYPES, rfqSchema } from "@/lib/rfq-schema";

type Props = { productName?: string; partNumber?: string; inquiryType?: string };
type Errors = Record<string, string[] | undefined>;

async function submitRfq(fd: FormData) {
  const res = await fetch("/api/rfq", { method: "POST", body: fd });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) {
    const err = new Error(json.message ?? "Submission failed") as Error & { fields?: Errors };
    err.fields = json.errors;
    throw err;
  }
  return json;
}

export function QuoteForm({ productName = "", partNumber = "", inquiryType = "Request a Quote" }: Props) {
  const [errors, setErrors] = useState<Errors>({});
  const mutation = useMutation({
    mutationFn: submitRfq,
    onError: (e: Error & { fields?: Errors }) => setErrors(e.fields ?? {}),
    onSuccess: () => setErrors({}),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const check = rfqSchema.safeParse(Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string")));
    if (!check.success) {
      setErrors(check.error.flatten().fieldErrors);
      return;
    }
    setErrors({});
    mutation.mutate(fd);
  }

  if (mutation.isSuccess) {
    return (
      <div role="status" className="border-l-4 border-amber bg-mist p-6">
        <h2 className="text-xl">Request received</h2>
        <p className="mt-2 text-slate-muted">Our sales team will review the part number and quantity and reply by email. Confirmation of availability and terms is provided in the quotation.</p>
      </div>
    );
  }

  const field = (name: string) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-err` : undefined,
    className: "field",
  });
  const err = (name: string) =>
    errors[name] ? <p id={`${name}-err`} className="mt-1 text-xs text-red-700">{errors[name]![0]}</p> : null;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 md:grid-cols-2">
      <div className="hidden" aria-hidden>
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="md:col-span-2">
        <label htmlFor="inquiryType" className="label">Inquiry type</label>
        <select {...field("inquiryType")} defaultValue={inquiryType}>
          {INQUIRY_TYPES.map((t, i) => <option key={`inquiry-${i}-${t}`}>{t}</option>)}
        </select>
        {err("inquiryType")}
      </div>

      <div><label htmlFor="fullName" className="label">Full name</label><input {...field("fullName")} autoComplete="name" />{err("fullName")}</div>
      <div><label htmlFor="company" className="label">Company name</label><input {...field("company")} autoComplete="organization" />{err("company")}</div>
      <div><label htmlFor="email" className="label">Business email</label><input {...field("email")} type="email" autoComplete="email" />{err("email")}</div>
      <div><label htmlFor="phone" className="label">Phone number</label><input {...field("phone")} type="tel" autoComplete="tel" />{err("phone")}</div>
      <div><label htmlFor="country" className="label">Country</label><input {...field("country")} autoComplete="country-name" />{err("country")}</div>
      <div><label htmlFor="quantity" className="label">Required quantity</label><input {...field("quantity")} type="number" min={1} defaultValue={1} inputMode="numeric" />{err("quantity")}</div>
      <div><label htmlFor="productName" className="label">Product name</label><input {...field("productName")} defaultValue={productName} />{err("productName")}</div>
      <div><label htmlFor="partNumber" className="label">Part number / MPN</label><input {...field("partNumber")} defaultValue={partNumber} />{err("partNumber")}</div>

      <div className="md:col-span-2">
        <label htmlFor="message" className="label">Message (optional)</label>
        <textarea {...field("message")} rows={4} placeholder="Condition required, certification paperwork, delivery location, target date" />
        {err("message")}
      </div>

      {mutation.isError && !Object.keys(errors).length && (
        <p role="alert" className="md:col-span-2 text-sm text-red-700">{mutation.error.message}</p>
      )}
      <div className="md:col-span-2">
        <button type="submit" disabled={mutation.isPending} className="btn-primary disabled:opacity-60">
          {mutation.isPending ? "Sending…" : "Submit request"}
        </button>
      </div>
    </form>
  );
}

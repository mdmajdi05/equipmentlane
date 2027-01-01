"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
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
      <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-8">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-2xl">Request received</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-ink/85">
          Our sales team will review the part number and quantity and reply by email. Availability, condition,
          documentation and commercial terms are confirmed in the written quotation.
        </p>
        <button type="button" onClick={() => mutation.reset()} className="btn-secondary mt-6 !rounded-full">
          Submit another request
        </button>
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
    errors[name] ? <p id={`${name}-err`} className="mt-1 text-xs font-medium text-red-700">{errors[name]![0]}</p> : null;
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 md:grid-cols-2">
      <div className="hidden" aria-hidden>
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <p className="md:col-span-2 -mb-1 text-xs text-slate-muted">
        Fields marked <span className="text-red-600">*</span> are required. We use these details only to prepare your quotation.
      </p>

      {hasErrors && (
        <div role="alert" className="md:col-span-2 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Please correct the highlighted fields before submitting.</span>
        </div>
      )}

      <div className="md:col-span-2">
        <label htmlFor="inquiryType" className="label">Inquiry type <span className="text-red-600" aria-hidden="true">*</span></label>
        <select {...field("inquiryType")} defaultValue={inquiryType}>
          {INQUIRY_TYPES.map((t, i) => <option key={`inquiry-${i}-${t}`}>{t}</option>)}
        </select>
        {err("inquiryType")}
      </div>

      <div>
        <label htmlFor="fullName" className="label">Full name <span className="text-red-600" aria-hidden="true">*</span></label>
        <input {...field("fullName")} autoComplete="name" placeholder="Your name" />
        {err("fullName")}
      </div>
      <div>
        <label htmlFor="company" className="label">Company name <span className="text-red-600" aria-hidden="true">*</span></label>
        <input {...field("company")} autoComplete="organization" placeholder="Company or organisation" />
        {err("company")}
      </div>
      <div>
        <label htmlFor="email" className="label">Business email <span className="text-red-600" aria-hidden="true">*</span></label>
        <input {...field("email")} type="email" autoComplete="email" placeholder="name@company.com" />
        {err("email")}
      </div>
      <div>
        <label htmlFor="phone" className="label">Phone number <span className="text-red-600" aria-hidden="true">*</span></label>
        <input {...field("phone")} type="tel" autoComplete="tel" placeholder="+1 000 000 0000" />
        {err("phone")}
      </div>
      <div>
        <label htmlFor="country" className="label">Country <span className="text-red-600" aria-hidden="true">*</span></label>
        <input {...field("country")} autoComplete="country-name" placeholder="Delivery country" />
        {err("country")}
      </div>
      <div>
        <label htmlFor="quantity" className="label">Required quantity <span className="text-red-600" aria-hidden="true">*</span></label>
        <input {...field("quantity")} type="number" min={1} defaultValue={1} inputMode="numeric" />
        {err("quantity")}
      </div>
      <div>
        <label htmlFor="productName" className="label">Product name <span className="text-red-600" aria-hidden="true">*</span></label>
        <input {...field("productName")} defaultValue={productName} placeholder="e.g. Turbine blade assembly" />
        {err("productName")}
      </div>
      <div>
        <label htmlFor="partNumber" className="label">Part number / MPN <span className="text-red-600" aria-hidden="true">*</span></label>
        <input {...field("partNumber")} defaultValue={partNumber} placeholder="Exact OEM part number or NSN" />
        {err("partNumber")}
      </div>

      <div className="md:col-span-2">
        <label htmlFor="message" className="label">Message <span className="font-normal text-slate-muted">(optional)</span></label>
        <textarea
          {...field("message")}
          rows={4}
          placeholder="Condition required (new / overhauled / serviceable / as removed), release documents, aircraft or engine type, target date"
        />
        {err("message")}
      </div>

      {mutation.isError && !hasErrors && (
        <p role="alert" className="md:col-span-2 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {mutation.error.message}
        </p>
      )}
      <div className="md:col-span-2 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={mutation.isPending} className="btn-primary !rounded-full !px-7 disabled:opacity-60">
          {mutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Sending…
            </>
          ) : (
            "Submit request"
          )}
        </button>
        <p className="text-xs text-slate-muted">No account or online payment required.</p>
      </div>
    </form>
  );
}

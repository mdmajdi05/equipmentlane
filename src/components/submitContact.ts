import { contactSchema } from "@/lib/rfq-schema";

export function submitContact(values: Record<string, unknown>) {
  if (values.website) return { ok: true as const }; // honeypot

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { ok: false as const, errors: parsed.error.flatten().fieldErrors };

  const data: Record<string, unknown> = parsed.data;
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: "sales@equipmentlane.com",
    su: `[contact] ${data.subject || "Website inquiry"} - ${data.fullName}`,
    body: Object.entries(data)
      .filter(([key, value]) => key !== "website" && value)
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n"),
  });
  const url = `https://mail.google.com/mail/?${params}`;
  const win = window.open(url, "_blank");
  if (win) {
    win.opener = null;
  } else {
    window.location.href = url;
  }
  return { ok: true as const };
}

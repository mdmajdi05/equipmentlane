import { SITE } from "@/lib/site";

export type MailDraft = { subject?: string; body?: string };
export type Platform = "ios" | "android" | "desktop";

export const SALES_EMAIL = SITE.contact.email;

export function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

const q = (o: Record<string, string | undefined>) =>
  Object.entries(o)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`)
    .join("&");

export function mailLinks({ subject = "Request for Quote", body = "" }: MailDraft, platform: Platform) {
  const to = SALES_EMAIL;
  const params = q({ subject, body });
  const android = (pkg: string) => `intent://${to}?${params}#Intent;scheme=mailto;package=${pkg};end`;
  return {
    default: `mailto:${to}?${params}`,
    gmailWeb: `https://mail.google.com/mail/?view=cm&fs=1&${q({ to, su: subject, body })}`,
    gmailApp:
      platform === "ios" ? `googlegmail:///co?${q({ to, subject, body })}`
      : platform === "android" ? android("com.google.android.gm")
      : `mailto:${to}?${params}`,
    outlookWeb: `https://outlook.office.com/mail/deeplink/compose?${q({ to, subject, body })}`,
    outlookApp:
      platform === "ios" ? `ms-outlook://compose?${q({ to, subject, body })}`
      : platform === "android" ? android("com.microsoft.office.outlook")
      : `ms-outlook://compose?${q({ to, subject, body })}`,
    yahooWeb: `https://compose.mail.yahoo.com/?${q({ to, subject, body })}`,
    yahooApp:
      platform === "ios" ? `ymail://mail/compose?${q({ to, subject, body })}`
      : platform === "android" ? android("com.yahoo.mobile.client.android.mail")
      : `ymail://mail/compose?${q({ to, subject, body })}`,
  };
}

export function gmailComposeUrl({ subject = "Request for Quote", body = "" }: MailDraft = {}) {
  return `https://mail.google.com/mail/?view=cm&fs=1&${q({ to: SALES_EMAIL, su: subject, body })}`;
}

export const salesEmailLink = gmailComposeUrl(quoteDraft());

export function quoteDraft(product?: string, mpn?: string): Required<MailDraft> {
  const subject = product || mpn ? `RFQ: ${[product, mpn && `(${mpn})`].filter(Boolean).join(" ")}` : "Request for Quote";
  const body = [
    "Hello,",
    "",
    "Please quote the following:",
    `Part number / MPN: ${mpn ?? ""}`,
    `Product name: ${product ?? ""}`,
    "Quantity:",
    "Condition required (new / overhauled / serviceable / as removed):",
    "Release documentation required:",
    "Aircraft or engine type:",
    "Delivery country and need-by date:",
    "",
    "Company:",
    "Name:",
    "Phone:",
  ].join("\n");
  return { subject, body };
}

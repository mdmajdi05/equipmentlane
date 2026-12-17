import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { QuoteForm } from "@/components/QuoteForm";
import { INQUIRY_TYPES } from "@/lib/rfq-schema";
import { breadcrumbLd, buildMetadata, faqLd, type FAQ } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Request a Quote for Aircraft Parts | EquipmentLane",
  description: "Submit a request for quote for aircraft or engine spare parts. Provide the part number, quantity and condition; our sales team replies by email with terms.",
  path: "/request-a-quote",
  keywords: ["aircraft parts quote", "aviation spare parts RFQ", "aircraft engine parts quotation", "request aircraft parts availability"],
});

const faqs: FAQ[] = [
  { q: "What happens after I submit a quote request?", a: "The sales team reviews the part number and quantity, checks sourcing, and replies by email with availability, condition and terms." },
  { q: "Which fields are required?", a: "Name, company, business email, phone, country, product name, part number or MPN, and quantity. The message is optional." },
  { q: "Can I send a part list or drawing?", a: "The form does not take file uploads. Paste key lines into the message, or email lists and drawings to sales@equipmentlane.com." },
  { q: "Is submitting a request a commitment to buy?", a: "No. A request asks for a quotation only. Nothing is purchased until you accept written terms." },
  { q: "Can I request availability or technical details instead of a price?", a: "Yes. Choose Product Availability, Product Information or Technical Specification as the inquiry type." },
];

export default async function Page({ searchParams }: { searchParams: Promise<{ product?: string; mpn?: string; inquiry?: string }> }) {
  const sp = await searchParams;
  const inquiry = INQUIRY_TYPES.find((t) => t === sp.inquiry) ?? "Request a Quote";
  const crumbs = [{ name: "Home", path: "/" }, { name: "Request a Quote", path: "/request-a-quote" }];
  return (
    <>
      <section className="border-b border-slate-line bg-mist">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="mt-4">Request a quote</h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-muted">Tell us the part number and quantity. We reply with availability, condition and terms by email.</p>
        </div>
      </section>
      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1fr_340px]">
        <div>
          <QuoteForm productName={sp.product?.slice(0, 200)} partNumber={sp.mpn?.slice(0, 100)} inquiryType={inquiry} />
        </div>
        <aside>
          <h2 className="text-lg">Questions about the process</h2>
          <div className="mt-3"><FaqAccordion faqs={faqs} /></div>
        </aside>
      </div>
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(faqs)]} />
    </>
  );
}

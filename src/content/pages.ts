import type { FAQ } from "@/lib/seo";

export type Section = { heading: string; body: string[] };
export type PageContent = {
  path: string;
  metaTitle: string; // 50-60 chars
  metaDescription: string; // 150-160 chars
  keywords: string[];
  h1: string;
  intro: string;
  sections: Section[];
  faqs: FAQ[]; // exactly five
  schemaType?: "WebPage" | "AboutPage" | "ContactPage";
};

export const PAGES: Record<string, PageContent> = {
  about: {
    path: "/about-us",
    metaTitle: "About EquipmentLane | Aviation Parts Sourcing Partner",
    metaDescription: "Aviation parts sourcing by quotation: see how EquipmentLane handles aircraft spare part requests, what we confirm before quoting and how to start.",
    keywords: ["aviation parts sourcing", "aircraft spare parts procurement", "aviation parts quotation", "EquipmentLane"],
    h1: "Aviation Parts Sourcing by Quotation",
    schemaType: "AboutPage",
    intro: "EquipmentLane is a quotation-based sourcing website for aircraft and engine spare parts. Our aviation parts sourcing process starts with your part number and quantity; our sales team responds with availability, condition and commercial terms.",
    sections: [
      {
        heading: "How we work",
        body: [
          "Aircraft maintenance rarely starts with a catalogue. It starts with a part number from an illustrated parts catalogue, a task card or a removal tag. We built this site around that reality: you give us the part number, we work from it.",
          "There is no cart and no listed price. Pricing, lead time and condition depend on the part, the quantity and the paperwork you need, so each of those is confirmed in a written quotation.",
        ],
      },
      {
        heading: "What we confirm before we quote",
        body: [
          "Before a quotation goes out we confirm the exact part number and any alternates you will accept, the condition required (new, overhauled, serviceable or as removed), and the release documentation your quality department expects.",
          "If we cannot confirm any of these for a given part, the quotation says so. We do not publish certifications or manufacturer relationships on this site that we cannot document.",
        ],
      },
      {
        heading: "Who we support",
        body: [
          "Requests typically come from procurement teams at airlines, MRO shops, charter and business aviation operators, and parts brokers. Quantities range from a single rotable to repeat consumables orders.",
        ],
      },
    ],
    faqs: [
      { q: "What does EquipmentLane do?", a: "EquipmentLane handles requests for aircraft and engine spare parts by quotation. You submit a part number and quantity, and our sales team replies with availability, condition and terms." },
      { q: "Can I buy parts online from EquipmentLane?", a: "No. There is no online checkout or fixed pricing. Every order starts with a request for quote so that part number, condition and documentation can be confirmed first." },
      { q: "Who should send a request?", a: "Procurement and maintenance planning teams at airlines, MROs, operators and parts distributors. Business email addresses are preferred so we can verify the requester." },
      { q: "Is EquipmentLane an authorized distributor of any manufacturer?", a: "This site does not claim any manufacturer authorization. Where a manufacturer name appears it identifies the part number only. Sourcing details are given in each quotation." },
      { q: "How do I contact the team?", a: "Use the Request a Quote form or email sales@equipmentlane.com with the part number, quantity and any condition or paperwork requirements." },
    ],
  },
  industries: {
    path: "/industries",
    metaTitle: "Industries We Serve | Aviation Parts Procurement Help",
    metaDescription: "Aviation spare parts requests for airlines, MROs, business aviation, cargo and helicopter operators, and distributors. See how each buyer uses our RFQ process.",
    keywords: ["aviation parts procurement", "airline spare parts sourcing", "MRO aviation parts", "aircraft parts distributors"],
    h1: "Industries We Serve",
    intro: "Different operators buy parts differently. This page explains the buyer types we handle requests from and what each usually needs in a quotation.",
    sections: [
      { heading: "Airlines and cargo operators", body: ["Fleet planners and materials managers need quotes against specific part numbers with clear condition and documentation. Turnaround time on a quotation matters as much as price when an aircraft is waiting."] },
      { heading: "MRO and repair stations", body: ["Repair stations typically source consumables, hardware and rotables for customer work orders. They often need documentation that matches the work scope, so state the release paperwork you require in the request."] },
      { heading: "Business aviation and charter", body: ["Smaller fleets buy in lower quantities and often need a part located quickly. A complete part number and aircraft or engine type shortens the quotation cycle."] },
      { heading: "Helicopter and turboprop operators", body: ["Rotorcraft and turboprop fleets use many type-specific components. Include the aircraft or engine model so alternates and compatibility can be checked against your data."] },
      { heading: "Distributors and brokers", body: ["Resellers can submit bulk lists for availability checks. Use the Bulk Order inquiry type and list part numbers and quantities in the message, or email a spreadsheet to sales@equipmentlane.com."] },
    ],
    faqs: [
      { q: "Which aviation sectors can request quotes?", a: "Airlines, cargo operators, MRO and repair stations, business aviation and charter operators, helicopter operators, and parts distributors." },
      { q: "Can I send a list of part numbers instead of one item?", a: "Yes. Choose the Bulk Order inquiry type and list part numbers and quantities in the message, or email a CSV or XLSX to sales@equipmentlane.com." },
      { q: "Do you support urgent or AOG requests?", a: "State urgency in the message field. Response times and any expedited handling are confirmed by the sales team, as this site does not publish a service-level guarantee." },
      { q: "What information helps speed up a quotation?", a: "Exact part number, quantity, required condition, release documentation, aircraft or engine type, and destination country." },
      { q: "Do you quote for military or government buyers?", a: "Send the request with your requirements. Eligibility depends on the part and applicable export rules, which are reviewed per request." },
    ],
  },
  quality: {
    path: "/quality-compliance",
    metaTitle: "Quality and Compliance | Aviation Parts Documentation",
    metaDescription: "Aviation parts documentation explained: how EquipmentLane treats traceability, condition and release certificates in every written quotation.",
    keywords: ["aviation parts documentation", "aircraft part traceability", "FAA 8130-3", "EASA Form 1", "aviation parts compliance"],
    h1: "Quality, Compliance and Aviation Parts Documentation",
    intro: "In aviation, a part is only as useful as its paperwork. This aviation parts documentation guide explains what buyers commonly ask for and how we treat traceability, condition and release certificates in quotations.",
    sections: [
      { heading: "What is traceability and why does it matter?", body: ["Traceability is the documented chain linking a part to its origin and maintenance history. Operators and repair stations use it to show that a component is acceptable for installation under their approvals."] },
      { heading: "Common release documents", body: ["Buyers commonly ask for an EASA Form 1, an FAA Form 8130-3, or a certificate of conformity depending on the part and its condition. Which document applies depends on the part's status and the buyer's approvals, so we list what is available in each quotation."] },
      { heading: "Our position on claims", body: ["This website does not state any certification, accreditation or authorized-distributor status. If a quotation carries specific documentation, it says so for that part. Placeholders on this site will be replaced only with documented facts."] },
    ],
    faqs: [
      { q: "What documents can come with an aircraft part?", a: "Common examples are EASA Form 1, FAA Form 8130-3 and certificates of conformity. Availability depends on the part and its condition, and is stated in the quotation." },
      { q: "Does EquipmentLane hold any certifications?", a: "No certifications are claimed on this website. Any that apply will be published here only once documented." },
      { q: "How do I request specific paperwork?", a: "Name the document in the message field of the quote form, for example the release certificate your quality department requires." },
      { q: "What does part condition mean?", a: "Condition describes the part's status, such as new, overhauled, serviceable or as removed. It affects price, lead time and the documentation available." },
      { q: "Can I get an alternate part number?", a: "Tell us which alternates your approvals allow. We quote against acceptable alternates where they can be sourced and documented." },
    ],
  },
  contact: {
    path: "/contact-us",
    metaTitle: "Contact EquipmentLane | Aviation Parts Sales Team Email",
    metaDescription: "Contact the EquipmentLane sales team about aircraft spare parts, availability and quotations. Email or submit a request with your part number and quantity.",
    keywords: ["contact aircraft parts supplier", "aviation parts quote", "aircraft spare parts availability", "EquipmentLane contact"],
    h1: "Contact Our Sales Team",
    schemaType: "ContactPage",
    intro: "The fastest way to reach us is a request for quote with the part number and quantity. For general questions, email sales@equipmentlane.com or call +1 (713) 766-0381.",
    sections: [
      { heading: "Email", body: ["sales@equipmentlane.com"] },
      { heading: "What to include", body: ["Part number or MPN, quantity, required condition, the documentation you need, the aircraft or engine type, and the delivery country. The more precise the part number, the faster we can respond."] },
    ],
    faqs: [
      { q: "How do I contact EquipmentLane?", a: "Email sales@equipmentlane.com, call +1 (713) 766-0381, or submit the Request a Quote form with your part number and quantity." },
      { q: "How quickly will I get a reply?", a: "Response times are not guaranteed on this site. State any urgency or AOG need in your message and the sales team will prioritise accordingly." },
      { q: "Can I send technical drawings or documents?", a: "The quote form does not take file uploads. Email drawings, photos or part lists to sales@equipmentlane.com and reference your request." },
      { q: "Do you handle inquiries other than quotes?", a: "Yes. Choose Product Information, Product Availability, Technical Specification or General Inquiry in the quote form." },
      { q: "Is there a phone number?", a: "Yes. Call +1 (713) 766-0381 or email sales@equipmentlane.com. For formal RFQs, the written form keeps part numbers and quantities on record." },
    ],
  },
  brands: {
    path: "/brands",
    metaTitle: "Brands and Manufacturers | Aviation Part Number Reference",
    metaDescription: "Manufacturer names on EquipmentLane identify part numbers only. Learn how we handle OEM and alternate part numbers and how to request a specific brand.",
    keywords: ["aviation parts manufacturers", "aircraft OEM part numbers", "aircraft alternate part numbers", "aviation parts brands"],
    h1: "Brands and Manufacturers",
    intro: "Manufacturer names appear on this site only to identify a part number. They do not imply an authorization, partnership or endorsement.",
    sections: [
      { heading: "OEM and alternate part numbers", body: ["An OEM part number is assigned by the original manufacturer. Many parts also have alternates, such as interchangeable numbers or approved replacement parts. Whether an alternate is acceptable depends on your approvals, so send the numbers your technical records allow."] },
      { heading: "Requesting a specific manufacturer", body: ["Name the manufacturer in your request. The quotation will state what can be sourced for that brand and under what condition. The index below lists manufacturer names that appear on listed part numbers; it is a reference directory, not a statement of authorization or partnership."] },
    ],
    faqs: [
      { q: "Is EquipmentLane an authorized dealer for any brand?", a: "No authorization is claimed on this site. Brand names identify part numbers only." },
      { q: "What is an OEM part number?", a: "A part number assigned by the original equipment manufacturer to identify a specific component." },
      { q: "What is an alternate part number?", a: "A different number for a part that your approvals accept as a replacement, such as an interchangeable or approved substitute." },
      { q: "Can I request a particular manufacturer?", a: "Yes. Name the brand in the request and the quotation will state what can be sourced." },
      { q: "Where do I find the part number?", a: "On the part's data plate, the illustrated parts catalogue, the task card or the removal tag." },
    ],
  },
  faq: {
    path: "/faq",
    metaTitle: "Aviation Parts RFQ FAQ | Quotes, Documents, Lead Times",
    metaDescription: "Answers to common questions about requesting aircraft spare parts quotes: part numbers, condition, documents, lead times and how the RFQ process works.",
    keywords: ["aircraft parts RFQ FAQ", "aviation spare parts quotation", "aircraft parts lead times", "aircraft part documentation"],
    h1: "Frequently Asked Questions",
    intro: "Short answers to the questions buyers ask most about the quotation process.",
    sections: [],
    faqs: [
      { q: "How do I request a quote for an aircraft part?", a: "Open the Request a Quote form, enter your contact details, the part number, quantity and any condition or documentation requirements, then submit." },
      { q: "Are prices listed on the website?", a: "No. Price depends on the part, condition, quantity and paperwork, so it is given in the quotation." },
      { q: "Can you confirm availability before I commit?", a: "Yes. Use the Product Availability inquiry type. Availability is confirmed in writing and can change." },
      { q: "What is an RFQ in aviation parts?", a: "A request for quotation is a buyer's request to a supplier for availability, price and terms on a specific part number and quantity." },
      { q: "Is the website's product data a guarantee of stock?", a: "No. Listings are for reference and identification. Stock, condition and specifications are confirmed only in a quotation." },
    ],
  },
  resources: {
    path: "/resources",
    metaTitle: "Aviation Parts Procurement Guides | EquipmentLane RFQ Tips",
    metaDescription: "Practical guidance for buying aircraft spare parts by RFQ: what to put in a request, how to read part conditions, and which release documents buyers ask for.",
    keywords: ["aviation parts procurement guides", "aircraft parts RFQ", "aircraft part conditions", "aviation release documents"],
    h1: "Procurement Resources",
    intro: "Short guides for buyers preparing a parts request.",
    sections: [
      { heading: "What should an aircraft parts RFQ include?", body: ["Include the exact part number, any acceptable alternates, quantity, required condition, release documentation, aircraft or engine type, delivery country and target date. Missing any of these usually adds a round of questions before a quotation can be issued."] },
      { heading: "Reading part conditions", body: ["New, overhauled, serviceable and as removed describe different states of a part and carry different documentation. If you are unsure which your work order requires, ask your quality department before requesting."] },
      { heading: "Preparing a bulk list", body: ["Use one row per part with columns for part number, description, quantity and condition. Email it to sales@equipmentlane.com under the Bulk Order inquiry type, or paste the key lines into the message field."] },
    ],
    faqs: [
      { q: "What should I include in an aviation parts RFQ?", a: "Part number, alternates, quantity, condition, release documents, aircraft or engine type, delivery country and target date." },
      { q: "Where are long-form articles?", a: "Detailed articles are being prepared. This page covers the essentials in the meantime." },
      { q: "How do I send many part numbers at once?", a: "Use the Bulk Order inquiry type and paste the list in the message, or email a CSV or XLSX list to sales@equipmentlane.com." },
      { q: "What is an AOG request?", a: "Aircraft on ground: a request where a grounded aircraft needs a part urgently. Mark urgency clearly in your message." },
      { q: "Who can I ask about technical details?", a: "Choose Technical Specification inquiry in the form. Technical answers depend on verified data for the part in question." },
    ],
  },
};

export function categoryFaqs(name: string, specific: FAQ[] = []): FAQ[] {
  const generic: FAQ[] = [
    { q: `How do I request a quote for ${name} parts?`, a: `Open any ${name} listing and choose Request a Quote, or use the main quote form with your part number, quantity and required condition.` },
    { q: `Are prices shown for ${name}?`, a: "No. Price depends on the exact part number, condition, quantity and release documentation, so it is stated in a written quotation." },
    { q: `Can I search ${name} by part number?`, a: "Part numbers appear on each listing, and you can filter or search within the category. If your number is not listed, send it anyway; the catalogue is a reference, not a live stock list." },
    { q: "What documentation can accompany these parts?", a: "That depends on the part and its condition. Name the release document you need (for example FAA 8130-3, EASA Form 1 or a certificate of conformity) and the quotation will confirm what is available." },
    { q: `Can I request several ${name} items at once?`, a: "Yes. Use the Bulk Order inquiry type and list part numbers and quantities in the message, or email a spreadsheet to sales@equipmentlane.com." },
  ];
  const merged = [...specific];
  for (const item of generic) {
    if (merged.length >= 5) break;
    if (!merged.some((m) => m.q === item.q)) merged.push(item);
  }
  return merged.slice(0, 5);
}

type ProductFaqContext = {
  manufacturer?: string | null;
  specifications?: { label: string; value: string }[];
};

export function productFaqs(name: string, mpn: string, subcategory: string, context: ProductFaqContext = {}): FAQ[] {
  const specLines = (context.specifications ?? []).filter((s) => s.value).slice(0, 4);
  const specSummary = specLines.length
    ? `The listed reference data for this record includes ${specLines.map((s) => `${s.label.replace(/([A-Z])/g, " $1").toLowerCase()}: ${s.value}`).join("; ")}.`
    : "No technical specifications are listed for this record yet.";
  return [
    { q: `How do I get a quote for part number ${mpn}?`, a: `Choose Request a Quote on this page. The form is pre-filled with ${mpn}${context.manufacturer ? ` (${context.manufacturer})` : ""}; add quantity, required condition and release documentation needs.` },
    { q: `Is ${mpn} in stock?`, a: "Availability is not shown on this website and is not guaranteed. It is confirmed in writing in the quotation and can change before an order is placed." },
    { q: `What are the specifications of ${name}?`, a: `${specSummary} Confirm the revision and fitment against your illustrated parts catalogue, or send a Technical Specification inquiry and we will respond from documented data.` },
    { q: `Which aircraft or engines use this ${subcategory.toLowerCase()} part?`, a: "Compatibility is not assumed on this page. Confirm it against your illustrated parts catalogue, or include your aircraft or engine type in the request so alternates and fitment can be checked." },
    { q: "Can I ask for an alternate part number?", a: "Yes. List the alternates or cross-reference numbers your approvals accept and the quotation will state what can be sourced and documented." },
  ];
}

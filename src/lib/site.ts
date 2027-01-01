// Single source of truth for company facts.
export const SITE = {
  name: "EquipmentLane",
  domain: "equipmentlane.com",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://equipmentlane.com",
  tagline: "Aviation spare parts sourcing by quotation",
  contact: {
    email: "sales@equipmentlane.com",
    phone: "+17137660381",
    address: {
      street: "7800 NW 25th Street, Suite 210",
      city: "Doral",
      region: "FL",
      postalCode: "33122",
      country: "USA",
    },
  },
} as const;

export const formattedAddress = () =>
  `${SITE.contact.address.street}, ${SITE.contact.address.city}, ${SITE.contact.address.region} ${SITE.contact.address.postalCode}, ${SITE.contact.address.country}`;

/** Human-friendly display of the E.164 phone number, e.g. +1 (713) 766-0381. */
export const formattedPhone = () => {
  const digits = SITE.contact.phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) {
    return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  return SITE.contact.phone;
};

export const SITEMAP_CHUNK_SIZE = 5000; // well under the 50,000 URL protocol limit

export const absoluteUrl = (path = "/") => `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;

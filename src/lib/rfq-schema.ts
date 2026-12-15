import { z } from "zod";

export const INQUIRY_TYPES = [
  "Request a Quote",
  "Product Information",
  "Product Availability",
  "Technical Specification",
  "Bulk Order",
  "General Inquiry",
] as const;

export const rfqSchema = z.object({
  inquiryType: z.enum(INQUIRY_TYPES),
  fullName: z.string().trim().min(2, "Enter your full name"),
  company: z.string().trim().min(2, "Enter your company name"),
  email: z.string().trim().email("Enter a valid business email"),
  phone: z.string().trim().min(6, "Enter a phone number").max(30),
  country: z.string().trim().min(2, "Enter your country"),
  productName: z.string().trim().min(2, "Enter the product or component name"),
  partNumber: z.string().trim().min(1, "Enter a part number or MPN"),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1").max(1_000_000),
  message: z.string().trim().max(3000).optional().default(""),
});

export type RfqInput = z.infer<typeof rfqSchema>;

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  email: z.string().trim().email("Enter a valid email"),
  company: z.string().trim().max(200).optional().default(""),
  phone: z.string().trim().max(30).optional().default(""),
  subject: z.string().trim().min(3, "Enter a subject").max(200),
  message: z.string().trim().min(10, "Write at least a short message").max(3000),
});

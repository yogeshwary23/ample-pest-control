// Validation shared by the website form AND the Cloudflare Worker. Keep free of app-only imports.
import { bookingOptions, propertyTypes } from "../data/booking";

export interface Enquiry {
  service: string;
  name: string;
  mobile: string;
  email: string;
  address: string;
  propertyType: string;
  preferredDate: string;
  message: string;
}

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

export const emptyEnquiry: Enquiry = {
  service: "", name: "", mobile: "", email: "", address: "", propertyType: "", preferredDate: "", message: "",
};

export const limits = { name: 80, address: 300, message: 1000 } as const;

/** Accepts "98765 43210", "+91 98765-43210" or "098765 43210" and returns the 10 digits. */
export function normalizeMobile(value: string) {
  const digits = value.replace(/[\s()+-]/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

/** Today's date in India as YYYY-MM-DD. */
export function todayIST(now = new Date()) {
  return new Date(now.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10);
}

export function cleanEnquiry(input: Partial<Record<keyof Enquiry, unknown>>): Enquiry {
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  return {
    service: text(input.service),
    name: text(input.name).replace(/\s+/g, " "),
    mobile: normalizeMobile(text(input.mobile)),
    email: text(input.email),
    address: text(input.address),
    propertyType: text(input.propertyType),
    preferredDate: text(input.preferredDate),
    message: text(input.message),
  };
}

function isRealDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** Expects a cleaned enquiry. */
export function validateEnquiry(e: Enquiry): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (!bookingOptions.some((o) => o.id === e.service)) errors.service = "Please choose a service.";
  if (e.name.length < 2 || e.name.length > limits.name || /[\d<>]/.test(e.name))
    errors.name = "Please enter your full name.";
  if (!/^[6-9]\d{9}$/.test(e.mobile)) errors.mobile = "Enter a valid 10-digit mobile number.";
  if (e.email && (e.email.length > 120 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(e.email))) errors.email = "Enter a valid email address or leave it empty.";
  if (e.address.length < 10 || e.address.length > limits.address)
    errors.address = `Enter your full address (10 to ${limits.address} characters).`;
  if (!(propertyTypes as readonly string[]).includes(e.propertyType))
    errors.propertyType = "Please select a property type.";
  if (e.preferredDate && (!isRealDate(e.preferredDate) || e.preferredDate < todayIST()))
    errors.preferredDate = "Choose today or a later date.";
  if (e.message.length > limits.message) errors.message = `Keep the message under ${limits.message} characters.`;
  return errors;
}

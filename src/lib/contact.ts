import { company, contact } from "@/data/company";
import { servicePageNames } from "@/data/booking";

export const telHref = (phone: string = contact.phones[0]) => `tel:+91${phone}`;

export const DEFAULT_WHATSAPP_MESSAGE =
  `Hello ${company.name}, I would like to enquire about your pest control services in Pune. Please share more details.`;

/** Click-to-chat link; the text is URL-encoded and the customer sends the message themselves. */
export const whatsappHref = (message = DEFAULT_WHATSAPP_MESSAGE, number: string = contact.whatsapp) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

/** The service detail page a path belongs to (e.g. "/services/ant-control/"), if any. */
export function servicePageFor(pathname: string | null) {
  const slug = pathname?.match(/^\/services\/([^/]+)\/?$/)?.[1];
  return slug ? servicePageNames[slug] : undefined;
}

/** WhatsApp link for the page the visitor is on: adds the service name on service pages. */
export const pageWhatsappHref = (pathname: string | null, number: string = contact.whatsapp) => {
  const s = servicePageFor(pathname);
  return whatsappHref(s ? `${DEFAULT_WHATSAPP_MESSAGE}\nService: ${s.name}` : DEFAULT_WHATSAPP_MESSAGE, number);
};

/** "9657972121" shown as "+91 96579 72121". */
export const formatPhone = (phone: string) => `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
/** A WhatsApp number such as "919657972121" shown as "+91 96579 72121". */
export const formatWhatsapp = (number: string) => formatPhone(number.replace(/^91/, ""));

export const serviceWhatsappHref = (service: string) =>
  whatsappHref(`Hello ${company.name}, I would like to enquire about ${service} in Pune. Please share more details.`);

export const mailHref = `mailto:${contact.email}`;

export const bookingHref = (serviceId?: string) => (serviceId ? `/contact/?service=${serviceId}` : "/contact/");

/** Book link that pre-selects the service when the visitor is on a service page. */
export const pageBookingHref = (pathname: string | null) => bookingHref(servicePageFor(pathname)?.option);

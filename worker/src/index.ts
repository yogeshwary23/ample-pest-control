/**
 * Ample Pest Control - enquiry receiver (Cloudflare Worker).
 * POST JSON -> validate -> email the business through Resend -> { ok: true }.
 * Configuration lives in ../wrangler.toml and Worker secrets; nothing secret is in this file.
 */
import { serviceLabels } from "../../src/data/booking";
import { cleanEnquiry, validateEnquiry, type Enquiry } from "../../src/lib/enquiry";

export interface Env {
  RESEND_API_KEY: string; // secret
  ENQUIRY_TO: string;
  ENQUIRY_FROM: string; // must use a domain verified in Resend
  ALLOWED_ORIGINS: string; // comma-separated, e.g. "https://www.your-domain.com"
  ENQUIRY_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

const MAX_BODY = 10_000;

function reply(status: number, body: object, origin: string | null) {
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type";
  }
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}

function emailText(e: Enquiry) {
  const services = serviceLabels(e.services);
  return [
    "NEW PEST CONTROL SERVICE ENQUIRY - AMPLE PEST CONTROL",
    "Received from the website booking form.",
    "",
    "CUSTOMER",
    `Name:           ${e.name}`,
    `Mobile:         ${e.mobile}`,
    `Email:          ${e.email || "Not provided"}`,
    "",
    `SERVICES REQUESTED (${services.length})`,
    ...services.map((name, i) => `${i + 1}. ${name}`),
    "",
    "PROPERTY",
    `Property type:  ${e.propertyType}`,
    `Preferred date: ${e.preferredDate || "Not specified"}`,
    "Address / location:",
    e.address,
    "",
    "CUSTOMER MESSAGE / ADDITIONAL REQUIREMENTS",
    e.message || "None",
  ].join("\n");
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const requestOrigin = request.headers.get("Origin");
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean);
    const origin = requestOrigin && allowed.includes(requestOrigin) ? requestOrigin : null;
    if (!origin) return reply(403, { ok: false, error: "Origin not allowed." }, null);
    if (request.method === "OPTIONS") return reply(204, {}, origin);
    if (request.method !== "POST") return reply(405, { ok: false, error: "Method not allowed." }, origin);
    if (!request.headers.get("Content-Type")?.includes("application/json"))
      return reply(415, { ok: false, error: "Unsupported request." }, origin);

    // Basic rate limit per visitor IP (needs the binding in wrangler.toml).
    if (env.ENQUIRY_LIMITER) {
      const { success } = await env.ENQUIRY_LIMITER.limit({ key: request.headers.get("CF-Connecting-IP") ?? "unknown" });
      if (!success) return reply(429, { ok: false, error: "Too many requests. Please wait a minute." }, origin);
    }

    let body: Record<string, unknown>;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY) return reply(413, { ok: false, error: "Request too large." }, origin);
      body = JSON.parse(raw);
      if (!body || typeof body !== "object") throw new Error("not an object");
    } catch {
      return reply(400, { ok: false, error: "Invalid request." }, origin);
    }

    // Honeypot: bots fill hidden fields. Answer normally but send nothing.
    if (body.website) return reply(200, { ok: true }, origin);

    const enquiry = cleanEnquiry(body);
    const errors = validateEnquiry(enquiry);
    if (Object.keys(errors).length) return reply(422, { ok: false, error: Object.values(errors)[0] }, origin);

    if (!env.RESEND_API_KEY || !env.ENQUIRY_TO || !env.ENQUIRY_FROM) {
      console.error("Worker email settings are missing.");
      return reply(500, { ok: false, error: "The enquiry service is not configured." }, origin);
    }

    const requestId = typeof body.requestId === "string" && /^[\w-]{8,64}$/.test(body.requestId) ? body.requestId : "";
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
          ...(requestId && { "Idempotency-Key": `enquiry-${requestId}` }), // retries do not send twice
        },
        body: JSON.stringify({
          from: env.ENQUIRY_FROM,
          to: [env.ENQUIRY_TO],
          subject: "New Pest Control Service Enquiry \u2013 Ample Pest Control",
          // Pressing Reply writes to the customer, when they gave a (validated) email address.
          ...(enquiry.email && { reply_to: enquiry.email }),
          text: emailText(enquiry),
        }),
      });
      if (!response.ok) {
        console.error("Resend rejected the email, status", response.status); // no customer data in logs
        return reply(502, { ok: false, error: "We could not deliver your enquiry." }, origin);
      }
    } catch {
      console.error("Resend request failed.");
      return reply(502, { ok: false, error: "We could not deliver your enquiry." }, origin);
    }

    return reply(200, { ok: true }, origin);
  },
};

export default worker;

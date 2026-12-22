"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Check, LoaderCircle, MessageCircle, Phone, Send } from "lucide-react";
import { bookingOptions, propertyTypes, serviceLabels } from "@/data/booking";
import { company } from "@/data/company";
import { cleanEnquiry, emptyEnquiry, limits, todayIST, validateEnquiry, type Enquiry, type EnquiryErrors } from "@/lib/enquiry";
import { telHref, whatsappHref } from "@/lib/contact";

const API_URL = process.env.NEXT_PUBLIC_ENQUIRY_API_URL ?? "";
const steps = ["Service", "Details", "Review"];

function summaryMessage(e: Enquiry) {
  return [
    `Hello ${company.name}, I would like to book the following ${e.services.length > 1 ? "services" : "service"}.`,
    "",
    `Customer Name: ${e.name}`,
    `Mobile Number: ${e.mobile}`,
    e.email && `Email: ${e.email}`,
    `Services Required (${e.services.length}):`,
    ...serviceLabels(e.services).map((name, i) => `${i + 1}. ${name}`),
    `Property Type: ${e.propertyType}`,
    `Address / Location: ${e.address}`,
    e.preferredDate && `Preferred Date: ${e.preferredDate}`,
    `Message: ${e.message || "-"}`,
  ].filter((l) => l !== "" ? Boolean(l) : true).join("\n");
}

const newId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function BookingForm() {
  const requested = useSearchParams().get("service") ?? "";
  const preset = bookingOptions.some((o) => o.id === requested) ? requested : "";
  // Keyed so that following another "Book" link while on this page restarts with that service.
  return <Wizard key={preset} preset={preset} />;
}

function Wizard({ preset }: { preset: string }) {
  const [data, setData] = useState<Enquiry>({ ...emptyEnquiry, services: preset ? [preset] : [] });
  const [step, setStep] = useState(preset ? 1 : 0);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [failure, setFailure] = useState("");
  const [website, setWebsite] = useState(""); // honeypot: people never see or fill this
  const sending = useRef(false);
  const requestId = useRef("");
  const topRef = useRef<HTMLDivElement>(null);

  const goTo = (next: number) => {
    setStep(next);
    setStatus("idle");
    requestAnimationFrame(() => {
      const top = topRef.current;
      if (!top) return;
      if (top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: "start" });
      top.querySelector<HTMLElement>("[data-step-title]")?.focus({ preventScroll: true });
    });
  };

  const set = (field: keyof Enquiry, value: string) => {
    setData((d) => ({ ...d, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
    requestId.current = ""; // edited details are a new request
  };

  const showErrors = (found: EnquiryErrors) => {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) requestAnimationFrame(() => topRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
  };

  const toggleService = (id: string) => {
    setData((d) => ({ ...d, services: d.services.includes(id) ? d.services.filter((s) => s !== id) : [...d.services, id] }));
    setErrors((e) => ({ ...e, services: undefined }));
    requestId.current = "";
  };

  const nextFromService = () => {
    if (data.services.length === 0) setErrors({ services: "Please select at least one service." });
    else goTo(1);
  };

  const nextFromDetails = () => {
    const clean = cleanEnquiry(data);
    const found = validateEnquiry(clean);
    if (Object.keys(found).length) return showErrors(found);
    setData(clean);
    goTo(2);
  };

  async function submit() {
    if (!API_URL || sending.current) return;
    sending.current = true;
    setStatus("sending");
    requestId.current ||= newId();
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, website, requestId: requestId.current }),
        signal: AbortSignal.timeout(15000),
      });
      const result = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      // Success is shown only when the backend explicitly confirms receipt.
      if (!response.ok || !result?.ok) throw new Error(result?.error || "We could not submit your enquiry.");
      goTo(3);
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "TimeoutError";
      setFailure(
        timedOut ? "The request timed out." : error instanceof TypeError ? "We could not reach our enquiry service." : (error as Error).message,
      );
      setStatus("error");
    } finally {
      sending.current = false;
    }
  }

  const field = (name: keyof Enquiry) => ({
    id: `f-${name}`,
    name,
    value: data[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `e-${name}` : undefined,
  });
  const error = (name: keyof Enquiry) =>
    errors[name] && <p className="field-error" id={`e-${name}`} role="alert"><AlertCircle aria-hidden size={14} /> {errors[name]}</p>;

  /** Validates again, then opens WhatsApp with the message ready; the customer presses Send. */
  const openWhatsApp = () => {
    const clean = cleanEnquiry(data);
    const found = validateEnquiry(clean);
    if (Object.keys(found).length) { setErrors(found); goTo(found.services ? 0 : 1); return; }
    window.open(whatsappHref(summaryMessage(clean)), "_blank", "noopener,noreferrer");
  };

  const waLink = (
    <a className="btn btn-whatsapp" href={whatsappHref(summaryMessage(data))} target="_blank" rel="noopener noreferrer">
      <MessageCircle aria-hidden size={18} /> WhatsApp Enquiry
    </a>
  );
  const callLink = <a className="btn btn-outline" href={telHref()}><Phone aria-hidden size={18} /> Call Now</a>;

  return (
    <div className="booking" ref={topRef}>
      {step < 3 && (
        <ol className="progress" aria-label="Booking progress">
          {steps.map((label, i) => (
            <li key={label} data-state={i < step ? "done" : i === step ? "current" : "todo"} aria-current={i === step ? "step" : undefined}>
              <span>{i < step ? <Check aria-hidden size={16} /> : i + 1}</span>{label}
            </li>
          ))}
        </ol>
      )}

      <div className="step" key={step}>
        {step === 0 && (
          <form noValidate onSubmit={(e) => { e.preventDefault(); nextFromService(); }}>
            <fieldset aria-describedby={errors.services ? "e-services" : "services-hint"}>
              <legend><h2 data-step-title tabIndex={-1}>Which service do you need?</h2></legend>
              <p className="muted choices-hint" id="services-hint">Select one or more services</p>
              <div className="choices">
                {bookingOptions.map((o) => (
                  <label key={o.id} className="choice">
                    <input type="checkbox" name="services" value={o.id} checked={data.services.includes(o.id)} onChange={() => toggleService(o.id)} />
                    <span><i className="choice-box" aria-hidden="true"><Check size={14} strokeWidth={3} /></i>{o.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <p className="choices-count" role="status" aria-live="polite" data-empty={data.services.length === 0 || undefined}>
              {data.services.length === 0 ? "No service selected yet" : `${data.services.length} ${data.services.length === 1 ? "service" : "services"} selected`}
            </p>
            {error("services")}
            <div className="step-actions">
              <button type="submit" className="btn btn-primary" disabled={data.services.length === 0}>Continue <ArrowRight aria-hidden size={18} /></button>
            </div>
          </form>
        )}

        {step === 1 && (
          <form noValidate onSubmit={(e) => { e.preventDefault(); nextFromDetails(); }}>
            <h2 data-step-title tabIndex={-1}>Your details</h2>
            <p className="muted">Booking ({data.services.length}): <strong>{serviceLabels(data.services).join(", ")}</strong></p>
            <div className="fields">
              <div className="field">
                <label htmlFor="f-name">Full Name</label>
                <input {...field("name")} type="text" autoComplete="name" maxLength={limits.name} required onChange={(e) => set("name", e.target.value)} />
                {error("name")}
              </div>
              <div className="field">
                <label htmlFor="f-mobile">10-digit Mobile Number</label>
                <input {...field("mobile")} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={17} required onChange={(e) => set("mobile", e.target.value)} />
                {error("mobile")}
              </div>
              <div className="field">
                <label htmlFor="f-email">Email <span className="muted">(optional)</span></label>
                <input {...field("email")} type="email" autoComplete="email" maxLength={120} onChange={(e) => set("email", e.target.value)} />
                {error("email")}
              </div>
              <div className="field full">
                <label htmlFor="f-address">Full Address</label>
                <textarea {...field("address")} rows={3} autoComplete="street-address" maxLength={limits.address} required onChange={(e) => set("address", e.target.value)} />
                {error("address")}
              </div>
              <div className="field">
                <label htmlFor="f-propertyType">Property Type</label>
                <select {...field("propertyType")} required onChange={(e) => set("propertyType", e.target.value)}>
                  <option value="">Select…</option>
                  {propertyTypes.map((p) => <option key={p}>{p}</option>)}
                </select>
                {error("propertyType")}
              </div>
              <div className="field">
                <label htmlFor="f-preferredDate">Preferred Date <span className="muted">(optional)</span></label>
                <input {...field("preferredDate")} type="date" min={todayIST()} onChange={(e) => set("preferredDate", e.target.value)} />
                {error("preferredDate")}
              </div>
              <div className="field full">
                <label htmlFor="f-message">Additional Message <span className="muted">(optional)</span></label>
                <textarea {...field("message")} rows={3} maxLength={limits.message} onChange={(e) => set("message", e.target.value)} />
                {error("message")}
              </div>
              <div className="honeypot" aria-hidden="true">
                <label htmlFor="f-website">Website</label>
                <input id="f-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>
            </div>
            <div className="step-actions">
              <button type="button" className="btn btn-outline" onClick={() => goTo(0)}><ArrowLeft aria-hidden size={18} /> Back</button>
              <button type="submit" className="btn btn-primary">Review <ArrowRight aria-hidden size={18} /></button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div>
            <h2 data-step-title tabIndex={-1}>Review your enquiry</h2>
            <dl className="summary">
              <div><dt>{data.services.length > 1 ? `Services (${data.services.length})` : "Service"}</dt><dd><ul className="summary-services">{serviceLabels(data.services).map((n) => <li key={n}><Check aria-hidden size={14} />{n}</li>)}</ul></dd></div>
              <div><dt>Full name</dt><dd>{data.name}</dd></div>
              <div><dt>Mobile</dt><dd>{data.mobile}</dd></div>
              {data.email && <div><dt>Email</dt><dd>{data.email}</dd></div>}
              <div><dt>Address</dt><dd>{data.address}</dd></div>
              <div><dt>Property type</dt><dd>{data.propertyType}</dd></div>
              <div><dt>Preferred date</dt><dd>{data.preferredDate || "Not specified"}</dd></div>
              <div><dt>Message</dt><dd>{data.message || "None"}</dd></div>
            </dl>

            <div className="alert" role="status">
              <AlertCircle aria-hidden />
              <div>
                <strong>Nothing has been sent yet.</strong>
                <p>The button below opens WhatsApp with these details filled in. Please press Send in WhatsApp to share your enquiry with us.</p>
              </div>
            </div>
            {status === "error" && (
              <div className="alert alert-error" role="alert">
                <AlertCircle aria-hidden />
                <div>
                  <strong>Your enquiry was not confirmed.</strong>
                  <p>{failure} Please try again, or contact us on WhatsApp or by phone.</p>
                </div>
              </div>
            )}

            <div className="step-actions">
              <button type="button" className="btn btn-outline" onClick={() => goTo(1)} disabled={status === "sending"}>
                <ArrowLeft aria-hidden size={18} /> Edit
              </button>
              <button type="button" className="btn btn-whatsapp" onClick={openWhatsApp} disabled={status === "sending"}>
                <MessageCircle aria-hidden size={18} /> Continue on WhatsApp
              </button>
              {API_URL && (
                <button type="button" className="btn btn-primary" onClick={submit} disabled={status === "sending"}>
                  {status === "sending"
                    ? <><LoaderCircle aria-hidden size={18} className="spin" /> Sending…</>
                    : <><Send aria-hidden size={18} /> Submit Enquiry</>}
                </button>
              )}
              {callLink}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="success">
            <svg viewBox="0 0 80 80" className="success-mark" aria-hidden="true">
              <circle cx="40" cy="40" r="36" />
              <path d="M24 41 L35 52 L57 30" />
            </svg>
            <h2 data-step-title tabIndex={-1}>Enquiry received</h2>
            <p className="lead">Thank you, {data.name}. Your enquiry for {serviceLabels(data.services).join(", ")} has reached us.</p>
            <h3>What happens next</h3>
            <ol className="next-steps">
              <li>We review the details you sent.</li>
              <li>We contact you on {data.mobile} to confirm the service and timing.</li>
              <li>If it is urgent, call or message us now.</li>
            </ol>
            <div className="step-actions">{callLink}{waLink}</div>
          </div>
        )}
      </div>
    </div>
  );
}

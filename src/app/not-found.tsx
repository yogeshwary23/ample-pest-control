import type { Metadata } from "next";
import Link from "next/link";
import { company } from "@/data/company";

export const metadata: Metadata = { title: `Page not found | ${company.name}` };

export default function NotFound() {
  return (
    <section className="section">
      <div className="container center-cta">
        <p className="eyebrow">404</p>
        <h1>This page has scurried off</h1>
        <p className="lead">The page you are looking for does not exist.</p>
        <div className="btn-row">
          <Link href="/" className="btn btn-primary">Back to Home</Link>
          <Link href="/services/" className="btn btn-outline">View Services</Link>
        </div>
      </div>
    </section>
  );
}

import credits from "@/data/image-credits.json";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Sections";

export const metadata = pageMeta({
  title: "Image Credits",
  description: "Sources, authors and licences for the representative photography used on this website.",
  path: "/image-credits/",
});

export default function ImageCreditsPage() {
  return (
    <>
      <section className="contact-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: "Image credits" }]} />
          <h1>Image Credits</h1>
          <p className="lead">Photographs on this site are representative stock and open-licence images. They do not show our staff or client sites.</p>
        </div>
      </section>
      <section className="section">
        <ul className="container credits">
          {credits.map((c) => (
            <li key={c.file}>
              <a href={c.url} target="_blank" rel="noopener noreferrer">{c.file.split("/").pop()?.replace(".webp", "").replace(/-/g, " ")}</a>
              {" "}by {c.author || "Unknown"}, {c.source},{" "}
              {c.licenseUrl ? <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer">{c.license}</a> : c.license}
              {c.file.startsWith("pests/") && " (background removed)"}. Resized and re-encoded.
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

import { categoryPath, getCategory, servicesIn, type CategoryId } from "@/data/services";
import { company } from "@/data/company";
import { pageMeta } from "@/lib/seo";
import { ServiceGrid } from "./ServiceCard";
import { ServiceHero } from "./ServiceHero";

export const categoryMetadata = (id: CategoryId) => {
  const c = getCategory(id);
  return pageMeta({
    title: `${c.title} in ${company.city}`,
    description: `${c.summary} ${company.shortName}, serving ${company.city}, ${company.region}.`,
    path: categoryPath(id),
  });
};

export function CategoryPage({ id }: { id: CategoryId }) {
  const c = getCategory(id);
  return (
    <>
      <ServiceHero title={c.title} text={c.intro}
        crumbs={[{ label: "Services", href: "/services/" }, { label: c.title }]} />
      <section className="section">
        <div className="container">
          <h2 className="sr-only">All {c.title.toLowerCase()}</h2>
          <ServiceGrid services={servicesIn(id)} columns={3} />
        </div>
      </section>
    </>
  );
}

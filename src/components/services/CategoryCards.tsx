import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories, categoryPath } from "@/data/services";
import { Reveal } from "@/components/animations/Reveal";
import { Photo } from "@/components/ui/Photo";

export function CategoryCards() {
  return (
    <div className="grid grid-2">
      {categories.map((c, i) => (
        <Reveal key={c.id} delay={(i % 2) * 90}>
          <Link href={categoryPath(c.id)} className="tile">
            <Photo name={c.image} alt={c.alt} sizes="(max-width: 700px) 100vw, 600px" />
            <span className="tile-body">
              <span className="tile-title">{c.title} <ArrowUpRight aria-hidden size={22} /></span>
              <span>{c.summary}</span>
            </span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

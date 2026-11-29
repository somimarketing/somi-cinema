import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import site from "@/content/site.config";
import PageIntro from "@/components/page-intro";
import { Arrow } from "@/components/ui/arrow";
import Closing from "@/components/closing";

export const metadata: Metadata = { title: site.teamPage.title };

export default function TeamPage() {
  const p = site.teamPage;
  return (
    <>
      <PageIntro title={p.title} label={p.label} lead={p.lead} />
      <section className="gx mt-[40px] pb-[160px]">
        <div className="h-[6px] bg-ink" />
        <ul className="grid grid-cols-1 gap-x-[10px] gap-y-[40px] pt-[10px] sm:grid-cols-2 lg:grid-cols-3">
          {site.team.map((m) => (
            <li key={m.slug}>
              <Link href={`/equipo/${m.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-mist">
                  <Image src={m.image} alt={m.name} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover object-[50%_20%] transition-transform duration-[1200ms] ease-out-soft group-hover:scale-[1.03]" />
                </div>
                <div className="flex items-start justify-between border-b border-line py-[10px]">
                  <div>
                    <p className="t-h3 text-[22px]">{m.name}</p>
                    <p className="t-small mt-1 text-muted">{m.role}</p>
                  </div>
                  <Arrow className="mt-2 transition-transform duration-500 group-hover:translate-x-1" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Closing />
    </>
  );
}

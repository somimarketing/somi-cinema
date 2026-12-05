"use client";

import site, { href } from "@/content/site.config";
import AgentOrb from "./agent-orb";
import LocalClock from "./local-clock";
import RiseHeading from "./rise-heading";
import { Mark } from "./nav";

export default function FinalCta() {
  const c = site.cta;
  const col = site.theme.colors;
  const ext = (h: string) => (href(h).startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {});
  return (
    <>
      <section id="contacto" className="grain relative overflow-hidden pt-28 md:pt-40">
        <div className="wrap relative z-10 flex flex-col items-center text-center">
          <p className="mb-8 flex items-center gap-2 text-[14px] text-bone/50">
            <span className="live-dot h-2 w-2 rounded-full bg-live" />
            <LocalClock template={site.hero.clock} />
          </p>
          <RiseHeading text={c.title} className="t-hero max-w-[12ch] text-bone" />
          <p className="t-lead mt-8 max-w-[32rem] text-bone/60">{c.lead}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href={href(c.primary.href)} {...ext(c.primary.href)} className="btn btn-signal">{c.primary.label}</a>
            <a href={href(c.secondary.href)} {...ext(c.secondary.href)} className="btn btn-line">{c.secondary.label}</a>
          </div>
        </div>
        {/* El orbe sale por el horizonte */}
        <div className="pointer-events-none relative mx-auto -mt-[8vw] aspect-[2/1] w-[min(1400px,170vw)] overflow-hidden md:-mt-[4vw]">
          <div className="absolute inset-x-0 top-0 aspect-square">
            <AgentOrb className="h-full w-full" energy={0.25} deep={col.ember} body={col.signal} radius={0.34} />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night to-transparent" />
        </div>
      </section>
      <footer className="relative border-t hairline">
        <div className="wrap flex flex-col gap-6 py-8 text-[13px] text-bone/50 md:flex-row md:items-center md:justify-between">
          <a href="#inicio" className="flex items-center gap-2 text-[15px] font-medium text-bone"><Mark size={14} />{site.brand.name}</a>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href={`mailto:${site.brand.email}`} className="hover:text-bone">{site.brand.email}</a>
            {/* Sin URL (por ejemplo, Instagram vacío) el enlace se muestra como texto. */}
            {site.footer.links.map((l) =>
              href(l.href) ? (
                <a key={l.label} href={href(l.href)} className="hover:text-bone">{l.label}</a>
              ) : (
                <span key={l.label}>{l.label}</span>
              ),
            )}
          </div>
          <p>© {new Date().getFullYear()} {site.brand.legal} · {site.footer.note}</p>
        </div>
      </footer>
    </>
  );
}

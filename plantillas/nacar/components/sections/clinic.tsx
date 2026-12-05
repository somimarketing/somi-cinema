import site from "@/content/site.config";
import Split from "@/components/motion/split";
import { Arrow, Dato, Img, Label } from "@/components/ui";
import { isDato } from "@/lib/wa";

export default function Clinic() {
  const c = site.clinic;
  const [a, b, d, e] = c.gallery;
  return (
    <section id="clinica" className="relative scroll-mt-0 bg-olive pb-28 pt-24 text-pearl md:pb-40 md:pt-36" aria-label={c.label}>
      <div className="gx grid grid-cols-12 gap-x-5 gap-y-8">
        <div className="col-span-12 md:col-span-3"><Label index="04" className="text-pearl/70" dark>{c.label}</Label></div>
        <div className="col-span-12 md:col-span-9">
          <Split className="t-display" parts={[{ t: c.title, br: true }, { t: c.titleAccent, it: true }]} />
        </div>
      </div>

      <div className="gx mt-16 grid grid-cols-12 gap-x-3 gap-y-3 md:mt-28 md:gap-x-5">
        <div className="col-span-12 md:col-span-5">
          <div className="overflow-hidden rounded-t-[999px]">
            <Img photo={a} className="aspect-[4/5] md:aspect-[3/4]" sizes="(min-width: 768px) 42vw, 100vw" zoom />
          </div>
        </div>
        <div className="col-span-12 flex flex-col gap-3 md:col-span-7 md:gap-5 md:pt-[18vh]">
          <div data-rise>
            <Img photo={b} className="aspect-[3/2]" sizes="(min-width: 768px) 58vw, 100vw" zoom />
          </div>
          <div className="grid grid-cols-7 gap-3 md:gap-5">
            <div className="col-span-3" data-rise data-delay="0.1">
              <Img photo={d} className="aspect-[3/4]" sizes="(min-width: 768px) 24vw, 42vw" zoom />
            </div>
            <div className="col-span-4 flex flex-col justify-between gap-6 pl-1 md:pl-4">
              <p className="t-body max-w-[34ch] text-pearl/80">{c.text}</p>
              <div className="overflow-hidden" data-rise data-delay="0.2">
                <Img photo={e} className="aspect-[4/3]" sizes="(min-width: 768px) 32vw, 56vw" zoom />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="gx mt-20 grid grid-cols-12 gap-x-5 md:mt-32">
        <dl className="col-span-12 border-t border-pearl/15 md:col-span-9 md:col-start-4">
          {c.facts.map((f) => (
            <div key={f.label} className="grid grid-cols-12 gap-x-5 border-b border-pearl/15 py-5" data-rise>
              <dt className="t-label col-span-4 pt-1 text-pearl/60 md:col-span-3">{f.label}</dt>
              <dd className="t-body col-span-8 md:col-span-9"><Dato text={f.value} /></dd>
            </div>
          ))}
        </dl>
        {/* Sin enlace (mapUrl vacío) no se muestra: un botón que no lleva a ningún lado confunde. */}
        {c.mapUrl ? (
        <div className="col-span-12 mt-8 md:col-span-9 md:col-start-4">
          <a
            href={isDato(c.mapUrl) ? "#clinica" : c.mapUrl}
            target={c.mapUrl.startsWith("http") ? "_blank" : undefined}
            rel="noopener"
            className="t-small inline-flex items-center gap-3 font-medium"
          >
            <span className="u-link">{c.mapLabel}</span>
            <Arrow dir="upright" />
            {isDato(c.mapUrl) ? <span className="text-pearl/50">· [DATO] enlace</span> : null}
          </a>
        </div>
        ) : null}
      </div>
    </section>
  );
}

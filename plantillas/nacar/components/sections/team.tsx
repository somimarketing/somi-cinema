import site from "@/content/site.config";
import Split from "@/components/motion/split";
import { Dato, Img, Label } from "@/components/ui";

export default function Team() {
  const t = site.team;
  return (
    <section id="equipo" className="gx relative scroll-mt-[var(--header-h)] pb-28 pt-24 md:pb-40 md:pt-36" aria-label={t.label}>
      <div className="grid grid-cols-12 gap-x-5 gap-y-8">
        <div className="col-span-12 md:col-span-3"><Label index="05">{t.label}</Label></div>
        <div className="col-span-12 flex flex-col justify-between gap-8 md:col-span-9 md:flex-row md:items-end">
          <Split className="t-display" parts={t.title} />
          <p data-rise className="t-body max-w-[34ch] text-muted">{t.intro}</p>
        </div>
      </div>

      {/* En teléfono la lista se desplaza de lado: tabIndex permite moverla con el teclado. */}
      <ul tabIndex={0} aria-label={t.label} className="no-scrollbar -mx-[var(--gx)] mt-16 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gx)] md:mx-0 md:mt-24 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
        {t.members.map((m, i) => (
          <li key={i} className="group w-[78vw] shrink-0 snap-start md:w-auto" data-rise data-delay={String(i * 0.08)}>
            <div className={`overflow-hidden ${i === 1 ? "md:mt-20" : ""}`}>
              <Img
                photo={m.image}
                className="aspect-[3/4]"
                imgClassName="transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                sizes="(min-width: 768px) 33vw, 78vw"
              />
            </div>
            <div className="mt-5 border-t border-line pt-4">
              <h3 className="t-h3 text-[26px] md:text-[30px]"><Dato text={m.name} /></h3>
              <p className="t-small mt-2 text-muted"><Dato text={m.role} /></p>
              <p className="t-label mt-3 text-muted"><Dato text={m.license} /></p>
            </div>
          </li>
        ))}
      </ul>
      <p className="t-label mt-10 text-muted">{t.note}</p>
    </section>
  );
}

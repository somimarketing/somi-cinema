import site from "@/content/site.config";
import Media from "@/components/media";
import RevealWords from "@/components/motion/reveal-words";
import { waLink } from "@/lib/whatsapp";
import WaIcon from "@/components/wa-icon";

/** Desarrollo destacado: columna de texto fija y una secuencia de fotos que se abren como horizonte. */
export default function Development() {
  const d = site.development;
  return (
    <section id="desarrollo" data-nav="dark" className="relative scroll-mt-0 bg-gradient-to-b from-sea via-sea to-sea-deep text-foam">
      <div aria-hidden className="pointer-events-none absolute inset-0"><div data-rays className="rays rays-dark rays-sticky" /></div>
      <div className="px-gutter relative grid grid-cols-12 gap-x-6 py-[clamp(5rem,11vw,10rem)]">
        <div className="col-span-12 md:col-span-5">
          <div className="md:sticky md:top-28">
            <p className="label flex flex-wrap gap-x-3 text-foam/75">
              <span>{d.label}</span>
              <span aria-hidden>·</span>
              <span className="text-foam">{d.name}</span>
            </p>
            <RevealWords text={d.title} italic={[3]} className="display mt-8 max-w-[13ch] text-[clamp(2.5rem,4.6vw,5rem)]" />
            <p data-fade className="mt-8 max-w-[42ch] text-[17px] leading-[1.6] text-foam/80">{d.text}</p>

            <dl data-rise className="mt-12 grid grid-cols-2 border-t border-foam/15">
              {d.facts.map((f) => (
                <div key={f.label} className="border-b border-foam/15 py-5 pr-4 odd:border-r odd:border-foam/15 even:pl-5">
                  <dt className="label text-foam/75">{f.label}</dt>
                  <dd className="display tabular mt-3 text-[clamp(1.6rem,2.2vw,2.3rem)] leading-none">{f.value}</dd>
                </div>
              ))}
            </dl>

            <a
              href={waLink(d.ctaMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="label mt-10 inline-flex h-14 items-center gap-3 rounded-[2px] bg-foam px-6 text-ink transition-colors duration-500 hover:bg-haze"
            >
              <WaIcon className="h-[18px] w-[18px]" />
              <span className="roll"><span>{d.cta}</span><span aria-hidden>{d.cta}</span></span>
            </a>
          </div>
        </div>

        <div className="col-span-12 mt-16 flex flex-col gap-[clamp(3rem,7vw,7rem)] md:col-span-6 md:col-start-7 md:mt-0">
          {d.images.map((im, i) => (
            <figure key={im.caption} className={i % 2 ? "md:ml-[18%]" : "md:mr-[10%]"}>
              <div data-horizon>
                <Media photo={im.photo} sizes="(min-width: 768px) 45vw, 92vw" className={`${i % 2 ? "aspect-[4/3]" : "aspect-[4/5]"} rounded-[2px]`} overscan parallax={0.07} />
              </div>
              <figcaption className="mt-4 flex justify-between gap-6 text-[14px] text-foam/80">
                <span>{im.caption}</span>
                <span className="label tabular">{String(i + 1).padStart(2, "0")} / {String(d.images.length).padStart(2, "0")}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

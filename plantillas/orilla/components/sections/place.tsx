import site from "@/content/site.config";
import Media from "@/components/media";
import RevealWords from "@/components/motion/reveal-words";
import SunWidget from "@/components/sun-widget";

/** El lugar: dos fotos superpuestas, distancias y el sol de hoy. */
export default function Place() {
  const p = site.place;
  return (
    <section id="lugar" data-nav="light" className="px-gutter relative scroll-mt-16 bg-gradient-to-b from-salt via-haze to-dune py-[clamp(5rem,11vw,10rem)]">
      <div className="relative grid grid-cols-12 gap-x-6 gap-y-14">
        <div className="relative col-span-12 md:col-span-6">
          <div data-horizon>
            <Media photo={p.image} sizes="(min-width: 768px) 50vw, 92vw" className="aspect-[4/5] rounded-[2px] md:aspect-[5/6]" overscan parallax={0.08} />
          </div>
          <div data-horizon className="absolute -bottom-10 right-[-4%] w-[46%] md:-bottom-16 md:right-[-14%] md:w-[42%]">
            <Media photo={p.imageAlt} sizes="(min-width: 768px) 22vw, 44vw" className="aspect-[3/4] rounded-[2px] ring-[10px] ring-haze" overscan parallax={0.12} />
          </div>
        </div>

        <div className="col-span-12 flex flex-col md:col-span-5 md:col-start-8">
          <p className="label text-muted">{p.label}</p>
          <RevealWords text={p.title} italic={[4]} className="display mt-8 max-w-[14ch] text-[clamp(2.4rem,4.2vw,4.4rem)]" />
          <p data-fade className="mt-8 max-w-[44ch] text-[17px] leading-[1.6] text-ink/75">{p.text}</p>

          <dl data-rise className="mt-12 grid border-t border-ink/15 sm:grid-cols-2">
            {p.distances.map((d) => (
              <div key={d.label} className="flex items-baseline justify-between gap-3 border-b border-ink/15 py-4 sm:odd:border-r sm:odd:border-ink/15 sm:odd:pr-5 sm:even:pl-5">
                <dt className="text-[15px]">{d.label}</dt>
                <dd className="tabular text-[15px] text-muted">{d.value}</dd>
              </div>
            ))}
          </dl>

          <div data-fade className="mt-12 md:mt-auto md:pt-12">
            <SunWidget />
          </div>
        </div>
      </div>
    </section>
  );
}

import site from "@/content/site.config";
import ScrollLit from "@/components/motion/scroll-lit";
import { Img, Label } from "@/components/ui";

export default function Manifesto() {
  const m = site.manifesto;
  return (
    <section className="gx relative pb-28 pt-24 md:pb-40 md:pt-40" aria-label={m.label}>
      <div className="grid grid-cols-12 gap-x-5 gap-y-10">
        <div className="col-span-12 md:col-span-3">
          <div className="md:sticky md:top-[calc(var(--header-h)+24px)]">
            <Label index="01">{m.label}</Label>
          </div>
        </div>
        <div className="col-span-12 md:col-span-9">
          <ScrollLit text={m.text} className="t-lede max-w-[24ch] text-balance md:max-w-[30ch]" />
        </div>
      </div>

      <div className="mt-20 grid grid-cols-12 gap-x-5 md:mt-32">
        <div className="col-span-7 md:col-span-4 md:col-start-4">
          <div className="relative overflow-hidden rounded-t-[999px]">
            <Img photo={m.images[0]} className="aspect-[3/4]" sizes="(min-width: 768px) 33vw, 58vw" zoom />
          </div>
        </div>
        <div className="col-span-5 flex flex-col justify-end md:col-span-3 md:col-start-9">
          <div className="translate-y-16 md:translate-y-28">
            <Img photo={m.images[1]} className="aspect-[4/5]" sizes="(min-width: 768px) 25vw, 42vw" zoom />
            <p data-rise className="t-small mt-5 max-w-[30ch] text-muted">{m.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

import site from "@/content/site.config";
import { Dato, Img, Label } from "@/components/ui";

export default function Testimonial() {
  const t = site.testimonial;
  return (
    <section className="gx relative bg-shell py-24 md:py-36" aria-label={t.label}>
      <div className="grid grid-cols-12 items-end gap-x-5 gap-y-12">
        <div className="col-span-8 md:col-span-4">
          <div className="overflow-hidden rounded-t-[999px]">
            <Img photo={t.image} className="aspect-[3/4]" sizes="(min-width: 768px) 33vw, 66vw" zoom />
          </div>
        </div>
        <figure className="col-span-12 md:col-span-7 md:col-start-6">
          <Label index="06">{t.label}</Label>
          <blockquote className="t-quote mt-10 text-balance" data-rise>
            <span className="font-display text-accent">“</span>
            <Dato text={t.quote} />
            <span className="font-display text-accent">”</span>
          </blockquote>
          <figcaption className="mt-10 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-line pt-5" data-rise>
            <span className="t-body font-medium"><Dato text={t.author} /></span>
            <span className="t-small text-muted"><Dato text={t.detail} /></span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

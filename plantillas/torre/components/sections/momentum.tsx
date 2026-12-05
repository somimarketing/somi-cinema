import site from "@/content/site.config";
import { Media, SplitHeadline } from "@/components/media";

/** Imagen completa que sube sobre la portada + titular dividido. */
export default function Momentum() {
  const m = site.momentum;
  return (
    <section className="relative z-10 bg-paper">
      <Media photo={m.image} className="h-[100svh] w-full" parallax={0.1} priority />
      <div className="px-[var(--gutter)] pt-3">
        <SplitHeadline parts={m.headline} />
      </div>
      <p data-blur-in className="label mx-auto max-w-[34ch] px-[var(--gutter)] pb-[18vh] pt-[14vh] text-center text-muted">
        {m.note}
      </p>
    </section>
  );
}

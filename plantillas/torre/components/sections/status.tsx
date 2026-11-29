import site from "@/content/site.config";
import { Media, SplitHeadline } from "@/components/media";

export default function Status() {
  const s = site.status;
  return (
    <section data-pin-over="desktop" className="relative z-10 bg-paper">
      <Media photo={s.image} className="h-[100svh]" parallax={0.12} />
      <div className="px-[var(--gutter)] pt-3">
        <SplitHeadline parts={s.headline} />
      </div>
      <p data-blur-in className="label mx-auto max-w-[40ch] px-[var(--gutter)] pb-[22vh] pt-[12vh] text-center text-muted">{s.text}</p>
      <div data-dim aria-hidden className="pointer-events-none absolute inset-0 bg-black opacity-0" />
    </section>
  );
}

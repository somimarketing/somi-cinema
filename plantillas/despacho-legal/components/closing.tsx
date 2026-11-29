import site from "@/content/site.config";
import { Blinds } from "./ui/blinds";
import { BlockButton } from "./ui/button";
import { FitText } from "./ui/fit-text";

/** Cierre negro: persianas, logotipo a todo el ancho y pregunta final. */
export default function Closing() {
  const c = site.home.closing;
  return (
    <section className="relative bg-pitch text-paper">
      <Blinds count={8} mode="open" color="var(--c-black)" className="absolute inset-x-0 -top-[12vh] h-[12vh]" offset={["start end", "start 40%"]} />
      <div className="gx pt-[60px]">
        <div className="space-y-[14px]" aria-hidden>
          {[4, 3, 1.5, 1].map((h, i) => <div key={i} className="w-full bg-paper" style={{ height: h }} />)}
        </div>
        <div className="mt-[3vw]">
          <FitText className="font-display font-semibold leading-[0.86] tracking-[-0.04em]">{site.brand.wordmark}</FitText>
        </div>
        <div className="mt-[8vw] grid grid-cols-1 gap-6 border-t border-paper/20 pt-[14px] md:grid-cols-12 md:gap-x-[10px]">
          <h2 className="t-h2 md:col-span-4">{c.title}</h2>
          <p className="t-small md:col-span-4 md:col-start-5 md:pt-[6px]">{c.text}</p>
          <div className="md:col-span-4 md:col-start-9">
            <BlockButton href={c.cta.href} variant="white">{c.cta.label}</BlockButton>
          </div>
        </div>
      </div>
    </section>
  );
}

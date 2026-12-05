"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import site from "@/content/site.config";
import Split from "@/components/motion/split";
import { Dato, Img, Label } from "@/components/ui";

/**
 * Primera visita: en escritorio la sección queda fija y los pasos avanzan
 * en horizontal con el scroll; una línea marca el progreso. En móvil y con
 * movimiento reducido es una lista vertical.
 */
export default function Visit() {
  const v = site.visit;
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const sec = section.current!;
      const tr = track.current!;
      const dist = () => tr.scrollWidth - window.innerWidth;
      const setH = () => { sec.style.height = `${dist() + window.innerHeight}px`; };
      setH();
      const tween = gsap.to(tr, {
        x: () => -dist(), ease: "none",
        scrollTrigger: {
          trigger: sec, start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true,
          onRefreshInit: setH,
          onUpdate: (self) => { if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`; },
        },
      });
      // Las fotos se desplazan un poco dentro de su marco (profundidad)
      const pics = gsap.utils.toArray<HTMLElement>("[data-visit-pic]", sec);
      pics.forEach((p) => {
        gsap.fromTo(p, { xPercent: 8 }, {
          xPercent: -8, ease: "none",
          scrollTrigger: { trigger: p.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
        });
      });
      return () => { sec.style.height = ""; };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={section} id="visita" className="relative scroll-mt-0 bg-shell" aria-label={v.label}>
      <div className="lg:sticky lg:top-0 lg:h-svh lg:overflow-hidden">
        <div ref={track} className="flex flex-col gap-16 py-24 lg:h-full lg:w-max lg:flex-row lg:items-stretch lg:gap-0 lg:py-0">
          {/* Intro */}
          <div className="gx flex shrink-0 flex-col justify-between lg:w-[44vw] lg:pb-[9vh] lg:pt-[calc(var(--header-h)+8vh)]">
            <div>
              <Label index="03">{v.label}</Label>
              <Split className="t-display mt-8" parts={[{ t: v.title, br: true }, { t: v.titleAccent, it: true }]} />
            </div>
            <div className="mt-8 lg:mt-0">
              <p className="t-body max-w-[36ch] text-muted">{v.intro}</p>
              <p className="t-label mt-5 text-muted"><Dato text={v.duration} /></p>
            </div>
          </div>

          {v.steps.map((s, i) => (
            <article key={s.title} className="gx grid shrink-0 grid-cols-12 gap-x-5 lg:flex lg:w-[38vw] lg:flex-col lg:justify-end lg:gap-0 lg:pb-[9vh] lg:pl-0 lg:pr-[3vw] lg:pt-[calc(var(--header-h)+4vh)]">
              <div className="col-span-12 overflow-hidden lg:flex-1">
                <div data-visit-pic className="h-full w-full scale-[1.18]">
                  <Img photo={s.image} className="aspect-[4/3] h-full lg:aspect-auto" sizes="(min-width: 1024px) 38vw, 100vw" />
                </div>
              </div>
              <div className="col-span-12 mt-6 flex items-baseline gap-5 lg:mt-7">
                <span className="t-num text-[22px] text-accent-text">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="t-h3">{s.title}</h3>
                  <p className="t-small mt-3 max-w-[40ch] text-muted">{s.text}</p>
                </div>
              </div>
            </article>
          ))}
          <div aria-hidden className="hidden shrink-0 lg:block lg:w-[6vw]" />
        </div>

        <div className="gx pointer-events-none absolute inset-x-0 bottom-[4vh] hidden lg:block">
          <div className="h-px w-full bg-line">
            <div ref={bar} className="h-px w-full origin-left scale-x-0 bg-ink" />
          </div>
        </div>
      </div>
    </section>
  );
}

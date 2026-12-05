"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import site from "@/content/site.config";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Un día frente al mar: en escritorio la sección se fija y las fotos avanzan de lado
 * mientras un sol recorre el arco de arriba. En móvil es un carrusel nativo.
 */
export default function Life() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const l = site.life;

  useEffect(() => {
    const el = root.current, tr = track.current;
    if (!el || !tr || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const dist = () => tr.scrollWidth - window.innerWidth;
      const sun = el.querySelector<SVGCircleElement>("[data-sun]")!;
      const arc = el.querySelector<SVGPathElement>("[data-arc]")!;
      const len = arc.getTotalLength();
      const glow = el.querySelector<HTMLElement>("[data-dusk]");
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true,
          onUpdate: (st) => {
            const pt = arc.getPointAtLength(len * st.progress);
            sun.setAttribute("cx", String(pt.x));
            sun.setAttribute("cy", String(pt.y));
          },
        },
      });
      tl.to(tr, { x: () => -dist() }, 0);
      if (glow) tl.fromTo(glow, { opacity: 0 }, { opacity: 1 }, 0);
      gsap.utils.toArray<HTMLElement>("[data-moment] img").forEach((img) => {
        gsap.fromTo(img, { xPercent: -6 }, {
          xPercent: 6, ease: "none",
          scrollTrigger: { trigger: img.closest("[data-moment]"), containerAnimation: tl, start: "left right", end: "right left", scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} data-nav="light" className="sky-fade relative overflow-hidden md:h-[100svh]">
      {/* Al avanzar el día el cielo gris azul se llena de bruma dorada, como en la portada. */}
      <div data-dusk aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-haze/40 via-haze/60 to-sandstone/40 opacity-0" />
      <div className="px-gutter relative flex items-end justify-between gap-8 pt-24 md:absolute md:inset-x-0 md:top-0 md:pt-28">
        <div>
          <p className="label text-ink/75">{l.label}</p>
          <h2 className="display mt-5 text-[clamp(2.4rem,4.4vw,4.6rem)]">{l.title}</h2>
        </div>
        <svg viewBox="0 0 400 110" className="hidden h-[90px] w-[34vw] max-w-[440px] shrink-0 overflow-visible md:block" aria-hidden>
          <path data-arc d="M4 104 C 110 -18, 290 -18, 396 104" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="2 5" />
          <line x1="0" y1="104" x2="400" y2="104" stroke="currentColor" strokeOpacity="0.35" />
          <circle data-sun cx="4" cy="104" r="7" fill="var(--c-sun)" />
        </svg>
      </div>

      <div
        ref={track}
        // En móvil es un carrusel que se recorre de lado: con foco de teclado también se puede mover con las flechas.
        tabIndex={0}
        role="region"
        aria-label={l.title}
        className="no-scrollbar relative mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[var(--gutter)] pb-16 md:absolute md:bottom-[7vh] md:mt-0 md:items-end md:gap-[4vw] md:overflow-visible md:pb-0 md:pl-[var(--gutter)] md:pr-[10vw]"
      >
        <p className="display hidden w-[26vw] shrink-0 self-end pb-12 text-[clamp(1.6rem,2.3vw,2.4rem)] leading-[1.1] text-ink/80 md:block">{l.intro}</p>
        {l.moments.map((m, i) => (
          <figure key={m.time} data-moment className={`shrink-0 snap-start ${i % 2 ? "w-[72vw] md:w-[min(30vw,62vh)]" : "w-[78vw] md:w-[min(24vw,40vh)]"}`}>
            <div className={`grade relative overflow-hidden rounded-[2px] bg-dune ${i % 2 ? "aspect-[4/3]" : "aspect-[3/4]"}`}>
              <Image src={m.photo.src} alt={m.photo.alt} fill sizes="(min-width: 768px) 30vw, 78vw" loading="eager" className="scale-[1.14] object-cover" />
            </div>
            <figcaption className="mt-4 flex gap-5">
              <span className="label tabular pt-[3px] text-sea">{m.time}</span>
              <span className="max-w-[30ch] text-[15px] leading-[1.45]">{m.text}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="label px-gutter absolute bottom-5 left-0 hidden text-ink/70 md:block">{l.note}</p>
    </section>
  );
}

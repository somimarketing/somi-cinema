"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import type { Stop } from "@/content/site.config";
import { maskLines, rich } from "@/lib/rich";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import SignatureMoment from "@/components/signatures";

export type Tone = "light" | "sea" | "night";
export const tones: Record<Tone, { cls: string; hex: string }> = {
  light: { cls: "bg-caliche text-ink", hex: "var(--caliche)" },
  sea: { cls: "bg-cortes text-caliche", hex: "var(--cortes)" },
  night: { cls: "bg-ink text-caliche", hex: "var(--ink)" },
};

export default function Chapter({ stop, tone }: { stop: Stop; tone: Tone }) {
  const root = useRef<HTMLElement>(null);
  const dark = tone !== "light";
  const muted = dark ? "text-caliche/75" : "text-ink/70";
  const rule = dark ? "border-caliche/20" : "border-ink/15";

  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;
      el.querySelectorAll<HTMLElement>("[data-reveal]").forEach((r) => {
        gsap.from(r, { y: 32, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: r, start: "top 88%" } });
      });
      el.querySelectorAll<HTMLElement>("[data-title] [data-line]").forEach((l, i) => {
        gsap.fromTo(l, { yPercent: 105 }, { yPercent: 0, duration: 1.2, ease: "expo.out", delay: i * 0.08, scrollTrigger: { trigger: l, start: "top 90%" } });
      });
      // Parallax 8% dentro de cada foto (marco fijo, la imagen se mueve)
      el.querySelectorAll<HTMLElement>("[data-par]").forEach((p) => {
        gsap.fromTo(p, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: p.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const [g1, g2] = stop.gallery;
  return (
    <section id={stop.id} ref={root} className={`relative ${tones[tone].cls}`} aria-labelledby={`${stop.id}-t`}>
      {/* Cuerpo editorial */}
      <div className="wrap pt-[8vh] pb-[12vh]">
        <div className="grid md:grid-cols-12 gap-x-6 gap-y-8">
          <div className="md:col-span-3">
            <div data-reveal className={`label ${muted}`}>{stop.kicker}</div>
          </div>
          <div className="md:col-span-9">
            <h3 data-title className="display text-[clamp(44px,6.4vw,108px)] leading-[0.92]">{maskLines(stop.title)}</h3>
            <p data-reveal className="mt-10 md:mt-12 text-[clamp(20px,1.9vw,27px)] leading-[1.35] max-w-[34ch] tracking-[-0.01em]">{stop.lede}</p>
          </div>
        </div>
      </div>

      <SignatureMoment stop={stop} />

      {/* En Kino (móvil) el texto y las tres paradas viven dentro del momento horizontal */}
      <div className={`wrap pt-[12vh] pb-[14vh] ${stop.signature?.kind === "horizontal" ? "hidden md:block" : ""}`}>
        <div className="grid md:grid-cols-12 gap-x-6 gap-y-12 items-start">
          <p data-reveal className={`md:col-span-5 md:col-start-4 text-[17px] md:text-[18px] leading-[1.6] max-w-[60ch] ${dark ? "text-caliche/85" : "text-ink/85"}`}>{stop.body}</p>
          <ol className="md:col-span-4 md:col-start-9">
            {stop.musts.map((m, i) => (
              <li key={m.title} data-reveal className={`grid grid-cols-[2.5rem_1fr] py-5 border-t ${rule}`}>
                <span className={`label num pt-1.5 ${muted}`}>{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="display block text-[24px] md:text-[26px] leading-[1.05] tracking-[-0.02em]">{m.title}</span>
                  <span className={`block mt-1.5 text-[17px] leading-[1.5] ${muted}`}>{m.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {g1 && (
        <figure>
          <div className="relative overflow-hidden h-[78svh] md:h-[88svh]">
            <div data-par className="absolute -inset-y-[10%] inset-x-0">
              <Image src={g1.src} alt={g1.alt} fill sizes="100vw" className="object-cover" />
            </div>
          </div>
          <figcaption className={`wrap mt-3 text-[13px] ${muted}`}>{g1.alt}</figcaption>
        </figure>
      )}

      {(g2 || stop.quote) && (
        <div className="wrap pt-[14vh] grid md:grid-cols-12 gap-x-6 gap-y-12 items-end">
          {stop.quote && (
            <blockquote data-reveal className={`${g2 ? "md:col-span-6" : "md:col-start-3 md:col-span-8 text-center"} serif italic text-[clamp(30px,3.4vw,54px)] leading-[1.1]`}>
              “{stop.quote}”
            </blockquote>
          )}
          {g2 && (
            <figure className="md:col-span-5 md:col-start-8">
              <div className="relative overflow-hidden aspect-[3/2]">
                <div data-par className="absolute -inset-y-[10%] inset-x-0">
                  <Image src={g2.src} alt={g2.alt} fill sizes="(min-width: 768px) 42vw, 100vw" className="object-cover" />
                </div>
              </div>
              <figcaption className={`mt-3 text-[13px] ${muted}`}>{g2.alt}</figcaption>
            </figure>
          )}
        </div>
      )}

      {stop.detour ? (
        <div className="wrap pt-[12vh] pb-[16vh]">
          <aside data-reveal className={`grid md:grid-cols-12 gap-6 border-t pt-8 ${dark ? "border-caliche/25" : "border-ink/25"}`}>
            <div className={`md:col-span-3 label ${dark ? "text-ocotillo-glow" : "text-ocotillo-ink"}`}>Desvío</div>
            <div className="md:col-span-5">
              <div className="display text-[clamp(30px,3.2vw,48px)] leading-[0.95]">{stop.detour.title}</div>
            </div>
            <div className="md:col-span-4">
              <p className={`text-[17px] leading-[1.55] max-w-[60ch] ${dark ? "text-caliche/85" : "text-ink/85"}`}>{rich(stop.detour.text)}</p>
              <p className={`mt-3 label num ${dark ? "text-ocotillo-glow" : "text-ocotillo-ink"}`}>{stop.detour.distance}</p>
            </div>
          </aside>
        </div>
      ) : (
        <div className="pb-[12vh]" />
      )}
    </section>
  );
}

/** Apertura de la parada. Vive dentro de la transición (Hop), así la foto con la que
 *  llega la cámara es la misma que abre el capítulo. Lenguaje editorial: foto enmarcada
 *  con bordes limpios, fila de pie de foto con filete y el nombre sobre color sólido,
 *  que continúa sin degradado en el capítulo. */
export function StopHero({ stop, tone, total }: { stop: Stop; tone: Tone; total: number }) {
  const twoLines = stop.name.replace(" de ", "\nde ");
  return (
    <div className={`absolute inset-0 overflow-hidden ${tones[tone].cls}`}>
      <figure className="absolute left-[var(--gutter)] right-[var(--gutter)] top-[68px] md:top-[76px] bottom-[36%] md:bottom-[38%] m-0 overflow-hidden">
        <Image src={stop.hero.src} alt={stop.hero.alt} fill sizes="100vw" loading="eager" className="object-cover" />
      </figure>
      <div className="absolute inset-x-0 bottom-0 h-[36%] md:h-[38%] wrap flex flex-col">
        <div data-hero-meta className="flex flex-wrap gap-x-6 gap-y-1 justify-between border-t border-current/30 mt-3 pt-3 label">
          <span>Parada {stop.index} de {String(total).padStart(2, "0")} · {stop.region}</span>
          <span className="num">{stop.coords}</span>
        </div>
        <div className="flex-1 flex items-end justify-between gap-6 pb-[7vh] md:pb-[8vh]">
          <h2 className="display text-[clamp(56px,10vw,176px)] leading-[0.84] tracking-[-0.045em]">
            <span className="md:hidden">{maskLines(twoLines)}</span>
            <span className="hidden md:block">{maskLines(stop.name)}</span>
          </h2>
          <div data-hero-meta className="serif italic text-[clamp(56px,7vw,128px)] leading-[0.8] hidden sm:block">{stop.index}</div>
        </div>
      </div>
    </div>
  );
}

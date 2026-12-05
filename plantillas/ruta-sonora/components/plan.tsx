"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { site, pageUrl } from "@/content/site.config";
import { maskLines } from "@/lib/rich";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export default function Plan() {
  const p = site.plan;
  const root = useRef<HTMLElement>(null);
  const [dates, setDates] = useState("");
  const [people, setPeople] = useState("");

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!prefersReducedMotion()) {
        gsap.fromTo("[data-bg]", { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true } });
      }
      gsap.fromTo("[data-line]", { yPercent: 105 }, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: root.current, start: "top 55%" } });
    }, root);
    return () => ctx.revert();
  }, []);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = p.message.replace("{fechas}", dates || p.fields.datesPlaceholder).replace("{personas}", people || p.fields.peoplePlaceholder);
    const b = site.brand;
    const url = b.whatsapp
      ? `https://wa.me/${b.whatsapp}?text=${encodeURIComponent(msg)}`
      : `mailto:${b.email}?subject=${encodeURIComponent(site.brand.name)}&body=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener");
  };

  return (
    <section id="planea" ref={root} className="relative min-h-[100svh] overflow-hidden bg-ink text-caliche flex">
      <div data-bg className="absolute inset-0">
        <Image src={p.image.src} alt={p.image.alt} fill sizes="100vw" className="object-cover" />
      </div>
      <div className="absolute inset-0 bg-ink/65" />
      <div className="relative wrap w-full flex flex-col justify-end pb-[10vh] pt-[24vh]">
        <div className="label text-caliche legible mb-6">{p.eyebrow}</div>
        <h2 className="display text-[clamp(56px,10vw,180px)] leading-[0.84] tracking-[-0.05em]">{maskLines(p.title)}</h2>
        <div className="mt-12 grid md:grid-cols-12 gap-8 items-end">
          <p className="md:col-span-4 text-[17px] leading-[1.5] text-caliche legible max-w-[36ch]">{p.text}</p>
          <form onSubmit={send} className="md:col-span-7 md:col-start-6 text-[clamp(22px,2.4vw,36px)] leading-[1.35] tracking-[-0.015em] display font-normal">
            <span>Somos </span>
            <label className="sr-only" htmlFor="pp">{p.fields.people}</label>
            <input id="pp" inputMode="numeric" value={people} onChange={(e) => setPeople(e.target.value)} placeholder={p.fields.peoplePlaceholder} className="inline-field w-[2.6ch] text-center" />
            <span> personas y queremos salir en </span>
            <label className="sr-only" htmlFor="ff">{p.fields.dates}</label>
            <input id="ff" value={dates} onChange={(e) => setDates(e.target.value)} placeholder={p.fields.datesPlaceholder} className="inline-field w-[7ch]" />
            <span>.</span>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <button type="submit" className="group inline-flex items-center gap-4 bg-ocotillo-ink text-caliche text-[16px] font-sans font-medium tracking-normal px-7 py-4 rounded-[2px] hover:bg-caliche hover:text-ink transition-colors duration-500">
                {p.button}<span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
              </button>
              <span className="text-[13px] font-sans tracking-normal [word-spacing:normal] text-caliche/90 legible">{p.partners}</span>
              {/* LFPDPPP: quien deja sus datos ve el enlace al aviso de privacidad (el mismo del pie). */}
              <a href={pageUrl(site.brand.privacyUrl)} className="text-[13px] font-sans tracking-normal [word-spacing:normal] text-caliche/90 legible underline underline-offset-[3px]">Aviso de privacidad</a>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

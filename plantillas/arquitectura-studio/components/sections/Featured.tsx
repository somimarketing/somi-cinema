"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { getProject, site } from "@/content/site.config";
import RichText from "@/components/RichText";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Franja horizontal: en escritorio se fija y avanza con el scroll; en móvil se desliza con el dedo. */
export default function Featured() {
  const project = getProject(site.featured.slug) ?? site.projects[0];
  const frames = [project.cover, ...project.gallery];
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(".strip-img").forEach((img) => {
          gsap.fromTo(
            img,
            { scale: 1.12 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: { trigger: section.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  const title = project.emphasis ? project.title.replace(project.emphasis, `*${project.emphasis}*`) : project.title;

  return (
    <section ref={section} id="caso" className="relative overflow-hidden bg-paper-deep lg:h-[100svh]">
      <div
        ref={track}
        className="flex h-full snap-x snap-mandatory [scroll-padding-inline:var(--gutter)] items-center gap-5 overflow-x-auto py-24 pl-[var(--gutter)] pr-[var(--gutter)] [scrollbar-width:none] lg:gap-8 lg:py-0 motion-safe:lg:snap-none motion-safe:lg:overflow-visible"
      >
        <div className="flex w-[78vw] shrink-0 snap-start flex-col justify-between self-stretch sm:w-[50vw] lg:w-[34vw] lg:py-[12vh]">
          <p className="label">{site.featured.label}</p>
          <div className="mt-10 lg:mt-0">
            <h2 className="h-section !text-[clamp(2.6rem,5.2vw,5.5rem)]">
              <RichText text={title} />
            </h2>
            <p className="lead mt-6 max-w-[30ch] text-ink/75">{site.featured.intro}</p>
            <Link href={`/proyectos/${project.slug}`} className="label !text-ink mt-8 inline-flex gap-2">
              <span className="link-line-on">{site.work.cta}</span>
              <span aria-hidden>→</span>
            </Link>
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-line pt-4 lg:mt-0">
            <div>
              <dt className="label">{site.projectPage.meta.location}</dt>
              <dd className="mt-1 text-[15px]">{project.location}</dd>
            </div>
            <div>
              <dt className="label">{site.projectPage.meta.year}</dt>
              <dd className="mt-1 text-[15px]">{project.year}</dd>
            </div>
          </dl>
        </div>

        {frames.map((f, i) => {
          const landscape = f.width > f.height;
          return (
            <figure
              key={f.src + i}
              className={`relative shrink-0 snap-start overflow-hidden ${
                landscape ? "h-[58vw] w-[86vw] sm:h-[44vw] sm:w-[66vw] lg:h-[72vh] lg:w-[108vh]" : "h-[110vw] w-[82vw] sm:h-[70vw] sm:w-[52vw] lg:h-[80vh] lg:w-[60vh]"
              } ${i % 2 === 1 ? "lg:mt-[10vh]" : "lg:-mt-[6vh]"}`}
            >
              <div className="strip-img absolute inset-0">
                <Image src={f.src} alt={f.alt} fill sizes="(min-width: 1024px) 60vw, 85vw" className="object-cover" />
              </div>
              <figcaption className="absolute bottom-3 left-3 text-[12px] text-white/80 mix-blend-difference tabular-nums">
                {String(i + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}

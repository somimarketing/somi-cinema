"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import site from "@/content/site.config";
import StaggeredText from "@/components/motion/staggered-text";
import { Blinds } from "@/components/ui/blinds";
import { BlockButton } from "@/components/ui/button";

const GlassFlow = dynamic(() => import("@/components/motion/glass-flow"), { ssr: false });

export default function Hero() {
  const h = site.home.hero;
  const featured = h.featuredAreas.map((s) => site.areas.find((a) => a.slug === s)).filter(Boolean);
  return (
    <section data-hero className="relative h-[100svh] min-h-[700px] overflow-hidden bg-night text-paper">
      {/* Fondo: foto estática (LCP) + vidrio estriado animado encima */}
      <Image src={site.images.hero} alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0">
        <GlassFlow
          imageSrc={site.images.hero}
          stripeCount={22}
          angle={0}
          lensCurvature={0.6}
          refraction={0.05}
          edgeWidth={0.015}
          edgeBrightness={0.06}
          speed={0.035}
          chromaticAberration={0.35}
          edgeSharpness={0.35}
          waveAmount={0}
          frostAmount={0.25}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-night/55 via-night/10 to-night/40" />

      <div className="gx relative z-10 grid h-full grid-cols-1 content-start pt-[calc(var(--header-h)+18px)] md:grid-cols-4 md:gap-x-[10px] md:pt-[calc(var(--header-h)+10px)]">
        <StaggeredText
          as="h1"
          text={h.title.join("\n")}
          segmentBy="words"
          delay={90}
          duration={1.1}
          direction="bottom"
          blur
          className="t-hero md:col-span-2"
        />
        <p className="t-body mt-6 max-w-[32ch] text-[17px] md:mt-[8px] md:text-[15.5px]">{h.lead}</p>
        <div className="mt-[14vh] md:mt-[4px]">
          <ul>
            {featured.map((a) => (
              <li key={a!.slug}>
                <Link href={`/areas/${a!.slug}`} className="group flex items-center justify-between border-b border-paper/40 py-[8px] text-[17px] md:t-small md:text-[14px]">
                  <span className="transition-transform duration-500 ease-out-soft group-hover:translate-x-1">{a!.title}</span>
                  <span className="size-[10px] rounded-full bg-paper transition-colors group-hover:bg-accent" />
                </Link>
              </li>
            ))}
          </ul>
          <BlockButton href={h.cta.href} variant="white" className="mt-[14px] h-[84px] md:h-[64px] md:mt-[14px]">{h.cta.label}</BlockButton>
        </div>
      </div>

      <Blinds count={13} className="absolute inset-x-0 bottom-0 z-10 h-[22%]" mode="close" offset={["start start", "end start"]} />
    </section>
  );
}

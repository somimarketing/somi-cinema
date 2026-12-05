import { site } from "@/content/site.config";
import ParallaxImage from "@/components/motion/parallax-image";
import SplitRise from "@/components/motion/split-rise";
import Reveal from "@/components/motion/reveal";

export default function Kitchen() {
  const { kitchen } = site;
  return (
    <section id="cocina" className="relative bg-night-soft text-salt" aria-labelledby="cocina-title">
      <div className="wrap grid grid-cols-12 items-start gap-x-6 gap-y-14 py-[clamp(96px,14vh,180px)]">
        <div className="relative col-span-12 md:col-span-5">
          <ParallaxImage image={kitchen.images[0]} amount={16} curtain sizes="(min-width:768px) 42vw, 100vw" className="aspect-[4/5] w-full" />
          <ParallaxImage image={kitchen.images[1]} amount={20} curtain sizes="(min-width:768px) 24vw, 60vw" className="absolute -bottom-[14%] -right-[8%] hidden aspect-[3/2] w-[62%] border-[10px] border-night-soft md:block" />
        </div>
        <div className="col-span-12 md:col-span-6 md:col-start-7 md:pt-[8vh]">
          <p className="label mb-8 text-tide">{kitchen.label}</p>
          <SplitRise id="cocina-title" text={kitchen.title} className="display text-[clamp(38px,3.9vw,68px)] leading-[0.98] tracking-[-0.04em]" />
          <Reveal className="mt-12 grid gap-6 text-[16px] leading-relaxed text-salt/75 md:max-w-[46ch]">
            {kitchen.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="display pt-4 text-[26px] font-normal tracking-[-0.03em] text-salt">{kitchen.signature}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

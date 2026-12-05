import Image from "next/image";
import { site } from "@/content/site.config";
import AnimatedTitle from "@/components/AnimatedTitle";
import ParallaxImage from "@/components/ParallaxImage";
import Reveal from "@/components/Reveal";

export default function Studio() {
  const s = site.studio;
  return (
    <section className="wrap py-28 md:py-44">
      <div className="grid grid-cols-1 gap-y-6 border-t border-line pt-6 md:grid-cols-12 md:gap-x-8">
        <p className="label md:col-span-3">{s.label}</p>
        <AnimatedTitle lines={[s.title]} className="h-section md:col-span-9" />
      </div>

      <div className="mt-16 grid grid-cols-1 gap-y-12 md:mt-28 md:grid-cols-12 md:gap-x-8">
        <ParallaxImage
          image={s.image}
          sizes="(min-width: 768px) 58vw, 100vw"
          className="aspect-[4/3] md:col-span-7"
        />
        <div className="flex flex-col gap-10 md:col-span-4 md:col-start-9">
          <p className="lead text-ink/80">{s.text}</p>
          <ul className="border-t border-line">
            {s.team.map((m, i) => (
              <li key={i} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                <span className="font-display text-[1.2rem] tracking-[-0.01em]">{m.name}</span>
                <span className="label text-right">{m.role}</span>
              </li>
            ))}
          </ul>
          <Reveal className="relative mt-auto aspect-[3/2] w-2/3 self-end overflow-hidden">
            <Image src={s.secondaryImage.src} alt={s.secondaryImage.alt} fill sizes="25vw" className="object-cover" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

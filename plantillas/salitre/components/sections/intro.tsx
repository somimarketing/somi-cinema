import { site } from "@/content/site.config";
import ScrollInk from "@/components/motion/scroll-ink";

export default function Intro() {
  const { intro } = site;
  return (
    <section className="wrap relative bg-night py-[clamp(110px,18vh,220px)] text-salt">
      <div className="grid grid-cols-12 gap-x-6">
        <p className="label col-span-12 mb-10 text-tide md:col-span-2 md:mb-0 md:pt-4">{intro.label}</p>
        <ScrollInk
          text={intro.text}
          images={intro.inlineImages}
          className="display col-span-12 text-[clamp(34px,5.1vw,84px)] font-normal leading-[1.02] tracking-[-0.035em] md:col-span-10"
        />
      </div>
    </section>
  );
}

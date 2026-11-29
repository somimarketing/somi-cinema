import type { Metadata } from "next";
import Image from "next/image";
import site from "@/content/site.config";
import PageIntro from "@/components/page-intro";
import { Label } from "@/components/ui/label";
import { Blinds } from "@/components/ui/blinds";
import Closing from "@/components/closing";

export const metadata: Metadata = { title: site.aboutPage.title };

export default function AboutPage() {
  const p = site.aboutPage;
  return (
    <>
      <PageIntro title={p.title} label={p.label} lead={p.lead} />
      <section className="relative mt-[40px] h-[80vh] min-h-[460px] overflow-hidden">
        <Image src={site.images.about} alt="" fill sizes="100vw" className="object-cover" />
        <Blinds count={12} mode="open" className="absolute inset-x-0 top-0 h-[30%]" offset={["start 70%", "start start"]} />
      </section>
      <section className="gx grid grid-cols-1 gap-8 py-[120px] md:grid-cols-2 md:gap-[10px]">
        <span />
        <div className="t-body max-w-[46ch] space-y-4 text-[17px]">{p.story.map((s) => <p key={s}>{s}</p>)}</div>
      </section>
      <section className="gx">
        <div className="grid grid-cols-1 border-t border-line md:grid-cols-2">
          <Label className="py-[14px]">{site.home.stats.label}</Label>
          <ul>
            {site.home.stats.items.map((s) => (
              <li key={s.label} className="grid grid-cols-2 border-b border-line py-[10px]">
                <span className="t-num">{s.value}</span><span className="t-small pt-[10px]">{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="bg-mist mt-[140px]">
        <div className="gx grid grid-cols-1 gap-8 py-[120px] md:grid-cols-2 md:gap-[10px]">
          <Label>{p.valuesLabel}</Label>
          <ol className="grid grid-cols-1 gap-[10px]">
            {site.home.approach.principles.map((v, i) => (
              <li key={v.title} className="rounded-[8px] bg-white">
                <div className="flex justify-between border-b border-mist px-[10px] py-[7px] t-small text-muted"><span>{String(i + 1).padStart(2, "0")}</span><span className="size-[9px] rounded-full bg-line" /></div>
                <div className="grid grid-cols-1 gap-3 p-[10px] pb-[34px] md:grid-cols-2">
                  <h3 className="t-h3">{v.title}</h3>
                  <div className="t-small space-y-2">{v.text.map((t) => <p key={t}>{t}</p>)}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Closing />
    </>
  );
}

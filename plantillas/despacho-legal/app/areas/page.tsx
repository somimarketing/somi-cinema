import type { Metadata } from "next";
import Link from "next/link";
import site from "@/content/site.config";
import PageIntro from "@/components/page-intro";
import { DotIcon } from "@/components/ui/dot-icon";
import { Arrow } from "@/components/ui/arrow";
import Closing from "@/components/closing";

export const metadata: Metadata = { title: site.areasPage.title };

export default function AreasPage() {
  const p = site.areasPage;
  return (
    <>
      <PageIntro title={p.title} label={p.label} lead={p.lead} />
      <section className="gx mt-[60px] pb-[160px]">
        <ul className="border-t-[6px] border-ink">
          {site.areas.map((a, i) => (
            <li key={a.slug}>
              <Link href={`/areas/${a.slug}`} className="group grid grid-cols-[48px_1fr_auto] items-center gap-[10px] border-b border-line py-[18px] md:grid-cols-[1fr_1fr] md:py-[22px]">
                <span className="t-small text-muted md:hidden">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex items-baseline gap-4">
                  <span className="t-small hidden w-[60px] text-muted md:inline">{String(i + 1).padStart(2, "0")}</span>
                  <span className="t-h2 text-[clamp(26px,3vw,46px)] transition-colors duration-300 group-hover:text-accent">{a.title}</span>
                </span>
                <span className="flex items-center justify-end gap-8 md:justify-between">
                  <span className="t-small hidden max-w-[40ch] text-ink/75 md:block">{a.short}</span>
                  <span className="flex items-center gap-6">
                    <span className="hidden lg:block"><DotIcon pattern={a.icon} size={5} /></span>
                    <Arrow className="size-[16px] transition-transform duration-500 ease-out-soft group-hover:translate-x-1" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Closing />
    </>
  );
}

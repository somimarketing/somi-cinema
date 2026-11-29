import type { Metadata } from "next";
import site from "@/content/site.config";
import StaggeredText from "@/components/motion/staggered-text";

export const metadata: Metadata = { title: site.privacyPage.title };

export default function PrivacyPage() {
  const p = site.privacyPage;
  return (
    <section className="gx pt-[calc(var(--header-h)+8px)] pb-[160px]">
      <StaggeredText as="h1" text={p.title} segmentBy="words" delay={80} duration={1} direction="bottom" blur={false} className="t-giant" />
      <div className="mt-[14vh] grid grid-cols-1 border-t border-line pt-[14px] md:grid-cols-2">
        <span />
        <div className="t-body max-w-[60ch] space-y-4">{p.body.map((b) => <p key={b}>{b}</p>)}</div>
      </div>
    </section>
  );
}

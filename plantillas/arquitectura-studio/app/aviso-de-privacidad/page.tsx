import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site.config";
import Footer from "@/components/Footer";

export const metadata: Metadata = { title: `${site.privacyPage.title} | ${site.brand.name} ${site.brand.suffix}` };

// Aviso de privacidad integral. El texto vive en content/site.config.ts > privacyPage.
export default function PrivacyPage() {
  const p = site.privacyPage;
  return (
    <>
      <main id="top" className="wrap min-h-[100svh] pt-32 pb-24 md:pt-44 md:pb-40">
        <Link href="/" className="label !text-ink inline-flex gap-2">
          <span aria-hidden>←</span>
          <span className="link-line">{p.back}</span>
        </Link>
        <h1 className="display mt-10 max-w-[14ch] text-[clamp(2.8rem,8vw,7.5rem)] md:mt-16">{p.title}</h1>
        <div className="mt-16 grid grid-cols-1 gap-y-8 border-t border-line pt-5 md:mt-24 md:grid-cols-12 md:gap-x-8">
          <p className="label md:col-span-4">{p.updated}</p>
          <div className="grid gap-6 md:col-span-7 md:col-start-6">
            {p.body.map((b) => (
              <p key={b} className="body-copy text-[17px] leading-[1.65] text-ink/80">{b}</p>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

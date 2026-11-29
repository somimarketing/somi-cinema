import type { Metadata } from "next";
import Image from "next/image";
import site from "@/content/site.config";
import PageIntro from "@/components/page-intro";
import ContactForm from "@/components/contact-form";

export const metadata: Metadata = { title: site.contactPage.title };

export default function ContactPage() {
  const p = site.contactPage;
  const c = site.contact;
  return (
    <>
      <PageIntro title={p.title} label={p.label} lead={p.lead} />
      <section className="relative overflow-hidden">
        <Image src={site.images.contact} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-night/30" />
        <div className="gx relative grid grid-cols-1 py-[14px] pb-[40vh] md:grid-cols-2">
          <div />
          <div className="grid grid-cols-1 gap-6 rounded-[8px] bg-white p-[12px] md:grid-cols-2">
            <h2 className="t-h2">{p.cardTitle}</h2>
            <div className="t-small space-y-5">
              <div><p>{p.addressLabel} <a href={c.mapUrl} className="u-link" target="_blank" rel="noreferrer">{p.mapLabel}</a></p><p>{c.address}</p></div>
              <div><p>{p.emailLabel}</p><a href={`mailto:${c.email}`} className="u-link">{c.email}</a></div>
              <div><p>{p.phoneLabel}</p><a href={`https://wa.me/${c.whatsapp}`} className="u-link">{c.phone}</a></div>
              <div><p>{p.hoursLabel}</p><p>{c.hours}</p></div>
            </div>
          </div>
        </div>
      </section>
      <section className="gx grid grid-cols-1 gap-10 py-[120px] md:grid-cols-2 md:gap-[10px]">
        <span />
        <div className="max-w-[560px]"><ContactForm /></div>
      </section>
    </>
  );
}

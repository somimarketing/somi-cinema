import site from "@/content/site.config";
import FitText from "@/components/fit-text";
import { Dato } from "@/components/ui";
import { isDato } from "@/lib/wa";

export default function Footer() {
  const f = site.footer;
  return (
    <footer className="relative overflow-hidden bg-porcelain pt-20 md:pt-28">
      <div className="gx grid grid-cols-12 gap-x-5 gap-y-12">
        <div className="col-span-12 md:col-span-3">
          <p className="font-display text-[28px] font-light leading-none tracking-[-0.03em]">{site.brand.name}</p>
          <p className="t-small mt-3 text-muted">{site.brand.descriptor}<br /><Dato text={site.brand.city} /></p>
        </div>
        <nav className="col-span-6 md:col-span-3 md:col-start-5" aria-label="Pie de página">
          <ul className="space-y-2">
            {site.nav.links.map((l) => (
              <li key={l.href}><a href={l.href} className="t-small u-link" style={{ backgroundSize: "0% 1px" }}>{l.label}</a></li>
            ))}
          </ul>
        </nav>
        <ul className="col-span-6 space-y-3 md:col-span-4 md:col-start-9">
          {f.contact.map((c) => (
            <li key={c.label} className="t-small">
              <span className="block text-muted">{c.label}</span>
              {"href" in c && c.href && !isDato(c.href) ? <a href={c.href} className="u-link">{c.value}</a> : <Dato text={c.value} />}
            </li>
          ))}
        </ul>
      </div>

      <div className="gx mt-20 md:mt-28">
        <FitText text={site.brand.name} className="font-display font-light leading-[0.78] tracking-[-0.045em] text-ink" />
      </div>

      <div className="gx mt-6 grid grid-cols-12 gap-x-5 gap-y-3 border-t border-line pb-10 pt-6 text-muted">
        <p className="t-label col-span-12 md:col-span-6"><Dato text={f.legal.sanitaryLead} /> · <Dato text={f.legal.adNotice} /></p>
        <p className="t-label col-span-12 md:col-span-6 md:text-right">{f.legal.disclaimer}</p>
        <p className="t-label col-span-12 mt-3 flex flex-wrap gap-x-6 gap-y-2 md:col-span-12">
          <span>© {new Date().getFullYear()} {site.brand.name}</span>
          <a href={f.legal.privacyHref} className="u-link">{f.legal.privacyLabel}</a>
          <a href={f.credit.href} target="_blank" rel="noopener" className="u-link">{f.credit.label}</a>
          <a href="#top" className="u-link md:ml-auto">{f.backToTop}</a>
        </p>
      </div>
    </footer>
  );
}

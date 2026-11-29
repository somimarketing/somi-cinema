import Link from "next/link";
import site from "@/content/site.config";
import { Arrow } from "./ui/arrow";

export default function Footer() {
  const c = site.contact;
  const cols = site.footer.columns.map((col) =>
    "fromAreas" in col && col.fromAreas ? { ...col, links: site.areas.map((a) => ({ label: a.title, href: `/areas/${a.slug}` })) } : col,
  );
  return (
    <footer className="bg-pitch text-paper">
      <div className="gx grid grid-cols-1 gap-y-12 pt-[120px] pb-[10px] md:grid-cols-12 md:gap-x-[10px]">
        <div className="t-small space-y-8 md:col-span-4">
          <p>{site.footer.contactLabel}</p>
          <div>
            <p className="text-paper/55">{site.contactPage.addressLabel} <a href={c.mapUrl} className="u-link" target="_blank" rel="noreferrer">{site.contactPage.mapLabel}</a></p>
            <p className="text-paper/55">{c.address}</p>
          </div>
          <div>
            <p className="text-paper/55">{site.contactPage.emailLabel}</p>
            <a href={`mailto:${c.email}`} className="u-link text-paper/80">{c.email}</a>
          </div>
          <div>
            <p className="text-paper/55">{site.contactPage.phoneLabel}</p>
            <a href={`tel:${c.phone}`} className="u-link text-paper/80">{c.phone}</a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-[10px] gap-y-10 md:col-span-8 md:grid-cols-3">
          {cols.map((col) => (
            <div key={col.title} className="t-small">
              {"href" in col && col.href ? (
                <Link href={col.href} className="u-link inline-flex items-center gap-1">{col.title} <Arrow /></Link>
              ) : (
                <p>{col.title}</p>
              )}
              <ul className="mt-3 space-y-[5px] text-paper/55">
                {col.links.map((l) => (
                  <li key={l.href + l.label}><Link href={l.href} className="u-link-in transition-colors hover:text-paper">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="gx">
        <div className="mt-[18vh] grid grid-cols-1 gap-2 border-t border-paper/20 py-[14px] t-small text-paper/55 md:grid-cols-12 md:gap-x-[10px]">
          <p className="md:col-span-4">© {site.footer.year} {site.brand.name}. {site.footer.rights}</p>
          <p className="md:col-span-8">
            {site.footer.legal.map((l) => <Link key={l.href} href={l.href} className="u-link-in hover:text-paper">{l.label}</Link>)}
          </p>
        </div>
      </div>
    </footer>
  );
}

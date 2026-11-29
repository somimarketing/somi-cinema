import site from "@/content/site.config";
import { BlockButton } from "@/components/ui/button";

export default function NotFound() {
  const n = site.notFound;
  return (
    <section className="gx relative min-h-[100svh] bg-pitch pt-[calc(var(--header-h)+8px)] text-paper">
      <h1 className="t-giant">{n.title}</h1>
      <p className="t-small mt-6">{n.text}</p>
      <div className="mt-[10vh] md:w-1/4"><BlockButton href={n.cta.href} variant="white">{n.cta.label}</BlockButton></div>
      <div className="absolute inset-x-[var(--gutter)] bottom-[40px] space-y-[12px]" aria-hidden>
        {[1, 1, 2, 3, 4, 6, 8, 10, 12].map((h, i) => <div key={i} className="w-full bg-paper" style={{ height: h }} />)}
      </div>
    </section>
  );
}

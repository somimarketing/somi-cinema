import Link from "next/link";
import { cn } from "@/lib/utils";
import { Arrow } from "./arrow";
import { DotIcon } from "./dot-icon";
import type { DotPattern } from "@/content/site.config";

function CardHead({ n }: { n: number }) {
  return (
    <div className="flex items-center justify-between border-b border-mist px-[10px] py-[7px] t-small text-muted">
      <span>{String(n).padStart(2, "0")}</span>
      <span className="size-[9px] rounded-full bg-line transition-colors duration-300 group-hover:bg-accent" />
    </div>
  );
}

/** Tarjeta de ruta: número, pregunta y enlace al pie. */
export function PathCard({ n, title, link, href, className }: { n: number; title: string; link: string; href: string; className?: string }) {
  return (
    <Link href={href} className={cn("group flex min-h-[156px] flex-col rounded-[8px] bg-white text-ink transition-transform duration-500 ease-out-soft active:scale-[0.99]", className)}>
      <CardHead n={n} />
      <h3 className="t-h3 px-[10px] pt-[12px] text-[20px] md:text-[18px] lg:text-[20px]">{title}</h3>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-line px-[10px] py-[9px] t-small text-muted transition-colors duration-300 group-hover:text-ink">
        <span className="truncate">{link}</span>
        <Arrow className="shrink-0 transition-transform duration-500 ease-out-soft group-hover:translate-x-1" />
      </div>
    </Link>
  );
}

/** Tarjeta de área de práctica con icono de puntos. */
export function AreaCard({ n, title, short, href, icon, cta, className }: { n: number; title: string; short: string; href: string; icon: DotPattern; cta: string; className?: string }) {
  return (
    <Link href={href} className={cn("group relative flex min-h-[300px] flex-col overflow-hidden rounded-[8px] bg-white text-ink", className)}>
      <CardHead n={n} />
      <h3 className="t-h3 px-[10px] pt-[12px] text-[22px] lg:text-[20px] xl:text-[22px]">{title}</h3>
      <p className="t-small mt-3 max-w-[30ch] px-[10px] text-ink/80 transition-[opacity,transform] duration-500 ease-out-soft lg:translate-y-1 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100">
        {short}
      </p>
      <div className="mt-auto px-[10px] pb-[12px] pt-6">
        <DotIcon pattern={icon} />
      </div>
      <div className="flex items-center justify-between bg-white px-[10px] py-[8px] t-small text-muted transition-colors duration-300 group-hover:bg-accent group-hover:text-paper">
        <span>{cta}</span>
        <Arrow className="transition-transform duration-500 ease-out-soft group-hover:translate-x-1" />
      </div>
    </Link>
  );
}

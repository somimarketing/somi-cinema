import Link from "next/link";
import { cn } from "@/lib/utils";
import { ArrowCircle } from "./arrow";

type Variant = "black" | "white" | "accent";

/** Botón bloque: texto abajo a la izquierda, flecha en círculo abajo a la derecha. */
export function BlockButton({ href, children, variant = "black", className }: { href: string; children: React.ReactNode; variant?: Variant; className?: string }) {
  const styles: Record<Variant, string> = {
    black: "bg-pitch text-paper [--arrow-ink:#000] hover:bg-accent hover:[--arrow-ink:var(--c-accent)]",
    white: "bg-paper text-pitch [--arrow-ink:#fff] hover:bg-accent hover:text-paper hover:[--arrow-ink:var(--c-accent)]",
    accent: "bg-accent text-paper [--arrow-ink:var(--c-accent)] hover:bg-pitch hover:[--arrow-ink:#000]",
  };
  const arrowColor: Record<Variant, string> = { black: "text-paper", white: "text-pitch group-hover:text-paper", accent: "text-paper" };
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex h-[50px] w-full items-end justify-between rounded-[6px] px-[10px] pb-[9px] t-small transition-[background-color,color] duration-300 ease-out-soft active:scale-[0.99] md:h-[50px]",
        styles[variant],
        className,
      )}
    >
      <span>{children}</span>
      <ArrowCircle className={cn("size-[18px] transition-transform duration-500 ease-in-out-soft group-hover:-rotate-45", arrowColor[variant])} />
    </Link>
  );
}

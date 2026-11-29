import StaggeredText from "@/components/motion/staggered-text";
import { cn } from "@/lib/utils";

/** Regla gruesa a todo lo ancho + título gigante con reveal por palabra. */
export function SectionHeading({ children, className, tone = "ink", id, as = "h2" }: { children: string; className?: string; tone?: "ink" | "paper"; id?: string; as?: "h1" | "h2" }) {
  return (
    <div id={id} className={cn("gx scroll-mt-[54px]", className)}>
      <div className={cn("h-[6px] w-full", tone === "ink" ? "bg-ink" : "bg-paper")} />
      <StaggeredText
        as={as}
        text={children}
        segmentBy="words"
        delay={70}
        duration={0.9}
        direction="bottom"
        blur={false}
        easing={[0.22, 0.61, 0.36, 1] as unknown as (t: number) => number}
        className={cn("t-giant pt-[0.06em] pb-[0.12em]", tone === "ink" ? "text-ink" : "text-paper")}
      />
    </div>
  );
}

import { cn } from "@/lib/utils";
import type { DotPattern } from "@/content/site.config";

/** Icono de matriz de puntos. "o" acento, "x" tinta, "." vacío. */
export function DotIcon({ pattern, className, size = 7 }: { pattern: DotPattern; className?: string; size?: number }) {
  const cols = Math.max(...pattern.map((r) => r.length));
  return (
    <div
      aria-hidden
      className={cn("grid w-max gap-[2px]", className)}
      style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)` }}
    >
      {pattern.flatMap((row, y) =>
        row.padEnd(cols, ".").split("").map((ch, x) => (
          <span
            key={`${x}-${y}`}
            className={cn(
              "rounded-full transition-transform duration-500 ease-out-soft group-hover:scale-110",
              ch === "o" && "bg-accent",
              ch === "x" && "bg-ink",
            )}
            style={{ width: size, height: size, transitionDelay: `${(x + y) * 25}ms` }}
          />
        )),
      )}
    </div>
  );
}

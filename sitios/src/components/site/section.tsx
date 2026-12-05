import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Section({
  id,
  children,
  className,
  tone = "default",
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  tone?: "default" | "muted";
}) {
  return (
    <section
      id={id || undefined}
      className={cn(
        "scroll-mt-20 px-5 py-20 sm:px-8 md:py-28",
        tone === "muted" && "bg-muted",
        className
      )}
    >
      <div className="mx-auto w-full max-w-6xl">{children}</div>
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  if (!children) return null;
  return <p className="mb-4 text-sm font-medium text-primary">{children}</p>;
}

export function SectionHeading({
  etiqueta,
  titulo,
  descripcion,
  align = "left",
  className,
}: {
  etiqueta?: string;
  titulo?: string;
  descripcion?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      <Eyebrow>{etiqueta}</Eyebrow>
      {titulo && (
        <h2 className="font-display text-4xl leading-[1.05] tracking-tight md:text-5xl">
          {titulo}
        </h2>
      )}
      {descripcion && (
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{descripcion}</p>
      )}
    </div>
  );
}

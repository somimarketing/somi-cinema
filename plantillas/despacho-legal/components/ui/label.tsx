import { cn } from "@/lib/utils";

/** Etiqueta mínima: punto + texto en sentence case. */
export function Label({ children, className, light }: { children: React.ReactNode; className?: string; light?: boolean }) {
  return (
    <p className={cn("t-small flex items-center gap-2", className)}>
      <span aria-hidden className={cn("inline-block size-[9px] rounded-full", light ? "bg-paper" : "bg-ink")} />
      {children}
    </p>
  );
}

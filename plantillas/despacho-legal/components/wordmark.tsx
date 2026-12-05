import site from "@/content/site.config";
import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  if (site.brand.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={site.brand.logo} alt={site.brand.name} className={cn("h-[18px] w-auto", className)} />;
  }
  return (
    <span className={cn("font-display text-[22px] font-semibold leading-none tracking-[-0.02em]", className)}>
      {site.brand.wordmark}
    </span>
  );
}

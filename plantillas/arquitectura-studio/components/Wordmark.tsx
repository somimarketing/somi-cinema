import { site } from "@/content/site.config";

export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-[0.3em] whitespace-nowrap ${className}`}>
      <span className="font-display font-medium tracking-[-0.02em]">{site.brand.name}</span>
      <span className="em">{site.brand.suffix}</span>
    </span>
  );
}

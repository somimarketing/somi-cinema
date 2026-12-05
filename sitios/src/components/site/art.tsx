import { cn } from "@/lib/utils";

type ArtProps = {
  src?: string;
  alt?: string;
  seed?: number;
  ratio?: string;
  className?: string;
};

/**
 * Image slot. Shows the buyer's image when there is one, otherwise an
 * abstract composition painted from the template's art colors, so every
 * palette ships with matching placeholder artwork.
 */
export function Art({ src, alt = "", seed = 0, ratio, className }: ArtProps) {
  const style = ratio ? { aspectRatio: ratio } : undefined;

  if (src) {
    return (
      <div
        className={cn("relative overflow-hidden rounded-xl bg-muted", className)}
        style={style}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
      </div>
    );
  }

  const variant = Math.abs(seed) % 4;

  return (
    <div
      role="img"
      aria-label={alt || "Ilustración"}
      className={cn("relative overflow-hidden rounded-xl", className)}
      style={style}
    >
      {variant === 0 && (
        <div className="absolute inset-0 bg-art-4">
          <div className="absolute bottom-0 left-1/2 h-[78%] w-[62%] -translate-x-1/2 rounded-t-full bg-art-1" />
          <div className="absolute left-1/2 top-[30%] aspect-square w-[26%] -translate-x-1/2 rounded-full bg-art-2" />
          <div className="absolute inset-x-0 bottom-0 h-[14%] bg-art-3" />
        </div>
      )}
      {variant === 1 && (
        <div className="absolute inset-0 bg-art-1">
          <div className="absolute -bottom-[18%] -left-[14%] aspect-square w-[78%] rounded-full bg-art-2" />
          <div className="absolute right-[12%] top-[12%] aspect-square w-[22%] rounded-full bg-art-3" />
          <div className="absolute bottom-[16%] right-[14%] h-[22%] w-[34%] rounded-t-full bg-art-4" />
        </div>
      )}
      {variant === 2 && (
        <div className="absolute inset-0 bg-art-2">
          <div className="absolute left-1/2 top-1/2 h-[46%] w-[120%] -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-full bg-art-1" />
          <div className="absolute left-[16%] top-[14%] aspect-square w-[16%] rounded-full bg-art-3" />
          <div className="absolute bottom-[12%] right-[12%] aspect-square w-[24%] rounded-full bg-art-4" />
        </div>
      )}
      {variant === 3 && (
        <div className="absolute inset-0 bg-art-3">
          <div className="absolute left-1/2 top-1/2 aspect-square w-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-art-1" />
          <div className="absolute left-1/2 top-1/2 aspect-square w-[40%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-art-2" />
          <div className="absolute left-1/2 top-1/2 aspect-square w-[12%] -translate-x-[40%] -translate-y-[70%] rounded-full bg-art-4 opacity-80" />
        </div>
      )}
    </div>
  );
}

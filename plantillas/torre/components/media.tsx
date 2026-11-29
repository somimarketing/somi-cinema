import Image from "next/image";
import type { Photo } from "@/content/site.config";

/** Imagen a sangre con parallax interno (data-parallax). */
export function Media({
  photo,
  className = "",
  parallax = 0.08,
  priority = false,
  sizes = "100vw",
  imgClassName = "",
}: {
  photo: Photo;
  className?: string;
  parallax?: number;
  priority?: boolean;
  sizes?: string;
  imgClassName?: string;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="parallax-media" data-parallax={parallax || undefined}>
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} className={`object-cover ${imgClassName}`} />
      </div>
    </div>
  );
}

/** Titular grande dividido: una parte pegada a la izquierda y otra a la derecha. */
export function SplitHeadline({
  parts,
  className = "",
  as: Tag = "h2",
}: {
  parts: string[];
  className?: string;
  as?: "h1" | "h2" | "p";
}) {
  return (
    <Tag className={`display split-xl flex flex-col gap-[0.06em] md:flex-row md:items-end md:justify-between ${className}`}>
      {parts.map((p, i) => (
        <span
          key={i}
          data-split-in={parts.length === 1 ? "center" : i === 0 ? "left" : i === parts.length - 1 ? "right" : "center"}
          className={`block md:whitespace-nowrap ${i > 0 && i === parts.length - 1 ? "self-end md:self-auto" : ""}`}
        >
          {p}
        </span>
      ))}
    </Tag>
  );
}

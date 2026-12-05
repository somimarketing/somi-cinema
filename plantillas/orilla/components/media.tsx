import Image from "next/image";
import type { Photo } from "@/content/site.config";

type Props = {
  photo: Photo;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  position?: string;
  /** Hace la imagen más alta que su marco para el parallax interno. */
  overscan?: boolean;
  parallax?: number;
};

/** Imagen a sangre dentro de su marco. El marco define proporción y recorte. */
export default function Media({ photo, sizes, className = "", imgClassName = "", priority, position = "50% 50%", overscan, parallax }: Props) {
  return (
    <div className={`grade relative overflow-hidden bg-dune ${className}`}>
      <div
        className={`absolute inset-x-0 ${overscan ? "-top-[9%] h-[118%]" : "inset-y-0"}`}
        {...(parallax ? { "data-parallax": String(parallax) } : {})}
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          priority={priority}
          quality={80}
          className={`object-cover ${imgClassName}`}
          style={{ objectPosition: position }}
        />
      </div>
    </div>
  );
}

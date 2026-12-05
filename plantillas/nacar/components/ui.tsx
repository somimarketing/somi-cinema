import type { ReactNode } from "react";
import NextImage from "next/image";
import type { Photo } from "@/content/site.config";

export function Arrow({ className = "", dir = "right" }: { className?: string; dir?: "right" | "up" | "down" | "upright" }) {
  const rot = { right: 0, up: -90, down: 90, upright: -45 }[dir];
  return (
    <svg className={`arrow ${className}`} width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden style={{ rotate: `${rot}deg` }}>
      <path d="M0 6h14.5M9.5 1l5 5-5 5" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

/** Ícono de WhatsApp (marca real, contexto verídico: el botón abre WhatsApp). */
export function WhatsAppGlyph({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.25 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.24-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
    </svg>
  );
}

/** `dark`: la etiqueta va sobre una sección oscura (olive); el número usa la arcilla clara. */
export function Label({ children, index, className = "", dark = false }: { children: ReactNode; index?: string; className?: string; dark?: boolean }) {
  return (
    <p className={`t-label flex items-baseline gap-3 ${className}`}>
      {index ? <span className={`t-num text-[15px] ${dark ? "text-accent-text-dark" : "text-accent-text"}`}>{index}</span> : null}
      <span>{children}</span>
    </p>
  );
}

type ImgProps = {
  photo: Photo;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
  zoom?: boolean;
  fill?: boolean;
};

/** Imagen con encuadre de la config. `fill` llena su contenedor. */
export function Img({ photo, className = "", imgClassName = "", sizes = "100vw", priority, zoom }: ImgProps) {
  return (
    <div className={`relative overflow-hidden bg-shell ${className}`}>
      <NextImage
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${imgClassName}`}
        style={{ objectPosition: photo.focus || "50% 50%" }}
        data-zoom={zoom ? "" : undefined}
      />
    </div>
  );
}

/** Resalta [DATO] para que salte a la vista en la plantilla. */
export function Dato({ text }: { text: string }) {
  if (!text.includes("[DATO]")) return <>{text}</>;
  const parts = text.split("[DATO]");
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 ? <mark className="rounded-[2px] bg-accent/12 px-1 text-[0.92em] text-accent" style={{ background: "color-mix(in oklab, var(--c-accent) 12%, transparent)" }}>[DATO]</mark> : null}
        </span>
      ))}
    </>
  );
}

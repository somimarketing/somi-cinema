/* eslint-disable @next/next/no-img-element */
import site from "@/content/site.config";

type Props = {
  /** Alto del logotipo en px. Por debajo de 48 va el ícono; de 48 para arriba, la marca completa. */
  height: number;
  /** Fondo sobre el que va: "dark" usa el archivo blanco, "light" el oscuro. Nunca se recolorea. */
  on: "dark" | "light" | "both";
  /** Con on="both", cuál se ve ahora (la barra superior cambia según la sección de abajo). */
  dark?: boolean;
  className?: string;
};

/** Logotipo de la marca, tomado tal cual de public/brand/. */
export default function BrandMark({ height, on, dark = true, className = "" }: Props) {
  const logo = site.brand.logo;
  const set = height >= 48 ? logo.main : logo.icon;
  const width = Math.round(height * logo.ratio);
  const img = (src: string, visible: boolean, abs?: boolean) => (
    <img
      src={src}
      alt=""
      width={width}
      height={height}
      draggable={false}
      className={`block h-full w-full transition-opacity duration-700 ${abs ? "absolute inset-0" : ""} ${visible ? "opacity-100" : "opacity-0"}`}
    />
  );
  return (
    <span aria-hidden className={`relative inline-block shrink-0 ${className}`} style={{ width, height }}>
      {on === "dark" && img(set.onDark, true)}
      {on === "light" && img(set.onLight, true)}
      {on === "both" && (
        <>
          {img(set.onLight, !dark)}
          {img(set.onDark, dark, true)}
        </>
      )}
    </span>
  );
}

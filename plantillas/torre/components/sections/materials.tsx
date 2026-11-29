"use client";
import dynamic from "next/dynamic";
import site from "@/content/site.config";
import { Media } from "@/components/media";

const SphereSculpture = dynamic(() => import("@/components/three/sphere"), { ssr: false });

/** Imagen de fachada a la izquierda; panel gris con escultura metálica 3D a la derecha. */
export default function Materials() {
  const m = site.materials;
  return (
    <section className="relative z-10 grid grid-cols-1 bg-paper md:h-[100svh] md:grid-cols-12 md:overflow-hidden">
      <Media photo={m.image} className="h-[80svh] md:col-span-8 md:h-full" parallax={0.1} sizes="(min-width: 768px) 66vw, 100vw" />
      <div data-slide-up className="relative flex min-h-[80svh] flex-col justify-between overflow-hidden bg-[linear-gradient(180deg,#d6d6d6_0%,#ececec_55%,#f5f5f5_100%)] p-[var(--gutter)] pt-[calc(var(--nav-h)+var(--gutter))] md:col-span-4 md:min-h-0">
        <h2 className="lead relative z-10 max-w-[18ch]">{m.title}</h2>
        <SphereSculpture className="absolute inset-0 top-[10%]" />
        <p className="label relative z-10 flex items-center justify-between rounded-[2px] bg-white/45 px-3 py-3 backdrop-blur-md">
          {m.label}
          <span aria-hidden>+</span>
        </p>
      </div>
    </section>
  );
}

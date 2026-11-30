import { map } from "@/lib/map";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Relieve real: hillshade de un DEM (Terrarium, AWS Open Data) recortado a la tierra y multiplicado. */
const HS = { href: `${base}/images/relieve-sonora.webp`, x: -250, y: -200, w: 1500, h: 1400 };
export const TERRAIN_OPACITY = { land: 0.5, neighbors: 0.35 };

export function Terrain({ id }: { id: string }) {
  return (
    <>
      <defs>
        <clipPath id={`land-${id}`}><path d={map.sonora} /></clipPath>
        <clipPath id={`nb-${id}`}><path d={map.neighbors} /></clipPath>
      </defs>
      <image href={HS.href} x={HS.x} y={HS.y} width={HS.w} height={HS.h} preserveAspectRatio="none" clipPath={`url(#nb-${id})`} opacity={TERRAIN_OPACITY.neighbors} style={{ mixBlendMode: "multiply" }} />
      <image href={HS.href} x={HS.x} y={HS.y} width={HS.w} height={HS.h} preserveAspectRatio="none" clipPath={`url(#land-${id})`} opacity={TERRAIN_OPACITY.land} style={{ mixBlendMode: "multiply" }} />
    </>
  );
}

/** Capas base del mapa (mar, vecinos, Sonora con relieve). El trazo se agrega por separado. */
export function MapBase({ id }: { id: string }) {
  return (
    <>
      <rect x="-3000" y="-3000" width="7000" height="7000" fill="var(--cortes-deep)" />
      <path d={map.neighbors} fill="#2a2620" fillOpacity="0.55" stroke="var(--caliche)" strokeOpacity="0.12" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <path d={map.sonora} fill="var(--caliche)" stroke="var(--caliche)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <Terrain id={id} />
      {map.legs.map((l, i) => (
        <path key={`u${i}`} d={l.d} fill="none" stroke="var(--ink)" strokeOpacity="0.3" strokeWidth="1.4" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
      ))}
    </>
  );
}

// Somi XL motion. Written from scratch for Somi; not derived from any third-party component source.
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type FlutedGlassProps = {
  /** Photo seen through the glass (required: there is no built-in image). */
  src: string;
  className?: string;
  /** Flutes across the full width of the photo. */
  flutes?: number;
  /** Tilt of the flutes, in degrees. */
  tilt?: number;
  /** How many flute widths of photo each flute shows (above 1 shrinks the view). */
  squeeze?: number;
  /** Sideways offset of the view inside each flute, in flute widths. */
  lean?: number;
  /** Bow of the view across each flute, in flute widths. */
  curve?: number;
  /** Red and blue split apart by this much, in flute widths. */
  fringe?: number;
  /** Where the light strip on each flute starts and reaches full strength (0 left edge, 1 right edge). */
  rimStart?: number;
  rimFull?: number;
  /** How much the light strip brightens the photo (0 to 1). */
  rimLight?: number;
  /** Flutes per second the glass slides to the left. */
  drift?: number;
  /** Softness of the photo, in flute widths. */
  frost?: number;
  /** Film grain strength (0 to 1). */
  grain?: number;
};

const vertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPhoto;
uniform vec2 uView;
uniform vec2 uPhotoSize;
uniform float uTime;
uniform float uFlutes;
uniform float uTilt;
uniform float uSqueeze;
uniform float uLean;
uniform float uCurve;
uniform float uFringe;
uniform float uRimStart;
uniform float uRimFull;
uniform float uRimLight;
uniform float uDrift;
uniform float uFrost;
uniform float uGrain;

// screen to photo coordinates for a cover fit
vec2 cover(vec2 uv) {
  float va = uView.x / uView.y;
  float pa = uPhotoSize.x / uPhotoSize.y;
  vec2 k = va > pa ? vec2(1.0, pa / va) : vec2(va / pa, 1.0);
  return (uv - 0.5) * k + 0.5;
}

vec3 photo(vec2 p) {
  return texture2D(uPhoto, clamp(p, vec2(0.001), vec2(0.999))).rgb;
}

// soft read: centre plus two rings of taps
vec3 frosted(vec2 p, vec2 r) {
  vec3 sum = photo(p) * 0.16;
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 1.0471976;
    sum += photo(p + vec2(cos(a), sin(a)) * r * 0.5) * 0.07;
    sum += photo(p + vec2(cos(a + 0.5236), sin(a + 0.5236)) * r) * 0.07;
  }
  return sum;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(41.31, 289.97))) * 15731.743);
}

void main() {
  vec2 uv = cover(vUv);
  float pa = uPhotoSize.x / uPhotoSize.y;

  // direction across the flutes, measured in photo widths
  float ang = radians(uTilt);
  vec2 across = vec2(cos(ang), sin(ang) * pa);
  float pos = dot((uv - 0.5) * vec2(1.0, 1.0 / pa), vec2(cos(ang), sin(ang))) + 0.5;

  // where this point sits inside its flute: -0.5 at the left seam, 0.5 at the right one
  float cell = pos * uFlutes + uTime * uDrift;
  float d = fract(cell) - 0.5;

  // what part of the photo the flute shows here, in flute widths from this point
  float look = (uSqueeze - 1.0) * d + uLean - uCurve * d * d;
  vec2 flute = across / uFlutes;
  vec2 at = uv + flute * look;

  vec2 r = vec2(length(flute), length(flute) * pa) * uFrost;
  vec3 col;
  col.r = frosted(at - flute * uFringe, r).r;
  col.g = frosted(at, r).g;
  col.b = frosted(at + flute * uFringe, r).b;

  // strip of light toward the right edge of every flute
  col += uRimLight * smoothstep(uRimStart, uRimFull, d + 0.5);

  // grain
  col += (hash(gl_FragCoord.xy + floor(uTime * 24.0) * 17.0) - 0.5) * uGrain * 0.1;

  gl_FragColor = vec4(col, 1.0);
}
`;

type Settings = Required<Omit<FlutedGlassProps, "src" | "className">>;

function Pane({ texture, settings }: { texture: THREE.Texture; settings: Settings }) {
  const { size } = useThree();
  const img = texture.image as { width: number; height: number };
  const uniforms = useMemo(
    () => ({
      uPhoto: { value: texture },
      uView: { value: new THREE.Vector2(1, 1) },
      uPhotoSize: { value: new THREE.Vector2(img.width, img.height) },
      uTime: { value: 0 },
      uFlutes: { value: 0 },
      uTilt: { value: 0 },
      uSqueeze: { value: 0 },
      uLean: { value: 0 },
      uCurve: { value: 0 },
      uFringe: { value: 0 },
      uRimStart: { value: 0 },
      uRimFull: { value: 0 },
      uRimLight: { value: 0 },
      uDrift: { value: 0 },
      uFrost: { value: 0 },
      uGrain: { value: 0 },
    }),
    [texture, img.width, img.height],
  );

  // the renderer keeps its own copy of the uniform slots, so write through the material
  const material = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    const u = material.current?.uniforms as typeof uniforms | undefined;
    if (!u) return;
    const s = settings;
    u.uTime.value = state.clock.elapsedTime;
    u.uView.value.set(size.width, size.height);
    u.uFlutes.value = s.flutes;
    u.uTilt.value = s.tilt;
    u.uSqueeze.value = s.squeeze;
    u.uLean.value = s.lean;
    u.uCurve.value = s.curve;
    u.uFringe.value = s.fringe;
    u.uRimStart.value = s.rimStart;
    u.uRimFull.value = s.rimFull;
    u.uRimLight.value = s.rimLight;
    u.uDrift.value = s.drift;
    u.uFrost.value = s.frost;
    u.uGrain.value = s.grain;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} depthWrite={false} depthTest={false} />
    </mesh>
  );
}

/**
 * A photo seen through slowly sliding fluted glass: each flute shows a shrunken,
 * slightly bowed slice of the photo, with a strip of light, colour fringing and grain.
 */
export default function FlutedGlass({
  src,
  className = "",
  flutes = 22,
  tilt = 0,
  squeeze = 1.95,
  lean = 0.27,
  curve = 0.6,
  fringe = 0.075,
  rimStart = 0.795,
  rimFull = 0.87,
  rimLight = 0.06,
  drift = 0.035,
  frost = 0.09,
  grain = 0.38,
}: FlutedGlassProps) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let live = true;
    const loader = new THREE.TextureLoader();
    loader.load(src, (t) => {
      if (!live) {
        t.dispose();
        return;
      }
      t.colorSpace = THREE.NoColorSpace;
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.generateMipmaps = false;
      setTexture(t);
    });
    return () => {
      live = false;
    };
  }, [src]);

  useEffect(() => () => texture?.dispose(), [texture]);

  const settings: Settings = { flutes, tilt, squeeze, lean, curve, fringe, rimStart, rimFull, rimLight, drift, frost, grain };

  return (
    <div className={`h-full w-full ${className}`}>
      <Canvas flat linear dpr={[1, 1.5]} gl={{ antialias: false, alpha: true, powerPreference: "low-power" }} orthographic camera={{ position: [0, 0, 1] }}>
        {texture ? <Pane texture={texture} settings={settings} /> : null}
      </Canvas>
    </div>
  );
}

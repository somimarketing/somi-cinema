"use client";
/* eslint-disable react-hooks/immutability -- R3F: la escena y la niebla se mutan de forma imperativa dentro de useFrame/useEffect */
import { useEffect, useMemo, useRef } from "react";
import { useMedia } from "@/lib/use-media";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { HelixPose } from "@/lib/helix-pose";
import site from "@/content/site.config";

const TAU = Math.PI * 2;
type Pose = Required<HelixPose>;
const BASE: Pose = { x: 0, y: 0, s: 1, rx: 0, rz: 0, dark: 0 };

type Host = { el: HTMLElement; pose: Pose };

function readHosts(): Host[] {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-helix]")).map((el) => {
    let pose: HelixPose = {};
    try { pose = JSON.parse(el.dataset.helix || "{}"); } catch {}
    return { el, pose: { ...BASE, ...pose } };
  });
}

/**
 * Escultura helicoidal: láminas delgadas apiladas sobre una espiral.
 * El scroll gira la espiral y "desenreda" las láminas (rolado y separación).
 */
function Slats({ count, reduced, mobile }: { count: number; reduced: boolean; mobile: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const hosts = useRef<Host[]>([]);
  const pose = useRef<Pose>({ ...BASE });
  const intro = useRef(0);
  const smoothP = useRef(0);
  const { scene, size } = useThree();
  const backdrop = useRef<HTMLElement | null>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.62, metalness: 0.02 }),
    [],
  );
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const white = useMemo(() => new THREE.Color("#ffffff"), []);
  const black = useMemo(() => new THREE.Color("#000000"), []);
  const slatDark = useMemo(() => new THREE.Color("#3b3b3b"), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    scene.fog = new THREE.Fog("#ffffff", 10, 11);
    backdrop.current = document.getElementById("helix-backdrop");
    const collect = () => { hosts.current = readHosts(); };
    collect();
    const mo = new MutationObserver(collect);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); scene.fog = null; };
  }, [scene]);

  useFrame((state, delta) => {
    const m = mesh.current;
    const g = group.current;
    if (!m || !g) return;
    const dt = Math.min(delta, 1 / 20);
    const vh = window.innerHeight;

    // 1) Mezcla de poses según cobertura de cada sección anfitriona.
    let wsum = 0;
    const target: Pose = { x: 0, y: 0, s: 0, rx: 0, rz: 0, dark: 0 };
    for (const h of hosts.current) {
      const r = h.el.getBoundingClientRect();
      const cover = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / vh;
      if (cover <= 0) continue;
      const w = cover * cover;
      wsum += w;
      (Object.keys(target) as (keyof Pose)[]).forEach((k) => (target[k] += h.pose[k] * w));
    }
    if (wsum > 0) (Object.keys(target) as (keyof Pose)[]).forEach((k) => (target[k] /= wsum));
    else Object.assign(target, pose.current);
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2);
    (Object.keys(target) as (keyof Pose)[]).forEach((key) => {
      pose.current[key] += (target[key] - pose.current[key]) * k;
    });
    const p = pose.current;

    // 2) Fondo, niebla y color de las láminas (claro / oscuro).
    tmpColor.copy(white).lerp(black, p.dark);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(tmpColor);
    if (backdrop.current) backdrop.current.style.backgroundColor = `#${tmpColor.getHexString()}`;
    material.color.copy(white).lerp(slatDark, p.dark);

    // 3) Entrada: la niebla se abre y la hélice aparece.
    intro.current = reduced ? 1 : Math.min(1, intro.current + dt / 2.4);
    const e = 1 - Math.pow(1 - intro.current, 3);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.near = 6 + e * 9;
      scene.fog.far = 6.5 + e * 19;
    }

    // 4) Progreso de scroll global (suavizado).
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    const rawP = window.scrollY / max;
    smoothP.current += (rawP - smoothP.current) * (reduced ? 1 : 1 - Math.exp(-dt * 6));
    const sp = smoothP.current;
    const t0 = reduced ? 0 : state.clock.elapsedTime;

    const aspect = size.width / size.height;
    const fit = mobile ? Math.min(1, aspect / 0.75) * 0.82 : 1;
    g.position.set(p.x * (mobile ? 0.35 : 1), p.y, 0);
    g.rotation.set(p.rx, 0, p.rz);
    g.scale.setScalar(p.s * fit * (0.86 + 0.14 * e));

    // 5) Láminas.
    const N = count;
    const H = 10.5;
    const R = 2.35;
    const L = 2.7;
    const turns = 1.05 + 0.35 * Math.sin(sp * Math.PI);
    const spin = sp * TAU * 2.2 + t0 * 0.05 + (1 - e) * 1.2;
    const unravel = Math.sin(sp * TAU * 1.5) * 0.5 + 0.5;
    const thick = mobile ? 0.085 : 0.062;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const a = t * turns * TAU + spin;
      const y = (t - 0.5) * H;
      const r = R + Math.sin(t * Math.PI) * 0.35 * unravel;
      dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      // el eje largo apunta hacia afuera de la espiral
      const roll = Math.sin(t * TAU * 1.0 + sp * TAU * 1.3) * (0.35 + 0.55 * unravel);
      const pitch = Math.cos(t * TAU * 0.5 + sp * 4) * 0.18;
      dummy.rotation.set(0, -a, 0);
      dummy.rotateX(roll);
      dummy.rotateZ(pitch);
      dummy.scale.set(L, thick, 0.78);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[geometry, material, count]} frustumCulled={false} />
    </group>
  );
}

export default function HelixCanvas() {
  const mobileQ = useMedia("(max-width: 767px)");
  const reducedQ = useMedia("(prefers-reduced-motion: reduce)");
  const state = mobileQ === null || reducedQ === null ? null : { mobile: mobileQ, reduced: reducedQ };
  const count = state?.mobile ? site.theme.helix.slatsMobile : site.theme.helix.slatsDesktop;

  return (
    <>
      <div id="helix-backdrop" aria-hidden className="pointer-events-none fixed inset-0 -z-20 bg-paper" />
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        {state && (
          <Canvas
            flat
            dpr={state.mobile ? [1, 1.5] : [1, 1.75]}
            camera={{ position: [0, 0, 16], fov: 32, near: 0.1, far: 60 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          >
            <hemisphereLight args={["#ffffff", "#6f6f6f", 0.95]} />
            <directionalLight position={[-3, 10, 6]} intensity={1.55} />
            <directionalLight position={[7, -3, 5]} intensity={0.35} />
            <Slats key={count} count={count} reduced={state.reduced} mobile={state.mobile} />
          </Canvas>
        )}
      </div>
    </>
  );
}

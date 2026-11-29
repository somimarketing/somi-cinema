"use client";
/* eslint-disable react-hooks/immutability -- R3F: el entorno de la escena se asigna de forma imperativa */
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useMedia } from "@/lib/use-media";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Entorno de estudio generado en el navegador (sin descargar HDRI). */
function StudioEnv() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    scene.environment = env;
    return () => { scene.environment = null; env.dispose(); pmrem.dispose(); };
  }, [gl, scene]);
  return null;
}

/** Escultura de bandas metálicas que forman una esfera abierta. Gira con el scroll. */
function Bands({ host, reduced }: { host: React.RefObject<HTMLElement | null>; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const chrome = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f2f4f7", metalness: 1, roughness: 0.12, side: THREE.DoubleSide }), []);
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c8ab7a", metalness: 1, roughness: 0.22, side: THREE.DoubleSide }), []);
  const bands = useMemo(
    () => [
      { r: 1.55, h: 0.62, rot: [0.3, 0, 0.5], mat: chrome },
      { r: 1.5, h: 0.5, rot: [1.35, 0.4, -0.2], mat: gold },
      { r: 1.42, h: 0.38, rot: [-0.7, 1.1, 0.9], mat: chrome },
      { r: 1.62, h: 0.22, rot: [0.9, -0.8, 1.6], mat: chrome },
      { r: 0.95, h: 0.42, rot: [-0.3, 0.6, -1.1], mat: chrome },
    ] as const,
    [chrome, gold],
  );
  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const el = host.current;
    let p = 0.5;
    if (el) {
      const r = el.getBoundingClientRect();
      p = 1 - (r.top + r.height) / (window.innerHeight + r.height);
    }
    const t = reduced ? 0 : state.clock.elapsedTime;
    const k = 1 - Math.exp(-Math.min(delta, 0.05) * 4);
    g.rotation.y += (p * Math.PI * 2 + t * 0.15 - g.rotation.y) * k;
    g.rotation.x += (0.35 + p * 0.6 - g.rotation.x) * k;
    g.children.forEach((c, i) => { if (!bands[i]) return; c.rotation.z = bands[i].rot[2] + p * (i % 2 ? 1.4 : -1.1); });
  });
  return (
    <group ref={group}>
      {bands.map((b, i) => (
        <mesh key={i} rotation={[b.rot[0], b.rot[1], b.rot[2]]} material={b.mat}>
          <cylinderGeometry args={[b.r, b.r, b.h, 96, 1, true]} />
        </mesh>
      ))}
      <mesh material={chrome}>
        <sphereGeometry args={[0.42, 48, 32]} />
      </mesh>
    </group>
  );
}

export default function SphereSculpture({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const reduced = useMedia("(prefers-reduced-motion: reduce)") ?? false;
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "40% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={host} className={className} aria-hidden>
      {visible && (
        <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 6], fov: 35 }} gl={{ antialias: true, alpha: true }}>
          <StudioEnv />
          <Bands host={host} reduced={reduced} />
        </Canvas>
      )}
    </div>
  );
}

"use client";
import dynamic from "next/dynamic";

const HelixCanvas = dynamic(() => import("./helix"), { ssr: false });

export default function HelixLayer() {
  return <HelixCanvas />;
}

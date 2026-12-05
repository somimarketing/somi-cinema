"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";

const noop = () => () => {};

/**
 * Igual que useReducedMotion, pero devuelve false mientras React hidrata la página.
 * Así el HTML hidratado coincide con el que se exportó (que no conoce la preferencia)
 * y React no tiene que rehacer la página cuando alguien pide movimiento reducido.
 */
export function useReducedMotionHydrated(): boolean {
  const reduce = useReducedMotion();
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  return hydrated && !!reduce;
}

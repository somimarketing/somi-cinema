/**
 * Pose de la hélice por sección. Cada sección que muestra la hélice lleva
 * data-helix con un JSON de esta forma. El lienzo mezcla las poses según
 * cuánto ocupa cada sección en pantalla.
 */
export type HelixPose = {
  x?: number; // desplazamiento horizontal (unidades de escena)
  y?: number; // desplazamiento vertical
  s?: number; // escala
  rx?: number; // inclinación hacia la cámara (rad)
  rz?: number; // giro en el plano (rad)
  dark?: number; // 0 claro, 1 oscuro
};

export const helixAttr = (pose: HelixPose) => ({ "data-helix": JSON.stringify(pose) });

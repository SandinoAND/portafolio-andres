/** La sección inicial aporta la pista de scroll y el hueco de la figura. */
export interface MotionOrigin {
  motionOrigin(): { track: HTMLElement; origin: HTMLElement };
}

/** El destino define la altura visible y cuándo se fija el escenario. */
export interface MotionTarget {
  motionTarget(): {
    section: HTMLElement;
    stage: HTMLElement;
    content: HTMLElement;
    height: () => number;
    pinned: () => boolean;
  };
}

/** Elementos propios del lienzo, independientes de las secciones. */
export interface MotionLayer {
  layer: HTMLElement;
  anchor: HTMLElement;
  frame: HTMLElement;
}

/** Separa el desplazamiento, el cambio de forma y la entrada del contenido.
 * @param progress Avance del scroll en el tramo, entre 0 y 1.
 * @param reveal Fracción en la que termina el contorno y empieza el fundido.
 * @param columns En dos columnas, los botones salen antes de ensanchar el marco.
 */
export function sceneProgress(progress: number, reveal: number, columns: boolean) {
  const split = Math.min(0.999, Math.max(0.001, reveal));
  const u = Math.max(0, 2 * progress - 1);
  return {
    horizontal: columns ? 0.08 * progress + 0.92 * u * u * (3 - 2 * u) : progress,
    shape: Math.min(1, progress / split),
    entry: Math.max(0, Math.min(1, (progress - split) / (1 - split))),
  };
}

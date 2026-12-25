/** La sección inicial aporta la pista de scroll y el hueco de la figura. */
export interface MotionOrigin {
  motionOrigin(): { track: HTMLElement; origin: HTMLElement; actions: HTMLElement };
}

/** Posición de la punta y longitud ya dibujada, en vueltas del marco. */
export interface FrameTrail {
  phase: number;
  span: number;
}

/** Durante la apertura, cada línea entra al lienzo con su propio avance. */
export type DrawFrame = (box?: DOMRect, opacity?: number, trails?: FrameTrail[]) => void;

/** El destino recibe el control del marco al terminar la entrada. */
export interface MotionTarget {
  motionTarget(): {
    section: HTMLElement;
    stage: HTMLElement;
    content: HTMLElement;
    setEntryProgress: (progress: number) => void;
    bindFrame: (draw?: DrawFrame) => void;
  };
}

/** La sección final aporta la referencia de scroll y el contorno del retrato. */
export interface MotionDestination {
  motionDestination(): { about: HTMLElement; portrait: HTMLElement };
}

// Interpolación lineal compartida por ambos tramos, sin reloj adicional.
function fade(progress: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (progress - start) / (end - start)));
}

/** Suaviza la llegada antes de alcanzar la barra. El recorrido ocupa una
 * fracción del espacio bajo la barra (0 a 1), menor en móvil por la foto superior.
 */
export function portraitProgress(progress: number, columns: boolean) {
  const travel = columns ? 0.98 : 0.76;
  const t = fade(progress, 0, travel);
  // Fracción del tramo (0 a 1) reservada para viajar al centro del retrato.
  // A partir de aquí el recorte y los radios crecen con el mismo progreso.
  const arrival = 0.5;
  const move = fade(t, 0, arrival);
  const reveal = fade(t, arrival, 1);
  return {
    circle: move * move * (3 - 2 * move),
    card: 1 - fade(move, 0.05, 0.83),
    photo: reveal * reveal * (3 - 2 * reveal),
  };
}

/** Elementos propios del lienzo, independientes de las secciones. */
export interface MotionLayer {
  layer: HTMLElement;
  frame: HTMLElement;
}

function horizontalProgress(progress: number) {
  const u = Math.max(0, 2 * progress - 1);
  return 0.08 * progress + 0.92 * u * u * (3 - 2 * u);
}

/** Distancia horizontal pendiente de la fila móvil, en anchos de pantalla.
 * Entra al terminar el marco y se detiene antes de habilitar los botones.
 */
export function rowOffset(progress: number, reveal: number) {
  const start = Math.min(reveal, 0.9);
  const t = Math.max(0, Math.min(1, (progress - start) / (0.95 - start)));
  return 1 - t * t * (3 - 2 * t);
}

/** Separa el desplazamiento, el cambio de forma y la entrada del contenido.
 * @param progress Avance del scroll en el tramo, entre 0 y 1.
 * @param reveal Fracción en la que la figura termina de formar el contorno.
 * @param columns En dos columnas, los botones salen antes de ensanchar el marco.
 */
export function sceneProgress(progress: number, reveal: number, columns: boolean) {
  const split = Math.min(0.999, Math.max(0.001, reveal));
  // Fracciones del scroll (0 a 1). La vista aparece al empezar a ensancharse
  // el marco. En escritorio las miniaturas entran directamente con el scroll nativo.
  return {
    horizontal: columns ? horizontalProgress(progress) : progress,
    shape: Math.min(1, progress / split),
    entry: fade(progress, 0.52, 0.9),
  };
}

/** Calcula cuánto adelantar la bajada del borde superior en dos columnas.
 * Se mide al cambiar el diseño, sin consultar el DOM en cada fotograma.
 * @param left Extremo izquierdo después de reservar espacio para las miniaturas.
 * @param top Posición inicial del borde superior.
 * @param end Marco final.
 * @param actions Rectángulo que contiene los botones de portada.
 */
export function clearancePower(
  left: number,
  top: number,
  end: DOMRect,
  actions: Pick<DOMRect, 'right' | 'bottom'>,
) {
  // Margen en px para incluir el halo luminoso y el contorno de foco.
  const gap = 20;
  const safeTop = actions.bottom + gap;
  if (safeTop <= top || safeTop >= end.top || actions.right + gap <= end.left) return 1;

  // Localizar el instante en que la expansión alcanza los botones. Usar el
  // extremo más cercano al texto también cubre el desplazamiento inicial.
  let before = 0;
  let after = 1;
  for (let i = 0; i < 12; i++) {
    const mid = (before + after) / 2;
    const x = left + (end.left - left) * horizontalProgress(mid);
    if (x > actions.right + gap) before = mid;
    else after = mid;
  }
  // El borde sigue (1 - progreso)^k. Elegir k para pasar por debajo de los
  // botones al cruzarlos y mantener los extremos originales de la transición.
  if (!before) return 1;
  return Math.max(1, Math.log((end.top - safeTop) / (end.top - top)) / Math.log1p(-before));
}

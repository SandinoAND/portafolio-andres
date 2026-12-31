/** De la parte superior de la pista al ancla de Proyectos. Conserva el
 * redondeo de la posición y del progreso lineal de Anime.js onScroll.
 */
export function entryProgress(position: number, start: number, end: number) {
  const y = Math.round(position);
  if (y <= start) return 0;
  if (y >= end) return 1;
  return Math.round(((y - start) / (end - start)) * 1e6) / 1e6;
}

/** Distancia al ancla que ya no recorre el contenedor al adelantar sticky.
 * Antes de la pista se compensa todo el margen y durante la pausa, nada. */
export function entryOffset(position: number, start: number, distance: number) {
  return Math.max(0, distance - Math.max(0, position - start));
}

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
    selector: HTMLElement;
    stage: HTMLElement;
    content: HTMLElement;
    setDemoState: (entryProgress: number, cardVisible: boolean, selectorRow?: boolean) => void;
    bindFrame: (draw?: DrawFrame) => void;
  };
}

/** Sobre mí aporta la referencia de scroll y el contorno del retrato. */
export interface MotionDestination {
  motionDestination(): {
    profile: HTMLElement;
    parts: HTMLElement[];
    about: HTMLElement;
    portrait: HTMLElement;
  };
}

export interface MotionFooter {
  motionFooter(): {
    copy: HTMLElement;
    footer: HTMLElement;
    mark: HTMLElement;
    parts: HTMLElement[];
  };
}

// Interpolación lineal compartida por ambos tramos, sin reloj adicional.
function fade(progress: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (progress - start) / (end - start)));
}

/** Entrada de cada bloque en orden de lectura, medida en alturas útiles.
 * En móvil, esperar a que el bloque se acerque a la ventana aunque el
 * retrato ya haya llegado. El índice empieza en cero para la biografía.
 */
export function profileProgress(progress: number, index: number, top: number) {
  const start = Math.max(0.28 + index * 0.22, top - 0.06);
  const t = fade(progress, start, start + 0.28);
  return t * t * (3 - 2 * t);
}

/** Escalona los cuatro bloques de Contacto en alturas útiles. La entrada
 * termina al llegar al ancla, incluso si el monograma queda más abajo. */
export function contactCopyProgress(progress: number, index: number, top: number) {
  const start = Math.min(0.76, Math.max(0.15 + index * 0.18, top - 0.05));
  const t = fade(progress, start, start + 0.24);
  return t * t * (3 - 2 * t);
}

/** El marco se cierra antes en móvil. La foto y las estelas siguen creciendo
 * hasta que Sobre mí alcanza la barra (progreso de 0 a 1).
 */
export function portraitProgress(progress: number, columns: boolean) {
  const travel = columns ? 0.98 : 0.76;
  const t = fade(progress, 0, travel);
  // Fracciones del recorrido (0 a 1). Cruzar las imágenes mientras el marco
  // se redondea y mantener el retrato visible antes de terminar el viaje.
  const move = fade(t, 0, 0.5);
  const cross = fade(t, 0.19, 0.36);
  // La primera parte hace reconocible la cara al desaparecer la ficha.
  // Reservar el 56 % del diámetro para acompañar el scroll hasta el ancla.
  const reveal = fade(t, 0.14, 0.39);
  const growth = fade(progress, 0.26 * travel, 1);
  return {
    circle: move * move * (3 - 2 * move),
    card: 1 - cross * cross * (3 - 2 * cross),
    photo: 0.44 * reveal * reveal * (3 - 2 * reveal) + 0.56 * growth,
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
  // Acelerar y frenar durante un quinto del tramo. La velocidad máxima
  // baja de 1,5 a 1,25 anchos por tramo, sin añadir inercia al gesto.
  const ramp = 0.2;
  const speed = 1 / (1 - ramp);
  if (t < ramp) return 1 - (speed * t * t) / (2 * ramp);
  if (t > 1 - ramp) return (speed * (1 - t) ** 2) / (2 * ramp);
  return 1 - speed * (t - ramp / 2);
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

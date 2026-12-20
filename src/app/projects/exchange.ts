import { lapMs } from '../motion/trails';

/** Milisegundos para guardar una ficha (150 a 600). */
export const foldMs = 205;
/** Milisegundos para recorrer ambos contornos y cada lateral intermedio. */
export const routeMs = 800;
export const stepMs = 100;
/** Tiempo del cruce que se dedica a abrir el panel en movimiento (0 a 200 ms). */
export const overlapMs = 140;

/** Tiempo adicional para frenar las puntas sin retrasar la ficha (200 a 1500 ms). */
export const settleMs = 1000;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => n * n * (3 - 2 * n);

// Desfase por línea en ms, de menor a mayor y siempre por debajo de routeMs.
// La segunda y la tercera salen a intervalos distintos para evitar un ritmo uniforme.
const delaysMs = [0, 95, 210];

/** Avance individual de un trazo dentro del tiempo reservado al cruce.
 * @param elapsed Tiempo desde el inicio del tramo exterior, en ms.
 * @param travel Duración total del tramo exterior en ms, incluidos los desfases.
 * @param line Posición de la línea en el SVG, de 0 a 2.
 */
export function lineProgress(elapsed: number, travel: number, line: number) {
  const duration = travel - delaysMs[2];
  return clamp((elapsed - delaysMs[line]) / duration);
}

/**
 * Cada punta inicia su contorno en cuanto alcanza el destino. Mantener los
 * desfases durante la apertura evita reunir las tres líneas en la miniatura.
 * @param elapsed Milisegundos desde el inicio del tramo exterior, en ms.
 * @param travel Duración del cruce en ms, incluidos los desfases.
 * @param line Índice de la línea en el SVG (0 a 2).
 */
export function openingProgress(elapsed: number, travel: number, line: number) {
  return clamp((elapsed - arrivalMs(travel, line)) / (foldMs + overlapMs));
}

/** Instante en que una línea abandona la miniatura, en ms desde el cruce. */
export function arrivalMs(travel: number, line: number) {
  return travel - overlapMs - delaysMs[2] + delaysMs[line];
}

/** Distancia recorrida desde la miniatura hasta el reposo, en píxeles.
 * La curva enlaza ambas velocidades y termina sin aceleración. Las puntas
 * acaban separadas por un tercio de vuelta y siguen avanzando en el lienzo.
 * @param t Tiempo normalizado de esta línea (0 a 1).
 * @param duration Duración de su apertura y frenado en ms.
 * @param distance Distancia total en px, incluido el conector.
 * @param entrySpeed Velocidad al salir del selector en px/ms.
 * @param perimeter Longitud del marco en px.
 */
export function glide(
  t: number,
  duration: number,
  distance: number,
  entrySpeed: number,
  perimeter: number,
) {
  const initial = entrySpeed * duration;
  const final = (perimeter / lapMs) * duration;
  const hermite = smooth(t) * distance + t * (1 - t) * ((1 - t) * initial - t * final);
  // Esta corrección anula la segunda derivada al final sin cambiar las
  // posiciones ni las velocidades de los extremos.
  return hermite + (3 * distance - initial - 2 * final) * t ** 2 * (1 - t) ** 2;
}

/** Acerca la ficha al selector sin barrer el interior de las tarjetas vecinas.
 * @param compact Progreso hacia la miniatura de 0 a 1.
 * @param panel Área de lectura.
 * @param target Miniatura en coordenadas del panel.
 */
export function foldBox(compact: number, panel: DOMRect, target: DOMRect) {
  const mobile = target.top < 0;
  // Primero alinear el lado que comparte eje con las otras miniaturas.
  const align = smooth(clamp(compact / 0.6));
  const cross = smooth(clamp((compact - 0.48) / 0.52));
  const shrink = smooth(compact);
  const left = (target.left + 14) * (mobile ? align : shrink);
  const top = (target.top + 14) * (mobile ? cross : align);
  const right = panel.width + (target.right - 14 - panel.width) * (mobile ? align : cross);
  const bottom = panel.height + (target.bottom - 14 - panel.height) * (mobile ? shrink : align);
  return new DOMRect(left, top, right - left, bottom - top);
}

/** Longitud y desplazamiento del trazo visible. La cola sale de la primera
 * tarjeta y la punta enlaza con su propio recorrido hacia el panel.
 * @param progress Fracción del trayecto por los bordes, entre 0 y 1.
 * @param route Distancias en píxeles sobre una línea del recorrido.
 */
export function strokeWindow(
  progress: number,
  route: { sourceLength: number; destinationStart: number; length: number },
) {
  const { sourceLength, destinationStart, length } = route;
  // Arrancar con suavidad y conservar velocidad al salir de la miniatura.
  // La segunda mitad enlaza con la primera con la misma pendiente (1.5).
  const p = clamp(progress);
  const t = p < 0.5 ? smooth(p) : 1 - (1 - p) * (1.5 - p);
  // Acortar la estela en tránsito deja aire entre las puntas. Al salir y
  // al llegar, cada línea vuelve a cubrir el contorno completo.
  const trim =
    Math.min(sourceLength, destinationStart, length - sourceLength, length - destinationStart) *
    t *
    (1 - t);
  const head = sourceLength + (length - sourceLength) * t - trim;
  const tail = destinationStart * t + trim;
  return { size: head - tail, offset: -tail };
}

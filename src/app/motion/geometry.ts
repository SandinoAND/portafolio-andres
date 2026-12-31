import { neuralLines } from './neural';

/**
 * Dos curvas cerradas de ocho segmentos Bézier en un plano de 500 × 500.
 * Los puntos correspondientes delimitan una cinta que se cruza en el centro.
 */
const outer = [
  92, 85, 168, -16, 321, 287, 405, 201, 482, 123, 319, 19, 281, 69, 211, 160, 537, 288, 450, 375,
  391, 434, 255, 173, 183, 224, 75, 300, 317, 524, 363, 436, 406, 352, 57, 418, 33, 310, 12, 215,
  291, 318, 302, 212, 311, 125, 25, 174, 92, 85,
];
const inner = [
  164, 27, 254, 9, 247, 359, 391, 274, 487, 217, 491, 93, 391, 99, 296, 105, 355, 268, 422, 324,
  487, 378, 369, 495, 280, 426, 194, 359, 218, 143, 130, 211, 42, 279, 101, 483, 191, 421, 298, 347,
  1, 245, 48, 177, 88, 119, 234, 13, 164, 27,
];

function strand(t: number) {
  return outer.map((n, i) => n + (inner[i] - n) * t);
}

// Los primeros tres recorridos conservan sus posiciones en el marco final.
const strands = [0, 0.5, 1, 0.11, 0.22, 0.33, 0.44, 0.61, 0.74, 0.87];
const lines = strands.map(strand);

/** La ilustración estática usa únicamente los recorridos de la figura elegida. */
export function stillPaths(neural: boolean) {
  return (neural ? neuralLines : lines).map((_, i) => {
    const [x, y, ...points] = framePoints(i, 0, neural, 500, 500);
    return `M${x} ${y} C${points.join(' ')}`;
  });
}

/** Puntos de una esquina circular por cuadrante. El borde del carrusel
 * empieza a 21 px, así que los tres recorridos quedan a 3, 9 y 15 px.
 */
function rectangle(to: number[], a: number, width: number, height: number, roundness: number) {
  // Cada esquina crece hasta ocupar un cuadrante de la elipse. Los lados
  // rectos se acortan sin que ningún punto se pliegue hacia el centro.
  const r = Math.min(37, width / 2, height / 2);
  const rx = r + (width / 2 - r) * roundness;
  const ry = r + (height / 2 - r) * roundness;
  const cx = rx - (rx - a) * 0.552285;
  const cy = ry - (ry - a) * 0.552285;
  const right = width - a;
  const bottom = height - a;
  to[0] = rx;
  to[1] = a;
  cubic(to, 2, rx, a, width - rx, a, width - rx, a);
  cubic(to, 8, width - cx, a, right, cy, right, ry);
  cubic(to, 14, right, ry, right, height - ry, right, height - ry);
  cubic(to, 20, right, height - cy, width - cx, bottom, width - rx, bottom);
  cubic(to, 26, width - rx, bottom, rx, bottom, rx, bottom);
  cubic(to, 32, cx, bottom, a, height - cy, a, height - ry);
  cubic(to, 38, a, height - ry, a, ry, a, ry);
  cubic(to, 44, a, cy, cx, a, rx, a);
}

// Cada segmento comparte su origen con el extremo del anterior.
function cubic(
  to: number[],
  i: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x: number,
  y: number,
) {
  to[i] = x1;
  to[i + 1] = y1;
  to[i + 2] = x2;
  to[i + 3] = y2;
  to[i + 4] = x;
  to[i + 5] = y;
}

// Orden exterior a interior. Las puntas originales conservan su orden y
// las siete ramas nacen en el carril más cercano y vuelven al mismo.
const ringOrder = [0, 4, 9, 1, 2, 3, 5, 6, 7, 8];

/** Contracción común de la tarjeta y los trazos al acercarse al centro (0 a 1). */
export function portraitFold(roundness: number) {
  const fold = Math.max(0, 2 * roundness - 1);
  return fold * fold * (3 - 2 * fold);
}

/** Interpola los controles de una estela hasta el marco en píxeles CSS (progreso de 0 a 1). */
export function framePoints(
  index: number,
  progress: number,
  neural: boolean,
  width: number,
  height: number,
  roundness = 0,
  reveal = 1,
  to: number[] = [],
) {
  const order = ringOrder[index];
  const lane = roundness > 0 ? Math.round((order * 2) / 9) : index % 3;
  // Separar las ramas hasta 4 px durante el viaje y reunirlas al llegar.
  const spread = Math.sin(Math.PI * roundness) ** 2;
  const spacing = Math.min(4, Math.min(width, height) / 80);
  const inset = 3 + 6 * lane * (1 - spread) + spacing * order * spread;
  rectangle(to, inset, width, height, roundness);
  if (roundness > 0) {
    // Al llegar, cada estela describe un anillo pequeño alrededor del centro.
    // Los exteriores avanzan primero para mantener separados los diez
    // radios hasta que se agrupen de nuevo en los tres bordes definitivos.
    const lead = (9 - order) / 9;
    const radius = Math.min(width, height) / 2 - 3 - 6 * lane;
    const initial = 3 + 30 * lead;
    const expansion = reveal + 0.55 * lead * reveal * (1 - reveal);
    const shrink = portraitFold(roundness) * (1 - expansion) * (1 - initial / radius);
    for (let i = 0; i < to.length; i++) {
      const center = (i % 2 ? height : width) / 2;
      to[i] += (center - to[i]) * shrink;
    }
    return to;
  }
  if (progress === 1) return to;
  const from = neural ? neuralLines[index] : lines[index];
  for (let i = 0; i < from.length; i++) {
    to[i] = ((from[i] * (i % 2 ? height : width)) / 500) * (1 - progress) + to[i] * progress;
  }
  return to;
}

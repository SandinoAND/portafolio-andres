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
const lines = [0, 0.5, 1, 0.11, 0.22, 0.33, 0.44, 0.61, 0.74, 0.87].map(strand);

/** Puntos de una esquina circular por cuadrante. El borde del carrusel
 * empieza a 21 px, así que los tres recorridos quedan a 3, 9 y 15 px.
 */
function rectangle(index: number, width: number, height: number) {
  const a = 3 + 6 * index;
  const r = Math.min(37, width / 2, height / 2);
  const c = r - (r - a) * 0.552285;
  const right = width - a;
  const bottom = height - a;
  // prettier-ignore
  return [
    r, a,
    r, a, width-r, a, width-r, a,
    width-c, a, right, c, right, r,
    right, r, right, height-r, right, height-r,
    right, height-c, width-c, bottom, width-r, bottom,
    width-r, bottom, r, bottom, r, bottom,
    c, bottom, a, height-c, a, height-r,
    a, height-r, a, r, a, r,
    a, c, c, a, r, a,
  ];
}

/** Interpola los controles de una estela hasta el marco en píxeles CSS (progreso de 0 a 1). */
export function framePoints(
  index: number,
  progress: number,
  neural: boolean,
  width: number,
  height: number,
) {
  const from = neural ? neuralLines[index] : lines[index];
  const to = rectangle(index % 3, width, height);
  return from.map(
    (v, i) => ((v * (i % 2 ? height : width)) / 500) * (1 - progress) + to[i] * progress,
  );
}

/** Nodos de un hemisferio en el mismo plano de 500 × 500 que el marco. */
type Point = [number, number];

const hemisphere: Point[] = [
  [240, 63],
  [218, 31],
  [181, 23],
  [141, 40],
  [111, 74],
  [79, 86],
  [57, 123],
  [54, 158],
  [25, 193],
  [18, 236],
  [37, 278],
  [30, 312],
  [53, 349],
  [81, 366],
  [93, 411],
  [131, 439],
  [158, 461],
  [203, 468],
  [234, 440],
  [239, 393],
  [224, 351],
  [239, 299],
  [227, 253],
  [240, 207],
  [226, 160],
  [238, 113],
  [180, 77],
  [134, 107],
  [89, 145],
  [165, 151],
  [201, 119],
  [64, 209],
  [112, 194],
  [180, 217],
  [76, 269],
  [145, 255],
  [107, 310],
  [183, 296],
  [154, 361],
  [197, 399],
  [132, 405],
  [197, 349],
  [119, 151],
  [67, 322],
  [182, 433],
  [195, 183],
  [142, 65],
  [207, 271],
  [166, 116],
  [143, 311],
];

const mirror = ([x, y]: Point): Point => [500 - x, y];
const opposite = hemisphere.map(mirror);
const nodes = [...hemisphere, ...opposite];
const hubs = [26, 29, 31, 35, 37, 40, 56, 70, 78, 83, 86, 89];
const dots = (points: Point[]) => points.map((point) => 'M' + point + 'h0.01').join('');

/** Agrupa las conexiones y los nodos en trazados fijos para evitar un bucle por neurona. */
export function neuralMesh() {
  let links = '';
  let depth = '';
  for (const side of [hemisphere, opposite]) {
    side.forEach(([x, y], i) => {
      for (const [a, b] of side.slice(i + 1)) {
        const distance = Math.hypot(a - x, b - y);
        const edge = 'M' + [x, y] + 'L' + [a, b];
        if (distance < 77) links += edge;
        else if (distance < 114) depth += edge;
      }
    });
  }
  return { links, depth, dots: dots(nodes), hubs: dots(hubs.map((i) => nodes[i])) };
}

// Ocho conexiones por circuito para corresponder a los ocho segmentos del marco.
const routes = [
  [26, 25, 75, 79, 83, 72, 22, 29],
  [33, 23, 73, 85, 82, 87, 47, 35],
  [37, 21, 71, 87, 88, 91, 41, 38],
];

/** Convierte cada conexión recta en una curva con los controles sobre sus extremos. */
export const neuralLines = routes.map((route) => {
  const points = route.map((i) => nodes[i]);
  const line = [...points[0]];
  points.forEach((point, i) => {
    const next = points[(i + 1) % points.length];
    line.push(...point, ...next, ...next);
  });
  return line;
});

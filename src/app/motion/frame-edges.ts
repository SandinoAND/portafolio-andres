// En px CSS, incluyendo los 12 px exteriores del lienzo. Al descartar
// bandas, dejar además 2 px para el redondeo del bitmap y el antialiasing.
const capSize = 52;
const sideSize = 40;
const tolerance = 2;

/** Descarta tramos alejados de la franja. En el rectángulo, las esquinas
 * son monótonas y los cortes entre franjas siempre caen sobre rectas. */
export function touchesEdge(
  edge: number,
  width: number,
  height: number,
  x: number,
  y: number,
  x2: number,
  y2: number,
) {
  const cap = capSize + tolerance;
  const side = sideSize + tolerance;
  if (edge === 0) return Math.min(y, y2) <= cap;
  if (edge === 1) return Math.max(y, y2) >= height - cap;
  return edge === 2 ? Math.min(x, x2) <= side : Math.max(x, x2) >= width - side;
}

/** Franjas en píxeles físicos. Los extremos incluyen la esquina de 37 px
 * y el margen exterior de 12 px. Los laterales solo contienen rectas. */
export function edgeBoxes(width: number, height: number, ratio: number) {
  const cap = Math.ceil(capSize * ratio);
  const side = Math.ceil(sideSize * ratio);
  if (Math.min(width, height) <= 2 * cap) return [];
  return [
    new DOMRect(0, 0, width, cap),
    new DOMRect(0, height - cap, width, cap),
    new DOMRect(0, cap, side, height - 2 * cap),
    new DOMRect(width - side, cap, side, height - 2 * cap),
  ];
}

/** Reutiliza cuatro superficies para el marco rectangular. Si falta un
 * contexto se conserva el lienzo completo. Todas comparten el mismo reloj. */
export function frameEdges(canvas: HTMLCanvasElement) {
  const surface = canvas.parentElement!;
  const edges = Array.from(surface.querySelectorAll<HTMLCanvasElement>('.edges canvas'));
  let contexts: CanvasRenderingContext2D[] | undefined;
  let lastWidth = 0;
  let lastHeight = 0;
  let lastRatio = 0;
  return (width: number, height: number, ratio: number) => {
    if (edges.length !== 4) return;
    contexts ??= edges.map((edge) => edge.getContext('2d')).filter((ctx) => ctx !== null);
    if (contexts.length !== 4) return;
    if (width !== lastWidth || height !== lastHeight || ratio !== lastRatio) {
      const boxes = edgeBoxes(width, height, ratio);
      if (!boxes.length) return;
      boxes.forEach((box, i) => {
        const edge = edges[i];
        // Cada asignación borra el bitmap. Al crecer el marco solo cambia
        // el ancho de las tapas y el alto de los laterales.
        if (edge.width !== box.width) edge.width = box.width;
        if (edge.height !== box.height) edge.height = box.height;
        edge.style.left = `${(100 * box.x) / width}%`;
        edge.style.top = `${(100 * box.y) / height}%`;
        edge.style.width = `${(100 * box.width) / width}%`;
        edge.style.height = `${(100 * box.height) / height}%`;
        contexts![i].setTransform(ratio, 0, 0, ratio, 12 * ratio - box.x, 12 * ratio - box.y);
      });
      lastWidth = width;
      lastHeight = height;
      lastRatio = ratio;
    }
    return contexts;
  };
}

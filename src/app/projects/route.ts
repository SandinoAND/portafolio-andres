import { samplePath, svgPath, type Segment } from '../motion/contact-path';

// Separación entre líneas en px (1 a 5). Nunca supera un cuarto del hueco.
const spacing = 5;

/** Construye una vuelta de salida, un zigzag entre tarjetas y una vuelta de llegada.
 * Las coordenadas locales avanzan siempre hacia el destino. Se invierten al subir
 * y se intercambian en móvil para reutilizar el recorrido en horizontal.
 * @param cards Miniaturas medidas respecto al panel, en orden de lectura.
 * @param from Índice activo.
 * @param to Índice elegido.
 * @param lane Línea paralela (-1, 0 o 1).
 */
export function borderRoute(cards: DOMRect[], from: number, to: number, lane: number) {
  const first = cards[from];
  const horizontal = cards[1].x > cards[0].right;
  const direction = Math.sign(to - from);
  const width = horizontal ? first.height : first.width;
  const depth = horizontal ? first.width : first.height;
  const gap = horizontal ? cards[1].left - cards[0].right : cards[1].top - cards[0].bottom;
  const margin = gap / 2;
  // Cada tarjeta intermedia invierte el lado de salida. Elegir el lado
  // inicial para que la última recta continúe hacia el panel, sin retroceder.
  const intermediate = Math.abs(to - from) - 1;
  const exitSide = horizontal ? 1 : -1;
  const offset = lane * Math.min(spacing, gap / 4) * direction * exitSide;
  const start = horizontal
    ? direction > 0
      ? first.left
      : first.right
    : direction > 0
      ? first.top
      : first.bottom;
  const point = (x: number, y: number): [number, number] =>
    horizontal ? [start + direction * y, first.top + x] : [first.left + x, start + direction * y];

  // Cada tramo va del centro de un hueco al siguiente, por un lateral exterior.
  // Las curvas quedan fuera del radio de 1rem de las tarjetas.
  // La curva interior también debe caber en el hueco estrecho de móvil.
  const corner = Math.min(15, gap - 1, depth / 3, width / 3);
  const center = width / 2;
  const step = depth + gap;
  let side = intermediate % 2 === 0 ? exitSide : -exitSide;
  let y = depth + margin + side * offset;
  const segments: Segment[] = [['M', ...point(center, y)]];
  let length = 0;
  const around = (advance: number) => {
    // Variar el radio al cambiar de lado mantiene paralelos los tres trazos.
    const radius = corner - advance * side * offset;
    const x = center + side * (center + margin) - advance * offset;
    const next = y + advance * step - 2 * side * offset;
    const near = x - side * radius;
    segments.push(
      ['L', ...point(near, y)],
      ['Q', ...point(x, y), ...point(x, y + advance * radius)],
      ['L', ...point(x, next - advance * radius)],
      ['Q', ...point(x, next), ...point(near, next)],
      ['L', ...point(center, next)],
    );
    // Longitud de una esquina cuadrática de radio unitario ≈ 1.6232.
    length += 2 * Math.abs(x - center) + Math.abs(next - y) - 4 * radius + 2 * 1.623225 * radius;
    y = next;
    side *= -1;
  };
  around(-1);
  around(1);
  const sourceLength = length;
  for (let i = 0; i < intermediate; i++) around(1);
  const destinationStart = length;
  around(1);
  around(-1);
  return { segments, sourceLength, destinationStart, length, exit: point(center, y) };
}

/**
 * Une el selector con el marco en el sentido antihorario del lienzo.
 * En móvil entra por arriba hacia la izquierda y en escritorio sube por la derecha.
 */
export function panelConnector(
  route: ReturnType<typeof borderRoute>,
  panel: DOMRect,
  line: number,
) {
  const { exit } = route;
  const mobile = exit[1] < 0;
  const point = (u: number, v: number): [number, number] =>
    mobile ? [v, u] : [panel.width - u, v];
  const start = mobile ? exit[0] : exit[1];
  const pad = 18 - 6 * line;
  const segments: Segment[] = [
    ...route.segments,
    ['L', ...point(-pad - 9, start)],
    ['Q', ...point(-pad, start), ...point(-pad, start - 9)],
    ['L', ...point(-pad, 16)],
  ];
  const { x, y, count, length } = samplePath(segments, 1, 0, 0);
  return {
    d: svgPath(segments),
    length,
    at(distance: number) {
      const step = Math.max(0, Math.min(count, (distance * count) / length));
      const i = Math.min(count - 1, Math.floor(step));
      const t = step - i;
      return { x: x[i] + t * (x[i + 1] - x[i]), y: y[i] + t * (y[i + 1] - y[i]) };
    },
  };
}

/** Perímetro y fracción de vuelta en la que se recibe la punta del selector. */
export function panelEntry(panel: DOMRect, mobile: boolean, line: number) {
  const pad = 18 - 6 * line;
  // El origen del lienzo es la tangente superior izquierda. En escritorio
  // la punta entra después del tramo recto superior y un cuarto de círculo.
  const radius = 16 + pad;
  const perimeter = 2 * (panel.width + panel.height - 64) + 2 * Math.PI * radius;
  const phase = mobile ? 0 : (panel.width - 32 + (Math.PI * radius) / 2) / perimeter;
  return { perimeter, phase };
}

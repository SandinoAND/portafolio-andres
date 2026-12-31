/** Segmentos absolutos de Contacto y del selector. Los arcos son circulares de hasta media vuelta. */
export type Segment =
  | ['M' | 'L', number, number]
  | ['H' | 'V', number]
  | ['Q', number, number, number, number]
  | ['A', number, number, 0, 0, number, number, number]
  | ['C', number, number, number, number, number, number];

export function svgPath(segments: Segment[]) {
  return segments.map(([command, ...args]) => command + args.join(' ')).join(' ');
}

/** Aproxima cada curva una sola vez y recorre la polilínea en orden.
 * Así evitamos que getPointAtLength vuelva a recorrer el SVG por cada muestra. */
export function samplePath(segments: Segment[], scale: number, left: number, top: number) {
  const points: { x: number; y: number; distance: number }[] = [];
  let length = 0;
  let px = 0;
  let py = 0;
  const add = (x: number, y: number) => {
    if (points.length) {
      const step = Math.hypot(x - px, y - py);
      if (!step) return;
      length += step;
    }
    points.push({ x, y, distance: length });
    px = x;
    py = y;
  };
  for (const segment of segments) {
    const x0 = px;
    const y0 = py;
    if (segment[0] === 'A') {
      const [, r, , , , sweep, x1, y1] = segment;
      const dx = (x1 - x0) / 2;
      const dy = (y1 - y0) / 2;
      const chord = Math.hypot(dx, dy);
      if (!chord) continue;
      const sign = sweep ? 1 : -1;
      const offset = (sign * Math.sqrt(Math.max(0, r * r - chord * chord))) / chord;
      const cx = x0 + dx - dy * offset;
      const cy = y0 + dy + dx * offset;
      const start = Math.atan2(y0 - cy, x0 - cx);
      const angle = sign * 2 * Math.asin(Math.min(1, chord / r));
      const steps = Math.max(1, Math.ceil(Math.abs(angle) * Math.sqrt(r * scale * 2)));
      for (let i = 1; i < steps; i++) {
        const a = start + (angle * i) / steps;
        add(cx + r * Math.cos(a), cy + r * Math.sin(a));
      }
      add(x1, y1);
    } else if (segment[0] === 'Q') {
      const [, ax, ay, x1, y1] = segment;
      // Las esquinas del selector tienen como máximo 20 px de radio.
      for (let i = 1; i <= 32; i++) {
        const t = i / 32;
        const u = 1 - t;
        add(u * u * x0 + 2 * u * t * ax + t * t * x1, u * u * y0 + 2 * u * t * ay + t * t * y1);
      }
    } else if (segment[0] === 'C') {
      const [, ax, ay, bx, by, x1, y1] = segment;
      for (let i = 1; i <= 32; i++) {
        const t = i / 32;
        const u = 1 - t;
        add(
          u ** 3 * x0 + 3 * u * t * (u * ax + t * bx) + t ** 3 * x1,
          u ** 3 * y0 + 3 * u * t * (u * ay + t * by) + t ** 3 * y1,
        );
      }
    } else if (segment[0] === 'H') add(segment[1], py);
    else if (segment[0] === 'V') add(px, segment[1]);
    else add(segment[1], segment[2]!);
  }
  const count = Math.max(256, Math.ceil((length * scale) / 2));
  const x = new Float32Array(count + 1);
  const y = new Float32Array(count + 1);
  let j = 1;
  for (let i = 0; i <= count; i++) {
    const distance = (length * i) / count;
    while (j < points.length - 1 && points[j].distance < distance) j++;
    const a = points[j - 1];
    const b = points[j];
    const t = (distance - a.distance) / (b.distance - a.distance);
    x[i] = left + (a.x + t * (b.x - a.x)) * scale;
    y[i] = top + (a.y + t * (b.y - a.y)) * scale;
  }
  return { x, y, length: length * scale, count };
}

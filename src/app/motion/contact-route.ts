import { samplePath, svgPath, type Segment } from './contact-path';

/** Distancias en px CSS durante el viaje y en unidades del viewBox 45 × 36 al llegar. */
const spacing = 5;
// Mantener el radio interior por encima de 2.7 y el exterior por debajo
// de 6.5 para unir la diagonal de A y conservar la concavidad de S.
const logoGap = 1.1;
const haloSpacing = 1;
const bend = 88;

const arc = (r: number, sweep: number, x: number, y: number): Segment => [
  'A',
  r,
  r,
  0,
  0,
  sweep,
  x,
  y,
];

/** Paralela exterior de monogram.svg#as. Las dos ramas se unen donde la
 * diagonal derecha de A corta el arco superior ensanchado de S.
 */
export function monogramContour(lane: number) {
  const r = 2 + logoGap + (1 - lane) * haloSpacing; // Semigrosor original = 2.
  const dx = 3 / Math.sqrt(58);
  const dy = 7 / Math.sqrt(58);
  const normal = 16 * dy - 7.5 * dx - r;
  const along = 16 * dx + 7.5 * dy - Math.sqrt((6.5 + r) ** 2 - normal ** 2);
  const y = 4 - r;
  const segments: Segment[] = [
    ['M', 14, y],
    arc(r, 1, 14 + r * dy, 4 - r * dx),
    ['L', 14 + r * dy + along * dx, 4 - r * dx + along * dy],
    arc(6.5 + r, 1, 30, 5 - r),
    ['H', 43],
    arc(r, 1, 43, 5 + r),
    ['H', 30],
    arc(6.5 - r, 0, 30, 18 - r),
    ['H', 35],
    arc(7 + r, 1, 35, 32 + r),
    ['H', 2],
    arc(r, 1, 2 - r * dy, 32 - r * dx),
    ['L', 14 - r * dy, 4 - r * dx],
    arc(r, 1, 14, y),
  ];
  return { y, segments, path: svgPath(segments) };
}

export interface ContactLayout {
  photo: DOMRect;
  logo: DOMRect;
  columns: boolean;
  profileBottom: number;
  copyTop: number;
  left: number;
  right: number;
}

/** Una vuelta sobre el retrato, tangente inferior, cuatro giros y vuelta sobre AS.
 * Como en Proyectos, al desplazar el carril se ajusta el radio de cada giro.
 * Las coordenadas se expresan en el sistema local del SVG del monograma.
 */
export function contactRoute(layout: ContactLayout, lane: number) {
  const { photo, logo, columns, profileBottom, copyTop, left, right } = layout;
  const scale = logo.width / 45;
  const x = (px: number) => (px - logo.left) / scale;
  const y = (px: number) => (px - logo.top) / scale;
  const cx = x(photo.left + photo.width / 2);
  const cy = y(photo.top + photo.height / 2);
  const radius = (photo.width / 2 - 9 + lane * 6) / scale;
  const tangent: Segment = ['M', cx, cy + radius];
  const ring = [tangent, arc(radius, 0, cx, cy - radius), arc(radius, 0, cx, cy + radius)];
  const halo = monogramContour(lane);
  const gap = (copyTop - profileBottom) / 2;
  const mid = y(profileBottom + gap);
  const out = x(columns ? photo.left + photo.width * 0.86 : right - 10);
  const into = x(columns ? logo.left - 14 : left + 10);
  const sign = columns ? 1 : -1;
  const shift = (lane * spacing) / scale;
  const bottom = y(photo.bottom - 9);
  const turn =
    Math.min(
      bend,
      gap - 10,
      (((into - out) * sign) / 3) * scale,
      (mid - bottom) * scale * 0.46,
      -mid * scale * 0.45,
    ) / scale;
  const exit =
    Math.min(columns ? bend : 22, (out - cx) * scale * 0.85, (mid - bottom) * scale * 0.46) / scale;
  // En móvil el giro debe empezar debajo de las redes sociales, incluso con AS ampliado.
  const entry = Math.min((14 - into) * 0.8, -mid * 0.45, (columns ? bend : 40) / scale);
  const endY = monogramContour(0).y;
  // Los lados verticales cambian de sentido al usar los márgenes en móvil.
  const leave = (out - exit - cx) / 3;
  const arrive = (14 - into - entry) / 3;
  const bridge: Segment[] = [
    tangent,
    ['C', cx + leave, cy + radius, cx + 2 * leave, bottom + shift, out - exit, bottom + shift],
    arc(exit - shift, 1, out - shift, bottom + exit),
    ['V', mid - turn],
    arc(turn + sign * shift, columns ? 0 : 1, out + sign * turn, mid + sign * shift),
    ['H', into - sign * turn],
    arc(turn - sign * shift, columns ? 1 : 0, into - shift, mid + turn),
    ['V', endY - entry],
    arc(entry + shift, 0, into + entry, endY + shift),
    ['C', 14 - 2 * arrive, endY + shift, 14 - arrive, halo.y, 14, halo.y],
  ];
  // Cada giro de 90° añade o resta π/2 veces el desplazamiento lateral.
  // Usar las distancias del eje para que ninguna punta se adelante al girar.
  const quarter = Math.PI / 2;
  const lengths = [
    3 * leave,
    quarter * (exit - shift),
    mid - turn - bottom - exit,
    quarter * (turn + sign * shift),
    sign * (into - out) - 2 * turn,
    quarter * (turn - sign * shift),
    endY - entry - mid - turn,
    quarter * (entry + shift),
    3 * arrive,
  ];
  const stops = [0];
  for (const length of lengths) stops.push(stops[stops.length - 1] + length);
  return { ring, bridge, halo, stops };
}

function smooth(p: number, a: number, b: number) {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export function bridgeDistance(axis: number[], stops: number[], fraction: number) {
  const distance = fraction * axis[axis.length - 1];
  let index = 0;
  while (index < axis.length && axis[index] < distance) index++;
  if (index === 0 || index === axis.length) return fraction <= 0 ? 0 : stops[stops.length - 1];
  const u = (distance - axis[index - 1]) / (axis[index] - axis[index - 1]);
  return stops[index - 1] + u * (stops[index] - stops[index - 1]);
}

const wrap = (t: number) => t - Math.floor(t);

/** Mide desde el ancla de Sobre mí hasta Contacto en el mismo evento que la foto.
 * El navegador puede redondear el último píxel de scroll. */
export function contactScrollProgress(start: number, end: number, visibleAt: number) {
  const distance = end - start;
  const timing = contactTiming(distance, visibleAt);
  return (y: number) => {
    if (y <= start) return 0;
    if (y >= end - 1) return 1;
    return timing((y - start) / distance);
  };
}

/** Ajusta el recorrido para que las puntas alcancen AS (p ≈ 0.7) cuando
 * ya se vea el 75 % del letrero. Ambas distancias están en píxeles CSS.
 * El límite mantiene creciente la curva p - retraso × p³ × (1 - p).
 */
export function contactTiming(distance: number, visibleAt: number) {
  const t = distance > 0 ? Math.max(0.7, Math.min(0.91, visibleAt / distance)) : 0.7;
  const delay = (t - 0.7) / (t ** 3 * (1 - t));
  return (p: number) => p - delay * p ** 3 * (1 - p);
}

/** El cero de la ruta está en la tangente inferior. Antes de ella se gira
 * sobre la foto y después del puente se sigue dando vueltas sobre AS.
 */
export function contactWindow(
  p: number,
  phase: number,
  ring: number,
  bridge: number,
  halo: number,
  lane = 0,
) {
  const remaining = wrap(phase - 0.5);
  const depart = smooth(p, 0, 0.37);
  const arrive = smooth(p, 0.67, 1);
  const travel = smooth(p, 0, 0.74);
  // Mantener un ligero desfase al correr por las rectas sin mover la tangente.
  const stagger = lane * 16 * Math.sin(Math.PI * p) ** 2;
  const head =
    stagger -
    remaining * ring * (1 - depart) +
    bridge * travel +
    halo * (1 + wrap(-phase)) * arrive;
  const stretch = smooth(p, 0.26, 0.52);
  const settle = smooth(p, 0.54, 0.78);
  const length = (ring * (1 - stretch) + bridge * 0.76 * stretch) * (1 - settle) + halo * settle;
  // Solo aporta luz la parte de la primera vuelta ya recorrida sobre AS.
  const charge = Math.max(0, Math.min(1, (head - bridge) / halo));
  return { head, length, charge };
}

export const contactSteps = 512;

export function bindContact(layout: ContactLayout) {
  // El primer carril del lienzo es el exterior del retrato.
  const routes = [1, 0, -1].map((lane) => contactRoute(layout, lane));
  const axis = routes[1].stops;
  const scale = layout.logo.width / 45;
  const bridgeLength = axis[axis.length - 1] * scale;
  const measurePath = (segments: Segment[]) =>
    samplePath(
      segments,
      scale,
      layout.logo.left - layout.photo.left,
      layout.logo.top - layout.photo.top,
    );
  const lines = routes.map(({ ring, bridge, halo, stops }, i) => {
    // Evitar muestrear los tres caminos durante la carga inicial de la portada.
    let circle: ReturnType<typeof measurePath>;
    let link: ReturnType<typeof measurePath>;
    let logo: ReturnType<typeof measurePath>;
    return (p: number, phase: number, x: Float32Array, y: Float32Array) => {
      circle ??= measurePath(ring);
      link ??= measurePath(bridge);
      logo ??= measurePath(halo.segments);
      const { head, length, charge } = contactWindow(
        p,
        phase,
        circle.length,
        bridgeLength,
        logo.length,
        1 - i,
      );
      for (let j = 0; j <= contactSteps; j++) {
        const distance = head - (length * j) / contactSteps;
        const route = distance < 0 ? circle : distance < bridgeLength ? link : logo;
        const t =
          distance < 0
            ? wrap(distance / circle.length)
            : distance < bridgeLength
              ? bridgeDistance(axis, stops, distance / bridgeLength) / stops[stops.length - 1]
              : wrap((distance - bridgeLength) / logo.length);
        const pos = t * route.count;
        const k = Math.min(route.count - 1, Math.floor(pos));
        x[j] = route.x[k] + (route.x[k + 1] - route.x[k]) * (pos - k);
        y[j] = route.y[k] + (route.y[k + 1] - route.y[k]) * (pos - k);
      }
      return charge;
    };
  });
  return { lines, size: layout.photo.width, targetSize: layout.logo.width + 40 };
}

import { type bindContact, contactSteps } from './contact-route';
import type { FrameTrail } from './scenes';
import { framePoints } from './geometry';
import { frameEdges, touchesEdge } from './frame-edges';

/** Periodo de las tres puntas en reposo, en milisegundos por vuelta. */
export const lapMs = 10000;

// Intensidad del resplandor de las líneas y las puntas (0 a 1).
const glowIntensity = 1;

// Divisiones fijas por vuelta. La punta puede moverse entre ellas sin
// cambiar la geometría ni las uniones de la parte ya dibujada.
const divisions = 128;

/** Reserva en píxeles físicos. El margen de 12 px por lado incluye el halo. */
export function canvasExtent(size: number, ratio: number, block = 64) {
  return Math.ceil(((size + 24) * ratio) / block) * block;
}

/** Longitud de la estela en el marco, como fracción de una vuelta. */
export const frameSpan = 0.96;

/** Intensidad compartida por el marco y su conexión al selector.
 * @param turns Distancia detrás de la punta en vueltas (0 a frameSpan).
 */
export function frameIntensity(turns: number) {
  const t = Math.max(0, Math.min(1, (turns / frameSpan - 0.45) / 0.55));
  return 1 - t * t * (3 - 2 * t);
}

/** Primera banda fuera del tramo uniforme. El marco usa vueltas completas
 * y la cinta usa la longitud visible, igual que sus respectivas curvas de luz. */
export function solidBands(progress: number, bands: number) {
  return Math.floor(0.45 * progress * (progress === 1 ? frameSpan * divisions : bands)) + 1;
}

/** Último tramo que contiene la unión, incluida la fracción inicial de la punta. */
export function lastBand(head: number, span: number) {
  return Math.ceil((head + span) * divisions) - Math.floor(head * divisions) - 1;
}

// Los ocho segmentos usan siempre los mismos 48 valores de t. Guardar sus
// coeficientes con la precisión de Number antes de redondear cada muestra.
const steps = 48;
const weights = Array.from({ length: steps }, (_, j) => {
  const t = (j + 1) / steps;
  const u = 1 - t;
  return { a: u ** 3, b: 3 * t * u * u, c: 3 * t * t * u, d: t ** 3 };
});

const point = () => ({ x: 0, y: 0, cursor: 1, straight: false });

/** Una banda admite una sola recta si todas sus muestras quedan a menos de
 * 0,1 px CSS del segmento y avanzan sin retroceder. Conservar los pliegues
 * y los extremos de una curva que regresa sobre sí misma.
 */
export function straightBand(
  x: Float32Array,
  y: Float32Array,
  from: { x: number; y: number; cursor: number },
  to: { x: number; y: number; cursor: number },
) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const lengthSquared = dx * dx + dy * dy;
  if (!lengthSquared) return false;
  const limit = to.cursor < from.cursor ? x.length - 1 : to.cursor;
  let previous = 0;
  for (let j = from.cursor; j < limit; j++) {
    const px = x[j] - from.x;
    const py = y[j] - from.y;
    const along = px * dx + py * dy;
    const cross = px * dy - py * dx;
    if (along < previous || along > lengthSquared || cross * cross > 0.01 * lengthSquared)
      return false;
    previous = along;
  }
  return true;
}

function createRoute(count: number) {
  return {
    x: new Float32Array(count + 1),
    y: new Float32Array(count + 1),
    distance: new Float32Array(count + 1),
    length: 0,
    cursor: 1,
    head: 0,
    px: 0,
    py: 0,
    boundaries: Array.from({ length: divisions }, point),
    lastBand: Infinity,
    joint: point(),
  };
}

type Route = ReturnType<typeof createRoute>;

/** En una columna ambos ejes interpolan linealmente hasta formar el marco.
 * Reservar como máximo 4 MiB RGBA. Para áreas mayores se conserva el recorte. */
export function ribbonSurface(
  start: Pick<DOMRect, 'width' | 'height'>,
  end: Pick<DOMRect, 'width' | 'height'>,
  reveal: number,
  ratio: number,
) {
  if (ratio <= 1) return;
  const extent = (a: number, b: number) =>
    canvasExtent(Math.max(a, a + (b - a) * reveal), ratio, 8);
  const width = extent(start.width, end.width);
  const height = extent(start.height, end.height);
  if (width * height > 1024 * 1024) return;
  return { width, height, ratio };
}

/** Acotar solo la cinta en transformación. Los extremos de los segmentos
 * incluyen todas las muestras y los 12 px exteriores cubren el halo. */
export function ribbonBounds(routes: ReadonlyArray<Pick<Route, 'x' | 'y'>>, ratio: number) {
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  for (const { x, y } of routes) {
    for (let i = 0; i < x.length; i++) {
      left = Math.min(left, x[i]);
      top = Math.min(top, y[i]);
      right = Math.max(right, x[i]);
      bottom = Math.max(bottom, y[i]);
    }
  }
  const x = Math.max(0, Math.floor(left * ratio));
  const y = Math.max(0, Math.floor(top * ratio));
  return {
    ratio,
    x,
    y,
    width: canvasExtent(right - x / ratio, ratio, 8),
    height: canvasExtent(bottom - y / ratio, ratio, 8),
  };
}

// En Contacto las muestras ya vienen espaciadas por distancia.
function createContactRoute() {
  const route = createRoute(contactSteps);
  for (let j = 0; j <= contactSteps; j++) route.distance[j] = j;
  return route;
}

/** Remuestrear sobre la misma memoria conserva la velocidad por distancia
 * incluso cuando cambian la forma y la relación de aspecto del marco.
 */
function sample(route: Route, points: number[], ribbon: boolean) {
  const { x, y, distance } = route;
  x[0] = points[0];
  y[0] = points[1];
  let n = 0;
  for (let i = 0; i < 48; i += 6) {
    for (let j = 0; j < steps; j++) {
      const { a, b, c, d } = weights[j];
      n++;
      x[n] = a * points[i] + b * points[i + 2] + c * points[i + 4] + d * points[i + 6];
      y[n] = a * points[i + 1] + b * points[i + 3] + c * points[i + 5] + d * points[i + 7];
      const dx = x[n] - x[n - 1];
      const dy = y[n] - y[n - 1];
      distance[n] = distance[n - 1] + Math.sqrt(dx * dx + dy * dy);
    }
  }
  updateBoundaries(route, ribbon);
}

function updateBoundaries(route: Route, ribbon = false) {
  route.length = route.distance[route.distance.length - 1];
  route.cursor = 1;
  for (let i = 0; i < divisions; i++) {
    locate(route, i / divisions);
    const boundary = route.boundaries[i];
    boundary.x = route.px;
    boundary.y = route.py;
    boundary.cursor = route.cursor;
  }
  if (ribbon) return;
  for (let i = 0; i < divisions; i++) {
    const from = route.boundaries[i];
    from.straight = straightBand(route.x, route.y, from, route.boundaries[(i + 1) % divisions]);
  }
}

/** Douglas-Peucker sobre un tramo de luz uniforme. La distancia al segmento
 * (incluidos sus extremos) conserva los pliegues y las vueltas cerradas.
 * El índice final es exclusivo y puede pasar por el origen de la curva. */
export function traceRibbon(
  ctx: Pick<CanvasRenderingContext2D, 'lineTo'>,
  route: Pick<Route, 'x' | 'y'>,
  first: number,
  end: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  // Comparar las distancias al cuadrado en la misma escala, sin dividir
  // por la longitud en cada muestra. Si el tramo se cierra, medir al origen.
  const scale = lengthSquared || 1;
  const period = route.x.length - 1;
  let farthest = 0.075 ** 2 * scale;
  let split = -1;
  for (let j = first; j < end; j++) {
    const i = j >= period ? j - period : j;
    const x = route.x[i] - ax;
    const y = route.y[i] - ay;
    const dot = x * dx + y * dy;
    let squared: number;
    if (dot <= 0) squared = (x * x + y * y) * scale;
    else if (dot >= lengthSquared) squared = ((x - dx) ** 2 + (y - dy) ** 2) * scale;
    else {
      const cross = x * dy - y * dx;
      squared = cross * cross;
    }
    if (squared > farthest) {
      farthest = squared;
      split = j;
    }
  }
  if (split < 0) {
    ctx.lineTo(bx, by);
    return;
  }
  const index = split >= period ? split - period : split;
  const x = route.x[index];
  const y = route.y[index];
  traceRibbon(ctx, route, first, split, ax, ay, x, y);
  traceRibbon(ctx, route, split + 1, end, x, y, bx, by);
}

// Las muestras se consultan en orden desde la punta hasta la cola.
function locate(route: Route, fraction: number) {
  const s = (fraction % 1) * route.length;
  const { x, y, distance } = route;
  let i = route.cursor;
  if (s < distance[i - 1]) i = 1;
  while (distance[i] < s) i++;
  route.cursor = i;
  const t = (s - distance[i - 1]) / (distance[i] - distance[i - 1] || 1);
  route.px = x[i - 1] + (x[i] - x[i - 1]) * t;
  route.py = y[i - 1] + (y[i] - y[i - 1]) * t;
}

/** Dibuja las estelas en un solo lienzo. El reloj se detiene fuera de la portada. */
export function createTrails(
  canvas: HTMLCanvasElement,
  neural: boolean,
  dark: () => boolean,
  themeCircle: () => { x: number; y: number; radius: number } | undefined,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const edges = frameEdges(canvas);
  // En las pruebas de WebKit compensa reducir los segmentos enviados al
  // Canvas. En Chromium el cálculo adicional cuesta más que dibujarlos.
  const simplifyRibbon = navigator.vendor === 'Apple Computer, Inc.' && devicePixelRatio > 1;
  // Las rutas inactivas quedan disponibles para el viaje de vuelta.
  const frameRoutes: Route[] = [];
  const contactRoutes: Route[] = [];
  const controls: number[] = [];
  const routes: Route[] = [];
  let progress = 0;
  let roundness = 0;
  let reveal = 0;
  let extraOpacity = 0;
  let width = 0;
  let height = 0;
  let elapsed = 0;
  let phaseOffset = 0;
  let arriving: FrameTrail[] | undefined;
  let inView = false;
  let last = 0;
  let request = 0;
  let drawnWidth = 0;
  let drawnHeight = 0;
  let ribbon: ReturnType<typeof ribbonBounds> | undefined;
  let surface: ReturnType<typeof ribbonSurface>;
  let fixedRatio = 0;
  canvas.style.removeProperty('translate');
  let travel = 0;
  let contact: ReturnType<typeof bindContact> | undefined;
  let bounds = { x: 0, y: 0, width: 0, height: 0, charge: 0 };
  let dayAccent = '';
  const update = (
    w: number,
    h: number,
    t: number,
    circle = 0,
    photo = 0,
    reserve?: typeof surface,
  ) => {
    surface = reserve;
    if (
      !contact &&
      w === width &&
      h === height &&
      progress === t &&
      roundness === circle &&
      reveal === photo
    )
      return;
    const returning = !!contact;
    ribbon = undefined;
    contact = undefined;
    travel = 0;
    reveal = photo;
    // Las ramas se separan al dejar la tarjeta y se funden con los tres
    // anillos durante el último tercio del desvelado. Sin reiniciar el reloj.
    extraOpacity =
      circle > 0 ? 0.75 * Math.min(1, circle * 5, (1 - photo) * 3) : Math.min(1, (1 - t) * 1.6);
    roundness = circle;
    width = w;
    height = h;
    progress = t;
    const count = extraOpacity > 0 && (!neural || circle > 0) ? 10 : 3;
    routes.length = count;
    for (let i = 0; i < count; i++) {
      const route = (frameRoutes[i] ??= createRoute(8 * steps));
      sample(
        route,
        framePoints(i, t, neural, width, height, roundness, reveal, controls),
        simplifyRibbon && t > 0 && t < 1 && !circle,
      );
      routes[i] = route;
    }
    if (returning) repaint();
  };

  const phaseAt = (i: number) => phaseOffset + i / 3 - (elapsed * 1000) / lapMs;

  // El mismo lienzo acompaña el tramo visible. Acotar el bitmap a las líneas
  // evita reservar dos pantallas de píxeles cuando ya se ha formado AS.
  const toContact = (path: ReturnType<typeof bindContact>, p: number) => {
    if (path === contact && p === travel) return bounds;
    contact = path;
    travel = p;
    progress = reveal = roundness = 1;
    extraOpacity = 0;
    let left = Infinity,
      top = Infinity,
      right = -Infinity,
      bottom = -Infinity;
    let charge = 0;
    routes.length = path.lines.length;
    for (let i = 0; i < path.lines.length; i++) {
      const route = (contactRoutes[i] ??= createContactRoute());
      routes[i] = route;
      charge += path.lines[i](p, p === 1 ? 0 : phaseAt(i), route.x, route.y);
      for (let j = 0; j <= contactSteps; j++) {
        left = Math.min(left, route.x[j]);
        top = Math.min(top, route.y[j]);
        right = Math.max(right, route.x[j]);
        bottom = Math.max(bottom, route.y[j]);
      }
    }
    const x = Math.floor(left);
    const y = Math.floor(top);
    width = Math.ceil(right) - x;
    height = Math.ceil(bottom) - y;
    bounds = { x, y, width, height, charge: charge / routes.length };
    for (const route of routes) {
      for (let j = 0; j <= contactSteps; j++) {
        route.x[j] -= x;
        route.y[j] -= y;
      }
      updateBoundaries(route);
    }
    // Actualizar antes de que el navegador estire el bitmap del cuadro anterior.
    repaint();
    return bounds;
  };

  function repaint() {
    if (request) cancelAnimationFrame(request);
    last = 0;
    paint(performance.now());
  }

  function paint(time: number) {
    request = 0;
    if (!ctx) return;
    const moving = travel > 0 && travel < 1;
    if (last && !moving) elapsed += Math.min(100, time - last) / 1000;
    last = time;
    const ratio = Math.min(devicePixelRatio, 2);
    const usedWidth = Math.round((width + 24) * ratio);
    const usedHeight = Math.round((height + 24) * ratio);
    const circle = themeCircle();
    // A 1× el coste de recorrer cuatro contextos supera el ahorro de píxeles.
    // Desde que las esquinas son rectangulares, el centro ya está vacío
    // aunque el marco siga creciendo. No redimensionar el lienzo oculto.
    const rectangle = ratio > 1 && progress === 1 && !contact && !roundness && !arriving && !circle;
    const strips = rectangle ? edges(usedWidth, usedHeight, ratio) : undefined;
    canvas.parentElement!.classList.toggle('perimeter', !!strips);
    if (!strips) {
      // Cada cambio de tamaño borra el contexto. Limpiar solo si se reutiliza.
      // Al detener el gesto las puntas siguen recorriendo las mismas curvas.
      // Reutilizar los límites hasta que cambien la geometría o la densidad.
      const morph = ratio > 1 && progress > 0 && progress < 1 && !circle && !contact && !arriving;
      const fixed = morph && surface?.ratio === ratio ? surface : undefined;
      const cropRibbon = morph && !fixed;
      if (cropRibbon && ribbon?.ratio !== ratio) {
        ribbon = ribbonBounds(routes, ratio);
        canvas.style.translate = `${(100 * ribbon.x) / ribbon.width}% ${(100 * ribbon.y) / ribbon.height}%`;
      } else if (!cropRibbon && canvas.style.translate) {
        canvas.style.removeProperty('translate');
        ribbon = undefined;
      }
      const crop = cropRibbon ? ribbon : undefined;
      const cw = fixed?.width ?? crop?.width ?? canvasExtent(width, ratio);
      const ch = fixed?.height ?? crop?.height ?? canvasExtent(height, ratio);
      const resizeWidth = canvas.width !== cw;
      const resizeHeight = canvas.height !== ch;
      if (resizeWidth) canvas.width = cw;
      if (resizeHeight) canvas.height = ch;
      // Durante la transformación solo cambian las curvas. Mantener la escala
      // física estable incluso cuando el marco crece una fracción de píxel.
      if (fixed) {
        if (resizeWidth || fixedRatio !== ratio) canvas.style.width = `${cw / ratio}px`;
        if (resizeHeight || fixedRatio !== ratio) canvas.style.height = `${ch / ratio}px`;
        fixedRatio = ratio;
      } else {
        if (resizeWidth || fixedRatio || drawnWidth !== usedWidth) {
          canvas.style.width = `${(100 * cw) / usedWidth}%`;
          drawnWidth = usedWidth;
        }
        if (resizeHeight || fixedRatio || drawnHeight !== usedHeight) {
          canvas.style.height = `${(100 * ch) / usedHeight}%`;
          drawnHeight = usedHeight;
        }
        fixedRatio = 0;
      }
      if (!resizeWidth && !resizeHeight) {
        ctx.resetTransform();
        ctx.clearRect(0, 0, cw, ch);
      }
      ctx.setTransform(
        ratio,
        0,
        0,
        ratio,
        12 * ratio - (crop?.x ?? 0),
        12 * ratio - (crop?.y ?? 0),
      );
    }
    const night = dark();
    // Pulso de 4 s, hasta un 12 % de grosor adicional al cerrar el círculo.
    const pulse = 0.06 * (1 - Math.cos((elapsed * Math.PI) / 2)) * reveal ** 8;
    const size = contact ? contact.size + (contact.targetSize - contact.size) * travel : width;
    const weight = Math.min(1, size / 350 + 0.18) * (1 + pulse);
    // La figura hereda --accent. Leerlo una sola vez al entrar en modo día.
    if (!night && !dayAccent) dayAccent = getComputedStyle(canvas).color;

    // Una vuelta en 10 s. Las tres primeras puntas mantienen 1/3 de vuelta
    // de separación. Las demás recorren la cinta a ritmos distintos.
    routes.forEach((route, i) => {
      const phase =
        arriving?.[i]?.phase ??
        (i < 3 ? (moving ? 0 : phaseAt(i)) : i * 0.382 - elapsed / (9 + i * 0.37));
      route.head = phase - Math.floor(phase);
      const span = arriving?.[i]?.span;
      route.lastBand = Infinity;
      if (span !== undefined && span < frameSpan) {
        // La unión casi siempre cae dentro de un tramo, no en su extremo.
        // Guardar el punto real antes de volver a situar el cursor en la punta.
        route.lastBand = span > 0 ? lastBand(route.head, span) : -1;
        locate(route, route.head + span);
        route.joint.x = route.px;
        route.joint.y = route.py;
        route.joint.cursor = route.cursor;
      }
      locate(route, route.head);
    });
    const drawTrails = (night: boolean, ctx: CanvasRenderingContext2D, edge = -1) => {
      const color = night ? '#9dbfff' : dayAccent;
      // Longitud visible como fracción de vuelta (0 a 1).
      const span = 0.76 + (frameSpan - 0.76) * progress;
      const bands = Math.ceil(divisions * span);
      const coreWidth = (1.9 - progress * 0.25) * weight;
      const haloWidth = 6 * weight;
      const haloAlpha = glowIntensity * (night ? 0.12 : 0.055);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'butt';
      ctx.strokeStyle = color;
      const draw = (start: number, end: number, opacity: number) => {
        // Al abrir una ficha las líneas aún están entrando desde el SVG.
        // Conservar el degradado completo sin pintar bandas vacías.
        let count = bands;
        if (arriving) {
          let last = -1;
          for (let i = start; i < end; i++) last = Math.max(last, routes[i].lastBand);
          count = Math.min(bands, last + 1);
        }
        // Agrupar la meseta de luz y promediar solo bandas contiguas de la
        // entrada. La pendiente máxima del degradado es 1,5 / 67 por banda.
        // Conservar todos los cortes de la unión al SVG, el retrato y Contacto.
        const batch = !arriving && !contact && !roundness;
        const solid = batch ? solidBands(progress, bands) : 1;
        const join = batch && progress > 0 && progress < 1;
        for (let first = 0; first < count;) {
          const last = Math.min(count, first === 0 ? solid : first + (batch ? 2 : 1));
          let ink = false;
          for (let i = start; i < end; i++) {
            const route = routes[i];
            const head = Math.floor(route.head * divisions);
            // La punta puede partir una banda. Recorrer las muestras desde su
            // posición exacta hasta el siguiente cambio de intensidad.
            if (join && simplifyRibbon) {
              if (!ink) ctx.beginPath();
              ink = true;
              const from = route.boundaries[(head + first) % divisions];
              const to = route.boundaries[(head + last) % divisions];
              const x = first ? from.x : route.px;
              const y = first ? from.y : route.py;
              const wrap = head + first < divisions && head + last >= divisions;
              ctx.moveTo(x, y);
              traceRibbon(
                ctx,
                route,
                first ? from.cursor : route.cursor,
                to.cursor + (wrap ? route.x.length - 1 : 0),
                x,
                y,
                to.x,
                to.y,
              );
              continue;
            }
            // Conservar los cortes del marco y del SVG.
            for (let b = first; b < last; b++) {
              if (b > route.lastBand) continue;
              const index = (head + b) % divisions;
              const from = route.boundaries[index];
              const to =
                b === route.lastBand ? route.joint : route.boundaries[(index + 1) % divisions];
              if (edge >= 0 && !touchesEdge(edge, width, height, from.x, from.y, to.x, to.y))
                continue;
              if (!ink) ctx.beginPath();
              ink = true;
              if (b === 0) ctx.moveTo(route.px, route.py);
              else if (!join || b === first) ctx.moveTo(from.x, from.y);
              // La punta y la unión con el selector pueden cortar una banda.
              if (!from.straight || b === 0 || b === route.lastBand) {
                const limit =
                  index === divisions - 1 && to.cursor === 1 ? route.x.length - 1 : to.cursor;
                for (let j = b === 0 ? route.cursor : from.cursor; j < limit; j++)
                  ctx.lineTo(route.x[j], route.y[j]);
              }
              ctx.lineTo(to.x, to.y);
            }
          }
          const middle = (first + last - 1) / 2;
          first = last;
          if (!ink) continue;
          const u = Math.max(0, (middle / bands - 0.45 * progress) / (1 - 0.45 * progress));
          const fade =
            progress === 1 ? frameIntensity(middle / divisions) : 1 - u * u * (3 - 2 * u);
          ctx.lineWidth = coreWidth;
          ctx.globalAlpha = fade * opacity;
          ctx.stroke();
          ctx.lineWidth = haloWidth;
          ctx.globalAlpha = fade * opacity * haloAlpha;
          ctx.stroke();
        }
      };
      draw(0, 3, 1);
      if (routes.length > 3) draw(3, routes.length, extraOpacity);
      routes.forEach((route, i) => {
        if (arriving && arriving[i]?.span <= 0) return;
        if (edge >= 0 && !touchesEdge(edge, width, height, route.px, route.py, route.px, route.py))
          return;
        const opacity = i < 3 ? 1 : extraOpacity;
        ctx.globalAlpha = opacity * glowIntensity * (night ? 1 : 0.4);
        const radius = 2.9 * weight;
        const halo = ctx.createRadialGradient(
          route.px,
          route.py,
          0,
          route.px,
          route.py,
          radius * 3.5,
        );
        halo.addColorStop(0, night ? '#79baffbb' : color);
        halo.addColorStop(1, night ? '#598bee00' : 'transparent');
        ctx.fillStyle = halo;
        ctx.fillRect(route.px - radius * 4, route.py - radius * 4, radius * 8, radius * 8);
        ctx.globalAlpha = opacity;
        ctx.fillStyle = night ? '#e2f3ff' : color;
        ctx.beginPath();
        ctx.arc(route.px, route.py, radius, 0, 2 * Math.PI);
        ctx.fill();
      });
    };

    // Incluir el halo a ambos lados de cada corte. El bitmap recorta en
    // coordenadas enteras, sin duplicar píxeles en las uniones.
    if (strips) {
      strips.forEach((strip, i) => {
        strip.clearRect(-12, -12, width + 25, height + 25);
        drawTrails(night, strip, i);
      });
    } else if (!circle) {
      drawTrails(night, ctx);
    } else {
      // Dibujar las dos paletas con una sola posición de las puntas. El lienzo
      // incluye 12 px de margen a cada lado para el resplandor.
      const box = canvas.getBoundingClientRect();
      const x = circle.x - box.left - 12;
      const y = circle.y - box.top - 12;
      const nearest = Math.hypot(Math.max(0, -x, x - width), Math.max(0, -y, y - height));
      const farthest = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
      if (circle.radius <= nearest) drawTrails(!night, ctx);
      else if (circle.radius >= farthest) drawTrails(night, ctx);
      else {
        const area = new Path2D();
        area.arc(x, y, circle.radius, 0, Math.PI * 2);
        ctx.save();
        ctx.clip(area);
        drawTrails(night, ctx);
        ctx.restore();
        area.rect(-12, -12, width + 24, height + 24);
        ctx.save();
        ctx.clip(area, 'evenodd');
        drawTrails(!night, ctx);
        ctx.restore();
      }
    }
    if (inView && !arriving && (!moving || circle)) request = requestAnimationFrame(paint);
  }
  const visible = (show: boolean) => {
    inView = show;
    if (show && !arriving && !request) request = requestAnimationFrame(paint);
    if (!show) {
      cancelAnimationFrame(request);
      request = last = 0;
    }
  };

  // Anime.js y el SVG comparten el fotograma de entrada. Al soltar el control,
  // conservar la fase exacta y continuar con el reloj normal del mismo lienzo.
  const follow = (lines?: FrameTrail[]) => {
    if (lines) {
      if (request) cancelAnimationFrame(request);
      arriving = lines;
      paint(performance.now());
    } else if (arriving) {
      phaseOffset = arriving[0].phase + (elapsed * 1000) / lapMs;
      arriving = undefined;
      visible(inView);
    }
  };
  visible(true);
  return { update, visible, follow, toContact };
}

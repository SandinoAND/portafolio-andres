import { framePoints, stillPaths } from './geometry';
import {
  canvasExtent,
  frameIntensity,
  frameSpan,
  lastBand,
  ribbonBounds,
  ribbonSurface,
  straightBand,
  traceRibbon,
} from './trails';

describe('Simplificación del dibujo entre dos divisiones', () => {
  const from = { x: 0, y: 0, cursor: 1 };
  const to = { x: 10, y: 0, cursor: 3 };

  it('acepta desviaciones subpíxel y conserva las curvas que superan el margen', () => {
    const x = Float32Array.of(0, 2, 8, 10);
    expect(straightBand(x, Float32Array.of(0, 0.09, -0.09, 0), from, to)).toBe(true);
    expect(straightBand(x, Float32Array.of(0, 0.11, 0, 0), from, to)).toBe(false);
  });

  it('protege los retrocesos, los extremos coincidentes y el cierre de la vuelta', () => {
    const y = new Float32Array(4);
    expect(straightBand(Float32Array.of(0, 8, 2, 10), y, from, to)).toBe(false);
    expect(straightBand(Float32Array.of(0, 2, 11, 10), y, from, to)).toBe(false);
    expect(straightBand(y, y, from, from)).toBe(false);
    expect(
      straightBand(
        Float32Array.of(0, 10, 5, 0),
        Float32Array.of(0, 0, 1, 0),
        { x: 10, y: 0, cursor: 2 },
        from,
      ),
    ).toBe(false);
  });
});

describe('Tramos de luz de la cinta', () => {
  const draw = (xs: number[], ys: number[], start: number, end: number) => {
    const points: number[][] = [];
    const ctx = { lineTo: (x: number, y: number) => points.push([x, y]) };
    const route = { x: Float32Array.from(xs), y: Float32Array.from(ys) };
    const last = end % (xs.length - 1);
    traceRibbon(ctx, route, start + 1, end, xs[start], ys[start], xs[last], ys[last]);
    return points;
  };

  it('respeta la tolerancia y conserva el extremo exacto del degradado', () => {
    const xs = [0, 1, 2, 3, 0];
    expect(draw(xs, [0, 0.07, 0, 0, 0], 0, 3)).toEqual([[3, 0]]);
    expect(draw(xs, [0, 0.08, 0, 0, 0], 0, 3)[0][0]).toBe(1);
  });

  it('conserva los cambios de sentido y los extremos coincidentes', () => {
    expect(draw([0, 5, 1, 4, 0], [0, 0, 0, 0, 0], 0, 3)).toEqual([
      [5, 0],
      [1, 0],
      [4, 0],
    ]);
    expect(draw([0, 5, 0], [0, 1, 0], 0, 2)).toEqual([
      [5, 1],
      [0, 0],
    ]);
  });

  it('cruza el cierre de la curva sin cortar la esquina ni repetir el origen', () => {
    expect(draw([0, 1, 1, 0, 0], [0, 0, 1, 1, 0], 3, 5)).toEqual([
      [0, 0],
      [1, 0],
    ]);
  });
});

describe('Tamaño del lienzo', () => {
  it('reserva ambos extremos de la transformación con margen para los halos', () => {
    const start = { width: 328.5, height: 204.25 };
    const end = { width: 298, height: 735.75 };
    for (const ratio of [1.25, 1.5, 2]) {
      const surface = ribbonSurface(start, end, 0.68, ratio)!;
      expect(surface.width).toBe(canvasExtent(start.width, ratio, 8));
      expect(surface.height).toBe(canvasExtent(204.25 + 531.5 * 0.68, ratio, 8));
      expect(surface.ratio).toBe(ratio);
    }
  });

  it('evita la reserva a 1× y cuando superaría los 4 MiB', () => {
    const small = { width: 240, height: 250 };
    const large = { width: 720, height: 1300 };
    expect(ribbonSurface(small, small, 0.68, 1)).toBeUndefined();
    expect(ribbonSurface(small, large, 0.68, 2)).toBeUndefined();
  });

  it('incluye los extremos interiores de cada estela y el halo al recortar la cinta', () => {
    const routes = [
      { x: Float32Array.of(80, 28.25, 76), y: Float32Array.of(20, 130, 42) },
      { x: Float32Array.of(45, 208.75, 99), y: Float32Array.of(101, 12.5, 62) },
    ];
    for (const ratio of [1.25, 1.5, 2]) {
      const { x, y, width, height } = ribbonBounds(routes, ratio);
      expect(x).toBe(Math.floor(28.25 * ratio));
      expect(y).toBe(Math.floor(12.5 * ratio));
      // El origen del dibujo ya incluye 12 px de margen.
      expect(x + width).toBeGreaterThanOrEqual((208.75 + 24) * ratio);
      expect(y + height).toBeGreaterThanOrEqual((130 + 24) * ratio);
      expect(width % 8).toBe(0);
      expect(height % 8).toBe(0);
      expect(width * height).toBeLessThan(canvasExtent(300, ratio) * canvasExtent(350, ratio));
    }
  });

  it('incluye el halo a la densidad de dibujo y limita el espacio sobrante', () => {
    for (const ratio of [1, 1.25, 1.5, 2]) {
      for (const size of [148, 321.75, 664, 1366]) {
        const spare = canvasExtent(size, ratio) - (size + 24) * ratio;
        expect(spare).toBeGreaterThanOrEqual(0);
        expect(spare).toBeLessThan(64);
      }
    }
  });

  it('reutiliza el bitmap al avanzar y retroceder entre medidas próximas', () => {
    const sizes = [280, 281, 296, 296.5, 296, 280];
    expect(sizes.map((size) => canvasExtent(size, 2))).toEqual([640, 640, 640, 704, 640, 640]);
  });
});

describe('Estelas de portada', () => {
  it('genera la ilustración fija con diez cintas o tres circuitos de la red', () => {
    expect(stillPaths(false)).toHaveLength(10);
    expect(stillPaths(true)).toHaveLength(3);
  });

  it('reutiliza los controles sin arrastrar coordenadas de otras escenas', () => {
    const controls: number[] = [];
    for (const i of [0, 2, 9, 1]) {
      for (const [t, circle, photo] of [
        [0, 0, 0],
        [0.35, 0, 0],
        [1, 0, 0],
        [1, 0.8, 0.3],
        [1, 1, 1],
        [0.35, 0, 0],
      ]) {
        const expected = framePoints(i, t, false, 390, 481, circle, photo);
        const actual = framePoints(i, t, false, 390, 481, circle, photo, controls);
        expect(actual).toBe(controls);
        expect(actual).toEqual(expected);
      }
    }
  });

  it('inicia diez recorridos cerrados y distintos', () => {
    const paths = Array.from({ length: 10 }, (_, i) => framePoints(i, 0, false, 445, 428));
    expect(new Set(paths.map((path) => path.join(','))).size).toBe(10);
    for (const path of paths) {
      expect(path.every(Number.isFinite)).toBe(true);
      expect(path.slice(-2)).toEqual(path.slice(0, 2));
    }
  });

  it('conserva tres márgenes iguales en los cuatro lados al ensancharse', () => {
    for (const [width, height] of [
      [343, 277],
      [906, 518],
    ]) {
      const paths = Array.from({ length: 10 }, (_, i) => framePoints(i, 1, false, width, height));
      expect(new Set(paths.map((path) => path.join(','))).size).toBe(3);
      for (const [i, inset] of [3, 9, 15].entries()) {
        const xs = paths[i].filter((_, index) => index % 2 === 0);
        const ys = paths[i].filter((_, index) => index % 2 === 1);
        expect([
          Math.min(...xs),
          Math.min(...ys),
          width - Math.max(...xs),
          height - Math.max(...ys),
        ]).toEqual([inset, inset, inset, inset]);
      }
    }
  });
});

describe('Marco del retrato', () => {
  it('mantiene diez contornos convexos y reversibles a mitad del recorrido', () => {
    const path = (index: number, t: number) => framePoints(index, 1, false, 420, 700, t);
    const middle = Array.from({ length: 10 }, (_, i) => path(i, 0.5));
    expect(new Set(middle.map((points) => points.join(','))).size).toBe(10);
    for (const [i, points] of middle.entries()) {
      expect(points.slice(-2)).toEqual(points.slice(0, 2));
      // Los cuatro lados mantienen su coordenada exterior sin formar una cintura.
      for (const start of [0, 12, 24, 36]) {
        const axis = start % 24 === 0 ? start + 1 : start;
        for (const delta of [2, 4, 6]) expect(points[axis + delta]).toBe(points[axis]);
      }
      expect(path(i, 0.8)).not.toEqual(points);
      expect(path(i, 0.5)).toEqual(points);
      expect(path(i, 0)).toEqual(framePoints(i, 1, false, 420, 700));
    }
  });

  it('mantiene las líneas en su lado y en orden al estrechar el marco', () => {
    for (const width of [237, 420]) {
      const centers = Array.from({ length: 10 }, (_, index) => {
        const path = framePoints(index, 1, false, width, 700, 0.5, 0);
        // Coordenada x a mitad de la curva cúbica del lado derecho.
        return (path[12] + 3 * path[14] + 3 * path[16] + path[18]) / 8;
      });
      expect(Math.min(...centers)).toBeGreaterThan(width / 2);
      expect(centers[0]).toBeGreaterThan(centers[1]);
      expect(centers[1]).toBeGreaterThan(centers[2]);
      expect(new Set(centers).size).toBe(10);
    }
  });

  it('expande los diez anillos sin invadir la foto y los reúne en tres radios', () => {
    const radii = Array.from({ length: 10 }, (_, i) => {
      let previous = 0;
      for (let step = 0; step <= 20; step++) {
        const reveal = step / 20;
        const points = framePoints(i, 1, false, 340, 340, 1, reveal);
        const radius = 170 - points[1];
        expect(radius).toBeGreaterThan(previous);
        expect(radius).toBeGreaterThan(145 * reveal);
        previous = radius;
      }
      return previous;
    });
    expect(new Set(radii)).toEqual(new Set([167, 161, 155]));
  });

  it('cierra los tres contornos en círculos concéntricos sin desplazar las puntas', () => {
    for (const [index, inset] of [3, 9, 15].entries()) {
      const path = framePoints(index, 1, false, 400, 400, 1);
      expect(path.slice(-2)).toEqual(path.slice(0, 2));
      for (let i = 0; i < path.length; i += 6) {
        expect(Math.hypot(path[i] - 200, path[i + 1] - 200)).toBeCloseTo(200 - inset);
      }
    }
  });
});

describe('Unión de las estelas con el selector', () => {
  it('mantiene fijo el extremo de la curva aunque la punta cruce una división', () => {
    // La unión cae entre las divisiones 39 y 40. Se llega desde ambos lados del origen.
    const joint = 39.4 / 128;
    for (const span of [0.001, 0.11, 0.23, 0.41, 0.72]) {
      const head = (1 + joint - span) % 1;
      expect((Math.floor(head * 128) + lastBand(head, span)) % 128).toBe(39);
    }
  });

  it('termina justo en el origen al entrar desde la fila móvil', () => {
    expect(lastBand(0.875, 0.125)).toBe(15);
  });

  it('apaga el conector con la misma intensidad que la cola del marco', () => {
    expect(frameIntensity(0)).toBe(1);
    expect(frameIntensity(0.7)).toBeGreaterThan(0);
    expect(frameIntensity(0.7)).toBeLessThan(1);
    expect(frameIntensity(frameSpan)).toBe(0);
    expect(frameIntensity(1)).toBe(0);
  });
});

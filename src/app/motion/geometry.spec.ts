import { framePoints } from './geometry';
import { frameIntensity, frameSpan, lastBand } from './trails';

describe('Estelas de portada', () => {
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

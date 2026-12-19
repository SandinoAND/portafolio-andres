import { framePoints } from './geometry';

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

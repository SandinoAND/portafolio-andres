import { sceneProgress } from './scenes';

describe('Transición entre secciones', () => {
  it('mantiene libre la columna de texto y centra la figura móvil', () => {
    expect(sceneProgress(0.5, 0.68, true).horizontal).toBeCloseTo(0.04);
    expect(sceneProgress(0.5, 0.68, false).horizontal).toBe(0.5);
  });
  it('completa el marco antes del fundido y permite invertir el scroll', () => {
    for (const columns of [true, false]) {
      expect(sceneProgress(1, 0.68, columns)).toEqual({ horizontal: 1, shape: 1, entry: 1 });
      expect(sceneProgress(0.84, 0.68, columns).entry).toBeCloseTo(0.5);
      expect(sceneProgress(0.68, 0.68, columns)).toMatchObject({ shape: 1, entry: 0 });
      expect(sceneProgress(0, 0.68, columns)).toEqual({ horizontal: 0, shape: 0, entry: 0 });
    }
  });
});

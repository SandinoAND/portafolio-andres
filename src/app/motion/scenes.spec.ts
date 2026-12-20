import { clearancePower, rowOffset, sceneProgress } from './scenes';

describe('Transición entre secciones', () => {
  it('mantiene libre la columna de texto y centra la figura móvil', () => {
    expect(sceneProgress(0.5, 0.68, true).horizontal).toBeCloseTo(0.04);
    expect(sceneProgress(0.5, 0.68, false).horizontal).toBe(0.5);
  });
  it('adelanta la vista sin cambiar el momento del marco', () => {
    for (const columns of [true, false]) {
      const at = (p: number) => sceneProgress(p, 0.68, columns);
      expect(at(0)).toEqual({ horizontal: 0, shape: 0, entry: 0 });
      expect(at(0.52).entry).toBe(0);
      expect(at(0.6).entry).toBeGreaterThan(0);
      expect(at(0.68).shape).toBe(1);
      expect(at(0.9).entry).toBe(1);
      expect(at(1)).toEqual({ horizontal: 1, shape: 1, entry: 1 });
    }
  });
  it('deja espacio para los botones al expandir el marco en una ventana baja', () => {
    const end = new DOMRect(30, 627, 1020, 478);
    const actions = new DOMRect(169, 452, 355, 49);
    const power = clearancePower(728, 167, end, actions);
    for (let i = 0; i <= 1000; i++) {
      const p = i / 1000;
      const { horizontal } = sceneProgress(p, 0.68, true);
      const x = end.left + (728 - end.left) * (1 - horizontal);
      const y = end.top + (167 - end.top) * (1 - p) ** power;
      expect(Math.max(x - actions.right, y - actions.bottom)).toBeGreaterThanOrEqual(19.99);
    }
    expect(clearancePower(728, 167, end, { right: 524, bottom: 350 })).toBe(1);
  });
  it('desliza la fila móvil desde la derecha al formarse el marco', () => {
    expect(rowOffset(0.5, 0.68)).toBe(1);
    expect(rowOffset(0.68, 0.68)).toBe(1);
    expect(rowOffset(0.815, 0.68)).toBeCloseTo(0.5);
    expect(rowOffset(0.95, 0.68)).toBe(0);
    expect(rowOffset(1, 0.68)).toBe(0);
  });
});

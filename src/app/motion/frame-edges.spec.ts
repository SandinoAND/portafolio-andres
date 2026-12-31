import { edgeBoxes, touchesEdge } from './frame-edges';
import { frameIntensity, solidBands } from './trails';

describe('Dibujo del marco', () => {
  it('comparte el corte con sus dos franjas y descarta los lados opuestos', () => {
    const touches = (edge: number) => touchesEdge(edge, 384, 734, 15, 31, 15, 49);
    expect([0, 1, 2, 3].map(touches)).toEqual([true, false, true, false]);
  });

  it('incluye únicamente las bandas de intensidad completa en la meseta', () => {
    expect(solidBands(0, 98)).toBe(1);
    expect(solidBands(0.5, 110)).toBe(25);
    const end = solidBands(1, 123);
    expect(frameIntensity((end - 1) / 128)).toBe(1);
    expect(frameIntensity(end / 128)).toBeLessThan(1);
  });

  it('corta las rectas en píxeles enteros sin huecos ni solapamientos', () => {
    for (const ratio of [1, 1.25, 1.5, 2]) {
      const [top, bottom, left, right] = edgeBoxes(811, 1517, ratio);
      expect(left.top).toBe(top.bottom);
      expect(right.top).toBe(top.bottom);
      expect(left.bottom).toBe(bottom.top);
      expect(right.bottom).toBe(bottom.top);
      expect(right.right).toBe(top.width);
      expect(bottom.bottom).toBe(1517);
      expect(top.height).toBeGreaterThan(49 * ratio);
      expect(Number.isInteger(left.height)).toBe(true);
      expect(left.right).toBeLessThan(right.left);
    }
    expect(edgeBoxes(100, 160, 2)).toEqual([]);
  });
});

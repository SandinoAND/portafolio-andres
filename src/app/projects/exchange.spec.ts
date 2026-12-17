import { cardPosition, clockwiseTarget } from './exchange';

describe('Carrusel de proyectos', () => {
  const cards = [0, 1, 2, 3];
  const positions = (progress: number) => cards.map((i) => cardPosition(i, progress, 0.08));

  it('lleva la última miniatura al escenario y completa la vuelta', () => {
    const orders = [
      [0, 3, 2, 1],
      [1, 0, 3, 2],
      [2, 1, 0, 3],
      [3, 2, 1, 0],
      [0, 3, 2, 1],
    ];
    orders.forEach(([active, ...rail], step) => {
      const poses = positions(step / 4);
      expect(poses[active].compact).toBe(0);
      rail.forEach((card, row) => {
        expect(poses[card]).toMatchObject({ compact: 1, row, x: 1 });
      });
    });
  });

  it('avanza en sentido horario desde cualquier tarjeta hasta cada miniatura', () => {
    for (const start of [0, 0.125, 0.25, 0.5, 0.75, 0.9, 1]) {
      for (const index of cards) {
        if (positions(start)[index].compact === 0) continue;
        const target = clockwiseTarget(index, start);
        expect(target).toBeGreaterThan(start);
        expect(target - start).toBeLessThan(1);
        expect(positions(target % 1)[index].compact).toBe(0);
      }
    }
  });

  for (const step of cards) {
    it(`mueve las cuatro tarjetas a la vez en el tramo ${step + 1}`, () => {
      const poses = positions((step + 0.5) / 4);
      const at = (slot: number) => poses[(step + 4 - slot) % 4];
      expect(at(0).compact).toBeCloseTo(0.5);
      expect(at(3).compact).toBeCloseTo(0.5);
      expect(at(0).turn).toBeCloseTo(-at(3).turn);
      expect(at(1).row).toBeCloseTo(0.5);
      expect(at(2).row).toBeCloseTo(1.5);
    });
  }
});

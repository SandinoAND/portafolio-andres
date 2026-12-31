import {
  glide,
  foldBox,
  foldMs,
  lineProgress,
  openingProgress,
  overlapMs,
  routeMs,
  stepMs,
  strokeWindow,
} from './exchange';
import { borderRoute, panelConnector } from './route';
import { lapMs } from '../motion/trails';

describe('Recorrido exterior del marco', () => {
  const panel = new DOMRect(0, 0, 800, 500);
  const column = Array.from({ length: 4 }, (_, i) => new DOMRect(850, i * 130, 150, 110));
  const row = Array.from({ length: 4 }, (_, i) => new DOMRect(i * 90, -140, 80, 100));

  it('escalona las salidas y llegadas dentro del tiempo de cruce', () => {
    for (const travel of [routeMs, routeMs + 2 * stepMs]) {
      const at = (ms: number) => [0, 1, 2].map((line) => lineProgress(ms, travel, line));
      expect(at(0)).toEqual([0, 0, 0]);
      const [first, second, third] = at(travel / 2);
      // Comprobar los desfases en ms aunque cambie la duración del recorrido.
      expect(first).toBeGreaterThan(second);
      expect(second).toBeGreaterThan(third);
      expect(at(95)[1]).toBe(0);
      expect(at(96)[1]).toBeGreaterThan(0);
      expect(at(210)[2]).toBe(0);
      expect(at(211)[2]).toBeGreaterThan(0);
      expect(at(travel - 1)[0]).toBe(1);
      expect(at(travel - 1)[2]).toBeLessThan(1);
      expect(at(travel)).toEqual([1, 1, 1]);
    }
  });

  it('abre con la primera línea mientras las demás siguen por el selector', () => {
    for (const travel of [routeMs, routeMs + 2 * stepMs]) {
      const at = (ms: number) => [0, 1, 2].map((line) => openingProgress(ms, travel, line));
      const last = travel - overlapMs;
      expect(at(last - 210)).toEqual([0, 0, 0]);
      expect(at(last - 209)[0]).toBeGreaterThan(0);
      expect(at(last - 209).slice(1)).toEqual([0, 0]);
      expect(at(last - 1)[1]).toBeGreaterThan(0);
      expect(at(last - 1)[2]).toBe(0);
      expect(at(last + 1)[2]).toBeGreaterThan(0);
      expect(at(travel + foldMs)).toEqual([1, 1, 1]);
    }
  });

  it('conserva la velocidad de entrada y llega al ritmo del lienzo sin saltos', () => {
    const duration = 800;
    const distance = 3700;
    const initial = 1.6;
    const perimeter = 2700;
    const at = (ms: number) => glide(ms / duration, duration, distance, initial, perimeter);
    expect(at(0)).toBe(0);
    expect(at(duration)).toBeCloseTo(distance);
    expect((at(0.01) - at(0)) / 0.01).toBeCloseTo(initial, 2);
    expect(at(duration) - at(duration - 1)).toBeCloseTo(perimeter / lapMs, 3);
    for (let ms = 1; ms <= duration; ms += 8) expect(at(ms)).toBeGreaterThan(at(ms - 1));
  });

  for (const cards of [column, row]) {
    it(`pliega y despliega en ${cards === row ? 'fila' : 'columna'} sin dimensiones negativas`, () => {
      for (const card of cards) {
        expect(foldBox(0, panel, card)).toEqual(panel);
        for (let i = 1; i <= 100; i++) {
          const box = foldBox(i / 100, panel, card);
          expect(box.width).toBeGreaterThan(0);
          expect(box.height).toBeGreaterThan(0);
        }
        const end = foldBox(1, panel, card);
        expect(end.x + end.width / 2).toBeCloseTo(card.x + card.width / 2);
        expect(end.y + end.height / 2).toBeCloseTo(card.y + card.height / 2);
      }
    });

    it('sale hacia el panel sin invertir la marcha ni cruzar las tres líneas', () => {
      const mobile = cards === row;
      for (let from = 0; from < cards.length; from++) {
        for (let to = 0; to < cards.length; to++) {
          if (from === to) continue;
          let previous = -Infinity;
          for (const lane of [-1, 0, 1]) {
            const route = borderRoute(cards, from, to, lane);
            const { segments, exit } = route;
            // Comparar el extremo de la última curva con el tramo recto de salida.
            const before = segments.at(-2)!.slice(-2).map(Number);
            if (mobile) expect(exit[1]).toBeGreaterThan(before[1]);
            else expect(exit[0]).toBeLessThan(before[0]);
            const position = exit[mobile ? 0 : 1];
            expect(position).toBeGreaterThan(previous);
            previous = position;
          }
        }
      }
    });

    it('recorre un lateral por cada tarjeta intermedia en ambos sentidos', () => {
      for (const [from, to] of [
        [0, 3],
        [3, 0],
        [0, 2],
        [1, 2],
        [1, 0],
      ]) {
        for (const lane of [-1, 0, 1]) {
          const route = borderRoute(cards, from, to, lane);
          const extra = Math.abs(to - from) - 1;
          expect(route.segments.filter((s) => s[0] === 'Q')).toHaveLength(8 + extra * 2);
          expect(strokeWindow(0, route).size).toBe(route.sourceLength);
          expect(strokeWindow(0.5, route).size).toBeLessThan(route.sourceLength * 0.7);
          const end = strokeWindow(1, route);
          expect(end.size - end.offset).toBeCloseTo(route.length);
          expect(end.size).toBeCloseTo(route.length - route.destinationStart);
          if (lane === 0) expect(end.size).toBeCloseTo(route.sourceLength);
        }
      }
    });
  }
  it('sitúa las puntas en la salida del selector y en los tres carriles del marco', () => {
    for (const cards of [row, column])
      for (const line of [0, 1, 2]) {
        const route = borderRoute(cards, 0, 3, line - 1);
        const path = panelConnector(route, panel, line);
        expect(path.at(route.length).x).toBeCloseTo(route.exit[0], 1);
        expect(path.at(route.length).y).toBeCloseTo(route.exit[1], 1);
        const pad = 18 - 6 * line;
        expect(path.at(path.length)).toEqual(
          cards === row ? { x: 16, y: -pad } : { x: panel.width + pad, y: 16 },
        );
      }
  });
});

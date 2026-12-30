import {
  bindContact,
  bridgeDistance,
  contactRoute,
  contactScrollProgress,
  contactSteps,
  contactTiming,
  contactWindow,
  monogramContour,
} from './contact-route';

describe('Recorrido de Contacto', () => {
  it('dibuja las tres líneas desde el primer avance sin consultar el SVG del navegador', () => {
    const { lines } = bindContact({
      columns: true,
      photo: new DOMRect(75, 20, 240, 240),
      logo: new DOMRect(820, 850, 180, 144),
      profileBottom: 560,
      copyTop: 760,
      left: 0,
      right: 1200,
    });
    const x = new Float32Array(contactSteps + 1);
    const y = new Float32Array(contactSteps + 1);
    for (const line of lines) {
      x.fill(NaN);
      y.fill(NaN);
      expect(line(0.5, 0, x, y)).toBe(0);
      expect(x.every(Number.isFinite) && y.every(Number.isFinite)).toBe(true);
      expect(x[0]).toBeGreaterThan(240);
      const mid = [x.slice(), y.slice()];
      expect(line(1, 0, x, y)).toBe(1);
      expect(x[0]).toBeCloseTo(820 - 75 + 14 * 4);
      line(0, 0, x, y);
      expect(x[0]).toBeCloseTo(120, 0);
      line(0.5, 0, x, y);
      expect([x, y]).toEqual(mid);
    }
  });

  it('calcula el primer avance sin eventos previos y permite volver al retrato', () => {
    const at = contactScrollProgress(1200, 2000.5, 420);
    expect(at(1520.2)).toBeCloseTo(0.4);
    expect(at(2000)).toBe(1);
    expect(at(2100)).toBe(1);
    expect(at(1360.1)).toBeCloseTo(0.2);
    expect(at(1200)).toBe(0);
    expect(at(0)).toBe(0);
  });

  it('enciende AS solo al tocar el contorno y conserva la luz al completar la vuelta', () => {
    for (const phase of [-1.3, 0, 0.5, 0.83]) {
      for (const lane of [-1, 0, 1]) {
        let previous = 0;
        for (let step = 0; step <= 100; step++) {
          const { charge, head } = contactWindow(step / 100, phase, 900, 1600, 720, lane);
          if (head <= 1600) expect(charge).toBe(0);
          else if (head >= 2320) expect(charge).toBe(1);
          else expect(charge).toBeCloseTo((head - 1600) / 720);
          expect(charge).toBeGreaterThanOrEqual(previous);
          previous = charge;
        }
        expect(previous).toBe(1);
      }
    }
  });

  it('retrasa la llegada en móvil sin invertir el scroll ni cambiar sus extremos', () => {
    expect(contactTiming(800, 420)(0.5)).toBe(0.5);
    for (const visibleAt of [800, 900, 980]) {
      const at = contactTiming(1000, visibleAt);
      expect(at(0)).toBe(0);
      expect(at(Math.min(0.91, visibleAt / 1000))).toBeCloseTo(0.7);
      expect(at(1)).toBe(1);
      for (let i = 1; i <= 100; i++) expect(at(i / 100)).toBeGreaterThan(at((i - 1) / 100));
    }
  });

  it('mantiene las tres puntas alineadas al entrar y salir de cada curva', () => {
    for (const columns of [true, false]) {
      const layout = {
        columns,
        photo: new DOMRect(75, 20, 240, 240),
        logo: columns ? new DOMRect(820, 850, 180, 144) : new DOMRect(139, 1580, 112, 89.6),
        profileBottom: columns ? 560 : 1020,
        copyTop: columns ? 760 : 1120,
        left: 0,
        right: columns ? 1200 : 390,
      };
      const axis = contactRoute(layout, 0).stops;
      for (const lane of [-1, 0, 1]) {
        const { stops, ring, bridge } = contactRoute(layout, lane);
        expect(
          [...ring, ...bridge].every((segment) => segment.slice(1).every(Number.isFinite)),
        ).toBe(true);
        stops.forEach((distance, i) => {
          if (i) expect(distance).toBeGreaterThan(stops[i - 1]);
          expect(bridgeDistance(axis, stops, axis[i] / axis[axis.length - 1])).toBeCloseTo(
            distance,
          );
        });
      }
    }
  });

  it('conserva la fase del lienzo al salir de la foto y al cerrar AS', () => {
    for (const phase of [-2.6, -0.23, 0, 0.5, 0.83]) {
      for (const lane of [-1, 0, 1]) {
        const at = (p: number) => contactWindow(p, phase, 900, 1600, 720, lane);
        const start = at(0);
        const end = at(1);
        const turns = (head: number) => head - Math.floor(head);
        expect(start.length).toBe(900);
        expect(end.length).toBe(720);
        expect(turns(0.5 - start.head / start.length)).toBeCloseTo(turns(phase));
        expect(turns((end.head - 1600) / end.length)).toBeCloseTo(turns(-phase));
        expect(at(0.0001).head).toBeCloseTo(start.head, 2);
        expect(at(0.9999).head).toBeCloseTo(end.head, 2);
      }
    }
  });

  it('cierra las tres paralelas en el vértice de A sin perder la concavidad de S', () => {
    for (const lane of [-1, 0, 1]) {
      const { path, y } = monogramContour(lane);
      expect(path.startsWith(`M14 ${y}`)).toBe(true);
      expect(path.endsWith(`14 ${y}`)).toBe(true);
      expect(path).not.toMatch(/NaN|Infinity/);
      expect(6.5 - (4 - y)).toBeGreaterThan(0);
    }
  });
});

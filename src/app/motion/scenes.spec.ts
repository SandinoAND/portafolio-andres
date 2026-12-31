import {
  clearancePower,
  contactCopyProgress,
  entryOffset,
  entryProgress,
  portraitProgress,
  profileProgress,
  rowOffset,
  sceneProgress,
} from './scenes';

describe('Entrada de Proyectos', () => {
  it('conserva la trayectoria al adelantar sticky incluso con anclas fraccionarias', () => {
    const start = 124;
    const distance = 393.90625;
    for (const y of [0, start, 300.5, 517.90625, 580, 300.5, 0]) {
      const pinned = Math.max(0, start - y);
      expect(pinned + entryOffset(y, start, distance)).toBe(Math.max(0, start + distance - y));
      expect(entryOffset(y, start, 0)).toBe(0);
    }
  });

  it('conserva el gesto subpíxel entre el inicio de la pista y el ancla', () => {
    expect(entryProgress(-10, 64, 832)).toBe(0);
    expect(entryProgress(64, 64, 832)).toBe(0);
    expect(entryProgress(448.25, 64, 832)).toBeGreaterThan(0.5);
    expect(entryProgress(448.75, 64, 832)).toBeLessThan(entryProgress(449, 64, 832));
    expect(entryProgress(831.5, 64, 832)).toBeLessThan(1);
    expect(entryProgress(832, 64, 832)).toBe(1);
    expect(entryProgress(1200, 64, 832)).toBe(1);
  });

  it('reproduce la misma posición al invertir el recorrido o saltar de sección', () => {
    const positions = [0, 100, 300, 800, 100, 0];
    expect(positions.map((y) => entryProgress(y, 0, 300))).toEqual([
      0, 0.333333, 1, 1, 0.333333, 0,
    ]);
  });
});

describe('Entrada de Contacto', () => {
  it('escalona los cuatro bloques y completa la entrada al llegar al ancla', () => {
    const tops = [0.1, 0.2, 0.5, 0.95];
    const blocks = (p: number) => tops.map((top, i) => contactCopyProgress(p, i, top));
    expect(blocks(0)).toEqual([0, 0, 0, 0]);
    expect(blocks(0.4)[0]).toBe(1);
    expect(blocks(0.4)[1]).toBeGreaterThan(blocks(0.4)[2]);
    expect(blocks(0.4).slice(2)).toEqual([0, 0]);
    expect(blocks(1)).toEqual([1, 1, 1, 1]);
    expect(blocks(0.9)[3]).toBeLessThan(1);
    expect(blocks(0.9)[3]).toBeGreaterThan(0);
  });
});

describe('Contenido de Sobre mí', () => {
  it('presenta biografía, formación y experiencia en orden y permite retroceder', () => {
    const blocks = (p: number) => [0.1, 0.3, 0.7].map((top, i) => profileProgress(p, i, top));
    expect(blocks(0)).toEqual([0, 0, 0]);
    expect(blocks(0.45)[0]).toBeGreaterThan(0);
    expect(blocks(0.45).slice(1)).toEqual([0, 0]);
    expect(blocks(0.65)[1]).toBeGreaterThan(0);
    expect(blocks(0.65)[2]).toBe(0);
    expect(blocks(1)).toEqual([1, 1, 1]);
    expect(blocks(0.85)[2]).toBeLessThan(1);
    expect(blocks(0.85)[2]).toBeGreaterThan(0);
  });

  it('espera a que la experiencia llegue a la pantalla en un perfil alto', () => {
    expect(profileProgress(1, 2, 1.3)).toBe(0);
    expect(profileProgress(1.4, 2, 1.3)).toBeGreaterThan(0);
    expect(profileProgress(1.6, 2, 1.3)).toBe(1);
  });
});

describe('Transición entre secciones', () => {
  it('cierra el marco antes en móvil y conserva ambos extremos', () => {
    for (const columns of [false, true]) {
      expect(portraitProgress(0, columns)).toEqual({ circle: 0, card: 1, photo: 0 });
      expect(portraitProgress(1, columns)).toEqual({ circle: 1, card: 0, photo: 1 });
    }
    expect(portraitProgress(0.38, false).circle).toBe(1);
    expect(portraitProgress(0.38, true).circle).toBeLessThan(1);
    expect(portraitProgress(0.245, true).circle).toBeCloseTo(0.5);
  });

  it('cruza la ficha y el retrato sin dejar un marco vacío al invertir el recorrido', () => {
    for (const columns of [false, true]) {
      const travel = columns ? 0.98 : 0.76;
      const at = (t: number) => portraitProgress(t * travel, columns);
      expect(at(0.25).card).toBeGreaterThan(0);
      expect(at(0.25).card).toBeLessThan(1);
      expect(at(0.25).photo).toBeGreaterThan(0);
      expect(at(0.5).circle).toBe(1);
      expect(at(0.5).photo).toBeGreaterThan(0.55);
      for (let step = 100; step > 0; step--) {
        const current = at(step / 100);
        const previous = at((step - 1) / 100);
        expect(current.card).toBeLessThanOrEqual(previous.card);
        expect(current.photo).toBeGreaterThanOrEqual(previous.photo);
        expect(current.card + current.photo).toBeGreaterThan(0.4);
      }
    }
  });

  it('mantiene el crecimiento de la foto y los anillos hasta el ancla de Sobre mí', () => {
    for (const columns of [false, true]) {
      const size = (p: number) => portraitProgress(p, columns).photo;
      for (let step = 5; step < 10; step++) {
        expect(size((step + 1) / 10) - size(step / 10)).toBeGreaterThan(0.06);
      }
      expect(size(1)).toBe(1);
      expect(size(1.1)).toBe(1);
    }
  });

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
    let previous = 1;
    for (let i = 1; i <= 100; i++) {
      const offset = rowOffset(0.68 + (0.27 * i) / 100, 0.68);
      expect(previous - offset).toBeLessThanOrEqual(0.012501);
      expect(offset).toBeLessThanOrEqual(previous);
      previous = offset;
    }
    expect(rowOffset(0.5, 0.68)).toBe(1);
    expect(rowOffset(0.68, 0.68)).toBe(1);
    expect(rowOffset(0.815, 0.68)).toBeCloseTo(0.5);
    expect(rowOffset(0.95, 0.68)).toBe(0);
    expect(rowOffset(1, 0.68)).toBe(0);
  });
});

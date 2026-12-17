/** Posición de una tarjeta en una vuelta completa del carrusel.
 * @param index Índice en el HTML, de 0 a 3.
 * @param progress Progreso del scroll entre 0 y 1.
 * @param pause Fracción de reposo a cada extremo de un tramo (0 a 0.2).
 */
export function cardPosition(index: number, progress: number, pause: number) {
  const position = progress * 4;
  const step = Math.min(3, Math.floor(position));
  const fraction = Math.max(0, Math.min(1, (position - step - pause) / (1 - 2 * pause)));
  // Cada paso desplaza la fila inferior al escenario y la principal a la primera fila.
  const slot = (step + 4 - index) % 4;
  if (slot === 1 || slot === 2) {
    // El carril arranca y frena suavemente para dejar libres los extremos.
    const shift = fraction ** 3 / (fraction ** 3 + (1 - fraction) ** 3);
    return { compact: 1, x: 1, row: slot - 1 + shift, arc: 0, turn: 0 };
  }

  // La saliente sigue el borde superior y la entrante el inferior.
  // Ambas se estrechan en el centro sin perder el vínculo con el scroll.
  const incoming = slot === 3;
  const compact = incoming ? 1 - fraction : fraction;
  const arc = compact === 1 ? 0 : Math.sin(Math.PI * compact);
  return {
    compact,
    x: compact ** 2 * (3 - 2 * compact),
    row: incoming ? 2 : 0,
    arc,
    turn: incoming ? -arc : arc,
  };
}

/** Devuelve la próxima posición horaria, incluso si cruza el final de la vuelta.
 * @param index Índice en orden de aparición, de 0 a 3.
 * @param progress Progreso actual de la pista entre 0 y 1.
 */
export function clockwiseTarget(index: number, progress: number) {
  const target = index / 4;
  return target > progress ? target : target + 1;
}

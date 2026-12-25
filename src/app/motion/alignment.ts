/** Altura en px que la navegación reserva para las anclas del documento. */
export function menuInset() {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
}

// Fracción recorrida de la ventana útil (0 a 1). Dejar libre la primera mitad
// permite detenerse en la curva o volver al proyecto sin activar el encuadre.
const alignmentPoint = 0.64;

/**
 * Completa una entrada con rueda usando el mismo destino que el enlace del menú.
 * Anime.js sigue el scroll real, incluido el último tramo suave del navegador.
 * El teclado, el tacto y la navegación por anclas conservan su comportamiento.
 */
export function alignOnEntry(projects: HTMLElement, about: HTMLElement, motion: MediaQueryList) {
  let armed = true;
  let lastWheel = -Infinity;
  let previous = scrollY;
  const reset = () => {
    // Volver al comienzo del tramo habilita una nueva entrada.
    const top = about.getBoundingClientRect().top;
    if (!armed && scrollY < previous && top >= innerHeight - 1) armed = true;
    // La navegación directa también cuenta como entrada.
    if (armed && top <= menuInset() + 1) armed = false;
    previous = scrollY;
  };
  const wheel = (event: WheelEvent) => {
    if (event.ctrlKey || event.defaultPrevented || Math.abs(event.deltaX) > Math.abs(event.deltaY))
      return;
    if (event.deltaY <= 0) {
      lastWheel = -Infinity;
      return;
    }
    if (!armed) {
      // Agrupar únicamente la inercia del mismo giro (pausa entre eventos en ms).
      if (event.timeStamp - lastWheel < 120) {
        if (event.cancelable) event.preventDefault();
        lastWheel = event.timeStamp;
      }
      return;
    }
    const inset = menuInset();
    if (projects.getBoundingClientRect().top > inset + 1) return;
    const panel = event.target instanceof Element && event.target.closest('app-more-projects');
    if (panel && panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1) return;

    const remaining = about.getBoundingClientRect().top - inset;
    const available = innerHeight - inset;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? available : 1;
    if (remaining <= 1 || remaining - event.deltaY * unit > available * (1 - alignmentPoint))
      return;
    if (event.cancelable) event.preventDefault();
    armed = false;
    lastWheel = event.timeStamp;
    about.scrollIntoView({ block: 'start', behavior: motion.matches ? 'smooth' : 'instant' });
  };
  reset();
  window.addEventListener('wheel', wheel, { passive: false });
  window.addEventListener('scroll', reset);
  return () => {
    window.removeEventListener('wheel', wheel);
    window.removeEventListener('scroll', reset);
  };
}

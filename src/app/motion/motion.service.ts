import { inject, Injectable } from '@angular/core';
import { animate, onScroll } from 'animejs';
import { Preferences } from '../preferences';
import { alignOnEntry, menuInset } from './alignment';
import { neuralMesh } from './neural';
import { framePoints, portraitFold } from './geometry';
import { createTrails } from './trails';
import {
  clearancePower,
  portraitProgress,
  type MotionDestination,
  rowOffset,
  sceneProgress,
  type MotionOrigin,
  type MotionTarget,
  type MotionLayer,
} from './scenes';

/** Coordina la geometría del lienzo, las preferencias y el recorrido entre las tres secciones. */
@Injectable({ providedIn: 'root' })
export class MotionService {
  private readonly preferences = inject(Preferences);
  // La red queda disponible solo como variante de comparación.
  readonly mesh =
    new URLSearchParams(location.search).get('figura') === 'red' ? neuralMesh() : null;
  // Con movimiento reducido, la misma cinta se presenta como una ilustración fija.
  readonly still = Array.from({ length: 10 }, (_, i) => {
    const [x, y, ...points] = framePoints(i, 0, !!this.mesh, 500, 500);
    return `M${x} ${y} C${points.join(' ')}`;
  });

  /** Conecta una transición y devuelve la función que libera observadores y animaciones. */
  connect(
    { track, origin, actions }: ReturnType<MotionOrigin['motionOrigin']>,
    {
      section,
      stage,
      content,
      setEntryProgress,
      bindFrame,
    }: ReturnType<MotionTarget['motionTarget']>,
    { about, portrait }: ReturnType<MotionDestination['motionDestination']>,
    { layer, frame }: MotionLayer,
  ) {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const columns = window.matchMedia('(min-width: 46.01rem)');
    const inset = -parseFloat(getComputedStyle(frame).left);
    const padding = 2 * inset;
    const background = frame.querySelector<SVGElement>('.mesh');
    const reveal = parseFloat(getComputedStyle(track).getPropertyValue('--reveal'));
    let start: DOMRect;
    let end: DOMRect;
    let destination: DOMRect;
    let lift = 0;
    let available = 0;
    let panelBottom = 0;
    let lead = 0;
    const margin = 8; // Margen vertical en px para el brillo de las puntas.
    let portraitScroll: ReturnType<typeof onScroll> | undefined;
    const buttons = Array.from(actions.children);
    let maxClearance = 0;
    let maxMove = 0;
    let descent = 1;
    let render: (() => void) | undefined;
    let scroll: ReturnType<typeof onScroll> | undefined;
    let stop: (() => void) | undefined;

    const measure = () => {
      start = origin.getBoundingClientRect();
      const bounds = section.getBoundingClientRect();
      const textEdge = bounds.left + bounds.width / 2 + 16;
      const parent = layer.offsetParent?.getBoundingClientRect();
      if (!parent) return;
      const box = stage.getBoundingClientRect();
      const height = box.height;
      // offsetTop redondea a píxeles enteros y puede separar el SVG del lienzo.
      const top = box.top - stage.offsetParent!.getBoundingClientRect().top - inset;
      // La capa acompaña a la sección en el flujo normal.
      layer.style.top = `${bounds.top - parent.top}px`;
      layer.style.height = `${bounds.height}px`;

      end = new DOMRect(box.left - inset, bounds.top + top, box.width + padding, height + padding);
      // Al terminar la pausa sticky, el pie de .hold coincide con el inicio
      // de Sobre mí. Medir desde ahí evita incorporar el scroll actual.
      const photo = portrait.getBoundingClientRect();
      const holdHeight = frame.offsetParent!.getBoundingClientRect().height;
      destination = new DOMRect(
        photo.left - end.left,
        holdHeight + photo.top - about.getBoundingClientRect().top - top,
        photo.width,
        photo.height,
      );
      // Adelantar el centro hasta un 34 % de la altura útil para que el
      // primer anillo sea visible incluso antes del encuadre automático.
      available = window.innerHeight - menuInset();
      panelBottom = holdHeight - top;
      // Si la ficha es alta, empezar a recogerla cuando alcance la barra.
      // Así no salta de tamaño al entrar Sobre mí en la ventana.
      lead = Math.max(0, panelBottom - available + margin);
      lift = Math.min(
        available * 0.34,
        photo.top - about.getBoundingClientRect().top + photo.height / 2,
      );
      maxClearance = columns.matches ? Math.max(0, start.right - end.right) : 0;
      maxMove = Math.min(maxClearance, Math.max(0, start.left - textEdge));
      const rects = buttons.map((button) => button.getBoundingClientRect());
      descent = columns.matches
        ? clearancePower(start.left - maxMove, start.top, end, {
            right: Math.max(...rects.map((rect) => rect.right)),
            bottom: Math.max(...rects.map((rect) => rect.bottom)),
          })
        : 1;
      frame.style.left = `${end.left - parent.left}px`;
      frame.style.top = `${top}px`;
      frame.style.width = `${end.width}px`;
      frame.style.height = `${end.height}px`;
      render?.();
      scroll?.refresh();
      portraitScroll?.refresh();
    };

    const update = () => {
      stop?.();
      stop = undefined;
      if (!motion.matches) {
        setEntryProgress(1);
        measure();
        return;
      }
      section.classList.add('entering');
      track.classList.add('moving');
      setEntryProgress(0);
      const state = { progress: 0, exit: 0 };
      const trails = createTrails(
        frame.querySelector('canvas')!,
        !!this.mesh,
        this.preferences.dark,
        this.preferences.themeCircle,
      );
      if (trails) {
        frame.classList.add('drawing');
        portrait.classList.add('animated');
      }

      // Durante la selección, el rectángulo se expresa en píxeles relativos al panel.
      bindFrame((box, opacity = 1, lines) => {
        // Ceder las tres líneas al trazado exterior durante el cruce del selector.
        if (state.exit > 0) return;
        frame.style.opacity = String(opacity);
        if (!box || section.inert) {
          trails?.follow();
          render?.();
          return;
        }
        frame.style.transform = `translate(${box.x}px, ${box.y}px)`;
        frame.style.width = `${box.width + padding}px`;
        frame.style.height = `${box.height + padding}px`;
        trails?.update(box.width + padding, box.height + padding, 1);
        trails?.follow(lines);
      });

      render = () => {
        const p = state.exit > 0 ? 1 : state.progress;
        const distance = state.exit * (available + lead) - lead;
        const { circle, card, photo } = portraitProgress(distance / available, columns.matches);
        const { horizontal, shape: t, entry } = sceneProgress(p, reveal, columns.matches);
        if (background) background.style.opacity = String(1 - t);
        // Reservar el carril antes de que las miniaturas alcancen la figura
        // (32 % del recorrido). En pantallas estrechas proteger también el texto.
        const shift = Math.min(1, p / 0.32);
        const clearance = maxClearance * shift * shift * (3 - 2 * shift);
        const move = Math.min(clearance, maxMove);
        const width = (start.width - clearance + move) * (1 - horizontal) + end.width * horizontal;
        const height = start.height + (end.height - start.height) * p;
        const x = (start.x - end.x - move) * (1 - horizontal);
        const y = (start.y - end.y) * (1 - p) ** descent;
        // Contraer ambas dimensiones a la vez. La altura nunca incluye
        // la distancia entre las secciones, solo el tamaño del contorno.
        const reach = 1 - (1 - circle) ** 2;
        const w = width + (destination.width - width) * reach;
        const h =
          state.exit > 0
            ? Math.min(
                available - 2 * margin - Math.min(0, distance),
                height + (destination.height - height) * reach,
              )
            : height;
        section.classList.toggle('leaving', circle > 0);
        if (circle > 0) {
          trails?.follow();
          frame.style.opacity = '1';
        }
        trails?.update(w, h, t, circle, photo);
        const frameX = x + destination.x * reach;
        // Expresar la ventana útil en coordenadas del marco. El menú y
        // el borde inferior dejan 8 px de margen para las puntas luminosas.
        const bottom = panelBottom + distance;
        const targetY = destination.y * circle - lift * circle * (1 - photo);
        const frameY =
          state.exit > 0
            ? Math.max(bottom - available + margin, Math.min(targetY, bottom - h - margin))
            : y;
        const offset = frameY - destination.y * circle;
        frame.style.transform = `translate(${frameX}px, ${frameY}px)`;
        frame.style.width = `${w}px`;
        frame.style.height = `${h}px`;
        // El contenido entra dentro del mismo contorno y queda a escala real al terminar.
        section.style.setProperty('--entry', String(entry * card));
        // El radio se mide desde el centro de la foto. El borde interior del
        // lienzo deja libre el mismo espacio que en el círculo terminado.
        portrait.style.setProperty('--photo-offset', `${offset}px`);
        portrait.style.setProperty('--photo-radius', `${50 * photo}%`);
        // Recuperar pronto el brillo sin cambiar el radio ni el ritmo del recorte.
        portrait.style.setProperty('--photo-brightness', String(1 - (1 - photo) ** 3));
        // Evitar que el teclado alcance enlaces de la ficha ya invisible.
        stage.inert = card === 0;
        // En móvil la fila sigue el borde superior una vez formado el marco.
        if (!columns.matches)
          section.style.setProperty('--row-x', `${100 * rowOffset(p, reveal)}vw`);
        section.style.setProperty('--row-offset', `${Math.min(0, y)}px`);
        // La ficha sigue el centro y la escala del marco en los dos tramos.
        // Reservar las esquinas al redondearse el contorno.
        const scale =
          (1 - portraitFold(circle)) *
          (1 - 0.4 * circle) *
          Math.min((w - padding) / (end.width - padding), (h - padding) / (end.height - padding));
        const left = frameX + (w - padding - (end.width - padding) * scale) / 2;
        const top = frameY + (h - padding - (end.height - padding) * scale) / 2;
        content.style.transform =
          p >= 1 && state.exit === 0 ? '' : `translate(${left}px, ${top}px) scale(${scale})`;

        // Habilitar los controles cuando el marco ya está cerca del panel.
        section.inert = p < 0.95;
        setEntryProgress(p);
      };

      measure();
      // Desde el borde superior de la portada hasta centrar la primera vista.
      scroll = onScroll({ target: track, enter: 'start start', leave: 'end end', sync: true });
      const animation = animate(state, {
        progress: [0, 1],
        ease: 'linear',
        autoplay: scroll,
        onRender: render,
      });
      // El borde superior de Sobre mí recorre la ventana sin capturar gestos.
      portraitScroll = onScroll({
        target: about,
        enter: () => `${window.innerHeight + lead}px start`,
        leave: () => `${menuInset()}px start`,
        sync: true,
      });
      const exitAnimation = animate(state, {
        exit: [0, 1],
        ease: 'linear',
        autoplay: portraitScroll,
        onRender: render,
      });
      // Pausar los bucles cuando el marco deja de estar visible.
      const visibility = window.IntersectionObserver
        ? new IntersectionObserver(([entry]) => {
            trails?.visible(entry.isIntersecting);
          })
        : undefined;
      visibility?.observe(frame);

      stop = () => {
        visibility?.disconnect();
        trails?.visible(false);
        frame.classList.remove('drawing');
        background?.style.removeProperty('opacity');
        render = undefined;
        portrait.classList.remove('animated');
        portrait.style.removeProperty('--photo-offset');
        portrait.style.removeProperty('--photo-radius');
        portrait.style.removeProperty('--photo-brightness');
        stage.inert = false;
        portraitScroll?.revert();
        portraitScroll = undefined;
        exitAnimation.revert();
        scroll?.revert();
        scroll = undefined;
        animation.revert();
        track.classList.remove('moving');
        section.classList.remove('entering', 'leaving');
        section.style.removeProperty('--row-x');
        section.style.removeProperty('--row-offset');
        section.style.removeProperty('--entry');
        content.style.removeProperty('transform');
        section.inert = false;
        bindFrame();
        frame.removeAttribute('style');
      };
    };
    update();
    const disconnectAlignment = alignOnEntry(section, about, motion);
    motion.addEventListener('change', update);
    const resize = new ResizeObserver(measure);
    for (const box of [track, origin, actions, ...buttons, stage, section, about, portrait])
      resize.observe(box);
    return () => {
      disconnectAlignment();
      resize.disconnect();
      motion.removeEventListener('change', update);
      stop?.();
    };
  }
}

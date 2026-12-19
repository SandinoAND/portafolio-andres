import { inject, Injectable } from '@angular/core';
import { animate, onScroll } from 'animejs';
import { Preferences } from '../preferences';
import { neuralMesh } from './neural';
import { framePoints } from './geometry';
import { createTrails } from './trails';
import { sceneProgress, type MotionOrigin, type MotionTarget, type MotionLayer } from './scenes';

/** Coordina la geometría del lienzo, las preferencias y el recorrido entre dos secciones. */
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
    { track, origin }: ReturnType<MotionOrigin['motionOrigin']>,
    {
      section,
      stage,
      content,
      height: targetHeight,
      pinned,
    }: ReturnType<MotionTarget['motionTarget']>,
    { layer, anchor, frame }: MotionLayer,
  ) {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const columns = window.matchMedia('(min-width: 46.01rem)');
    const inset = -parseFloat(getComputedStyle(frame).left);
    const padding = 2 * inset;
    const background = frame.querySelector<SVGElement>('.mesh');
    const reveal = parseFloat(getComputedStyle(track).getPropertyValue('--reveal'));
    let start: DOMRect;
    let end: DOMRect;
    let render: (() => void) | undefined;
    let scroll: ReturnType<typeof onScroll> | undefined;
    let stop: (() => void) | undefined;

    const measure = () => {
      start = origin.getBoundingClientRect();
      const bounds = section.getBoundingClientRect();
      const parent = layer.offsetParent?.getBoundingClientRect();
      if (!parent) return;
      const box = stage.getBoundingClientRect();
      const fixed = pinned();
      const height = targetHeight();
      const top = stage.offsetTop - inset;
      // El navegador mantiene la capa y el escenario fijos durante el mismo tramo.
      layer.style.top = `${bounds.top - parent.top}px`;
      layer.style.height = `${bounds.height}px`;
      anchor.classList.toggle('pinned', fixed);

      end = new DOMRect(box.left - inset, bounds.top + top, box.width + padding, height + padding);
      frame.style.left = `${end.left - parent.left}px`;
      frame.style.top = `${top}px`;
      frame.style.width = `${end.width}px`;
      frame.style.height = `${end.height}px`;
      render?.();
      scroll?.refresh();
    };

    const update = () => {
      stop?.();
      stop = undefined;
      if (!motion.matches) {
        measure();
        return;
      }
      section.classList.add('entering');
      track.classList.add('moving');
      const state = { progress: 0 };
      const trails = createTrails(
        frame.querySelector('canvas')!,
        !!this.mesh,
        this.preferences.dark,
        this.preferences.themeCircle,
      );
      if (trails) frame.classList.add('drawing');

      render = () => {
        const p = state.progress;
        const { horizontal, shape: t, entry } = sceneProgress(p, reveal, columns.matches);
        if (background) background.style.opacity = String(1 - t);
        const width = start.width + (end.width - start.width) * horizontal;
        const height = start.height + (end.height - start.height) * p;
        const x = (start.x - end.x) * (1 - horizontal);
        const y = (start.y - end.y) * (1 - p);
        trails?.update(width, height, t);
        frame.style.transform = `translate(${x}px, ${y}px)`;
        frame.style.width = `${width}px`;
        frame.style.height = `${height}px`;
        // El contenido entra dentro del mismo contorno y queda a escala real al fijarse.
        section.style.setProperty('--entry', String(entry));
        const scale = Math.min(
          (width - padding) / (end.width - padding),
          (height - padding) / (end.height - padding),
        );
        const left = x + (width - padding - (end.width - padding) * scale) / 2;
        const top = y + (height - padding - (end.height - padding) * scale) / 2;
        content.style.transform = p >= 1 ? '' : `translate(${left}px, ${top}px) scale(${scale})`;
        content.inert = entry < 0.9;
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
        scroll?.revert();
        scroll = undefined;
        animation.revert();
        track.classList.remove('moving');
        section.classList.remove('entering');
        section.style.removeProperty('--entry');
        content.style.removeProperty('transform');
        content.inert = false;
        frame.removeAttribute('style');
      };
    };
    update();
    motion.addEventListener('change', update);
    const resize = new ResizeObserver(measure);
    for (const box of [track, origin, stage, section]) resize.observe(box);
    return () => {
      resize.disconnect();
      motion.removeEventListener('change', update);
      stop?.();
    };
  }
}

import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { animate, onScroll } from 'animejs';
import { Preferences } from '../preferences';
import { neuralMesh } from './neural';
import { framePoints } from './outline';
import { createTrails } from './trails';
import { Projects } from '../projects/projects';
import { contact } from '../portfolio';

/**
 * Une la portada y el carrusel de proyectos. Anime.js mueve el marco
 * entre dos cajas de referencia. El lienzo anima las estelas y el SVG ofrece el marco estático.
 */
@Component({
  selector: 'app-cover',
  imports: [Projects],
  templateUrl: './cover.html',
  styleUrls: ['./cover.css', './outline.css'],
})
export class Cover {
  // La red queda disponible solo como variante de comparación.
  protected readonly mesh =
    new URLSearchParams(location.search).get('figura') === 'red' ? neuralMesh() : null;
  // Con movimiento reducido, la misma cinta se presenta como una ilustración fija.
  protected readonly still = Array.from({ length: 10 }, (_, i) => {
    const [x, y, ...points] = framePoints(i, 0, !!this.mesh, 500, 500);
    return `M${x} ${y} C${points.join(' ')}`;
  });
  protected readonly whatsapp = contact.whatsapp;
  private readonly preferences = inject(Preferences);
  protected readonly text = this.preferences.text;
  protected readonly alternateIntro = this.preferences.alternateIntro;
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly origin = viewChild.required<ElementRef<HTMLElement>>('origin');
  private readonly projects = viewChild.required(Projects);
  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (!window.matchMedia || !window.ResizeObserver) return;
      const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
      let reset: (() => void) | undefined;
      const update = () => {
        reset?.();
        reset = motion.matches ? this.connectFrame() : undefined;
      };
      update();
      motion.addEventListener('change', update);
      destroyRef.onDestroy(() => {
        motion.removeEventListener('change', update);
        reset?.();
      });
    });
  }

  private connectFrame() {
    const track = this.track().nativeElement;
    const origin = this.origin().nativeElement;
    const stage = this.projects().stage().nativeElement;
    const section = stage.closest('section')!;
    const cards = stage.querySelector<HTMLElement>('.cards')!;
    const first = cards.firstElementChild as HTMLElement;
    const frame = this.frame().nativeElement;
    section.classList.add('entering');
    track.classList.add('moving');
    const inset = -parseFloat(getComputedStyle(frame).left);
    const padding = 2 * inset;
    const state = { progress: 0 };
    const background = frame.querySelector<SVGElement>('.mesh');
    const trails = createTrails(
      frame.querySelector('canvas')!,
      !!this.mesh,
      this.preferences.dark,
      this.preferences.themeCircle,
    );
    if (trails) frame.classList.add('drawing');
    const reveal = parseFloat(getComputedStyle(track).getPropertyValue('--reveal'));
    // Medir solo al cambiar la composición, nunca en cada paso del scroll.
    const columns = window.matchMedia('(min-width: 46.01rem)');
    let start: DOMRect;
    let end: DOMRect;
    const render = () => {
      const p = state.progress;
      // En dos columnas primero suben los botones. El marco acelera hacia el
      // centro en la segunda mitad (progreso de 0 a 1). En móvil ya está centrado.
      const u = Math.max(0, 2 * p - 1);
      const horizontal = columns.matches ? 0.08 * p + 0.92 * u * u * (3 - 2 * u) : p;
      const t = Math.min(1, p / Math.max(0.001, reveal));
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
      const entry = Math.max(0, Math.min(1, (p - reveal) / (1 - reveal)));
      section.style.setProperty('--entry', String(entry));
      const scale = Math.min(
        (width - padding) / (end.width - padding),
        (height - padding) / (end.height - padding),
      );
      const left = x + (width - padding - (end.width - padding) * scale) / 2;
      const top = y + (height - padding - (end.height - padding) * scale) / 2;
      cards.style.transform = p >= 1 ? '' : `translate(${left}px, ${top}px) scale(${scale})`;
      cards.inert = entry < 0.9;
    };
    const measure = () => {
      start = origin.getBoundingClientRect();
      // offsetTop ignora el desplazamiento sticky al redimensionar a mitad de la lista.
      const box = stage.getBoundingClientRect();
      const height = section.classList.contains('pinned') ? box.height : first.offsetHeight;
      end = new DOMRect(
        box.left - inset,
        section.getBoundingClientRect().top + stage.offsetTop - inset,
        box.width + padding,
        height + padding,
      );
      render();
    };
    measure();
    // Desde el borde superior de la portada hasta centrar la primera vista.
    const scroll = onScroll({ target: track, enter: 'start start', leave: 'end end', sync: true });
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
    const resize = new ResizeObserver(() => {
      measure();
      scroll.refresh();
    });
    for (const box of [track, origin, stage]) resize.observe(box);
    return () => {
      visibility?.disconnect();
      trails?.visible(false);
      frame.classList.remove('drawing');
      background?.style.removeProperty('opacity');
      resize.disconnect();
      scroll.revert();
      animation.revert();
      track.classList.remove('moving');
      section.classList.remove('entering');
      section.style.removeProperty('--entry');
      cards.style.removeProperty('transform');
      cards.inert = false;
      frame.removeAttribute('style');
    };
  }
}

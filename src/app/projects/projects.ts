import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { animate, onScroll } from 'animejs';
import { cardPosition, clockwiseTarget } from './exchange';
import { Preferences } from '../preferences';
import { projects, secondaryProjects } from '../portfolio';
import type { MotionTarget } from '../motion/scenes';
import { ProjectCard } from '../project-card/project-card';

/** Sincroniza el carrusel de destacados con el scroll y la selección de miniaturas. */
@Component({
  selector: 'app-projects',
  imports: [ProjectCard],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects implements MotionTarget {
  protected readonly projects = projects;
  protected readonly secondary = secondaryProjects;
  protected readonly text = inject(Preferences).text;
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly cards = viewChild.required<ElementRef<HTMLElement>>('cards');
  private readonly first = viewChild.required<ElementRef<HTMLElement>>('piece');

  /** La lista móvil enmarca solo la primera ficha. En escritorio se fija todo el escenario. */
  motionTarget() {
    return {
      section: this.track().nativeElement,
      stage: this.stage().nativeElement,
      content: this.cards().nativeElement,
      height: () =>
        this.scroll
          ? this.stage().nativeElement.getBoundingClientRect().height
          : this.first().nativeElement.offsetHeight,
      pinned: () => !!this.scroll,
    };
  }
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private scroll?: ReturnType<typeof onScroll>;

  private keyboardTarget?: HTMLElement;
  private selection?: ReturnType<typeof animate>;
  private readonly stopSelection = () => {
    this.selection?.cancel();
    this.selection = undefined;
    this.keyboardTarget = undefined;
  };

  // Margen inicial y final en % de la altura total de la pista (0 a 10).
  private readonly marginPercent = 2;
  // Fracción de cada tramo para leer la ficha al principio y al final (0 a 0.2).
  private readonly pause = 0.08;
  // Giro máximo en grados en el cruce (0 a 5). Los extremos quedan rectos.
  private readonly tilt = 3;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (!window.matchMedia || !window.ResizeObserver) return;
      const desktop = window.matchMedia(
        '(min-width: 42rem) and (prefers-reduced-motion: no-preference)',
      );
      const track = this.track().nativeElement;
      let reset: (() => void) | undefined;

      const update = () => {
        reset?.();
        reset = undefined;
        // Sin espacio o con movimiento reducido, queda la lista normal del HTML.
        if (!desktop.matches) return;
        track.classList.add('pinned');
        const scroll = onScroll({
          target: track,
          enter: `start ${this.marginPercent}%`,
          leave: `end ${100 - this.marginPercent}%`,
          sync: true,
        });
        this.scroll = scroll;
        const cards = Array.from(this.cards().nativeElement.children) as HTMLElement[];
        const state = { progress: 0 };
        // Una única posición para las cuatro tarjetas. Sin temporizadores
        // entre pasos, la misma posición de scroll siempre da la misma vista.
        const render = () => {
          cards.forEach((card, index) => {
            const pose = cardPosition(index, state.progress, this.pause);
            // Al empezar a verse las fichas, sus enlaces sustituyen al botón de selección.
            const opening =
              pose.compact < 0.38 &&
              this.keyboardTarget === card &&
              card.contains(document.activeElement);
            card.classList.toggle('thumbnail', pose.compact >= 0.38);
            if (opening) {
              // El botón desaparece al ampliarse. Conservar el foco sin desplazar la página.
              this.keyboardTarget = undefined;
              card.querySelector<HTMLElement>('h3, .secondary')?.focus({ preventScroll: true });
            }
            card.style.setProperty('--compact', String(pose.compact));
            card.style.setProperty('--x', String(pose.x));
            card.style.setProperty('--row', String(pose.row));
            card.style.setProperty('--arc', String(pose.arc));
            card.style.setProperty('--tilt', `${pose.turn * this.tilt}deg`);
          });
        };
        render();
        const animation = animate(state, {
          progress: [0, 1],
          ease: 'linear',
          autoplay: scroll,
          onRender: render,
        });
        // Devolver el control al visitante en cuanto intervenga.
        const interrupts = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'resize'];
        for (const event of interrupts) {
          window.addEventListener(event, this.stopSelection, { passive: true });
        }
        reset = () => {
          this.stopSelection();
          for (const event of interrupts) {
            window.removeEventListener(event, this.stopSelection);
          }
          this.scroll = undefined;
          scroll.revert();
          animation.revert();
          track.classList.remove('pinned');
          for (const card of cards) {
            card.classList.remove('thumbnail');
            for (const key of ['--compact', '--x', '--row', '--arc', '--tilt']) {
              card.style.removeProperty(key);
            }
          }
        };
      };
      update();
      desktop.addEventListener('change', update);
      destroyRef.onDestroy(() => {
        desktop.removeEventListener('change', update);
        reset?.();
      });
    });
  }

  protected select(index: number, event: MouseEvent) {
    if (!this.scroll) return;
    this.stopSelection();
    if (event.detail === 0)
      this.keyboardTarget = this.cards().nativeElement.children[index] as HTMLElement;
    const { offsetStart, offsetEnd, progress } = this.scroll;
    const target = clockwiseTarget(index, progress);
    const cursor = { progress };
    this.selection = animate(cursor, {
      progress: target,
      // Milisegundos por paso, con 350 ms como mínimo para un paso parcial.
      duration: Math.max(350, (target - progress) * 4 * 430),
      ease: 'inOutQuad',
      onRender: () => {
        // Los dos extremos muestran Fundación con el escenario fijo.
        // Al cruzar ese punto se retoma el inicio sin invertir el movimiento.
        const local = cursor.progress > 1 ? cursor.progress - 1 : cursor.progress;
        window.scrollTo({
          top: offsetStart + local * (offsetEnd - offsetStart),
          behavior: 'instant',
        });
      },
    });
  }
}

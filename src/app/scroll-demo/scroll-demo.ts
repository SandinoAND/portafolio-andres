import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { animate, onScroll } from 'animejs';

/**
 * Demuestra el avance reversible de un marcador con Anime.js.
 *
 * @remarks
 * La portada monta la pista junto al enlace de proyectos. Baja y sube
 * para comprobar el recorrido y repite con movimiento reducido.
 */
@Component({
  selector: 'app-scroll-demo',
  templateUrl: './scroll-demo.html',
  styleUrl: './scroll-demo.css',
})
export class ScrollDemo {
  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly marker = viewChild.required<ElementRef<HTMLElement>>('marker');

  // Porcentaje del ancho útil de la pista (0 a 100).
  private readonly travelPercent = 100;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (!window.matchMedia || !window.ResizeObserver) return;

      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      let reset: (() => void) | undefined;

      const updateMotion = () => {
        // Al activar la reducción, se restaura la posición inicial sin ocultar el marcador.
        reset?.();
        reset = undefined;
        if (motion.matches) return;

        // Comienza al entrar la pista por abajo y termina aún visible,
        // al 15 % de la altura de la ventana desde arriba (0 a 100 %).
        // sync vincula el progreso directamente al scroll en ambos sentidos.
        const scroll = onScroll({
          target: this.section().nativeElement,
          enter: 'end end',
          leave: '15% start',
          sync: true,
        });
        const animation = animate(this.marker().nativeElement, {
          translateX: ['0%', `${this.travelPercent}%`],
          ease: 'linear',
          autoplay: scroll,
        });
        reset = () => {
          scroll.revert();
          animation.revert();
        };
      };

      updateMotion();
      motion.addEventListener('change', updateMotion);
      destroyRef.onDestroy(() => {
        motion.removeEventListener('change', updateMotion);
        reset?.();
      });
    });
  }
}

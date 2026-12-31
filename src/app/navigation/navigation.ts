import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Preferences } from '../preferences';

/** Enlaza las secciones y sincroniza el indicador con el desplazamiento real. */
@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.html',
  styleUrl: './navigation.css',
})
export class Navigation {
  protected readonly preferences = inject(Preferences);
  protected readonly query = location.search;
  protected readonly text = this.preferences.text;
  protected readonly active = signal('#inicio');
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (!window.ResizeObserver || !window.matchMedia) return;
      const menu = this.menu().nativeElement;
      // Tab debe recorrer la barra fija sin volver a los controles de la portada.
      const visibility = window.IntersectionObserver
        ? new IntersectionObserver((entries) => {
            for (const entry of entries) {
              entry.target.toggleAttribute('inert', !entry.isIntersecting);
            }
          })
        : undefined;
      menu
        .closest('header')
        ?.querySelectorAll('.brand, .controls')
        .forEach((item) => {
          visibility?.observe(item);
        });
      const links = Array.from(menu.querySelectorAll('a'));
      const sections = links.map((link) => document.getElementById(link.hash.slice(1))!);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      let stops: number[] = [];
      let threshold = 0;
      const orbit = menu.querySelector<HTMLElement>('.orbit')!;
      let position = 0;
      let pending = 0;
      const paintIndicator = () => {
        pending = 0;
        orbit.style.setProperty('--position', String(position));
      };
      const render = () => {
        const y = window.scrollY;
        let index = 0;
        while (index < stops.length - 1 && y >= stops[index + 1] - 1) index++;
        const length = (stops[index + 1] ?? stops[index]) - stops[index];
        const fraction = length > 0 ? Math.max(0, (y - stops[index]) / length) : 0;
        // La sección ya domina la pantalla antes de tocar la barra.
        const remaining = stops[index + 1] - y;
        const current =
          length > 0 && remaining <= Math.min(threshold, length / 2) ? index + 1 : index;
        this.active.set(links[current].hash);
        // Sin movimiento, la punta salta solo al cambiar de sección.
        // Actualizar la sección activa de inmediato, pero no invalidar el ancho de la
        // estela antes de que MotionService haya leído la posición del scroll.
        position = reduced.matches ? current : index + fraction;
        if (!pending) pending = requestAnimationFrame(paintIndicator);
      };
      // El carrusel ocupa varias pantallas, pero cada sección tiene un tramo
      // de la misma longitud en el menú. Las paradas se miden en píxeles.
      const measure = () => {
        const inset = menu.parentElement!.offsetHeight;
        const height = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        threshold = (window.innerHeight - inset) * 0.4;
        // Contacto puede alcanzar el final del documento antes de llegar al encabezado.
        stops = sections.map((section) =>
          Math.min(
            height,
            Math.max(0, section.getBoundingClientRect().top + window.scrollY - inset),
          ),
        );
        render();
      };
      measure();
      // Conservar el destino del enlace durante el desplazamiento suave y
      // evitar añadir una entrada al historial por cada sección atravesada.
      const syncHash = () => {
        const hash = this.active();
        if (location.hash !== hash && (location.hash || hash !== '#inicio')) {
          const url = new URL(location.href);
          url.hash = hash;
          history.replaceState(history.state, '', url);
        }
      };
      let timer: number | undefined;
      const onScroll = () => {
        render();
        if (!('onscrollend' in document)) {
          window.clearTimeout(timer);
          timer = window.setTimeout(syncHash, 150);
        }
      };
      document.addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('scrollend', syncHash);
      const resize = new ResizeObserver(measure);
      for (const box of [document.body, menu.parentElement!, ...sections]) resize.observe(box);
      window.addEventListener('resize', measure);
      reduced.addEventListener('change', measure);
      destroy.onDestroy(() => {
        cancelAnimationFrame(pending);
        visibility?.disconnect();
        resize.disconnect();
        window.removeEventListener('resize', measure);
        reduced.removeEventListener('change', measure);
        document.removeEventListener('scroll', onScroll);
        document.removeEventListener('scrollend', syncHash);
        window.clearTimeout(timer);
      });
    });
  }
}

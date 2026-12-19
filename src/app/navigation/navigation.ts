import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { animate, onScroll } from 'animejs';
import { Preferences } from '../preferences';

/** Enlaza las secciones y sincroniza el indicador con el desplazamiento real. */
@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.html',
  styleUrl: './navigation.css',
})
export class Navigation {
  protected readonly preferences = inject(Preferences);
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
      const state = { progress: 0 };
      let stops: number[] = [];
      let height = 0;
      const render = () => {
        const y = state.progress * height;
        let index = 0;
        while (index < stops.length - 1 && y >= stops[index + 1] - 1) index++;
        const length = (stops[index + 1] ?? stops[index]) - stops[index];
        const fraction = length > 0 ? Math.max(0, (y - stops[index]) / length) : 0;
        this.active.set(links[index].hash);
        // Sin movimiento, la punta salta solo al cambiar de sección.
        menu.style.setProperty('--position', String(index + (reduced.matches ? 0 : fraction)));
      };
      // El carrusel ocupa varias pantallas, pero cada sección tiene un tramo
      // de la misma longitud en el menú. Las paradas se miden en píxeles.
      const measure = () => {
        const inset = menu.parentElement!.offsetHeight;
        height = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        // Contacto puede alcanzar el final del documento antes de llegar al encabezado.
        stops = sections.map((section) =>
          Math.min(
            height,
            Math.max(0, section.getBoundingClientRect().top + window.scrollY - inset),
          ),
        );
        state.progress = height ? window.scrollY / height : 0;
        render();
      };
      measure();
      const scroll = onScroll({
        target: document.body,
        enter: 'start start',
        leave: 'end end',
        sync: true,
      });
      const animation = animate(state, {
        progress: [0, 1],
        ease: 'linear',
        autoplay: scroll,
        onRender: render,
      });
      const refresh = () => {
        scroll.refresh();
        measure();
      };
      const resize = new ResizeObserver(refresh);
      for (const box of [document.body, menu.parentElement!, ...sections]) resize.observe(box);
      window.addEventListener('resize', refresh);
      reduced.addEventListener('change', refresh);
      destroy.onDestroy(() => {
        visibility?.disconnect();
        resize.disconnect();
        window.removeEventListener('resize', refresh);
        reduced.removeEventListener('change', refresh);
        scroll.revert();
        animation.revert();
      });
    });
  }
}

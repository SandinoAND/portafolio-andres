import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import type { ProjectDemoMedia } from '../../portfolio';

/** Carga y reproduce el fondo de la ficha según la visibilidad y la preferencia de movimiento. */
@Component({
  selector: 'app-project-demo',
  templateUrl: './project-demo.html',
  styleUrl: './project-demo.css',
  host: { 'aria-hidden': 'true' },
})
export class ProjectDemo {
  readonly media = input.required<ProjectDemoMedia>();
  readonly warm = input(false);
  readonly active = input(false);
  protected readonly hasFrame = signal(false);
  private readonly video = viewChild<ElementRef<HTMLVideoElement>>('video');
  private readonly host = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  private near = false;
  private visible = false;
  private autoplayBlocked = false;
  private pending?: Promise<void>;

  constructor() {
    const destroy = inject(DestroyRef);
    effect(() => this.sync());
    afterNextRender(() => {
      const video = this.video()!.nativeElement;
      const refresh = () => this.sync();
      const motionChanged = () => {
        if (this.motion?.matches) this.hasFrame.set(false);
        refresh();
      };
      document.addEventListener('visibilitychange', refresh);
      this.motion?.addEventListener('change', motionChanged);

      // El margen anticipa la carga de metadatos. Para reproducir, una parte
      // de la demo debe verse por debajo de la barra fija.
      const nearObserver = this.observe({ rootMargin: '0px 0px 160px' }, (entry) => {
        this.near = entry.isIntersecting;
      });
      const bar = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const visibleObserver = this.observe(
        { rootMargin: `-${bar}px 0px 0px`, threshold: 0.15 },
        (entry) => {
          this.visible = entry.intersectionRatio >= 0.15;
        },
      );
      destroy.onDestroy(() => {
        nearObserver?.disconnect();
        visibleObserver?.disconnect();
        document.removeEventListener('visibilitychange', refresh);
        this.motion?.removeEventListener('change', motionChanged);
        this.pause(video);
        // Solo al destruir la ficha. Al salir de pantalla basta con pausar
        // para conservar la posición y los datos ya recibidos.
        if (video.hasAttribute('src')) {
          video.removeAttribute('src');
          video.load();
        }
      });
    });
  }

  private observe(
    options: IntersectionObserverInit,
    update: (entry: IntersectionObserverEntry) => void,
  ) {
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) => {
      // Al invertir el scroll pueden llegar varios cruces del umbral juntos.
      update(entries[entries.length - 1]);
      this.sync();
    }, options);
    observer.observe(this.host);
    return observer;
  }

  private sync() {
    const video = this.video()?.nativeElement;
    const active = this.active();
    const warm = this.warm();
    const foreground = document.visibilityState === 'visible';
    const reduced = this.motion?.matches;
    const canAnimate = foreground && !reduced && !this.autoplayBlocked;
    const shouldPlay = canAnimate && active && this.visible;
    const shouldLoad = shouldPlay || (canAnimate && warm && this.near);
    if (!video) return;

    if (shouldLoad && !video.hasAttribute('src')) {
      // Sin src en el HTML inicial, el navegador no puede solicitar el MP4 desde la portada.
      video.muted = true;
      video.src = this.media().video;
    }
    if (!shouldPlay) {
      this.pause(video);
      return;
    }
    if (this.pending || !video.paused) return;

    const attempt = video.play();
    this.pending = attempt;
    // Una pausa durante la espera invalida el rechazo de esa solicitud.
    void attempt.then(
      () => {
        if (this.pending === attempt) this.pending = undefined;
      },
      () => {
        if (this.pending !== attempt) return;
        this.pending = undefined;
        this.autoplayBlocked = true;
        this.hasFrame.set(false);
      },
    );
  }

  private pause(video: HTMLVideoElement) {
    if (this.pending || !video.paused) {
      this.pending = undefined;
      video.pause();
    }
  }
}

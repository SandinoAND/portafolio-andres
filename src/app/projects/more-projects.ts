import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { Preferences } from '../preferences';
import { secondaryProjects, technologySummary } from '../portfolio';
import { ProjectCard } from '../project-card/project-card';

/** Alterna la galería y una ficha que ocupa el panel completo del selector. */
@Component({
  selector: 'app-more-projects',
  imports: [ProjectCard, NgTemplateOutlet],
  templateUrl: './more-projects.html',
  styleUrls: ['./thumbnail.css', './more-projects.css', './technology-summary.css'],
})
export class MoreProjects {
  protected readonly preferences = inject(Preferences);
  protected readonly text = this.preferences.text;
  protected readonly projects = secondaryProjects;
  protected readonly tools = technologySummary;
  readonly ready = input.required<boolean>();
  protected readonly hint = this.preferences.showProjectHint;
  protected readonly open = signal(-1);
  protected focused = false;
  private readonly triggers = viewChildren<ElementRef<HTMLButtonElement>>('trigger');
  private readonly gallery = viewChild.required<ElementRef<HTMLElement>>('gallery');
  private readonly back = viewChild<ElementRef<HTMLButtonElement>>('back');
  private readonly change = inject(ChangeDetectorRef);
  private timer?: number;
  private pinned = false;
  private inside = false;
  private motion?: { animations: Animation[]; closing: boolean };
  // Duraciones en ms. La apertura deja tiempo para seguir el crecimiento.
  private readonly openingMs = 540;
  private readonly closingMs = 450;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.cancelPreview();
      this.motion?.animations.forEach((animation) => animation.cancel());
    });
  }

  protected schedule(index: number, event: PointerEvent) {
    if (event.pointerType !== 'mouse' || this.motion || this.timer !== undefined) return;
    // Solo un movimiento real inicia la espera de 250 ms, nunca un cambio de vista.
    this.timer = window.setTimeout(() => {
      this.timer = undefined;
      if (index === -1) this.close();
      else this.show(index, false);
    }, 250);
  }

  protected cancelPreview() {
    window.clearTimeout(this.timer);
    this.timer = undefined;
  }

  protected show(index: number, pinned: boolean) {
    this.cancelPreview();
    if (this.motion || this.open() !== -1) return;
    const source = this.triggers()[index].nativeElement.getBoundingClientRect();
    if (index === 0) this.preferences.markPortfolioOpened();
    this.inside = true;
    this.pinned = pinned;
    this.open.set(index);
    this.change.detectChanges();
    const back = this.back()!.nativeElement;
    if (pinned) back.focus({ preventScroll: true });
    const panel = back.parentElement!;
    if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: 'center' });
    if (this.canAnimate(panel)) this.animateCard(panel, source, false);
  }

  private canAnimate(element: HTMLElement) {
    return !!element.animate && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }

  /** El recorte y la captura recorren los mismos límites en ambos sentidos. */
  private animateCard(panel: HTMLElement, thumbnail: DOMRect, closing: boolean) {
    const bounds = panel.getBoundingClientRect();
    const x = thumbnail.left - bounds.left;
    const y = thumbnail.top - bounds.top;
    const right = bounds.right - thumbnail.right;
    const bottom = bounds.bottom - thumbnail.bottom;
    const crop = `inset(${y}px ${right}px ${bottom}px ${x}px round 1rem)`;
    this.gallery().nativeElement.classList.add('behind');
    const timing: KeyframeAnimationOptions = {
      duration: closing ? this.closingMs : this.openingMs,
      easing: 'cubic-bezier(.4,0,.2,1)',
      fill: 'both',
    };
    const travel = (element: Element, small: Keyframe, large: Keyframe) =>
      element.animate(closing ? [large, small] : [small, large], timing);
    const image = panel.querySelector('img')!;
    const compactImage = this.triggers()[this.open()].nativeElement.querySelector('img')!;
    // Mantener el mapa de píxeles a tamaño constante y animar solo su
    // transformación evita recalcular el recorte de object-fit en cada cuadro.
    const ratio = compactImage.naturalWidth / compactImage.naturalHeight || 1;
    const width = Math.max(bounds.width, bounds.height * ratio);
    const height = width / ratio;
    const scale = Math.max(thumbnail.width / width, thumbnail.height / height);
    const position = (element: HTMLElement) =>
      parseFloat(getComputedStyle(element).objectPosition) / 100;
    const offset = (dx: number, dy: number, zoom: number): Keyframe => ({
      width: width + 'px',
      height: height + 'px',
      transform: `translate(${dx}px, ${dy}px) scale(${zoom})`,
    });
    const animations = [
      travel(panel, { clipPath: crop }, { clipPath: 'inset(0 round 1rem)' }),
      travel(
        image,
        offset(
          x + (thumbnail.width - width * scale) * position(compactImage),
          y + (thumbnail.height - height * scale) / 2,
          scale,
        ),
        offset((bounds.width - width) * position(image), (bounds.height - height) / 2, 1),
      ),
    ];
    // El texto desaparece antes de que el borde lo corte. Al final se
    // descubre el rótulo de la miniatura, que ya está en su posición.
    animations.push(
      panel
        .querySelector('.caption')!
        .animate(
          closing
            ? [{ opacity: 1 }, { opacity: 0, offset: 0.25 }, { opacity: 0 }]
            : [{ opacity: 0 }, { opacity: 0, offset: 0.48 }, { opacity: 1 }],
          { duration: timing.duration, fill: 'both' },
        ),
    );
    animations.push(
      panel.animate([{ opacity: 0 }, { opacity: 1, offset: 0.18 }, { opacity: 1 }], {
        duration: timing.duration,
        direction: closing ? 'reverse' : 'normal',
        fill: 'both',
      }),
    );
    const motion = { animations, closing };
    this.motion = motion;
    animations[0].onfinish = () => {
      if (this.motion !== motion) return;
      animations.forEach((animation) => animation.cancel());
      this.motion = undefined;
      this.gallery().nativeElement.classList.remove('behind');
      if (motion.closing) this.finishClose();
      else if (!this.inside && !this.pinned && !this.focused) this.close();
    };
  }

  protected pin() {
    this.pinned = true;
  }

  protected close() {
    this.cancelPreview();
    const index = this.open();
    if (index === -1 || this.motion?.closing) return;
    // Escape durante la apertura invierte desde el fotograma actual.
    if (this.motion) {
      this.motion.closing = true;
      this.motion.animations.forEach((animation) => animation.reverse());
      return;
    }
    const panel = this.back()!.nativeElement.parentElement!;
    if (!this.canAnimate(panel)) return this.finishClose();

    // Medir la tarjeta tras devolver la galería a escala real, también al
    // rotar el dispositivo o cambiar el tamaño de la ventana.
    this.gallery().nativeElement.classList.add('behind');
    const target = this.triggers()[index].nativeElement.getBoundingClientRect();
    this.animateCard(panel, target, true);
  }

  private finishClose() {
    const trigger = this.triggers()[this.open()].nativeElement;
    this.focused = this.pinned = false;
    this.open.set(-1);
    this.change.detectChanges();
    trigger.focus({ preventScroll: true });
  }

  protected leave() {
    this.inside = false;
    if (!this.motion && !this.pinned && !this.focused && this.open() !== -1) this.close();
  }

  protected blurDetails(event: FocusEvent) {
    if (
      event.currentTarget instanceof HTMLElement &&
      event.relatedTarget instanceof Node &&
      event.currentTarget.contains(event.relatedTarget)
    )
      return;
    this.focused = false;
    if (!this.inside && !this.pinned) this.close();
  }
}

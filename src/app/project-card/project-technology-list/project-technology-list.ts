import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import type { ProjectTechnology } from '../../portfolio';
import { Preferences } from '../../preferences';

/** Resume el stack de la ficha y abre el detalle sin cambiar la altura de la tarjeta. */
@Component({
  selector: 'app-project-technology-list',
  imports: [NgTemplateOutlet],
  templateUrl: './project-technology-list.html',
  styleUrl: './project-technology-list.css',
  host: {
    '(document:keydown.escape)': 'suppressHover()',
    '(window:scroll)': 'dismissOnScroll()',
  },
})
export class ProjectTechnologyList {
  readonly tools = input.required<readonly ProjectTechnology[]>();
  /** Muestra todas las etiquetas en la ficha cuando la lista es breve. */
  readonly inline = input(false);
  protected readonly text = inject(Preferences).text;
  protected readonly expanded = signal(false);
  protected readonly hasOpened = signal(false);
  protected readonly featured = computed(() =>
    this.inline() ? this.tools() : this.tools().filter((tool) => tool.featured),
  );
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private pinned = false;
  private hoverTimer?: number;
  private hoverSuppressedUntil = 0;
  private openBounds?: DOMRect;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.cancelHoverTimer());
  }

  protected enter(event: PointerEvent, panel: HTMLElement, trigger: HTMLButtonElement) {
    this.cancelHoverTimer();
    if (event.pointerType !== 'mouse' || panel.matches(':popover-open')) return;
    // Una pulsación seguida al pasar el ratón cancela la apertura por hover.
    this.hoverTimer = window.setTimeout(() => {
      if (performance.now() >= this.hoverSuppressedUntil) this.open(panel, trigger);
    }, 150);
  }

  protected activate(event: MouseEvent, panel: HTMLElement, trigger: HTMLButtonElement) {
    // El disparador registrado queda fuera del cierre por clic exterior.
    event.preventDefault();
    this.cancelHoverTimer();
    if (panel.matches(':popover-open')) {
      this.close(panel, trigger);
      return;
    }
    this.pinned = true;
    this.open(panel, trigger);
    if (event.detail === 0) panel.querySelector('button')?.focus({ preventScroll: true });
  }

  protected close(panel: HTMLElement, trigger: HTMLButtonElement) {
    this.suppressHover();
    panel.hidePopover();
    trigger.focus({ preventScroll: true });
  }

  protected dismissOnScroll() {
    this.cancelHoverTimer();
    const panel = this.panel()?.nativeElement;
    if (!panel?.matches(':popover-open')) return;
    // Conservar la posición del panel mientras la página se aleja del botón.
    const bounds = this.openBounds ?? panel.getBoundingClientRect();
    this.suppressHover();
    panel.style.setProperty('--closing-top', `${bounds.top}px`);
    panel.style.setProperty('--closing-left', `${bounds.left}px`);
    panel.style.setProperty('--closing-width', `${bounds.width}px`);
    panel.style.setProperty('--closing-height', `${bounds.height}px`);
    panel.classList.add('scroll-closing');
    panel.hidePopover();
  }

  protected rememberOpenPosition() {
    const panel = this.panel()?.nativeElement;
    if (panel?.matches(':popover-open')) this.openBounds = panel.getBoundingClientRect();
  }

  protected suppressHover() {
    // Si el panel cubre el botón, al cerrarlo el puntero puede volver a entrar
    // sin moverse. Mantener el cierre explícito durante ese cambio de capa.
    if (this.panel()?.nativeElement.matches(':popover-open')) {
      this.hoverSuppressedUntil = performance.now() + 250;
    }
  }

  protected updateExpanded(event: ToggleEvent) {
    const open = event.newState === 'open';
    this.expanded.set(open);
    if (!open) {
      this.pinned = false;
      this.cancelHoverTimer();
    }
  }

  protected leave(event: PointerEvent, panel: HTMLElement, trigger: HTMLButtonElement) {
    if (event.pointerType !== 'mouse' || this.pinned) return;
    this.cancelHoverTimer();
    // Dar unos milisegundos para cruzar el espacio entre el botón y el panel.
    this.hoverTimer = window.setTimeout(() => {
      if (!panel.contains(document.activeElement) && document.activeElement !== trigger) {
        panel.hidePopover();
      }
    }, 180);
  }

  protected cancelHoverTimer() {
    window.clearTimeout(this.hoverTimer);
  }

  private open(panel: HTMLElement, trigger: HTMLButtonElement) {
    this.hasOpened.set(true);
    this.openBounds = undefined;
    panel.classList.remove('scroll-closing');
    panel.showPopover({ source: trigger });
    window.requestAnimationFrame(() => this.rememberOpenPosition());
  }
}

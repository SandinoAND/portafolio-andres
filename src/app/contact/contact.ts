import {
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { monogramContour } from '../motion/contact-route';
import type { MotionFooter } from '../motion/scenes';
import { Preferences } from '../preferences';
import { contact } from '../portfolio';

/** Presenta los canales de contacto disponibles en el pie. */
@Component({
  selector: 'app-contact',
  templateUrl: './contact.html',
  styleUrls: ['./contact.css', './monogram.css'],
})
export class Contact implements MotionFooter {
  private readonly footer = viewChild.required<ElementRef<HTMLElement>>('footer');
  private readonly copy = viewChild.required<ElementRef<HTMLElement>>('copy');
  private readonly parts = viewChildren<ElementRef<HTMLElement>>('part');
  private readonly mark = viewChild.required<ElementRef<HTMLElement>>('mark');

  motionFooter() {
    return {
      copy: this.copy().nativeElement,
      parts: this.parts().map((part) => part.nativeElement),
      footer: this.footer().nativeElement,
      mark: this.mark().nativeElement,
    };
  }

  protected readonly contours = [-1, 0, 1].map((lane) => monogramContour(lane).path);
  protected readonly contact = contact;
  protected readonly text = inject(Preferences).text;
  protected readonly feedback = signal<'copied' | 'copyError' | null>(null);
  private readonly destroy = inject(DestroyRef);
  private timer?: number;

  constructor() {
    this.destroy.onDestroy(() => window.clearTimeout(this.timer));
  }

  protected async copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      this.feedback.set('copied');
    } catch {
      this.feedback.set('copyError');
    }
    window.clearTimeout(this.timer);
    if (!this.destroy.destroyed)
      this.timer = window.setTimeout(() => this.feedback.set(null), 3000);
  }
}

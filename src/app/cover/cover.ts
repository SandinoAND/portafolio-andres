import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { Preferences } from '../preferences';
import { contact } from '../portfolio';
import { MotionService } from '../motion/motion.service';
import type { MotionOrigin } from '../motion/scenes';

/** Presentación y punto de partida de la animación compartida. */
@Component({
  selector: 'app-cover',
  templateUrl: './cover.html',
  styleUrl: './cover.css',
})
export class Cover implements MotionOrigin {
  protected readonly still = inject(MotionService).still;
  protected readonly whatsapp = contact.whatsapp;
  private readonly preferences = inject(Preferences);
  protected readonly text = this.preferences.text;
  protected readonly alternateIntro = this.preferences.alternateIntro;
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly actions = viewChild.required<ElementRef<HTMLElement>>('actions');
  private readonly origin = viewChild.required<ElementRef<HTMLElement>>('origin');

  motionOrigin() {
    return {
      track: this.track().nativeElement,
      origin: this.origin().nativeElement,
      actions: this.actions().nativeElement,
    };
  }
}

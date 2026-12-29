import {
  Component,
  ElementRef,
  inject,
  input,
  viewChild,
  afterNextRender,
  DestroyRef,
} from '@angular/core';
import { MotionService } from './motion.service';
import type { MotionDestination, MotionFooter, MotionOrigin, MotionTarget } from './scenes';

/** Capa única de dibujo. Las secciones conservan sus propios contenidos y controles. */
@Component({
  selector: 'app-motion-canvas',
  templateUrl: './motion-canvas.html',
  styleUrl: './motion-canvas.css',
  host: { 'aria-hidden': 'true' },
})
export class MotionCanvas {
  readonly destination = input.required<MotionDestination>();
  readonly footer = input.required<MotionFooter>();
  readonly from = input.required<MotionOrigin>();
  readonly to = input.required<MotionTarget>();
  private readonly motion = inject(MotionService);
  protected readonly mesh = this.motion.mesh;
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (!window.matchMedia || !window.ResizeObserver) return;
      const disconnect = this.motion.connect(
        this.from().motionOrigin(),
        this.to().motionTarget(),
        this.destination().motionDestination(),
        this.footer().motionFooter(),
        {
          layer: this.host.nativeElement,
          frame: this.frame().nativeElement,
        },
      );
      destroy.onDestroy(disconnect);
    });
  }
}

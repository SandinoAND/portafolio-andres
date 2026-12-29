import { Component, ElementRef, inject, viewChild, viewChildren } from '@angular/core';
import type { MotionDestination } from '../motion/scenes';
import { Preferences } from '../preferences';

/**
 * Presenta el perfil traducido y entrega al lienzo el destino de las estelas.
 * Para comprobar el ajuste, entrar desde el menú y volver a Proyectos con scroll.
 * Sin animación, about.css conserva los tres anillos alrededor de la foto.
 */
@Component({
  selector: 'app-about',
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About implements MotionDestination {
  protected readonly text = inject(Preferences).text;
  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly profile = viewChild.required<ElementRef<HTMLElement>>('profile');
  private readonly parts = viewChildren<ElementRef<HTMLElement>>('part');
  private readonly portrait = viewChild.required<ElementRef<HTMLElement>>('portrait');

  /** La sección marca el inicio del tramo y la figura fija el diámetro final. */
  motionDestination() {
    return {
      profile: this.profile().nativeElement,
      parts: this.parts().map((part) => part.nativeElement),
      about: this.section().nativeElement,
      portrait: this.portrait().nativeElement,
    };
  }
}

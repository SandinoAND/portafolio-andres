import { Component, inject } from '@angular/core';
import { Preferences } from '../preferences';

import { contact } from '../portfolio';
import { ScrollDemo } from '../scroll-demo/scroll-demo';

/**
 * Presenta a Andrés y enlaza los proyectos desde la portada.
 * @remarks
 * La plantilla dibuja una serie de elipses SVG. El CSS adapta el trazo al tema.
 * Para revisar la composición, alterna los idiomas y cambia el ancho de la ventana.
 */
@Component({
  imports: [ScrollDemo],
  selector: 'app-cover',
  templateUrl: './cover.html',
  styleUrl: './cover.css',
})
export class Cover {
  protected readonly whatsapp = contact.whatsapp;
  private readonly preferences = inject(Preferences);
  protected readonly text = this.preferences.text;
  protected readonly alternateIntro = this.preferences.alternateIntro;

  // Una vuelta completa. El radio y la inclinación varían para dar volumen al contorno.
  protected readonly rings = Array.from({ length: 120 }, (_, i) => {
    const t = (i / 120) * 2 * Math.PI;
    const radius = 157 + 100 * Math.cos(3 * t);
    const x = radius * Math.cos(t);
    const y = radius * Math.sin(t);
    return {
      transform: `translate(${x} ${y}) rotate(${i * 3 + 35 * Math.sin(3 * t)})`,
      width: 90 + 26 * Math.sin(3 * t),
    };
  });
}

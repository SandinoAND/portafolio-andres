import { Component, inject } from '@angular/core';
import { Preferences } from '../preferences';

/** Presenta la formación, el perfil, los intereses y la colaboración en el idioma elegido. */
@Component({
  selector: 'app-about',

  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About {
  protected readonly text = inject(Preferences).text;
}

import { Component, inject } from '@angular/core';
import { Preferences } from '../preferences';

/** Enlaza las secciones y permite cambiar el idioma y el tema desde el encabezado. */
@Component({
  selector: 'app-navigation',

  templateUrl: './navigation.html',
  styleUrl: './navigation.css',
})
export class Navigation {
  protected readonly preferences = inject(Preferences);
  protected readonly text = this.preferences.text;
}

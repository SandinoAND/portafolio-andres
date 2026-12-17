import { Component, inject } from '@angular/core';
import { Preferences } from '../preferences';
import { contact } from '../portfolio';

/** Presenta los canales de contacto disponibles y el regreso al inicio en el pie. */
@Component({
  selector: 'app-contact',

  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  protected readonly contact = contact;
  protected readonly text = inject(Preferences).text;
}

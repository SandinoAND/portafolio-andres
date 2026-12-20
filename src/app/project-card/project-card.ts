import { Component, inject, input } from '@angular/core';
import { Preferences } from '../preferences';
import type { Project } from '../portfolio';

/** Presenta la información y los enlaces del proyecto en el idioma elegido. */
@Component({
  selector: 'app-project-card',
  templateUrl: './project-card.html',
  styleUrls: ['./project-card.css', './preview.css'],
})
export class ProjectCard {
  readonly thumbnail = input(false);
  readonly project = input.required<Project>();
  protected readonly preferences = inject(Preferences);
  protected readonly text = this.preferences.text;
}

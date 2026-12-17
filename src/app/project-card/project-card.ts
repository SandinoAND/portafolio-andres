import { Component, inject, input } from '@angular/core';
import { Preferences } from '../preferences';
import type { Project } from '../portfolio';

/**
 * Presenta un proyecto de portfolio.ts en el idioma elegido.
 * Para probar los estados opcionales, compara las dos fichas en Proyectos.
 */
@Component({
  selector: 'app-project-card',
  templateUrl: './project-card.html',
  styleUrl: './project-card.css',
})
export class ProjectCard {
  readonly project = input.required<Project>();
  protected readonly preferences = inject(Preferences);
  protected readonly text = this.preferences.text;
}

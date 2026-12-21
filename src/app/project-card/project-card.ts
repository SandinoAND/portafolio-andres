import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Preferences } from '../preferences';
import type { Project } from '../portfolio';
import { ProjectDemo } from './project-demo/project-demo';
import { ProjectTechnologyList } from './project-technology-list/project-technology-list';

/** Presenta la información y los enlaces del proyecto en el idioma elegido. */
@Component({
  selector: 'app-project-card',
  imports: [ProjectDemo, ProjectTechnologyList, NgTemplateOutlet],
  templateUrl: './project-card.html',
  styleUrl: './project-card.css',
})
export class ProjectCard {
  readonly thumbnail = input(false);
  readonly project = input.required<Project>();
  readonly warmDemo = input(false);
  readonly playDemo = input(false);
  protected readonly preferences = inject(Preferences);
  protected readonly text = this.preferences.text;
}

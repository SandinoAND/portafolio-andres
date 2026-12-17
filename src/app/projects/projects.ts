import { Component, inject } from '@angular/core';
import { Preferences } from '../preferences';
import { projects } from '../portfolio';
import { ProjectCard } from '../project-card/project-card';

/** Muestra las fichas y resume sus tecnologías sin repetirlas, en orden de aparición. */
@Component({
  selector: 'app-projects',
  imports: [ProjectCard],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects {
  protected readonly projects = projects;
  protected readonly technologies = [
    ...new Set(projects.flatMap((project) => project.technologies)),
  ];
  protected readonly text = inject(Preferences).text;
}

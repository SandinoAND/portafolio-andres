import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { About } from './about/about';
import { Contact } from './contact/contact';
import { Cover } from './cover/cover';
import { MotionCanvas } from './motion/motion-canvas';
import { Projects } from './projects/projects';
import { Navigation } from './navigation/navigation';

/** Define el orden de los componentes de la página. */
@Component({
  imports: [Navigation, MotionCanvas, Cover, Projects, About, RouterOutlet, Contact],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}

import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { animate } from 'animejs';
import {
  arrivalMs,
  glide,
  settleMs,
  foldBox,
  foldMs,
  openingProgress,
  overlapMs,
  lineProgress,
  routeMs,
  stepMs,
  strokeWindow,
} from './exchange';
import { borderRoute, panelConnector, panelEntry } from './route';
import { frameIntensity, frameSpan } from '../motion/trails';
import { Preferences } from '../preferences';
import { projects, secondaryProjects } from '../portfolio';
import type { DrawFrame, FrameTrail, MotionTarget } from '../motion/scenes';
import { MoreProjects } from './more-projects';
import { ProjectCard } from '../project-card/project-card';

type ProjectElement = ElementRef<HTMLElement>;

/** Mantiene el selector fijo y entrega la ficha activa al marco de la portada. */
@Component({
  selector: 'app-projects',
  imports: [ProjectCard, MoreProjects],
  templateUrl: './projects.html',
  styleUrls: ['./thumbnail.css', './projects.css'],
})
export class Projects implements MotionTarget {
  protected readonly projects = projects;
  protected readonly covers = secondaryProjects.slice(0, 3);
  protected readonly text = inject(Preferences).text;
  protected readonly active = signal(0);
  protected readonly selected = computed(() => projects.slice(this.active(), this.active() + 1));
  protected readonly entryNear = signal(false);
  protected readonly entryReady = signal(true);
  protected readonly exchanging = signal(false);
  private readonly section = viewChild.required<ProjectElement>('section');
  private readonly selector = viewChild.required<ProjectElement>('selector');
  private readonly stage = viewChild.required<ProjectElement>('stage');
  private readonly content = viewChild.required<ProjectElement>('content');
  protected readonly lanes = [-1, 0, 1];
  private readonly routeLayer = viewChild.required<ElementRef<SVGSVGElement>>('routeLayer');
  private readonly tips = viewChildren<ElementRef<SVGGElement>>('tip');
  private readonly lines = viewChildren<ElementRef<SVGPathElement>>('line');
  private readonly options = viewChildren<ProjectElement>('option');
  private draw?: DrawFrame;
  private finish?: () => void;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.finish?.());
  }

  /** La entrada sigue el scroll. Solo el panel sirve de destino al lienzo. */
  motionTarget() {
    return {
      section: this.section().nativeElement,
      selector: this.selector().nativeElement,
      stage: this.stage().nativeElement,
      content: this.content().nativeElement,
      setDemoState: (progress: number, cardVisible: boolean, selectorRow = false) => {
        // En móvil, abrir el MP4 durante el barrido de las miniaturas
        // interrumpe el gesto incluso antes de llamar a play().
        const ready = cardVisible && progress >= 0.95;
        this.entryNear.set(selectorRow ? ready : cardVisible && progress >= 0.72);
        this.entryReady.set(ready);
      },
      bindFrame: (draw?: DrawFrame) => {
        this.finish?.();
        this.draw = draw;
      },
    };
  }

  protected select(index: number) {
    // Resolver la selección anterior antes de medir si se pulsa otra miniatura.
    this.finish?.();
    if (index === this.active()) return;
    // El servicio desconecta el dibujo al activar movimiento reducido.
    if (!this.draw) {
      this.active.set(index);
      return;
    }

    const host = this.stage().nativeElement;
    const stage = host.getBoundingClientRect();
    const panel = new DOMRect(0, 0, stage.width, stage.height);
    const card = this.content().nativeElement;
    const origin = this.active();
    const cards = this.options().map((option) => {
      const rect = option.nativeElement.getBoundingClientRect();
      return new DOMRect(rect.x - stage.x, rect.y - stage.y, rect.width, rect.height);
    });
    const layer = this.routeLayer().nativeElement;
    const travel = routeMs + (Math.abs(index - origin) - 1) * stepMs;
    const duration = foldMs * 2 + travel + settleMs;
    const mobile = cards[index].top < 0;
    const paths = this.lines().map((line, i) => {
      const path = line.nativeElement;
      const route = borderRoute(cards, origin, index, this.lanes[i]);
      const tip = this.tips()[i].nativeElement;
      const arrival = arrivalMs(travel, i);
      const connector = panelConnector(route, panel, i);
      // Pendiente de la punta al terminar strokeWindow, en píxeles por ms.
      const last = strokeWindow(0.999, route);
      const entrySpeed =
        (route.length - (last.size - last.offset)) / (0.001 * arrivalMs(travel, 0));
      return { path, route, tip, line: i, arrival, end: connector.length, entrySpeed, connector };
    });
    // Primero medir todas las miniaturas. El SVG y las puntas comparten el
    // mismo recorrido, sin consultas de geometría tras modificar el DOM.
    card.inert = true;
    this.exchanging.set(true);
    for (const { path, connector } of paths) path.setAttribute('d', connector.d);
    const measureEntries = () => paths.map(({ line }) => panelEntry(panel, mobile, line));
    let entries = measureEntries();
    // Más proyectos puede cambiar el alto del panel al sustituir la ficha.
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width === panel.width && height === panel.height) return;
      panel.width = width;
      panel.height = height;
      entries = measureEntries();
    });
    resize.observe(host);
    const state = { elapsed: 0 };
    const lines: FrameTrail[] = paths.map(() => ({ phase: 0, span: 0 }));
    const finish = () => {
      this.finish = undefined;
      animation.cancel();
      resize.disconnect();
      layer.style.removeProperty('opacity');
      for (const { path, tip } of paths) {
        path.removeAttribute('d');
        tip.style.removeProperty('opacity');
      }
      window.removeEventListener('resize', finish);
      window.removeEventListener('scroll', finish);
      this.active.set(index);
      card.inert = false;
      this.exchanging.set(false);
      card.style.removeProperty('opacity');
      card.style.removeProperty('transform');
      this.draw?.();
    };
    const animation = animate(state, {
      elapsed: duration,
      duration,
      ease: 'linear',
      onRender: () => {
        const { elapsed } = state;
        const crossing = elapsed - foldMs;
        const lead = openingProgress(crossing, travel, 0);
        const compact = Math.min(1, elapsed / foldMs);
        // Fundir solo al guardar. Al abrir, cada punta entra al mismo lienzo
        // que la mantendrá en marcha después de terminar Anime.js.
        const blend = Math.min(1, Math.max(0, (compact - 0.7) / 0.3));
        layer.style.opacity = String(blend);
        if (lead > 0) {
          this.active.set(index);
          if (lead === 1 && this.exchanging()) {
            card.inert = false;
            this.exchanging.set(false);
          }
        }
        for (const {
          path,
          route,
          tip,
          line,
          arrival,
          end,
          entrySpeed,
          connector: track,
        } of paths) {
          const time = crossing - arrival;
          let { size, offset } = strokeWindow(
            lineProgress(crossing, travel - overlapMs, line),
            route,
          );
          let span = 0;
          let phase = 0;
          if (time > 0) {
            const { phase: entry, perimeter } = entries[line];
            const connector = end - route.length;
            const remaining = duration - foldMs - arrival;
            // La primera línea avanza más para conservar los desfases al frenar.
            const turns = 1 + (2 - line) / 3 + entry - entries[2].phase;
            const distance = connector + turns * perimeter;
            const moved = glide(time / remaining, remaining, distance, entrySpeed, perimeter);
            span = Math.max(0, (moved - connector) / perimeter);
            phase = entry - span;
            const head = Math.min(end, route.length + moved);
            // Mantener la unión hasta que se desvanezca la cola del lienzo.
            // Así la línea no queda cortada en la esquina al dejar la miniatura.
            const tail =
              route.destinationStart +
              (end - route.destinationStart) *
                Math.min(1, moved / (connector + frameSpan * perimeter));
            size = head - tail;
            offset = -tail;
          }
          lines[line].phase = phase;
          lines[line].span = span;
          if (span >= frameSpan && path.style.opacity === '0') continue;
          path.style.strokeDasharray = `${size} ${end}`;
          path.style.strokeDashoffset = String(offset);
          path.style.opacity = String(frameIntensity(span));
          tip.style.opacity = span > 0 ? '0' : '1';
          if (blend > 0 && !span) {
            const { x, y } = track.at(size - offset);
            tip.setAttribute('transform', `translate(${x} ${y})`);
          }
        }
        const box = foldBox(lead > 0 ? 1 - lead : compact, panel, cards[lead > 0 ? index : origin]);
        card.style.opacity = String(lead > 0 ? lead : 1 - compact);
        card.style.transform = `translate(${box.x}px, ${box.y}px) scale(${box.width / panel.width}, ${box.height / panel.height})`;
        if (lead > 0) this.draw?.(panel, 1, lines);
        else this.draw?.(box, 1 - blend);
      },
      onComplete: finish,
    });
    this.finish = finish;
    window.addEventListener('resize', finish);
    window.addEventListener('scroll', finish, { passive: true });
  }
}

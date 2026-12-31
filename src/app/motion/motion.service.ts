import { inject, Injectable } from '@angular/core';
import { animate } from 'animejs';
import { Preferences } from '../preferences';
import { alignOnEntry, menuInset } from './alignment';
import { neuralMesh } from './neural';
import { portraitFold, stillPaths } from './geometry';
import { bindContact, contactScrollProgress } from './contact-route';
import { createTrails, ribbonSurface } from './trails';
import {
  clearancePower,
  contactCopyProgress,
  entryOffset,
  entryProgress,
  type MotionFooter,
  portraitProgress,
  profileProgress,
  type MotionDestination,
  rowOffset,
  sceneProgress,
  type MotionOrigin,
  type MotionTarget,
  type MotionLayer,
} from './scenes';

/** Coordina la geometría del lienzo, las preferencias y el recorrido entre las secciones. */
@Injectable({ providedIn: 'root' })
export class MotionService {
  private readonly preferences = inject(Preferences);
  // La red queda disponible solo como variante de comparación.
  readonly mesh =
    new URLSearchParams(location.search).get('figura') === 'red' ? neuralMesh() : null;
  // Con movimiento reducido, la misma cinta se presenta como una ilustración fija.
  readonly still = stillPaths(!!this.mesh);

  /** Conecta una transición y devuelve la función que libera observadores y animaciones. */
  connect(
    { track, origin, actions }: ReturnType<MotionOrigin['motionOrigin']>,
    {
      section,
      selector,
      stage,
      content,
      setDemoState,
      bindFrame,
    }: ReturnType<MotionTarget['motionTarget']>,
    { about, portrait, profile, parts }: ReturnType<MotionDestination['motionDestination']>,
    { footer, mark, copy, parts: contactParts }: ReturnType<MotionFooter['motionFooter']>,
    { layer, frame }: MotionLayer,
  ) {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const columns = window.matchMedia('(min-width: 46.01rem)');
    const inset = -parseFloat(getComputedStyle(frame).left);
    const padding = 2 * inset;
    const background = frame.querySelector<SVGElement>('.mesh');
    const reveal = parseFloat(getComputedStyle(track).getPropertyValue('--reveal'));
    let start: DOMRect;
    let end: DOMRect;
    let surface: ReturnType<typeof ribbonSurface>;
    let destination: DOMRect;
    let contact: ReturnType<typeof bindContact> | undefined;
    let contactProgress: (y: number) => number = () => 0;
    let available = 0;
    let panelBottom = 0;
    let lead = 0;
    const margin = 8; // Margen vertical en px para el brillo de las puntas.
    let portraitStart = 0;
    let partTops: number[] = [];
    let contactTops: number[] = [];
    let footerStart = 0;
    const buttons = Array.from(actions.children);
    let maxClearance = 0;
    let maxMove = 0;
    let descent = 1;
    let selectorRow = false;
    let render: ((position?: number, progress?: number) => void) | undefined;
    const alignment = alignOnEntry(section, about, motion);
    let syncSections: ((position: number) => void) | undefined;
    let lastPosition = 0;
    const onScroll = () => {
      const position = scrollY;
      lastPosition = position;
      alignment.reset(position, portraitStart, available);
      syncSections?.(position);
    };
    let entryStart = 0;
    let entryEnd = 0;
    let entryDistance = 0;
    let stop: (() => void) | undefined;

    const measure = () => {
      const position = scrollY;
      lastPosition = position;
      selectorRow = getComputedStyle(selector).getPropertyValue('--selector-row').trim() === '1';
      start = origin.getBoundingClientRect();
      const bounds = section.getBoundingClientRect();
      const insetTop = menuInset();
      const trackTop = track.getBoundingClientRect().top;
      entryStart = position + trackTop;
      // onScroll redondeaba el alto de la pista antes de descontar la ventana.
      entryEnd = entryStart + Math.round(bounds.top - trackTop - insetTop);
      const textEdge = bounds.left + bounds.width / 2 + 16;
      const parent = layer.offsetParent?.getBoundingClientRect();
      if (!parent) return;
      const box = stage.getBoundingClientRect();
      const height = box.height;
      // offsetTop redondea a píxeles enteros y puede separar el SVG del lienzo.
      const top = box.top - stage.offsetParent!.getBoundingClientRect().top - inset;
      // Con el selector en fila, anclar las dos capas desde la pista. Así
      // el scroll nativo no arrastra el marco entre dos eventos de scroll.
      entryDistance =
        selectorRow && motion.matches ? Math.max(0, bounds.top - trackTop - insetTop) : 0;
      for (const element of [section, layer]) {
        if (entryDistance) element.style.setProperty('--entry-distance', `${entryDistance}px`);
        else element.style.removeProperty('--entry-distance');
      }
      layer.style.top = `${bounds.top - parent.top}px`;
      layer.style.height = `${bounds.height}px`;

      end = new DOMRect(box.left - inset, bounds.top + top, box.width + padding, height + padding);
      surface = columns.matches
        ? undefined
        : ribbonSurface(start, end, reveal, Math.min(devicePixelRatio, 2));
      // Al terminar la pausa sticky, el pie de .hold coincide con el inicio
      // de Sobre mí. Medir desde ahí evita incorporar el scroll actual.
      const photo = portrait.getBoundingClientRect();
      const holdHeight = frame.offsetParent!.getBoundingClientRect().height;
      const aboutTop = about.getBoundingClientRect().top;
      const foot = footer.getBoundingClientRect();
      const copyTop = copy.getBoundingClientRect().top;
      portraitStart = position + aboutTop - window.innerHeight;
      footerStart = position + foot.top - window.innerHeight;
      destination = new DOMRect(
        photo.left - end.left,
        holdHeight + photo.top - aboutTop - top,
        photo.width,
        photo.height,
      );
      if (motion.matches && mark.classList.contains('animated')) {
        const logo = mark.querySelector('svg')!.getBoundingClientRect();
        // Conservar el ancla si AS cabe. Si queda recortado, aprovechar el
        // scroll restante del pie para que se vea el encendido completo.
        const contactEnd =
          logo.bottom - foot.top + insetTop > window.innerHeight
            ? window.innerHeight - foot.height
            : insetTop;
        contactProgress = contactScrollProgress(
          position + aboutTop - insetTop,
          position + foot.top - contactEnd,
          logo.top - aboutTop + logo.height * 0.75 - window.innerHeight,
        );
        contact = bindContact({
          photo,
          logo,
          columns: columns.matches,
          profileBottom: profile.getBoundingClientRect().bottom,
          copyTop,
          left: parent.left,
          right: parent.right,
        });
      }
      available = window.innerHeight - insetTop;
      alignment.reset(position, portraitStart, available);
      // offsetTop ignora la traslación de entrada y se mide respecto a .profile.
      const profileTop = profile.getBoundingClientRect().top - aboutTop;
      partTops = parts.map((part) => (profileTop + part.offsetTop) / available);
      contactTops = contactParts.map((part) => (copyTop - foot.top + part.offsetTop) / available);
      panelBottom = holdHeight - top;
      // En móvil permitir leer la ficha completa antes de empezar a contraerla.
      lead = columns.matches ? Math.max(0, panelBottom - available + margin) : 0;
      maxClearance = columns.matches ? Math.max(0, start.right - end.right) : 0;
      maxMove = Math.min(maxClearance, Math.max(0, start.left - textEdge));
      const rects = buttons.map((button) => button.getBoundingClientRect());
      descent = columns.matches
        ? clearancePower(start.left - maxMove, start.top, end, {
            right: Math.max(...rects.map((rect) => rect.right)),
            bottom: Math.max(...rects.map((rect) => rect.bottom)),
          })
        : 1;
      frame.style.left = `${end.left - parent.left}px`;
      frame.style.top = `${top}px`;
      frame.style.width = `${end.width}px`;
      frame.style.height = `${end.height}px`;
      if (!selectorRow) selector.style.removeProperty('translate');
      render?.(position);
    };

    const update = () => {
      stop?.();
      stop = undefined;
      if (!motion.matches) {
        setDemoState(1, true);
        measure();
        return;
      }
      section.classList.add('entering');
      track.classList.add('moving');
      setDemoState(0, false);
      const state = { progress: 0, exit: 0, contact: 0 };
      // Un solo avance por posición, antes del dibujo del Canvas. La animación
      // pausada no necesita un segundo reloj para seguir el desplazamiento.
      const animation = animate(state, { progress: [0, 1], ease: 'linear', autoplay: false });
      let focusFrame = 0;
      const trails = createTrails(
        frame.querySelector('canvas')!,
        !!this.mesh,
        this.preferences.dark,
        this.preferences.themeCircle,
      );
      if (trails) {
        frame.classList.add('drawing');
        portrait.classList.add('animated');
        mark.classList.add('animated');
      }

      // Durante la selección, el rectángulo se expresa en píxeles relativos al panel.
      bindFrame((box, opacity = 1, lines) => {
        // Ceder las tres líneas al trazado exterior durante el cruce del selector.
        if (state.exit > 0) return;
        frame.style.opacity = String(opacity);
        if (!box || section.inert) {
          trails?.follow();
          render?.(lastPosition);
          return;
        }
        frame.style.transform = `translate(${box.x}px, ${box.y}px)`;
        frame.style.width = `${box.width + padding}px`;
        frame.style.height = `${box.height + padding}px`;
        trails?.update(box.width + padding, box.height + padding, 1);
        trails?.follow(lines);
      });

      const amounts = new Map<HTMLElement, number>();
      const revealParts = (
        blocks: HTMLElement[],
        tops: number[],
        progress: number,
        progressAt: typeof profileProgress,
      ) => {
        blocks.forEach((part, index) => {
          const amount = progressAt(progress, index, tops[index]);
          if (amounts.get(part) === amount) return;
          amounts.set(part, amount);
          part.style.setProperty('--reveal', String(amount));
          part.style.pointerEvents = amount === 0 ? 'none' : '';
        });
      };
      const syncCopy = (position: number) => {
        revealParts(parts, partTops, (position - portraitStart) / available, profileProgress);
        revealParts(
          contactParts,
          contactTops,
          (position - footerStart) / available,
          contactCopyProgress,
        );
      };
      // Durante el encuadre con rueda, compensar el scroll en el mismo evento.
      // Un fotograma de retraso desplazaría tanto la foto como sus anillos.
      const exitProgress = (position: number) =>
        Math.max(0, Math.min(1, (position - portraitStart + lead) / (available + lead)));
      syncSections = (position) => {
        const progress = entryProgress(position, entryStart, entryEnd);
        if (
          state.progress !== progress ||
          state.exit !== exitProgress(position) ||
          state.contact !== contactProgress(position)
        )
          render?.(position, progress);
        else if (state.exit === 1) syncCopy(position);
      };
      // Compartir la lectura previa a los cambios de tamaño y estilo del marco.
      render = (position = scrollY, progress = entryProgress(position, entryStart, entryEnd)) => {
        if (progress !== state.progress) animation.seek(animation.duration * progress);
        state.exit = exitProgress(position);
        state.contact = contactProgress(position);
        const p = state.exit > 0 ? 1 : state.progress;
        const distance = state.exit * (available + lead) - lead;
        const wide = columns.matches;
        const { circle, card, photo } = portraitProgress(distance / available, wide);
        const { horizontal, shape: t, entry } = sceneProgress(p, reveal, wide);
        if (background) background.style.opacity = String(1 - t);
        // Reservar el carril antes de que las miniaturas alcancen la figura
        // (32 % del recorrido). En pantallas estrechas proteger también el texto.
        const shift = Math.min(1, p / 0.32);
        const clearance = maxClearance * shift * shift * (3 - 2 * shift);
        const move = Math.min(clearance, maxMove);
        const width = (start.width - clearance + move) * (1 - horizontal) + end.width * horizontal;
        const height = start.height + (end.height - start.height) * p;
        const x = (start.x - end.x - move) * (1 - horizontal);
        const y = (start.y - end.y) * (1 - p) ** descent;
        // Contraer ambas dimensiones a la vez. La altura nunca incluye
        // la distancia entre las secciones, solo el tamaño del contorno.
        const reach = 1 - (1 - circle) ** 2;
        // La parte de una ficha alta que ya pasó bajo la barra puede seguir
        // allí al iniciar la salida. Recuperar ese espacio sin saltos al encoger.
        const overflow = wide ? 0 : Math.max(0, panelBottom - available + margin) * (1 - reach);
        const w = width + (destination.width - width) * reach;
        const h =
          state.exit > 0
            ? Math.min(
                available + overflow - 2 * margin - Math.min(0, distance),
                height + (destination.height - height) * reach,
              )
            : height;
        section.classList.toggle('leaving', circle > 0);
        if (circle > 0) {
          trails?.follow();
          frame.style.opacity = '1';
        }

        const frameX = x + destination.x * reach;
        // Expresar la ventana útil en coordenadas del marco. El menú y
        // el borde inferior dejan 8 px de margen para las puntas luminosas.
        const bottom = panelBottom + distance;
        // Centrar el marco bajo el menú mientras encoge. El avance cuadrático
        // deja la subida hacia la cabecera móvil para el final del recorrido.
        const centered = bottom - (available + h) / 2;
        const resting = destination.y + distance - available;
        const settle = (Math.max(0, distance) / available) ** 2;
        const initial = panelBottom - (available + height) / 2;
        const targetY =
          distance <= 0 ? 0 : centered - initial * (1 - circle) + (resting - centered) * settle;
        const offset = entryOffset(position, entryStart, entryDistance);
        const frameY =
          state.exit > 0
            ? Math.max(
                bottom - available + margin - overflow,
                Math.min(targetY, bottom - h - margin),
              )
            : y + offset;
        if (contact && trails && state.contact > 0 && photo === 1) {
          const box = trails.toContact(contact, state.contact);
          mark.style.setProperty('--charge', String(box.charge));
          frame.style.transform = `translate(${destination.x + box.x}px, ${destination.y + box.y}px)`;
          frame.style.width = `${box.width}px`;
          frame.style.height = `${box.height}px`;
        } else {
          mark.style.removeProperty('--charge');
          trails?.update(w, h, t, circle, photo, surface);
          frame.style.transform = `translate(${frameX}px, ${frameY}px)`;
          frame.style.width = `${w}px`;
          frame.style.height = `${h}px`;
        }
        // El contenido entra dentro del mismo contorno y queda a escala real al terminar.
        content.style.setProperty('--entry', String(entry * card));
        // La foto viaja con el centro del marco incluso antes de que sea circular.
        const dx = frameX - destination.x + (w - destination.width) / 2;
        const dy = frameY - destination.y + (h - destination.height) / 2;
        portrait.style.setProperty('--photo-offset', photo ? `${dx}px ${dy}px` : '0px 0px');
        portrait.style.setProperty('--photo-scale', String(photo));
        syncCopy(position);
        // Esperar al reajuste de Tab antes de desactivar una ficha invisible.
        const hidden = card === 0 && !focusFrame;
        if (stage.inert !== hidden) stage.inert = hidden;
        // En móvil la fila sigue el borde superior una vez formado el marco.
        if (selectorRow)
          selector.style.translate = `${100 * rowOffset(p, reveal)}vw ${Math.min(0, y) + offset}px`;
        // La ficha sigue el centro y la escala del marco en los dos tramos.
        // Reservar las esquinas al redondearse el contorno.
        const scale =
          (1 - portraitFold(circle)) *
          (1 - 0.4 * circle) *
          Math.min((w - padding) / (end.width - padding), (h - padding) / (end.height - padding));
        const left = frameX + (w - padding - (end.width - padding) * scale) / 2;
        const top = frameY + (h - padding - (end.height - padding) * scale) / 2;
        content.style.transform =
          p >= 1 && state.exit === 0 ? '' : `translate(${left}px, ${top}px) scale(${scale})`;

        // Habilitar los controles cuando el marco ya está cerca del panel.
        const entering = p < 0.95;
        if (section.inert !== entering) section.inert = entering;
        // El recorte puede ocultar toda la ficha aunque el observador
        // todavía detecte el video dentro de la ventana.
        setDemoState(p, card > 0, selectorRow);
      };

      // Tab puede centrar el último botón más allá de la pausa sticky y
      // ocultarlo en el retrato. Alinear la ficha antes de abrir el panel.
      const revealTrigger = ({ target }: FocusEvent) => {
        if (columns.matches || !(target instanceof HTMLElement)) return;
        if (!target.matches('[popovertarget]:focus-visible')) return;
        // Firefox completa el desplazamiento nativo después de focusin.
        cancelAnimationFrame(focusFrame);
        focusFrame = requestAnimationFrame(() => {
          focusFrame = 0;
          if (document.activeElement !== target) return render?.();
          const bounds = target.getBoundingClientRect();
          if (bounds.bottom > innerHeight || bounds.top < menuInset() || scrollY > portraitStart) {
            window.scrollTo({ top: Math.floor(portraitStart), behavior: 'instant' });
            onScroll();
          }
        });
      };
      stage.addEventListener('focusin', revealTrigger);
      measure();
      // Pausar los bucles cuando el marco deja de estar visible.
      let intersects = true;
      const syncVisibility = () => trails?.visible(intersects && !document.hidden);
      document.addEventListener('visibilitychange', syncVisibility);
      syncVisibility();
      const visibility = window.IntersectionObserver
        ? new IntersectionObserver((entries) => {
            intersects = entries[entries.length - 1].isIntersecting;
            syncVisibility();
          })
        : undefined;
      visibility?.observe(frame);

      stop = () => {
        cancelAnimationFrame(focusFrame);
        stage.removeEventListener('focusin', revealTrigger);
        visibility?.disconnect();
        document.removeEventListener('visibilitychange', syncVisibility);
        trails?.visible(false);
        frame.classList.remove('drawing');
        background?.style.removeProperty('opacity');
        render = undefined;
        contact = undefined;
        mark.classList.remove('animated');
        mark.style.removeProperty('--charge');
        portrait.classList.remove('animated');
        portrait.style.removeProperty('--photo-offset');
        portrait.style.removeProperty('--photo-scale');
        for (const part of [...parts, ...contactParts]) {
          part.style.removeProperty('--reveal');
          part.style.removeProperty('pointer-events');
        }
        stage.inert = false;
        syncSections = undefined;
        animation.revert();
        track.classList.remove('moving');
        section.classList.remove('entering', 'leaving');
        section.style.removeProperty('--entry-distance');
        layer.style.removeProperty('--entry-distance');
        selector.style.removeProperty('translate');
        content.style.removeProperty('--entry');
        content.style.removeProperty('transform');
        section.inert = false;
        bindFrame();
        frame.removeAttribute('style');
      };
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    motion.addEventListener('change', update);
    const resize = new ResizeObserver(measure);
    for (const box of [
      track,
      origin,
      actions,
      ...buttons,
      stage,
      section,
      about,
      portrait,
      profile,
      footer,
      mark,
      copy,
    ])
      resize.observe(box);
    return () => {
      window.removeEventListener('scroll', onScroll);
      alignment.disconnect();
      resize.disconnect();
      motion.removeEventListener('change', update);
      stop?.();
    };
  }
}

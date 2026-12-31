import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { App } from './app';
import { contact } from './portfolio';
import { ProjectDemo } from './project-card/project-demo/project-demo';
import { Projects } from './projects/projects';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  afterEach(() => localStorage.clear());

  it('enlaza las secciones en orden y presenta el marco de Fundación', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('nav [aria-current="location"]')?.getAttribute('href')).toBe(
      '#inicio',
    );
    expect(page.querySelector('nav .orbit')?.getAttribute('aria-hidden')).toBe('true');
    expect(page.querySelector('h1')?.textContent).toContain('Andrés');
    const targets = Array.from(page.querySelectorAll<HTMLAnchorElement>('nav a'), (a) => a.hash);
    expect(targets).toEqual(['#inicio', '#proyectos', '#sobre-mi', '#contacto']);
    for (const target of targets) expect(page.querySelector(target)).toBeTruthy();
    expect(page.querySelector('app-cover .role')?.textContent).toContain('Ingeniero de sistemas');
    expect(page.querySelector('app-cover .foot')).toBeNull();
    expect(page.querySelectorAll('app-motion-canvas .outline .tip')).toHaveLength(3);
    expect(page.querySelector('main > app-cover + app-projects')).toBeTruthy();
    expect(page.querySelector('main > app-motion-canvas canvas')).toBeTruthy();
    expect(page.querySelectorAll('.surface > canvas')).toHaveLength(1);
    expect(page.querySelectorAll('.edges canvas[width="0"][height="0"]')).toHaveLength(4);
    const demo = page.querySelector('#project-panel video');
    expect(demo?.getAttribute('poster')).toContain('projects/sana/portada.webp');
    expect(demo?.hasAttribute('src')).toBe(false);
    expect(page.querySelector('#project-panel app-project-demo button')).toBeNull();
    expect(
      page.querySelectorAll('#project-panel app-project-technology-list .badge img'),
    ).toHaveLength(7);
    expect(page.querySelector('#project-panel app-project-technology-list')?.textContent).toContain(
      'Wompi',
    );
    expect(
      page.querySelector('#project-panel button[aria-expanded]')?.getAttribute('aria-expanded'),
    ).toBe('false');
    const cv = page.querySelector('app-cover a[download]');
    expect(cv?.getAttribute('href')).toBe('andres-sandino-cv.pdf');
    expect(cv?.textContent.trim()).toBe('Descargar CV');
    expect(page.querySelector('app-cover a.primary')?.getAttribute('href')).toBe(contact.whatsapp);
    const outgoing = page.querySelectorAll<HTMLAnchorElement>(
      'main a[href]:not([download]), footer a[href]',
    );
    for (const link of outgoing) {
      expect(link.target).toBe('_blank');
      expect(link.relList.contains('noopener')).toBe(true);
    }
    expect(page.querySelector('footer#contacto h2')?.textContent).toBe('Hablemos');
    const mail = page.querySelector('footer .primary');
    expect(mail?.textContent.trim()).toBe(contact.email);
    expect(mail?.getAttribute('href')).toBe('mailto:' + contact.email);
    const instagram = Array.from(page.querySelectorAll('footer a')).find((link) =>
      link.textContent.includes('Instagram'),
    );
    expect(instagram?.getAttribute('aria-disabled')).toBe(contact.instagram ? null : 'true');
    expect(instagram?.getAttribute('href')).toBe(contact.instagram || null);
  });

  it('espera al final del barrido de la fila para preparar la demo', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const projects = fixture.debugElement.query(By.directive(Projects)).injector.get(Projects);
    const demo = fixture.debugElement.query(By.directive(ProjectDemo)).injector.get(ProjectDemo);
    const { setDemoState } = projects.motionTarget();
    for (const row of [true, false]) {
      for (const p of [0.71, 0.72, 0.94, 0.95, 1, 0.8]) {
        setDemoState(p, true, row);
        fixture.detectChanges();
        expect(demo.warm()).toBe(p >= (row ? 0.95 : 0.72));
        expect(demo.active()).toBe(p >= 0.95);
      }
    }
  });

  it('desactiva la demo al ocultar la ficha y reutiliza el video al regresar', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const projects = fixture.debugElement.query(By.directive(Projects)).injector.get(Projects);
    const demo = fixture.debugElement.query(By.directive(ProjectDemo)).injector.get(ProjectDemo);
    const video = fixture.nativeElement.querySelector('video');
    const { setDemoState } = projects.motionTarget();
    for (const visible of [true, false, true]) {
      // La entrada sigue completa durante todo el viaje al retrato y de vuelta.
      setDemoState(1, visible);
      fixture.detectChanges();
      expect(demo.active()).toBe(visible);
      expect(demo.warm()).toBe(visible);
      expect(fixture.nativeElement.querySelector('video')).toBe(video);
    }
  });

  it('libera el origen de la demo descartada al cambiar de ficha', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const video = page.querySelector('video')!;
    video.src = 'demo.mp4';
    let resets = 0;
    video.load = () => resets++;
    page.querySelectorAll<HTMLButtonElement>('.selector button')[1].click();
    await fixture.whenStable();
    expect(video.hasAttribute('src')).toBe(false);
    expect(resets).toBe(1);
  });

  it('conserva el orden del selector y resume las tecnologías sin duplicados', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const names = () =>
      Array.from(page.querySelectorAll('.selector .label'), (el) => el.textContent.trim());
    const buttons = page.querySelectorAll<HTMLButtonElement>('.selector button');
    expect(names()).toEqual(['SANA', 'Room Mind', 'SmartRoom', 'Más proyectos']);
    const covers = Array.from(page.querySelectorAll('.covers img'), (img) =>
      img.getAttribute('src'),
    );
    expect(covers).toEqual([
      'projects/portafolio-mini.webp',
      'projects/redes-mini.webp',
      'projects/rotacion-mini.webp',
    ]);
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
    expect(page.querySelector('.stack')).toBeNull();
    expect(page.querySelector('#project-panel a')?.getAttribute('href')).toBe(
      'https://github.com/SandinoAND/SANA',
    );
    const sanaLinks = Array.from(
      page.querySelectorAll<HTMLAnchorElement>('#project-panel .links a'),
    );
    expect(sanaLinks.map((link) => link.target)).toEqual(['_blank', '_blank']);
    expect(sanaLinks.every((link) => link.relList.contains('noopener'))).toBe(true);
    for (const i of [1, 0, 2, 3]) {
      const previous = page.querySelector('video');
      buttons[i].click();
      await fixture.whenStable();
      expect(
        page.querySelector(i === 3 ? '.tiles .label' : '#project-panel .caption h3')?.textContent,
      ).toContain(i === 3 ? 'Portafolio' : names()[i]);
      expect(page.querySelectorAll('[aria-pressed=true].thumbnail')).toHaveLength(1);
      expect(previous?.isConnected).toBe(false);
      const folder = ['sana', 'room-mind', 'smartroom'][i];
      if (folder) {
        expect(page.querySelectorAll('video')).toHaveLength(1);
        expect(page.querySelector('video')?.poster).toContain(
          'projects/' + folder + '/portada.webp',
        );
        expect(page.querySelector('.all-tools')).toBeTruthy();
      } else {
        expect(page.querySelector('video')).toBeNull();
      }
      if (i === 1) {
        for (const container of ['.links', '.media-links']) {
          const links = page.querySelectorAll('#project-panel ' + container + ' a');
          expect(Array.from(links, (link) => link.getAttribute('href'))).toEqual([
            'https://github.com/SandinoAND/room-mind',
            'https://room-mind.vercel.app',
          ]);
        }
      }
      if (i === 2) {
        for (const container of ['.links', '.media-links']) {
          const links = page.querySelectorAll('#project-panel ' + container + ' a');
          expect(links).toHaveLength(1);
          expect(links[0].getAttribute('href')).toBe(
            'https://github.com/MCarvajalR/SmartRoom/tree/master',
          );
        }
        expect(page.querySelector('.description')?.textContent).toContain('red del campus');
      }
      expect(buttons[i].getAttribute('aria-pressed')).toBe('true');
    }
    expect(names()).toEqual(['SANA', 'Room Mind', 'SmartRoom', 'Más proyectos']);
    expect(page.querySelector('.secondary')?.textContent).toContain('Red para tres secretarías');
    const stack = Array.from(page.querySelectorAll('.stack li'), (tag) => tag.textContent.trim());
    expect(stack).toEqual(
      expect.arrayContaining([
        'HTML',
        'TypeScript',
        'PostgreSQL',
        'AWS',
        'Angular',
        'Spring Boot',
        'Home Assistant',
        'ASP.NET Core',
      ]),
    );
    expect(
      Array.from(page.querySelectorAll('.stack h3'), (heading) => heading.textContent.trim()),
    ).toEqual(['Tecnologías que manejo', 'En aprendizaje', 'Próximos pasos']);
    expect(stack).toHaveLength(24);
    expect(page.querySelectorAll('.stack li img[alt=""]')).toHaveLength(24);
    expect(page.querySelectorAll('.current li')).toHaveLength(18);
    expect(page.querySelectorAll('.stages li')).toHaveLength(6);
    expect(stack).not.toContain('Vercel');
    expect(new Set(stack).size).toBe(stack.length);
    expect(page.querySelector('.more')?.textContent).toContain('Más proyectos');
    expect(page.querySelector('dialog')).toBeNull();
    expect(page.querySelectorAll('.secondary article')).toHaveLength(3);
    expect(page.querySelector('.secondary')?.textContent).toContain('Predicción de rotación');
    const rows = page.querySelectorAll<HTMLButtonElement>('.tiles button');
    expect(rows[0].getAttribute('aria-expanded')).toBe('false');
    expect(rows[0].classList.contains('tutorial')).toBe(true);
    expect(page.querySelectorAll('.tutorial')).toHaveLength(1);
    expect(rows[0].textContent.trim()).toBe('Portafolio · Andrés Sandino');
    rows[1].click();
    await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('.secondary .back')!.click();
    await fixture.whenStable();
    expect(rows[0].classList.contains('tutorial')).toBe(true);
    expect(localStorage.getItem('portfolio.moreProjectsSeen')).toBeNull();
    rows[0].click();
    await fixture.whenStable();
    expect(page.querySelector('.tutorial')).toBeNull();
    expect(page.querySelector('.expanded a[href*="github.com"]')).toBeTruthy();
    expect(page.querySelector('.expanded .capture')?.getAttribute('src')).toBe(
      'projects/portafolio.webp',
    );
    expect(page.querySelector('.expanded a[href$=".webp"]')).toBeNull();
    expect(page.querySelector('.expanded .summary')?.textContent).toContain('Anime.js');
    expect(page.querySelectorAll('.secondary .badge')).toHaveLength(4);
    expect(page.querySelectorAll('.secondary .badge img')).toHaveLength(4);
    expect(page.querySelector('.secondary .all-tools')).toBeNull();
    expect(rows[0].getAttribute('aria-expanded')).toBe('true');
    page.querySelector<HTMLButtonElement>('.back')!.click();
    await fixture.whenStable();
    expect(page.querySelector<HTMLElement>('.gallery')?.inert).toBe(false);
    expect(page.querySelectorAll('.secondary .demo-thumbnail')).toHaveLength(3);
    rows[1].click();
    await fixture.whenStable();
    expect(rows[0].getAttribute('aria-expanded')).toBe('false');
    expect(rows[1].getAttribute('aria-expanded')).toBe('true');
    expect(page.querySelector<HTMLElement>('.gallery')?.inert).toBe(true);
    expect(page.querySelector('.expanded .capture')?.getAttribute('alt')).toContain('Cisco');
    expect(
      Array.from(page.querySelectorAll('.expanded .badge'), (tag) => tag.textContent.trim()),
    ).toEqual(['Cisco Packet Tracer', 'VLSM', 'OSPF', 'EIGRP', 'RIPv2', 'DHCP', 'DNS', 'FTP']);
    expect(
      page.querySelector('.expanded a[href="/projects/redes-informe.pdf"]')?.textContent,
    ).toContain('Ver informe completo');
    page.querySelector<HTMLButtonElement>('.secondary .back')!.click();
    await fixture.whenStable();
    rows[2].click();
    await fixture.whenStable();
    expect(page.querySelectorAll('.expanded .badge img')).toHaveLength(9);
    expect(page.querySelector('.expanded a[href$=".webp"]')).toBeNull();
    expect(page.querySelector('.tutorial')).toBeNull();
    buttons[0].click();
    await fixture.whenStable();
    buttons[3].click();
    await fixture.whenStable();
    expect(page.querySelector('.secondary [aria-expanded=true]')).toBeNull();
    expect(page.querySelector('.tutorial')).toBeNull();
    expect(localStorage.getItem('portfolio.moreProjectsSeen')).toBe('3');
  });

  it('traduce la navegación y los proyectos y recuerda el idioma', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    page.querySelector('button')?.click();
    await fixture.whenStable();
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Andrés Sandino | Software Developer');
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toContain(
      'Systems Engineering student',
    );
    expect(page.querySelector('nav a')?.textContent).toBe('Home');
    expect(page.querySelector('h2')?.textContent).toBe('Featured projects');
    expect(page.querySelector('#project-panel .description')?.textContent).toContain('web portal');
    expect(page.querySelector('#project-panel button[aria-expanded]')?.textContent).toContain(
      'View all',
    );
    expect(localStorage.getItem('portfolio.language')).toBe('en');
  });

  it('recupera el tema guardado y permite cambiarlo', async () => {
    localStorage.setItem('portfolio.theme', 'dark');
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(document.documentElement.style.colorScheme).toBe('dark');
    page.querySelectorAll('button')[1].click();
    await fixture.whenStable();
    expect(document.documentElement.style.colorScheme).toBe('light');
    expect(localStorage.getItem('portfolio.theme')).toBe('light');
  });
});

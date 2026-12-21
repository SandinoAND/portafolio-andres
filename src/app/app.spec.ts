import { TestBed } from '@angular/core/testing';
import { App } from './app';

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
    expect(page.querySelectorAll('canvas')).toHaveLength(1);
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
    expect(page.querySelector('.actions button:disabled')).toBeTruthy();
    expect(page.querySelector('.actions a')?.hasAttribute('href')).toBe(false);
    expect(page.querySelector('footer#contacto')).toBeTruthy();
  });

  it('conserva el orden del selector y resume las tecnologías sin duplicados', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const names = () =>
      Array.from(page.querySelectorAll('.selector .label'), (el) => el.textContent.trim());
    const buttons = page.querySelectorAll<HTMLButtonElement>('.selector button');
    expect(names()).toEqual(['SANA', 'Room Mind', 'SmartRoom', 'Más proyectos']);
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
      expect(page.querySelector('#project-panel h3')?.textContent).toContain(names()[i]);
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
    expect(page.querySelector('.secondary')?.textContent).toContain('Caso de redes');
    const stack = Array.from(page.querySelectorAll('.stack li'), (tag) => tag.textContent);
    expect(stack).toEqual(
      expect.arrayContaining([
        'Next.js',
        'TypeScript',
        'PostgreSQL',
        'Wompi',
        'Angular',
        'Spring Boot',
        'Home Assistant',
        'Postman',
      ]),
    );
    expect(new Set(stack).size).toBe(stack.length);
    expect(page.querySelector('.more')?.textContent).toContain('Más proyectos');
    expect(page.querySelector('dialog')).toBeNull();
    expect(page.querySelectorAll('.secondary article')).toHaveLength(3);
    expect(page.querySelector('.secondary')?.textContent).toContain('Predicción de rotación');
    expect(page.querySelector('article a[href*="github.com"]')).toBeTruthy();
  });

  it('traduce la navegación y los proyectos y recuerda el idioma', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    page.querySelector('button')?.click();
    await fixture.whenStable();
    expect(document.documentElement.lang).toBe('en');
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

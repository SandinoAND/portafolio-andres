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
    expect(page.querySelectorAll('.dog')).toHaveLength(1);
    expect(page.querySelector('#proyectos .piece:first-child .dog')).toBeTruthy();
    expect(page.querySelector('.actions button:disabled')).toBeTruthy();
    expect(page.querySelector('.actions a')?.hasAttribute('href')).toBe(false);
    expect(page.querySelector('footer#contacto')).toBeTruthy();
  });

  it('conserva las tecnologías en cada ficha y omite el resumen general', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const tags = Array.from(page.querySelectorAll('.tags span'), (tag) => tag.textContent);
    expect(page.querySelector('.stack')).toBeNull();
    expect(tags).toContain('Anime.js');
    const names = Array.from(
      page.querySelectorAll('.cards > .piece > app-project-card h3'),
      (title) => title.textContent.trim(),
    );
    expect(names).toEqual(['Fundación Dejando Huellas Felices', 'SmartRoom', 'Room']);
    expect(page.querySelector('.more')?.textContent).toContain('Más proyectos');
    expect(page.querySelector('dialog')).toBeNull();
    expect(page.querySelectorAll('.secondary article')).toHaveLength(2);
    expect(page.querySelector('.secondary .networks')?.textContent).toContain('Instagram');
    expect(page.querySelector('article')?.querySelector('a')).toBeNull();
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

import {
  afterNextRender,
  computed,
  DestroyRef,
  effect,
  inject,
  Injectable,
  Injector,
  signal,
} from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { messages } from './messages';

type Language = keyof typeof messages;
type Theme = 'dark' | 'light';

// Si se cambia otra preferencia antes de la captura, el navegador cancela
// la transición anterior. El cambio de preferencia se sigue aplicando.
function allowInterruption(transition: ViewTransition) {
  void transition.ready.catch((error: unknown) => {
    if (!(error instanceof DOMException && error.name === 'AbortError')) throw error;
  });
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Si el navegador bloquea el almacenamiento, la elección dura esta visita.
  }
}

/** Comparte el idioma y el tema en todo el portafolio. */
@Injectable({ providedIn: 'root' })
export class Preferences {
  private readonly injector = inject(Injector);
  private readonly selectedLanguage = signal<Language>(
    read('portfolio.language') === 'en' ? 'en' : 'es',
  );
  private readonly system = window.matchMedia?.('(prefers-color-scheme: dark)');
  private readonly manualTheme = read('portfolio.theme');
  private readonly theme = signal<Theme>(
    this.manualTheme === 'light' || this.manualTheme === 'dark'
      ? this.manualTheme
      : this.system?.matches
        ? 'dark'
        : 'light',
  );

  readonly language = this.selectedLanguage.asReadonly();
  readonly text = computed(() => messages[this.language()]);
  readonly nextLanguage = computed(() => (this.language() === 'es' ? 'EN' : 'ES'));
  readonly dark = computed(() => this.theme() === 'dark');

  // Las versiones anteriores solo registraban haber visto la galería.
  private readonly hintVersion = '3';
  private readonly portfolioOpened = signal(
    read('portfolio.moreProjectsSeen') === this.hintVersion,
  );
  readonly showProjectHint = computed(() => !this.portfolioOpened());

  /** Completa la guía solo cuando se abre la ficha del portafolio. */
  markPortfolioOpened(): void {
    if (this.portfolioOpened()) return;
    this.portfolioOpened.set(true);
    save('portfolio.moreProjectsSeen', this.hintVersion);
  }

  private reveal?: { x: number; y: number };

  /** Lee el radio ya interpolado por CSS, incluida la aceleración de la transición. */
  readonly themeCircle = () => {
    if (!this.reveal) return;
    const style = getComputedStyle(document.documentElement, '::view-transition-new(root)');
    const radius = /^circle\(([\d.]+)px/.exec(style.clipPath);
    return radius ? { ...this.reveal, radius: Number(radius[1]) } : undefined;
  };

  private readonly followSystem = () => {
    this.theme.set(this.system?.matches ? 'dark' : 'light');
    this.applyTheme();
  };

  private readonly applyTheme = () => {
    document.documentElement.style.colorScheme = this.theme();
  };

  constructor() {
    const meta = inject(Meta);
    this.applyTheme();
    if (this.manualTheme !== 'dark' && this.manualTheme !== 'light') {
      this.system?.addEventListener('change', this.followSystem);
    }
    inject(DestroyRef).onDestroy(() =>
      this.system?.removeEventListener('change', this.followSystem),
    );

    effect(() => {
      document.documentElement.lang = this.language();
      document.title = this.text().title;
      meta.updateTag({ name: 'description', content: this.text().description });
    });
  }

  /** Cambia todos los textos sin volver a crear la vista. */
  toggleLanguage(): void {
    const change = () => {
      this.selectedLanguage.update((current) => (current === 'es' ? 'en' : 'es'));
      save('portfolio.language', this.language());
    };

    if (
      !document.startViewTransition ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      !CSS.supports('selector(:active-view-transition-type(language))') ||
      !CSS.supports('view-transition-name: match-element') ||
      !CSS.supports('view-transition-class: translation')
    ) {
      change();
      return;
    }

    const transition = document.startViewTransition({
      types: ['language'],
      update: () =>
        new Promise<void>((resolve) => {
          // La segunda captura debe incluir los textos que Angular acaba de traducir.
          afterNextRender(() => resolve(), { injector: this.injector });
          change();
        }),
    });
    allowInterruption(transition);
  }

  /**
   * Sustituye el tema del sistema por la elección del visitante.
   * @param button Botón cuyo centro da origen al círculo, incluso al usar el teclado.
   */
  toggleTheme(button: HTMLButtonElement): void {
    this.system?.removeEventListener('change', this.followSystem);
    const change = () => {
      this.theme.set(this.dark() ? 'light' : 'dark');
      this.applyTheme();
      save('portfolio.theme', this.theme());
    };

    // Sin soporte o con movimiento reducido, el cambio se aplica de inmediato.
    if (
      !document.startViewTransition ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      change();
      return;
    }

    const { left, top, width, height } = button.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const root = document.documentElement;
    root.style.setProperty('--theme-origin', `${x}px ${y}px`);
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty('--theme-radius', `${radius}px`);
    const circle = { x, y };
    const transition = document.startViewTransition(() => {
      this.reveal = circle;
      change();
    });
    allowInterruption(transition);
    // Un segundo clic puede iniciar otro círculo antes de que termine el anterior.
    const clear = () => {
      if (this.reveal === circle) this.reveal = undefined;
    };
    transition.finished.then(clear, clear);
  }
}

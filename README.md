# PortafolioAndres

## SEO y vista previa al compartir

El HTML inicial incluye el título, la descripción, Open Graph, Twitter Cards y
el perfil de Andrés en JSON-LD. Al cambiar el idioma, Angular actualiza el
título y la descripción del navegador. Si editas los textos en español, mantén
sincronizados [index.html](src/index.html) y [messages.ts](src/app/messages.ts).
La tarjeta social usa [og-image.jpg](public/og-image.jpg) de 1200 × 630 px.

Para publicar en la raíz del dominio, configura `SITE_URL` con su dirección
HTTPS definitiva en el entorno de compilación y ejecuta `npm run build`.
Publica el contenido de `dist/portafolio-andres/browser`.

El paso [postbuild](scripts/seo.mjs) añade la URL canónica y las URL absolutas
de la página y la imagen social. También genera `sitemap.xml` y lo enlaza desde
`robots.txt`. Sin `SITE_URL` se omiten esos datos. Ejecutar `ng build` directamente
omite el paso de npm.

Para comprobarlo en PowerShell con un dominio de prueba, ejecuta en una sesión temporal

```powershell
$env:SITE_URL = 'https://portfolio.example'
npm run build
Get-Content dist/portafolio-andres/browser/robots.txt
Get-Content dist/portafolio-andres/browser/sitemap.xml
```

Comprueba en el código fuente del HTML generado que `canonical`, `og:url` y
`og:image` usan el dominio elegido. Genera una compilación con el dominio real antes de publicar.

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.2.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

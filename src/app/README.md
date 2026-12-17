# Estructura provisional

En `app.html` se ve el orden de la página. `app.ts` importa los componentes y
`app.css` los distribuye en bloques. Cada carpeta reúne la plantilla HTML,
los estilos CSS y la lógica TypeScript de su componente.

- `navigation/` contiene el encabezado, las anclas y los controles de tema e idioma.
- `projects/` muestra las fichas y genera el resumen de tecnologías sin duplicados.
- `about/` organiza la formación, el perfil, los intereses y la colaboración.
- `contact/` contiene el pie de página y el enlace para volver al inicio.
- `cover/cover.html` contiene el nombre, las acciones y el SVG provisional.
  `cover.ts` dibuja las elipses y `cover.css` permite que las acciones se ajusten al ancho.
  La descarga permanece deshabilitada. Añade la URL completa en `contact.whatsapp`
  de `portfolio.ts` para habilitar Conectar.
- `scroll-demo/scroll-demo.ts` enlaza Anime.js con la pista al pie de la portada.
  Cambia `travelPercent` de 100 a 50 para limitar el recorrido a la mitad.
- `portfolio.ts` reúne los proyectos y los canales de contacto. Cada entrada de
  `projects` alimenta una ficha de `project-card/`. Su TypeScript recibe los datos,
  el HTML omite enlaces ausentes y el CSS organiza la ficha. Usa los mismos nombres
  de tecnología en todas las fichas. Escribe el correo sin el prefijo mailto.
- `messages.ts` contiene los textos de portada y Sobre mí, etiquetas y navegación
  en español e inglés. `preferences.ts` conserva el tema y el idioma.
  Los colores y fuentes se definen en `../styles.css`. Los archivos y licencias de
  [Instrument Sans](https://github.com/google/fonts/tree/main/ofl/instrumentsans)
  y [Selawik](https://github.com/microsoft/Selawik/releases/tag/1.01) están en `public/fonts/`.

Ejecuta `npm start`. En escritorio y móvil, recorre la navegación con Tab y Enter,
cambia el idioma y el tema, recarga y comprueba el retorno desde el pie. Baja y
sube para mover el marcador. Con movimiento reducido debe permanecer fijo.
Verifica con `npm test -- --watch=false` y `npm run build`.

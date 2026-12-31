# Estructura provisional

En `app.html` se ve el orden de la página. `app.ts` importa los componentes y
`app.css` los distribuye en bloques. Cada carpeta reúne la plantilla HTML,
los estilos CSS y la lógica TypeScript de su componente.

- `navigation/` contiene el encabezado, las anclas y los controles de tema e idioma.
  Solo la barra central permanece arriba. El logo y los controles suben con la portada.
  Las anclas usan el desplazamiento suave del navegador. El menú determina la
  sección activa al recibir el scroll y escribe `--position` solo en `.orbit`
  en el siguiente requestAnimationFrame. Mantén esta separación para que la
  lectura de scrollY del lienzo no fuerce el cálculo del ancho del indicador.
  La punta de 7 px conserva su tamaño. Prueba bajar y subir por Proyectos, navegar con Tab y Enter y volver
  desde Contacto. Con movimiento reducido la punta salta entre secciones.
- [motion/](motion/README.md) controla la capa de dibujo compartida. En app.html,
  Portada y Proyectos son secciones hermanas y se conectan a MotionCanvas mediante from y to.
- [projects/](projects/README.md) presenta el selector manual y las fichas.
- `about/` organiza la formación, el perfil, los intereses y la colaboración.
- `contact/` contiene los canales de contacto del pie de página.
- `cover/cover.html` contiene el nombre, las acciones y el origen de la figura.
  Sustituye `public/andres-sandino-cv.pdf` para actualizar el CV. Conectar usa
  `contact.whatsapp` de `portfolio.ts` y comparte el icono de WhatsApp con Contacto.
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
sube para reunir y separar los contornos del marco de Fundación.
Verifica con `npm test -- --watch=false` y `npm run build`.

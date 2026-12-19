# Estructura provisional

En `app.html` se ve el orden de la página. `app.ts` importa los componentes y
`app.css` los distribuye en bloques. Cada carpeta reúne la plantilla HTML,
los estilos CSS y la lógica TypeScript de su componente.

- `navigation/` contiene el encabezado, las anclas y los controles de tema e idioma.
  Solo la barra central permanece arriba. El logo y los controles suben con la portada.
  Las anclas usan el desplazamiento suave del navegador y Anime.js sincroniza la estela entre
  anclas. Prueba bajar y subir por el carrusel, navegar con Tab y Enter y volver
  desde Contacto. Con movimiento reducido la punta salta entre secciones.
- `projects/` muestra las fichas con las tecnologías de cada proyecto.
- `about/` organiza la formación, el perfil, los intereses y la colaboración.
- `contact/` contiene el pie de página y el enlace para volver al inicio.
- `cover/cover.html` contiene el nombre, las acciones y el marco que se proyecta en Proyectos.
  `cover.ts` sincroniza la posición y el tamaño del marco con el scroll mediante Anime.js.
  Diez estelas verdes en claro y azules en oscuro recorren la cinta. Abre `/?figura=red`
  para comparar la red neuronal de `neural.ts`. `outline.ts` transforma ambas figuras en el mismo marco.
  En `trails.ts` se dibujan el brillo, las puntas y las colas sobre un lienzo.
  El SVG de `outline.css` mantiene el marco fijo con movimiento reducido. En `cover.css` ajusta `--travel` (scroll adicional)
  y `--reveal` (inicio del fundido). `project-card/preview.css` presenta la maqueta de Fundación en la primera tarjeta.
  Al detenerte, el marco mantiene su posición y los trazos siguen avanzando. Sube para
  invertir el recorrido. En móvil el marco rodea la primera ficha. Con movimiento reducido la cinta y el marco son estáticos.
  La descarga permanece deshabilitada. Añade la URL completa en `contact.whatsapp`
  de `portfolio.ts` para habilitar Conectar.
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

# Proyectos destacados

[projects.html](projects.html) monta los botones en orden de lectura, el único
panel activo y la cuarta tarjeta con los secundarios y el resumen. [projects.css](projects.css)
sitúa el selector a la derecha o arriba hasta 46rem. Los botones nativos admiten
Tab, Enter y Espacio. La etiqueta resaltada y aria-pressed identifican la selección.

## Pausa al entrar

[app.css](../app.css) define `--project-pause` en 18svh, con límites de 100 y
180 px de desplazamiento. El bloque y la capa del marco usan sticky bajo la barra
durante esa distancia. La rueda, el teclado y los gestos siguen siendo nativos.
Prueba 0px para quitar la pausa. Con movimiento reducido queda en 0px y la
selección es inmediata.

## Recorrido de selección

[projects.ts](projects.ts) empieza con SANA. Una vez que la portada entrega
el marco, Anime.js controla el pliegue de la ficha y el avance de tres trazos SVG.
Cada punta sigue su trazo SVG hasta el borde del panel. Allí el mismo lienzo
que dibuja la portada prolonga la trayectoria y conserva el brillo y la punta.
[route.ts](route.ts) calcula los contornos a partir del tamaño de las miniaturas
y de sus huecos. Cada tarjeta intermedia añade un lateral en zigzag. En móvil se
intercambian los ejes. La separación `spacing` es de 5 px en escritorio y 3.5 px en móvil.

En [exchange.ts](exchange.ts), `foldMs` controla el pliegue (205 ms).
El recorrido base dura `routeMs` (800 ms) más `stepMs` (100 ms) por tarjeta
intermedia. Cada punta enlaza con el panel al llegar a la miniatura. La ficha
empieza a abrirse con la primera y las siguientes llegan 95 y 210 ms después.
`overlapMs` adelanta la apertura 140 ms sin prolongar la selección. El lienzo
de [trails.ts](../motion/trails.ts) forma el marco y conserva las posiciones
al terminar el intercambio. La curva `glide` iguala la velocidad de llegada
con el ritmo de reposo (una vuelta cada 10 s). `settleMs` reserva 1000 ms
para el frenado sin retrasar la aparición del contenido. El último tramo
se recorta en el punto de unión exacto con el SVG. La conexión se apaga
al mismo ritmo que la cola del marco mediante `frameIntensity`.
Desplazar la página o cambiar su tamaño completa la selección.

## Contenido y demos

En [portfolio.ts](../portfolio.ts), edita `projects` para SANA, Room Mind y
SmartRoom, y `secondaryProjects` para Más proyectos. Cada ficha usa textos ES/EN.
El resumen combina las tecnologías de ambos grupos por nombre sin duplicados.
`featured: true` muestra una etiqueta en la ficha. Los SVG de todas las
tarjetas están en `public/projects/logos`.

Cada demo define MP4, portada WebP y dimensiones. La miniatura solo carga la
portada. En contenedores de hasta 32rem, `mobilePosition` ajusta el encuadre
del reproductor y su portada. Compara el 39% de Room Mind con el 55% de SANA.
SmartRoom conserva la grabación de fondo y solo enlaza a GitHub.
SANA y Room Mind enlazan a GitHub y al sitio publicado mediante `deployment`. El selector entrega una lista de una ficha
o una lista vacía para Más proyectos. Angular usa el nombre como clave para
destruir el reproductor anterior, pausar el video y reiniciar los observadores.

[project-card.html](../project-card/project-card.html) presenta la ficha.
[project-card.css](../project-card/project-card.css) coloca la demo como fondo
de toda la tarjeta. El texto determina la altura en móvil, que se mantiene
cuando empieza el video.

Los símbolos de las tecnologías se sirven localmente. Sus fuentes son
[Next.js](https://vercel.com/geist/brands#next-js),
[React](https://github.com/reactjs/react.dev/tree/main/public/images/brand),
[TypeScript](https://www.typescriptlang.org/branding/),
[Tailwind CSS](https://tailwindcss.com/brand),
[NestJS](https://github.com/nestjs/nestjs.com/blob/master/public/logo.svg) y
[PostgreSQL](https://wiki.postgresql.org/wiki/Logo).
El panel «Ver todas» está en
[project-technology-list](../project-card/project-technology-list/project-technology-list.ts).
Se abre al pasar el puntero, hacer clic o usar Enter o Espacio. Comprueba que
se puede recorrer el panel y cerrarlo con Escape, con su botón de cierre, al
volver a pulsar «Ver todas», al pulsar fuera o al desplazar la página.
Al desplazar la página, el panel conserva su posición durante el fundido de
cierre. La ficha conserva su altura al abrirlo. `--panel-motion` ajusta
la duración de la transición y el panel usa el tema activo del portafolio.
Los demás símbolos proceden de [Simple Icons](https://simpleicons.org/) y
[Wompi](https://wompi.co/es/co/desarrolladores/recursos-graficos).

[project-demo.ts](../project-card/project-demo/project-demo.ts) asigna el MP4
cuando la demo se acerca a la ventana después del 72 % de la transición.
El margen de carga es de 160 px bajo la ventana y se puede ajustar en
`nearObserver`. La reproducción requiere que la entrada alcance el 95 %,
que la demo se vea debajo de la barra y que la pestaña esté visible. Con movimiento
reducido o si el navegador bloquea la reproducción automática, se muestra la portada.

## Verificación

Ejecuta npm start y entra desde la portada. Baja despacio hasta ver el panel estable bajo la barra y continúa hacia Sobre mí.
Prueba SANA ↔ Más proyectos y después Room Mind ↔ SmartRoom con clic, toque y teclado. Comprueba que solo el panel termina
enmarcado, que Más proyectos se abre y que puedes bajar hasta Sobre mí.
Repite en móvil y con movimiento reducido. Ejecuta npm test -- --watch=false
y npm run build.

En la pestaña Red de las herramientas del navegador, filtra por MP4 y recarga
desde Inicio. Baja a Proyectos y comprueba cuándo aparece la solicitud.
Cambia de proyecto y cambia de pestaña para verificar la pausa automática.
Con movimiento reducido, comprueba que se muestre la portada de la demo.

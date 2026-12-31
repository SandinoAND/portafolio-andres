# Proyectos destacados

[projects.html](projects.html) monta los botones en orden de lectura, el único
panel activo y la cuarta tarjeta con los secundarios y el resumen. [projects.css](projects.css)
sitúa el selector a la derecha o arriba hasta 46rem, salvo en horizontal. Los botones nativos admiten
Tab, Enter y Espacio. La etiqueta resaltada y aria-pressed identifican la selección.

## Teléfonos en horizontal

Desde 34rem de ancho y hasta 30rem de alto, el selector queda a la derecha.
En [projects.css](projects.css), `--space` reserva espacio para las estelas
arriba y abajo. Prueba a cambiarlo de 1.25rem a 1.5rem para ver cómo se
reduce el alto del panel. El recorrido se calcula con las posiciones de los botones.

[project-card.css](../project-card/project-card.css) compacta el texto sobre el video.
Si la ficha mide menos de 36rem de ancho, las tecnologías se consultan desde
«Ver todas». En «Más proyectos» se puede desplazar el contenido dentro del marco.
Prueba a 667 × 375 y 844 × 390, cambia entre las tres demos, abre el panel
de tecnologías, ciérralo con Escape y abre una captura de la galería.
Al volver a vertical, comprueba que las miniaturas se sitúen arriba.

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

Al seleccionar, se miden primero el panel y las cuatro miniaturas. El selector
genera segmentos absolutos para el SVG y reutiliza el muestreo por distancia
de [contact-path.ts](../motion/contact-path.ts) para localizar las puntas.
Las curvas cuadráticas usan 32 pasos y la tabla se consulta por interpolación.
Evita medir el SVG después de escribir sus atributos. Un ResizeObserver local
actualiza el perímetro si cambia la caja al abrir la ficha. Se desconecta al
terminar o cancelar. Para verificarlo, cambia de selección durante el cruce,
gira la pantalla y vuelve desde Más proyectos con el teclado.

## Contenido y demos

En [portfolio.ts](../portfolio.ts), edita `projects` para SANA, Room Mind y
SmartRoom, y `secondaryProjects` para Más proyectos. Cada ficha usa textos ES/EN.
Cada proyecto secundario incluye una captura local en `public/projects` y su texto
alternativo bilingüe. El resumen usa las listas independientes `current`, `learning`
y `next` de `technologySummary` en ese mismo archivo.
Para añadir una tecnología, registra el nombre y el archivo en `technologyLogos`
y añade `technology(nombre)` a la lista correspondiente. Los archivos se sirven
desde `public/projects/logos`. El resumen comparte las etiquetas de las fichas.
[technology-summary.css](technology-summary.css) define la cuadrícula y adapta
las filas al ancho y la altura disponibles. En escritorio, el resumen reserva su
espacio y las tres miniaturas se reparten el resto de la altura. Ajusta
--tag-height y --spacing para cambiar el alto y la separación de las etiquetas.
Comprueba que los 24 nombres y la frase final se vean sin desplazar el panel a
1536 × 620 y 960 × 540. En móvil prueba 320 × 568 y 390 × 844. Las tres
miniaturas forman una fila y las etiquetas se ajustan al ancho del nombre.
El texto de cierre se edita en la clave motivation de [messages.ts](../messages.ts).

Los nuevos símbolos provienen de [Devicon](https://github.com/devicons/devicon)
(licencia en `public/projects/logos/devicon-LICENSE.txt`),
[Anime.js](https://animejs.com/assets/images/favicon.png) y de Iconify para
[WebSocket](https://api.iconify.design/logos/websocket.svg),
[Google Colab](https://api.iconify.design/simple-icons/googlecolab.svg) y
[Cisco](https://api.iconify.design/simple-icons/cisco.svg). ASP.NET Core usa la marca .NET Core.

[more-projects.ts](more-projects.ts) controla la vista previa y la selección fija.
[thumbnail.css](thumbnail.css) comparte el formato de las miniaturas del selector
y de la galería. En [more-projects.css](more-projects.css), ajusta la altura de
.thumbnail y la opacidad --gradient-strength de la ficha abierta (0 a 1).
La captura cubre el panel. El campo opcional `report` enlaza el informe de Redes
guardado en `public/projects/redes-informe.pdf` mediante «Ver informe completo». La galería
sigue montada a escala en la esquina superior izquierda, sin controles activos
hasta regresar. En more-projects.ts, openingMs (540 ms) y closingMs (450 ms)
controlan la duración. La captura se desplaza y escala con el recorte de la ficha
desde la posición medida de la miniatura. Al regresar, la galería queda fija
y la ficha se contrae hasta su miniatura original. Escape durante la apertura
invierte el recorrido desde el fotograma actual. Con movimiento reducido el cambio es
inmediato. Prueba pasar el ratón durante 250 ms, hacer clic o tocar la miniatura
para ir y volver. Escape regresa a la galería y restaura el foco. ProjectTechnologyList
usa el modo inline para mostrar todas las etiquetas en la ficha.
En la primera visita la galería espera a que termine el intercambio y destaca
la primera miniatura (Portafolio) con pulsos de 950 ms hasta abrir esa ficha.
Abrir otro proyecto o recargar conserva la guía pendiente. Solo al abrir el
portafolio se guarda la versión 3 de la guía.
En more-projects.css, guide controla los pulsos y fade-back el fundido de 260 ms
del botón de regreso. Con movimiento reducido solo se resalta el borde.
Para repetir la primera visita, borra `portfolio.moreProjectsSeen` de localStorage y recarga.
Prueba el puntero sobre una tarjeta y su enlace, clic para fijar y cerrar, y Tab,
Enter y Espacio para alternar tarjetas. Cambia de panel y vuelve para verlas cerradas.

`featured: true` muestra una etiqueta en la ficha. Los SVG de todas las
tarjetas están en `public/projects/logos`.

El selector de Más proyectos usa `thumbnail` (WebP de 360 px de alto).
Al abrir la galería se cargan las capturas `screenshot` en WebP sin pérdida
a resolución original. La galería y el detalle comparten el mismo archivo
para conservar el encuadre durante la transición y evitar una descarga al ampliar.

Cada demo define MP4, portada WebP y dimensiones. La miniatura solo carga la
portada. En contenedores de hasta 32rem, `mobilePosition` ajusta el encuadre
del reproductor y su portada. Compara el 39% de Room Mind con el 55% de SANA.
SmartRoom conserva la grabación de fondo y solo enlaza a GitHub.
SANA y Room Mind enlazan a GitHub y al sitio publicado mediante `deployment`. El selector entrega una lista de una ficha
o una lista vacía para Más proyectos. Angular usa el nombre como clave para
destruir el reproductor anterior, pausar el video y reiniciar los observadores.
Al destruir la demo, se retira el atributo src y se llama a load() para
cancelar la carga anterior. Al salir de la ventana o cambiar de pestaña se
mantiene la fuente para poder reanudar sin volver al primer fotograma.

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

En móvil, el ancho del panel depende de la ventana. El servicio de movimiento
mantiene la ficha a escala completa hasta que entra Sobre mí. Si Tab lleva
«Ver todas» fuera de la zona visible, alinea el final de la ficha con el pie
de la ventana. Para probarlo, usa 320 × 568 y 390 × 844, entra en Proyectos
desde el menú y recorre SANA con Tab. Comprueba que se ve el foco, pulsa
Enter y verifica que Escape lo devuelve al botón. Repite con un toque tras
desplazarte 480 px y 240 px respectivamente desde el ancla. El título del
panel y «Cerrar» deben caber incluso si la ficha empieza a encogerse.

Los demás símbolos proceden de [Simple Icons](https://simpleicons.org/) y
[Wompi](https://wompi.co/es/co/desarrolladores/recursos-graficos).

[project-demo.ts](../project-card/project-demo/project-demo.ts) asigna el MP4
cuando la demo se acerca a la ventana desde el 72 % de la transición con
selector lateral. Si las miniaturas entran en fila, espera al 95 % para que
la apertura del MP4 no coincida con el barrido horizontal. El póster sigue
visible hasta que comienza la reproducción. Al volver se reutiliza el video.
El margen de carga es de 160 px bajo la ventana y se puede ajustar en
`nearObserver`. La reproducción requiere que la entrada alcance el 95 %,
que la demo se vea debajo de la barra y que la pestaña esté visible. Al cerrar
el marco sobre el retrato, `setDemoState` pausa el video aunque su rectángulo
siga en pantalla. Al volver a Proyectos continúa desde el mismo instante
si sigue seleccionada la misma ficha. Con movimiento
reducido o si el navegador bloquea la reproducción automática, se muestra la portada.

Los videos conservan 1280 × 720 a 60 fps. Para renovar una demo, exporta
desde la grabación original con H.264, `-preset slow -crf 22 -pix_fmt yuv420p
-movflags +faststart`. El último parámetro coloca el índice al principio del
MP4 para facilitar el inicio de la reproducción. Evita recomprimir el archivo
ya publicado.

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

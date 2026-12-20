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

[projects.ts](projects.ts) empieza con Fundación. Una vez que la portada entrega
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

En [portfolio.ts](../portfolio.ts), cada tecnología recibe name y un uso
opcional en use.es y use.en. El resumen reúne destacados y secundarios por
nombre sin espacios exteriores. La [ficha](../project-card/project-card.html)
reutiliza las vistas provisionales en las miniaturas y omite los enlaces sin URL.

## Verificación

Ejecuta npm start y entra desde la portada. Baja despacio hasta ver el panel estable bajo la barra y continúa hacia Sobre mí.
Prueba Fundación ↔ Más proyectos y después Room ↔ SmartRoom con clic, toque y teclado. Comprueba que solo el panel termina
enmarcado, que Más proyectos se abre y que puedes bajar hasta Sobre mí.
Repite en móvil y con movimiento reducido. Ejecuta npm test -- --watch=false
y npm run build.

# Animación compartida

[App](../app.html) monta una sola instancia de `app-motion-canvas` como hermana de
las secciones. Los parámetros `from` y `to` conectan la portada con Proyectos.
Cada sección conoce sus elementos internos y expone las referencias necesarias
mediante los contratos de [scenes.ts](scenes.ts).

- [motion-canvas.ts](motion-canvas.ts) aporta la capa y el marco.
  La capa ignora los eventos del puntero para que las tarjetas sigan siendo interactivas.
- [motion.service.ts](motion.service.ts) mide los extremos, vincula Anime.js al
  scroll y libera los observadores al desmontar el componente. La capa toma la
  altura de la sección de destino y comparte su pausa bajo la barra mediante .hold.
  Al seleccionar, bindFrame permite a Proyectos
  desplazar y redimensionar el mismo marco.
  Un único evento pasivo de scroll coordina la entrada, el retrato, Contacto
  y el encuadre con rueda. `entryProgress` va del inicio de la pista al ancla
  de Proyectos, que coincide con el final de la pista menos la altura de la
  ventana gracias al margen de `.moving` en [cover.css](../cover/cover.css).
  El servicio mide estos extremos al cambiar el tamaño. Al desplazarse,
  `animation.seek` actualiza el progreso lineal de Anime.js antes del dibujo
  del Canvas. El reloj de las puntas sigue activo al detenerse a medio camino.
  Cada actualización reutiliza la posición del scroll leída antes de cambiar
  estilos. La ficha recibe `--entry` directamente. Al medir, el servicio consulta
  `--selector-row` en el selector de [projects.css](../projects/projects.css).
  Solo la fila horizontal recibe `translate`. Al volver a la columna lateral
  o activar movimiento reducido se elimina la traslación en línea.
- [scenes.ts](scenes.ts) separa el desplazamiento horizontal, la transformación
  de la figura y la entrada de las tarjetas. El recorrido se invierte al subir.
- [geometry.ts](geometry.ts) convierte la cinta en tres contornos. La variante
  de [neural.ts](neural.ts) se prueba con `/?figura=red`.
- [trails.ts](trails.ts) dibuja las estelas con un reloj independiente. El brillo
  se controla con `glowIntensity` de 0 a 1. Las tres primeras puntas tardan
  10 segundos por vuelta. La geometría se recalcula cuando cambian las medidas
  o el progreso de la forma.
  El tamaño de dibujo incluye 12 px a cada lado para el halo. `canvasExtent`
  reserva el bitmap en bloques de 64 píxeles por eje, con la misma densidad
  de dibujo (hasta 2×). La zona dibujada se ajusta al marco mediante porcentajes
  y `.surface` recorta la reserva. Así el marco y las estelas siguen encajando
  aunque el navegador cambie el tamaño del marco entre dos dibujos.
  Al abrir una ficha, se omiten las bandas que aún no han entrado desde el SVG.

## Memoria de las curvas

Cada lienzo conserva hasta diez rutas para la cinta, el marco y el retrato.
Cada ruta reutiliza tres arreglos de coordenadas y distancias, además de sus
128 divisiones. Al pasar de diez a tres estelas, las otras siete quedan listas
para el regreso. `framePoints` escribe los controles de una curva a la vez en
un arreglo compartido por esas rutas. Al omitir el último argumento, devuelve
un arreglo independiente para la ilustración estática.

En [trails.ts](trails.ts), `steps` fija las 48 muestras por segmento Bézier.
Los coeficientes se calculan una vez. Las distancias y las divisiones se
recalculan al cambiar de forma para conservar la velocidad de cada punta.
Contacto usa tres rutas aparte, creadas al llegar por primera vez al tramo.
[contact-route.ts](contact-route.ts) escribe las coordenadas en esas rutas
antes de que el lienzo las desplace al origen local.

La distancia adicional de scroll sigue en [cover.css](../cover/cover.css)
con `--travel` de 100svh o 62svh. La figura completa el contorno al 68 % (`--reveal`).
En [scenes.ts](scenes.ts), la ficha aparece del 52 al 90 % del recorrido
y las miniaturas suben con la página sin fundido. En móvil la fila se muestra
al completarse el contorno para dejar libre la figura de portada. Con movimiento reducido la portada muestra la cinta estática,
el lienzo se detiene y el SVG enmarca la ficha activa.

## De Proyectos a Sobre mí

El parámetro `destination` conecta [Sobre mí](../about/about.ts) con el mismo
lienzo. El listener de `scroll` sigue el borde superior de la sección desde que
aparece abajo. En `portraitProgress` de scenes.ts, `travel` controla la fracción
del espacio bajo la barra necesaria para cerrar el círculo (0.98 en escritorio,
0.76 en móvil). En geometry.ts, los radios de las esquinas crecen en ambos ejes
para formar un único óvalo sin cruces.
La primera mitad (`arrival` en scenes.ts) separa las tres estelas en diez.
La ficha sigue el centro del marco y se desvanece. Las líneas se recogen en
el centro del retrato. En la segunda mitad, `photo` controla tanto el radio
del recorte CSS como la expansión de los anillos en geometry.ts. Las siete
ramas adicionales se reúnen en los tres carriles y pierden intensidad en
trails.ts. En geometry.ts, `ringOrder` ordena las ramas del exterior al interior.
El brillo de la foto sigue el recorte con la curva `1 - (1 - photo) ** 3` en
motion.service.ts. Con movimiento reducido, el retrato es visible a pleno brillo desde el inicio.
En motion.service.ts, `reach` contrae el ancho y el alto a la vez. El margen
vertical de 8 px mantiene las puntas entre la barra y el pie de la ventana.
Si la ficha supera la altura útil, `lead` adelanta la contracción. Al subir,
las mismas coordenadas devuelven el marco al panel sin reiniciar las puntas.

[alignment.ts](alignment.ts) completa el desplazamiento al cruzar con la rueda
el 64 % de la altura útil (`alignmentPoint`). Usa el mismo scroll-padding que
el menú. Se vuelve a habilitar al subir hasta el comienzo del tramo. Para
probarlo, detenerse a mitad del recorrido, retroceder y bajar con un giro rápido.
La siguiente acción debe permitir avanzar a Contacto o volver a Proyectos.

En [about.css](../about/about.css), `--photo` controla el diámetro de la imagen y
`--gap` separa la foto del anillo interior. Con movimiento reducido se muestran
los tres anillos CSS en reposo. Probar el enlace Sobre mí con Enter, bajar y
subir a mitad del tramo y repetir en móvil tras cambiar de idioma y tema.

## Comprobación

Ejecutar `npm run build` y `npm test -- --watch=false`. Con `npm start`, bajar
a media transición y detenerse. Las puntas siguen avanzando mientras el marco
se queda quieto. Continuar hasta Proyectos, seleccionar las miniaturas con
Tab y Enter, volver a Inicio y cambiar el tema. Repetir con pantalla estrecha
y movimiento reducido. El marco debe quedar a 21 px del panel activo tanto
en móvil como en escritorio.

Para comprobar el Canvas, observar sus atributos `width` y `height` al bajar
y subir lentamente. Deben cambiar en múltiplos de 64 mientras las curvas se
transforman de forma continua. Al invertir el sentido o cambiar el tema no
deben quedar trazos del dibujo anterior. Probar también la llegada a Contacto
y el regreso a la portada con el teléfono en horizontal.

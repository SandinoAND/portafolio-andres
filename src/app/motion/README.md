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
- [scenes.ts](scenes.ts) separa el desplazamiento horizontal, la transformación
  de la figura y la entrada de las tarjetas. El recorrido se invierte al subir.
- [geometry.ts](geometry.ts) convierte la cinta en tres contornos. La variante
  de [neural.ts](neural.ts) se prueba con `/?figura=red`.
- [trails.ts](trails.ts) dibuja las estelas con un reloj independiente. El brillo
  se controla con `glowIntensity` de 0 a 1. Las tres primeras puntas tardan
  10 segundos por vuelta. La geometría se recalcula cuando cambian las medidas
  o el progreso de la forma.

La distancia adicional de scroll sigue en [cover.css](../cover/cover.css)
con `--travel` de 100svh o 62svh. La figura completa el contorno al 68 % (`--reveal`).
En [scenes.ts](scenes.ts), la ficha aparece del 52 al 90 % del recorrido
y las miniaturas suben con la página sin fundido. En móvil la fila se muestra
al completarse el contorno para dejar libre la figura de portada. Con movimiento reducido la portada muestra la cinta estática,
el lienzo se detiene y el SVG enmarca la ficha activa.

## Extender el recorrido

Actualmente hay un solo tramo. Para incorporar Sobre mí, definir sus referencias
de destino y la geometría final. Añadir al coordinador la selección del tramo
activo según el scroll y ampliar el recorrido de la capa. Usar la geometría
final de Proyectos como inicio del tramo siguiente. Mantener el mismo lienzo y
reloj de estelas para conservar la posición de las puntas al cruzar el límite.

## Comprobación

Ejecutar `npm run build` y `npm test -- --watch=false`. Con `npm start`, bajar
a media transición y detenerse. Las puntas siguen avanzando mientras el marco
se queda quieto. Continuar hasta Proyectos, seleccionar las miniaturas con
Tab y Enter, volver a Inicio y cambiar el tema. Repetir con pantalla estrecha
y movimiento reducido. El marco debe quedar a 21 px del panel activo tanto
en móvil como en escritorio.

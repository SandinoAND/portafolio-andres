# Proyectos destacados

Entra por `projects.html`. Cada pieza conserva su elemento mientras gira.
Los botones transparentes cubren solo las miniaturas. En el escenario,
`project-card/` muestra directamente los datos y enlaces de cada ficha.
Más proyectos contiene dos capas, la vista previa y las fichas de
`secondaryProjects` en `../portfolio.ts`. Añade entradas al arreglo para
ampliar el listado. El resumen elimina nombres de tecnología idénticos.

En `projects.ts`, Anime.js vincula el scroll con un progreso de 0 a 1.
`exchange.ts` divide la vuelta en cuatro pasos. Al bajar, la ficha grande
se reduce por arriba, las dos miniaturas superiores bajan una fila y la
inferior crece. El orden de entrada es Fundación, SmartRoom, Room y Más
proyectos. Por eso SmartRoom empieza abajo del carril.

Al elegir una miniatura, `clockwiseTarget` calcula el siguiente destino en
sentido horario. `select` anima el scroll real a 430 ms por paso. Si cruza el
final de la pista, vuelve al inicio donde la misma Fundación ocupa el escenario.
La rueda interrumpe el clic y permite retroceder en cualquier momento.

## Ajustes

- En `projects.css`, cambia `--travel` de 85vh a 120vh para alargar cada paso.
- En `projects.ts`, prueba `tilt = 0` para eliminar el giro. El valor 2 de
  `marginPercent` reserva el 2 % de la altura total de la pista a cada extremo.
  `pause` reserva el 8 % al inicio y final de cada tramo.
- En `projects.css`, el valor de `--compact` baja de 1 a 0 cuando una pieza
  crece. La opacidad de `.preview` pasa de 1 a 0 entre 0.85 y 0.30.
  Para ocultar antes la vista previa prueba `clamp(0, (var(--compact) - 0.4) / 0.45, 1)`.
  La capa `.secondary` aparece entre 0.38 y 0.10. Al cambiar el inicio de
  esta segunda capa, ajusta también el umbral de `thumbnail` en `projects.ts`
  para mantener los enlaces ocultos fuera del orden de tabulación.

## Verificación

Ejecuta `npm start` y abre #proyectos. Prueba también a 1366 × 580.
Selecciona cada miniatura con clic y con Tab y Enter. Continúa con la rueda.
Detente a medio fundido y sube para invertirlo. Comprueba el enlace de GitHub.
Con movimiento reducido o menos de 42rem de ancho se muestran las cinco
fichas sin carrusel. Ejecuta `npm test -- --watch=false` y `npm run build`.

# Convención de los botones

El color de un botón dice qué va a pasar antes de pulsarlo, igual en toda la
aplicación (ronda del 11 de diciembre, P2; el 17 de diciembre se sumaron el azul y el ámbar sin relleno
para que casi ninguna acción quede gris; el 29 de diciembre se quitaron los últimos rellenos: todos van
en contorno y Cancelar pasó de naranja a rojo).

| Función                                                          | `NButton`                      | Aspecto                  | Ejemplos                                                                |
| ---------------------------------------------------------------- | ------------------------------ | ------------------------ | ----------------------------------------------------------------------- |
| Encender o poner en marcha, en tarjetas y barras                 | `type="primary" ghost`         | Contorno acento          | Encender, Iniciar todo, Nuevo proyecto, Levantar                        |
| Principal que confirma o envía (una por bloque)                  | `type="primary"`               | Contorno acento          | Siguiente, Enviar, el Guardar/Instalar del pie de un diálogo            |
| Salida (cerrar el paso sin hacer nada)                           | sin `type` + `ghost`           | Contorno rojo            | Cancelar, Cerrar, Volver, Descartar, «No»                               |
| Consultar, comprobar o copiar (no cambia nada)                   | `type="info" ghost`            | Contorno azul            | Probar, Comprobar, Actualizar, Ver…, Copiar, Consultas lentas, Registro |
| Cambiar o volver atrás algo que ya existe                        | `type="warning" ghost`         | Contorno ámbar           | Restaurar, Reiniciar, Editar, Deshacer, Reinstalar, Pausar              |
| Guardar, respaldar, exportar, instalar, importar, añadir o crear | `type="success" ghost`         | Contorno verde           | Guardar de una barra, Instalar de una fila, Importar, Agregar, Generar  |
| Destructiva o detener                                            | `type="error" ghost`           | Contorno rojo            | Detener, Quitar, Desinstalar, Desconectar, Finalizar proceso            |
| Abrir, ir o poner en uso                                         | `type="primary" ghost`         | Contorno acento          | Abrir sitio, Ir a Versiones, Usar, Activar, Confiar, Vincular           |
| Confirmación destructiva (dentro del diálogo)                    | `type="error"` + clase `wc-boton-destructivo` | Contorno rojo, borde 2px, negrita, icono | Vaciar Papelera, Borrar la plantilla, Quitar de mis equipos  |
| Confirmación delicada pero reversible                            | `type="warning"`               | Contorno ámbar           | Reiniciar ahora, Sobrescribir, Cambiar la política                      |
| Desactivado                                                      | `:disabled` + `BotonConMotivo` | Gris + globo             | «Guardar» → «No hay cambios que guardar.»                               |

Reglas:

- **Nada va relleno** (29 de diciembre; antes «cristal teñido», 20 de diciembre). Todos los botones van
  en contorno: transparentes en reposo, con un tinte tenue de su color solo al pasar el ratón, con el
  foco y al pulsar (`botonesPrincipales`, `tema.ts`). El color dice la acción; el borde la identifica
  (`estilos.css` lo pinta con `currentColor`). Donde más abajo se diga «rellena/relleno», léase «la
  acción principal (`type` sin `ghost`)», que hoy también es de contorno.
- **Los de salida llevan su propio color** (25 de diciembre; rojo desde el 29): Cancelar, Cerrar, Volver
  o Descartar van en rojo (`colorSalida` en `tema.ts`), el mismo rojo que las destructivas en contorno,
  nunca el acento ni gris; se distinguen de una destructiva por la negrita, el borde 2px, el icono/verbo
  y la posición (Cancelar a la izquierda), no por el color. Elegir, Copiar, Ver, Limpiar o Deshacer ya
  no son neutros: llevan el color de su función. Lo vigila `botones-neutros-tema.test.ts`.
- **Los de solo icono van neutros** (25 de diciembre): los accesos de cada proyecto, memoria y disco
  (`BotonIcono` y la clase `wc-boton-herramienta`) llevan el color del texto del tema, nunca el de
  salida. Lo vigila `botones-neutros-tema.test.ts`.
- **Dos botones seguidos nunca llevan el mismo color.** Si coinciden por su función, uno pasa al
  color siguiente que también le corresponda. Lo vigila `botones-vecinos-distintos.test.ts`.
- **Elegir una opción entre varias se hace con `componentes/Segmentos.vue`**, también en las
  pestañas hechas a mano; las de Naive (`NTabs`) toman el mismo aspecto en `estilos.css`.
- **La X de cerrar va limpia** y enseña su círculo al pasar el ratón o con el foco del teclado.
- **Una sola acción principal (`type` sin `ghost`) por fila o bloque.** Las demás van con `ghost`. (Ya
  ninguna va rellena; la principal se distingue por su color.) Los botones de una cadena
  `v-if` / `v-else-if` / `v-else` cuentan como uno (nunca se ven a la vez).
- **«Instalar» y «Descargar» sueltos son siempre verdes y en contorno** (19 de diciembre), venga el
  programa de npm, de winget o de una descarga propia. Solo la confirmación del diálogo es la principal.
- **En tarjetas y barras, todos en contorno** (17 de diciembre): «Encender» se ve como «Apagar»,
  «Actualizar» o «Cambiar versión», y se distingue por su color. La acción principal (`type` sin
  `ghost`) queda para confirmar un diálogo, avanzar en un asistente, enviar o la única acción de una
  pantalla vacía.
- **Selectores de una opción entre varias** (`NRadioButton`): botones en contorno y el elegido
  teñido, con el estilo común de `estilos.css`. Una opción con significado propio lleva `data-tono`
  (`ok` en este equipo, `info` por internet o automático, `aviso` con cuidado, `neutro` apagado) y
  la de una marca, `data-marca`.
- **El verde nunca destaca sobre el resto.** El botón que CONFIRMA un diálogo (el «Guardar» o
  «Instalar» del pie) es la acción principal: `primary` (contorno acento). El que solo abre ese paso, o
  el de una fila o lista de piezas, es verde en contorno (`success` + `ghost`).
- **Probar, escuchar y reproducir** no guardan nada: consulta (contorno azul). Si es lo que
  hace la pantalla (el reproductor de una grabación), puede ser la principal.
- **`ghost` es la variante sin relleno.** `secondary` (fondo teñido) ya no se usa en acciones; solo
  queda, enlazado (`:secondary`), para marcar la opción elegida de un grupo de selección.
  `quaternary` y `text` son para botones de solo icono y enlaces dentro de una frase, nunca junto a
  otros botones con texto (prueba `botones-misma-fila`).
- **Un botón desactivado siempre dice por qué.** Se envuelve en `componentes/comun/BotonConMotivo.vue`
  (globo al pasar el ratón o con el foco, y texto para lectores de pantalla). Mejor aún, si se puede,
  se sustituye por la acción que lo desbloquea («Encender MySQL» en vez de un «Abrir» gris; ver
  `utilidades/estadosTarjeta.ts`). Un botón con `:loading` ya explica su espera.
- **Iconos**: abrir lleva `Open`; guardar `SaveOutline`; detener `StopCircleOutline`.
- «Quitar» o «Desinstalar» una pieza que se puede volver a instalar (voz, modelo, programa) es rojo
  en contorno: la confirmación ya protege.
- **La confirmación destructiva de un diálogo** (`dialog.warning`/`dialog.error`) lleva `type="error"` y
  la clase `wc-boton-destructivo` (borde 2px + negrita), un verbo concreto (nunca «Aceptar»/«Sí»:
  «Vaciar Papelera», «Borrar la plantilla», «Quitar de mis equipos») y `autoFocus: false`, para que el
  foco NO quede en el botón rojo y Enter o Espacio nunca borren. Se distingue de «Cancelar» (también rojo
  en contorno) por la negrita, el borde más marcado, el icono/verbo y la posición. Lo vigila
  `confirmaciones-destructivas.test.ts`.
- En las listas de piezas (`MotorLocal`) las acciones de la fila van DENTRO de la tarjeta, alineadas
  a la derecha y centradas en vertical, igual para lo instalado y lo no instalado.
- El texto de los botones sobre cada color llega a AA en los 31 temas (`tema.ts`); no se fijan colores a mano.
- Desinstalar y borrar con avance (Q10): las desinstalaciones y borrados largos muestran
  `ProgresoInstalacion` con `tipo="desinstalar"` (barra roja, fases reales). Si el núcleo no informa
  de avance real, la barra es indeterminada; nunca se inventan porcentajes.
- **Todo `NButton` declara su estilo** (18 de diciembre): `type` según la acción o `ghost` si es
  neutro. Sin nada, Naive lo pinta con otro aspecto y desentona con su fila.
- **Los que no hacen nada con sus datos son neutros** (25 de diciembre): zoom, ordenar, mover, ver u
  ocultar y los de solo icono llevan `ghost` con la clase `wc-boton-herramienta`. Uno que se enciende
  y se apaga va de acento encendido y neutro apagado:
  `:type="x ? 'primary' : 'default'" :class="{ 'wc-boton-herramienta': !x }"`. El rojo de salida queda
  SOLO para salir (Cancelar, Cerrar, Volver, Atrás); lo vigila `botones-neutros-tema.test.ts`.
- **El primer paso de una herramienta vacía es la acción principal** («Elegir documento», «Abrir PDF»);
  una vez elegido pasa a neutro, porque la acción principal ya es otra.

Vigilancia:

- `apps/desktop/test/botones-color-por-accion.test.ts` lee los `.vue` y falla si: un botón cuya
  etiqueta es Quitar/Desinstalar/Borrar/Eliminar/Detener/Desconectar/Finalizar no es `error`; si
  Instalar/Descargar/Guardar/Exportar/Respaldar no es `success` ni la principal; si Abrir no es de
  acento; si algún `NButton` lleva `secondary` estático; si una fila tiene más de una acción principal
  (`type` sin `ghost`); o si sube el número de botones desactivados sin motivo
  (`test/soporte/botones-sin-motivo.ts`, que solo puede bajar). Las excepciones van en su lista, con el
  motivo, y solo pueden encogerse.
- `botones-guardar-verdes.test.ts`: ningún verde que destaque; ningún «Guardar» fuera de verde o principal.
- `botones-borde-contraste.test.ts`: el color de contorno de cada tipo (= su borde, por `currentColor`)
  llega a 3:1 sobre tarjeta, diálogo y menú, en los 31 temas (claro y oscuro).
- `confirmaciones-destructivas.test.ts`: toda confirmación roja lleva `wc-boton-destructivo`,
  `autoFocus: false` y un «Cancelar» (`negativeText`).
- `botones-misma-fila.test.ts` y `detener-rojo.test.ts` completan la regla.

- **Segmentados e interruptores llevan el color de su apartado** (25 de diciembre): los selectores
  (`Segmentos`, `NTabs type="segment"`), los `NSwitch` y el subrayado de las subpestañas usan
  `var(--wc-marca, var(--acento))`, no el acento fijo. Así, dentro de una sección con `data-marca`
  (IA, Bases de datos, Telegram, Contenedores…) toman el color de esa sección; fuera, el del tema.

## Emojis e iconos

- **Emojis**: solo para lo que sabe hacer un modelo de IA (visión, herramientas, razonamiento,
  código, contexto largo…), siempre desde `EMOJI_CAPACIDAD` y con la clase `wc-emoji`.
  - Modelo **para descargar**: emoji y nombre, porque se está eligiendo.
  - Modelo **instalado** o en un selector: solo el emoji; el nombre y su ayuda salen al pasar el
    mouse o al enfocarlo con el teclado.
- **Todo lo demás**: iconos de línea de Ionicons con `NIcon`; dentro de un texto, `wc-icono-texto`.
  Nunca un símbolo escrito (✓, ✕, ⚠, ▾) haciendo de icono.
- Lo comprueba `emojis-e-iconos.test.ts`.

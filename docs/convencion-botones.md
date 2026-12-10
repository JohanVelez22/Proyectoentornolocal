# Convención de color de los botones

El color del botón dice qué clase de acción es, igual en toda la aplicación.

| Tipo de acción                                                    | `type` de `NButton` |
| ----------------------------------------------------------------- | ------------------- |
| Guardar, exportar, descargar, instalar (acciones positivas)       | `success` (verde)   |
| La acción principal de una vista o diálogo que no es de las de ↑  | `primary`           |
| Probar, escuchar, reproducir (comprobar algo sin cambiar nada)    | `success` (verde)   |
| Eliminar, quitar, desinstalar, borrar datos                       | `error`             |
| Aviso o acción con efecto delicado pero reversible                | `warning`           |
| El resto (cancelar, cerrar, abrir, copiar, secundarias)           | por defecto         |

Reglas:

- «Quitar» y «Desinstalar» de una pieza opcional (voz, modelo, programa) que se vuelve a poder
  instalar llevan `type="error"` con `secondary` (rojo sin relleno): la confirmación ya protege y
  no hace falta el rojo macizo de los borrados sin vuelta atrás.
- En las listas de piezas (`MotorLocal`) todas las acciones de la fila van DENTRO de la tarjeta,
  alineadas a la derecha y centradas en vertical, igual para lo instalado y lo no instalado
  (p. ej. «Probar voz» + «Quitar»; «Instalar»).
- Una sola acción rellena (`primary` o `success`) por grupo de botones; las demás van sin relleno.
- Verde relleno = confirmar (QA 0.2.2, H-03/H-17): el verde macizo es para el botón que EJECUTA la
  acción positiva (el «Instalar» o «Guardar» del panel de confirmación). El botón de una fila o
  lista de piezas, o el que solo abre ese paso de confirmación, va en verde sin relleno
  (`secondary`) o gris (p. ej. «Guardar» de la barra del Editor abre la confirmación verde).
- Un enlace que solo carga un ejemplo no es «Probar»: va como texto del acento (`primary` + `text`).
- Los diálogos de confirmación peligrosos (borrar, sobrescribir, volver a una instantánea) conservan
  `error` o `warning`: la convención no los cambia.
- El texto del botón sobre cada color ya garantiza contraste AA en los 31 temas (`tema.ts`,
  `textoBotones`); no se fijan colores a mano.
- Vigilancia (Q10): `apps/desktop/test/botones-color-por-accion.test.ts` lee los `.vue` y falla si un
  botón cuya etiqueta es Quitar/Desinstalar/Borrar/Eliminar no es `error`, o si Instalar/Descargar/
  Guardar/Exportar/Probar/Escuchar/Reproducir no es `success`. Las excepciones van en su lista, con
  el motivo (p. ej. «Quitar selección» solo desmarca casillas). La lista solo puede encogerse.
- Desinstalar y borrar con avance (Q10): las desinstalaciones y borrados largos muestran
  `ProgresoInstalacion` con `tipo="desinstalar"` (barra roja, fases «Deteniendo», «Quitando
  archivos», «Limpiando»). Si el núcleo no informa de avance real, la barra es indeterminada y la fase
  la fija el paso real en que va el código; nunca se inventan porcentajes.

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
- Los diálogos de confirmación peligrosos (borrar, sobrescribir, volver a una instantánea) conservan
  `error` o `warning`: la convención no los cambia.
- El texto del botón sobre cada color ya garantiza contraste AA en los 31 temas (`tema.ts`,
  `textoBotones`); no se fijan colores a mano.

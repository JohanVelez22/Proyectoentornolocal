# Convención de color de los botones

El color del botón dice qué clase de acción es, igual en toda la aplicación.

| Tipo de acción                                                    | `type` de `NButton` |
| ----------------------------------------------------------------- | ------------------- |
| Guardar, exportar, descargar, instalar (acciones positivas)       | `success` (verde)   |
| La acción principal de una vista o diálogo que no es de las de ↑  | `primary`           |
| Eliminar, quitar, desinstalar, borrar datos                       | `error`             |
| Aviso o acción con efecto delicado pero reversible                | `warning`           |
| El resto (cancelar, cerrar, abrir, copiar, secundarias)           | por defecto         |

Reglas:

- Una sola acción rellena (`primary` o `success`) por grupo de botones; las demás van sin relleno.
- Los diálogos de confirmación peligrosos (borrar, sobrescribir, volver a una instantánea) conservan
  `error` o `warning`: la convención no los cambia.
- El texto del botón sobre cada color ya garantiza contraste AA en los 31 temas (`tema.ts`,
  `textoBotones`); no se fijan colores a mano.

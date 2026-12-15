/**
 * Textos de la ronda de refuerzos de seguridad (es, forma de referencia): errores con código
 * (`codigos`) y avisos de la interfaz (`ui`). Cada idioma tiene su archivo hermano con la misma
 * forma; el diccionario incorpora `codigos` en `errores.codigos` y `ui` en `p11c`.
 */
export const p11cEs = {
  codigos: {
    'bd.respaldo_peligroso':
      'El respaldo trae instrucciones que un respaldo no necesita y que pueden leer o escribir archivos o ejecutar programas en este equipo ({motivo}). No se restauró nada.',
    'git.config_no_confiable':
      'El repositorio trae configuración propia ({clave}) que puede ejecutar programas en este equipo. Si confía en él, marque «Confío en este repositorio» en el proyecto.',
  },
  ui: {},
};

type Forma<T> = { [K in keyof T]: T[K] extends string ? string : Forma<T[K]> };
export type TextosP11c = Forma<typeof p11cEs>;

import type { ButtonProps } from 'naive-ui';

/**
 * Guía de botones (D54, hallazgo I2; aplicada en F2). Es la referencia de las pantallas y la que lee
 * `test/guia-botones.test.ts`. Tres roles, tres tamaños y un icono por verbo.
 *
 * Roles
 *  - principal: `type="primary"`. Uno por bloque (la acción que casi siempre se quiere).
 *  - secundario: `secondary` (gris con relleno). Todo lo demás.
 *  - texto: `text` o `quaternary`, solo para enlaces de navegación («Ver servicios»).
 *  - peligro: `type="error" secondary`.
 *
 * Tamaños (Naive UI): `small` = 28 px dentro de tarjetas, filas y tablas; `medium` = 34 px en las
 * barras de pantalla; `large` = 40 px solo en estados vacíos y asistentes. Nada por debajo de 28 px:
 * `tiny` (22 px) no se usa en acciones.
 *
 * Iconos: un solo icono por verbo, de `@vicons/ionicons5`.
 */
export const GUIA_BOTONES = {
  roles: {
    principal: { type: 'primary' },
    secundario: { secondary: true },
    texto: { text: true },
    peligro: { type: 'error', secondary: true },
  },
  tamanos: { tarjeta: 'small', barra: 'medium', estadoVacio: 'large' },
  /** Verbo → nombre del icono de ionicons5. */
  iconos: {
    instalar: 'CloudDownloadOutline',
    copiar: 'Copy',
    abrir: 'OpenOutline',
    conectar: 'LinkOutline',
    recargar: 'Refresh',
  },
} as const;

export type VerboBoton = keyof (typeof GUIA_BOTONES)['iconos'];

/**
 * Props del botón que confirma una acción destructiva (`positiveButtonProps` de `dialog.warning/error`):
 * rojo (`type="error"`) y con la clase `wc-boton-destructivo` (borde 2px + negrita, para distinguirse de
 * «Cancelar»). El tipo de Naive para esos props no declara `class` aunque el botón la acepta en tiempo de
 * ejecución; por eso se castea el literal a este alias, asignable a `positiveButtonProps`.
 */
export type PropsBotonDestructivo = ButtonProps & { class: string };

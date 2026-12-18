/** Constantes de «Revisar mi proyecto» sin dependencias: también las usa la ventana. */
export const NIVELES_REVISION = ['grave', 'aviso', 'sugerencia'] as const;

/** Cuántas páginas se pueden pedir. */
export const PAGINAS_REVISION = [10, 30, 100] as const;

/** Reparaciones de un clic, en el orden en que hay que aplicarlas. */
export const ARREGLOS_REVISION = [
  'encender_base',
  'dependencias',
  'clave_app',
  'base',
  'tablas',
  'compilar',
  'imagenes',
] as const;

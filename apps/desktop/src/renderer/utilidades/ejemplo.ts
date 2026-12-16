import { textos } from '../i18n';

/** «Ej.: valor»: marca un texto de ejemplo para que no se lea como un valor ya escrito (M4). */
export function conEjemplo(prefijo: string, valor: string): string {
  return `${prefijo} ${valor}`;
}

/** Lo mismo con el prefijo del idioma activo; para el `placeholder` de un campo. */
export function conEj(valor: string): string {
  return conEjemplo(textos.acciones.ejemploPrefijo, valor);
}

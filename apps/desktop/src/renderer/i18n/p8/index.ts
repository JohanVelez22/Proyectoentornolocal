/**
 * Textos de las herramientas del catálogo de la ronda del 11 de diciembre (P8). Cada herramienta
 * tiene un archivo con sus 16 idiomas; aquí se reparten en la forma que usa el diccionario:
 * `lista` (nombre y descripción), `tarjetas` y `pestanas` (las unificadas), `palabrasClave` (lo
 * que también encuentra el buscador) y los textos propios de cada pantalla.
 */
import { textosColores } from './colores';
import { textosCron } from './cron';

export type IdiomaP8 = keyof typeof textosCron;

export function textosP8(i: IdiomaP8) {
  return {
    lista: { cron: textosCron[i].tarjeta, colores: textosColores[i].tarjeta },
    tarjetas: {},
    pestanas: {},
    palabrasClave: { cron: textosCron[i].claves, colores: textosColores[i].claves },
    cron: textosCron[i],
    colores: textosColores[i],
  };
}

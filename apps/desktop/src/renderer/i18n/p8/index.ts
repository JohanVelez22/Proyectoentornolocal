/**
 * Textos de las herramientas del catálogo de la ronda del 11 de diciembre (P8). Cada herramienta
 * tiene un archivo con sus 16 idiomas; aquí se reparten en la forma que usa el diccionario:
 * `lista` (nombre y descripción), `tarjetas` y `pestanas` (las unificadas), `palabrasClave` (lo
 * que también encuentra el buscador) y los textos propios de cada pantalla.
 */
import { textosColores } from './colores';
import { textosCron } from './cron';
import { textosDns } from './dns';
import { textosClavesSsh } from './clavesSsh';
import { textosTexto } from './texto';

export type IdiomaP8 = keyof typeof textosCron;

export function textosP8(i: IdiomaP8) {
  return {
    lista: {
      cron: textosCron[i].tarjeta,
      colores: textosColores[i].tarjeta,
      ...textosTexto[i].lista,
      dns: textosDns[i].tarjeta,
      clavesSsh: textosClavesSsh[i].tarjeta,
    },
    tarjetas: { texto: textosTexto[i].tarjeta },
    pestanas: { ...textosTexto[i].pestanas, ...textosDns[i].pestanas },
    palabrasClave: {
      cron: textosCron[i].claves,
      colores: textosColores[i].claves,
      ...textosTexto[i].claves,
      dns: textosDns[i].claves,
      clavesSsh: textosClavesSsh[i].claves,
    },
    cron: textosCron[i],
    colores: textosColores[i],
    texto: textosTexto[i],
    dns: textosDns[i],
    clavesSsh: textosClavesSsh[i],
  };
}

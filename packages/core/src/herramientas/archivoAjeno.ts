import { createHash } from 'node:crypto';
import { mkdir, rename } from 'node:fs/promises';
import path from 'node:path';
import {
  exigirSinEnlaces,
  listarCopiasConfig,
  respaldarConfigAgente,
} from '../agentes/configArchivo';
import { ErrorWolf } from '../errores';
import { escribirAtomico } from '../sitios/urlbase';
import { leerPerfil } from './perfilPowerShell';

/**
 * Patrón único para escribir en archivos AJENOS de texto (G2t: `settings.json` de Windows Terminal
 * y de VS Code, `.zshrc` y `.bashrc` de una distribución de WSL): vista previa con diff, huella
 * del archivo que se vio (`huellaBase`) y de lo que se escribirá (`huella`), copia con fecha junto
 * al archivo, escritura atómica y una última comprobación justo antes del reemplazo (si otro
 * programa lo guardó mientras tanto, no se pisa). Solo lee y escribe: nunca ejecuta el archivo.
 */
export interface OpcionesAjeno {
  /** Carpeta (la de inicio) desde la que cada componente de la ruta se comprueba con `lstat`. */
  raizSinEnlaces?: string;
  /** Fecha de la copia (pruebas). */
  ahora?: Date;
}

/** Cómo queda el archivo: recibe el texto actual (con su BOM como carácter) o null si no existe. */
export type CalcularAjeno = (actual: string | null) => string | Promise<string>;

export interface LineaDiff {
  tipo: 'igual' | 'quita' | 'agrega' | 'salto';
  texto: string;
}

const lineas = (t: string): string[] => (t === '' ? [] : t.split(/\r?\n/));

/**
 * Diferencia mínima: las líneas distintas entre el prefijo y el sufijo comunes, con `contexto`
 * líneas iguales alrededor y un `salto` donde se omite texto. Pensada para ediciones de una sola
 * región (una clave de JSON, un bloque marcado); si hubiera varias, todo lo de en medio se muestra.
 */
export function diffMinimo(antes: string, despues: string, contexto = 2): LineaDiff[] {
  const a = lineas(antes);
  const b = lineas(despues);
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0;
  while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  if (p === a.length && p === b.length) return [];
  const salida: LineaDiff[] = [];
  const ini = Math.max(0, p - contexto);
  if (ini > 0) salida.push({ tipo: 'salto', texto: '' });
  for (const t of a.slice(ini, p)) salida.push({ tipo: 'igual', texto: t });
  for (const t of a.slice(p, a.length - s)) salida.push({ tipo: 'quita', texto: t });
  for (const t of b.slice(p, b.length - s)) salida.push({ tipo: 'agrega', texto: t });
  const fin = Math.min(s, contexto);
  for (const t of a.slice(a.length - s, a.length - s + fin))
    salida.push({ tipo: 'igual', texto: t });
  if (s > contexto) salida.push({ tipo: 'salto', texto: '' });
  return salida;
}

export const huellaTexto = (texto: string): string =>
  createHash('sha256').update(texto, 'utf8').digest('hex');

export interface VistaAjena {
  ruta: string;
  existe: boolean;
  antes: string;
  despues: string;
  /** SHA-256 del archivo tal como se leyó: `aplicar` exige que siga igual. */
  huellaBase: string;
  /** SHA-256 de lo que se escribirá. */
  huella: string;
  cambia: boolean;
  diff: LineaDiff[];
}

/** Lo que se escribiría, sin tocar nada. */
export async function vistaAjena(
  ruta: string,
  calcular: CalcularAjeno,
  o: OpcionesAjeno = {},
): Promise<VistaAjena> {
  const actual = await leerPerfil(ruta, o);
  const despues = await calcular(actual);
  const antes = actual ?? '';
  return {
    ruta,
    existe: actual !== null,
    antes,
    despues,
    huellaBase: huellaTexto(antes),
    huella: huellaTexto(despues),
    cambia: despues !== antes,
    diff: diffMinimo(antes, despues),
  };
}

/** Solo para pruebas: un punto justo antes del reemplazo (simula una carrera). */
export interface GanchosAjeno {
  antesDeReemplazar?: () => Promise<void>;
}

function desfasada(): ErrorWolf {
  return new ErrorWolf(
    'asistentes.vista_desfasada',
    'El archivo cambió desde la vista previa: revísela de nuevo.',
  );
}

/**
 * Escribe EXACTAMENTE lo que mostró la vista previa: el archivo debe seguir igual (`huellaBase`) y
 * lo calculado debe coincidir con `huella`. Con copia con fecha del anterior y reemplazo atómico.
 */
export async function aplicarAjeno(
  ruta: string,
  calcular: CalcularAjeno,
  o: OpcionesAjeno & { huellaBase: string; huella: string },
  ganchos: GanchosAjeno = {},
): Promise<{ respaldo: string | null; cambiado: boolean }> {
  const actual = await leerPerfil(ruta, o);
  if (huellaTexto(actual ?? '') !== o.huellaBase) throw desfasada();
  const despues = await calcular(actual);
  if (huellaTexto(despues) !== o.huella) throw desfasada();
  if (despues === (actual ?? '')) return { respaldo: null, cambiado: false };
  const respaldo = await respaldarConfigAgente(ruta, o.ahora, undefined, { rechazarEnlaces: true });
  await mkdir(path.dirname(ruta), { recursive: true });
  await escribirAtomico(ruta, Buffer.from(despues, 'utf8'), {
    renombrar: async (tmp, destino) => {
      await ganchos.antesDeReemplazar?.();
      await exigirSinEnlaces(o.raizSinEnlaces ?? path.parse(ruta).root, ruta);
      const ahora = await leerPerfil(
        destino,
        o.raizSinEnlaces === undefined ? {} : { raizSinEnlaces: o.raizSinEnlaces },
      );
      if (ahora !== actual) {
        throw new ErrorWolf(
          'agentes.config_en_uso',
          `${path.basename(ruta)} cambió mientras se editaba: ciérrelo en otros programas y vuelva a intentarlo.`,
          { archivo: path.basename(ruta) },
        );
      }
      await rename(tmp, destino);
    },
  });
  return { respaldo, cambiado: true };
}

/** Contenido de la última copia con fecha (la más nueva): a lo que volvería «Deshacer». */
export async function ultimaCopiaAjena(
  ruta: string,
  o: { raizSinEnlaces?: string } = {},
): Promise<{ nombre: string; texto: string }> {
  const copia = (await listarCopiasConfig(ruta))[0];
  // Misma raíz que la escritura: los enlaces se comprueban desde la carpeta de inicio, no desde «/»
  // (en macOS /var es un enlace a /private/var y la comprobación desde la raíz lo rechazaba).
  const texto = copia
    ? await leerPerfil(
        copia.ruta,
        o.raizSinEnlaces === undefined ? {} : { raizSinEnlaces: o.raizSinEnlaces },
      )
    : null;
  if (!copia || texto === null) {
    throw new ErrorWolf('herramientas.path_sin_respaldo', 'No hay nada que deshacer.');
  }
  return { nombre: copia.nombre, texto };
}

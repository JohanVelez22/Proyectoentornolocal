import {
  MAX_DOCUMENTOS_CHAT,
  maxBytesDocumento,
  PRESUPUESTO_DOCUMENTOS_LOCAL,
  PRESUPUESTO_DOCUMENTOS_NUBE,
  recorteDocumento,
  repartirPresupuesto,
  tipoDocumentoPorNombre,
  type DocumentoChat,
  type RecorteDocumento,
  type TipoDocumentoChat,
} from '@pel/core';
import { api } from '../api';
import { textos } from '../i18n';
import { formatearTamano } from './bd';
import { mensajeDeError } from './errores';

/**
 * Documentos adjuntos del Chat y de Zen-Pas (P3b), vistos desde la ventana:
 *  - el tipo sale del nombre (la primera criba; el núcleo mira después la firma de los bytes);
 *  - el tamaño se comprueba con `File.size` ANTES de leer el archivo;
 *  - los bytes van al proceso principal, que extrae el texto en un proceso aislado y se lo queda:
 *    aquí solo vuelve su id, su nombre, su tamaño y cuántas páginas o caracteres tiene;
 *  - el recorte que se mostrará («Se usaron las primeras N páginas») se calcula con las mismas
 *    cuentas que el núcleo (`recorteDocumento`), según el modelo elegido.
 */

/** Un documento en la lista de adjuntos: leyéndose (aún sin id) o listo. */
export interface DocumentoAdjunto {
  /** Clave local para la lista (el id del núcleo llega al terminar de leerlo). */
  clave: string;
  nombre: string;
  tipo: TipoDocumentoChat;
  bytes: number;
  /** null mientras se lee. */
  doc: DocumentoChat | null;
}

/** ¿Es un documento que se puede adjuntar (por su nombre)? */
export const esDocumento = (f: File): boolean => tipoDocumentoPorNombre(f.name) !== null;

/** Lo que pesa como mucho un archivo de ese tipo. */
export const maxBytesDe = (tipo: TipoDocumentoChat): number => maxBytesDocumento(tipo);

/** Presupuesto de caracteres de documentos según quién responde (todo en la nube o no). */
export const presupuestoDocumentos = (soloNube: boolean): number =>
  soloNube ? PRESUPUESTO_DOCUMENTOS_NUBE : PRESUPUESTO_DOCUMENTOS_LOCAL;

/** Cuánto se usará de cada documento listo con ese presupuesto (null = entero). */
export function recortesDe(
  docs: readonly DocumentoAdjunto[],
  presupuesto: number,
): (RecorteDocumento | null)[] {
  const listos = docs.map((d) => d.doc);
  const partes = repartirPresupuesto(
    listos.map((d) => d?.caracteres ?? 0),
    presupuesto,
  );
  return listos.map((d, i) => (d ? recorteDocumento(d, partes[i]!).recorte : null));
}

/** «Se usaron las primeras N de M páginas» o «Se usaron los primeros N caracteres». */
export function textoRecorte(r: RecorteDocumento | null | undefined): string {
  if (!r) return '';
  const t = textos.adjuntos;
  if (r.por === 'paginas') {
    return t.paginasUsadas.replace('{n}', String(r.usadas)).replace('{total}', String(r.total));
  }
  return t.caracteresUsados.replace('{n}', r.usados.toLocaleString());
}

/** Por qué no se pudo adjuntar un documento (texto listo para mostrar). */
export type ResultadoDocumento = { ok: true; doc: DocumentoChat } | { ok: false; motivo: string };

/** Comprobaciones previas (sin leer el archivo): tipo y tamaño. Devuelve el aviso o null. */
export function revisarAntesDeLeer(f: File): string | null {
  const t = textos.adjuntos;
  const tipo = tipoDocumentoPorNombre(f.name);
  if (!tipo) return t.tipoNoAdmitido.replace('{nombre}', f.name);
  const max = maxBytesDocumento(tipo);
  if (f.size > max) {
    return t.grande.replace('{nombre}', f.name).replace('{tamano}', formatearTamano(max));
  }
  return null;
}

/** Lee el archivo (ya revisado) y pide al núcleo que extraiga su texto en el proceso aislado. */
export async function extraerDocumento(f: File): Promise<ResultadoDocumento> {
  const aviso = revisarAntesDeLeer(f);
  if (aviso) return { ok: false, motivo: aviso };
  let datos: Uint8Array;
  try {
    datos = new Uint8Array(await f.arrayBuffer());
  } catch (e) {
    return { ok: false, motivo: mensajeDeError(e) };
  }
  try {
    return { ok: true, doc: await api().chat.extraerDocumento(f.name, datos) };
  } catch (e) {
    return { ok: false, motivo: `${f.name}: ${mensajeDeError(e)}` };
  }
}

let contador = 0;
/** Una entrada nueva para la lista (aún leyéndose). */
export function nuevoAdjunto(f: File): DocumentoAdjunto {
  return {
    clave: `adj-${++contador}`,
    nombre: f.name,
    tipo: tipoDocumentoPorNombre(f.name) ?? 'texto',
    bytes: f.size,
    doc: null,
  };
}

export { MAX_DOCUMENTOS_CHAT };

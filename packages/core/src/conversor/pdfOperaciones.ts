import { rm } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { abrirNuevo } from '../herramientas/salidaNueva';
import { enTiempo, LIMITES_CONVERSOR, leerAcotado, type LimitesConversor } from './conversor';
import {
  errorDeRespuesta,
  resolverRutas,
  type EjecutorTrabajo,
  type LimitesTrabajo,
  type MensajeTrabajo,
  type RespuestaTrabajo,
  type RutasModulos,
} from './protocolo';

/**
 * Operaciones de PDF de la cuadrícula del conversor (unir, dividir, girar). Corren con pdf-lib en
 * el PROCESO DE TRABAJO, con los mismos topes que cualquier documento no confiable: tamaño de
 * entrada, memoria de los flujos, número de páginas y plazo. Cada PDF de entrada se lee UNA vez con
 * tope; el resultado va a un archivo NUEVO (`abrirNuevo`: nunca se pisa nada, ni el original).
 * Comprimir es `optimizarPdf` (otro módulo). Todas las rutas salen de diálogos del sistema.
 */

const MB = 1024 * 1024;

export type OperacionPdf =
  | { tipo: 'unir'; origenes: string[]; destino: string }
  | { tipo: 'dividir'; origen: string; rangos: string; destino: string }
  | { tipo: 'rotar'; origen: string; grados: 90 | 180 | 270; paginas: string; destino: string };

export interface ContextoPdf {
  ejecutor?: EjecutorTrabajo;
  limites?: Partial<LimitesConversor>;
  rutas?: RutasModulos;
}

export interface ResultadoOperacionPdf {
  destino: string;
  bytes: number;
  /** `zip` si salieron varios archivos (dividir en varias partes). */
  formato: 'pdf' | 'zip';
}

const invalido = (): ErrorWolf =>
  new ErrorWolf('herramientas.pdf_invalido', 'El archivo no es un PDF que se pueda procesar.');

/** Lee un PDF (tope de tamaño, cabecera `%PDF-`). */
async function leerPdf(ruta: string, lim: LimitesConversor): Promise<Uint8Array> {
  if (
    typeof ruta !== 'string' ||
    !path.isAbsolute(ruta) ||
    path.extname(ruta).toLowerCase() !== '.pdf'
  ) {
    throw invalido();
  }
  const datos = await leerAcotado(ruta, lim.bytesEntrada);
  if (Buffer.from(datos.subarray(0, 1024)).indexOf('%PDF-') < 0) throw invalido();
  return datos;
}

export async function operarPdf(
  o: OperacionPdf,
  senal?: AbortSignal,
  ctx: ContextoPdf = {},
): Promise<ResultadoOperacionPdf> {
  if (!ctx.ejecutor) {
    throw new ErrorWolf('conversor.formato', 'Esa conversión no está disponible.');
  }
  const lim: LimitesConversor = { ...LIMITES_CONVERSOR, ...ctx.limites };
  const lt: LimitesTrabajo = {
    filas: 0,
    columnas: 0,
    celdas: 0,
    paginas: lim.paginasPdf,
    salida: lim.bytesSalida,
    entradasZip: lim.entradasZip,
    bytesDescomprimidos: lim.bytesDescomprimidos,
    proporcion: lim.proporcion,
    topeStream: lim.topeStreamMb * MB,
    topeTotal: lim.topeTotalMb * MB,
  };
  const rutas = ctx.rutas ?? resolverRutas();
  const corte = new AbortController();
  senal?.addEventListener('abort', () => corte.abort(), { once: true });
  const ejecutar = async (
    m: {
      [K in MensajeTrabajo['op']]: Omit<Extract<MensajeTrabajo, { op: K }>, 'rutas' | 'lim'>;
    }[MensajeTrabajo['op']],
  ): Promise<Extract<RespuestaTrabajo, { ok: true }>> => {
    const r = await enTiempo(
      ctx.ejecutor!({ ...m, rutas, lim: lt } as MensajeTrabajo, {
        plazoMs: lim.plazoMs,
        senal: corte.signal,
      }),
      lim.plazoMs,
      senal,
    );
    if (!r.ok) throw errorDeRespuesta(r);
    return r;
  };

  let salida: Uint8Array;
  let formato: 'pdf' | 'zip' = 'pdf';
  try {
    if (o.tipo === 'unir') {
      if (!Array.isArray(o.origenes) || o.origenes.length < 2 || o.origenes.length > 50) {
        throw new ErrorWolf('conversor.pocos_pdf', 'Hacen falta entre 2 y 50 PDF para unir.');
      }
      const lista: Uint8Array[] = [];
      let total = 0;
      for (const r of o.origenes) {
        const d = await leerPdf(r, lim);
        total += d.byteLength;
        // Entre todos no pueden pasar de lo que se permite para uno solo (memoria del proceso).
        if (total > lim.bytesEntrada) {
          throw new ErrorWolf('conversor.archivo_grande', 'Los PDF pesan demasiado juntos.', {
            maximo: `${Math.round(lim.bytesEntrada / MB)} MB`,
          });
        }
        lista.push(d);
      }
      salida = (await ejecutar({ op: 'pdfUnir', lista })).datos ?? new Uint8Array();
    } else if (o.tipo === 'dividir') {
      const datos = await leerPdf(o.origen, lim);
      const r = await ejecutar({
        op: 'pdfDividir',
        datos,
        rangos: String(o.rangos ?? '').slice(0, 2000),
      });
      salida = r.datos ?? new Uint8Array();
      if (r.formato === 'zip') formato = 'zip';
    } else {
      const datos = await leerPdf(o.origen, lim);
      salida =
        (
          await ejecutar({
            op: 'pdfRotar',
            datos,
            grados: o.grados,
            paginas: String(o.paginas ?? '').slice(0, 2000),
          })
        ).datos ?? new Uint8Array();
    }
  } finally {
    corte.abort();
  }
  if (salida.byteLength === 0) throw invalido();
  if (salida.byteLength > lim.bytesSalida) {
    throw new ErrorWolf('conversor.archivo_grande', 'El resultado pesa demasiado.', {
      maximo: `${Math.round(lim.bytesSalida / MB)} MB`,
    });
  }
  // La extensión es la del resultado: un diálogo no puede dejar un `.bat`.
  const ext = path.extname(o.destino).toLowerCase();
  const base = ext === '.pdf' || ext === '.zip' ? o.destino.slice(0, -ext.length) : o.destino;
  const { ruta, handle } = await abrirNuevo(`${base}.${formato}`);
  try {
    await handle.writeFile(salida);
  } catch (e) {
    await handle.close().catch(() => undefined);
    await rm(ruta, { force: true }).catch(() => undefined);
    throw e;
  }
  await handle.close();
  return { destino: ruta, bytes: salida.byteLength, formato };
}

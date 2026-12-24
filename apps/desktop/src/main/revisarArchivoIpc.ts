/**
 * IPC de «Revisar archivo». Reglas:
 *  - La ruta del archivo SOLO llega del diálogo «Abrir» de este proceso o del arrastre (el preload
 *    la saca del `File` con `webUtils.getPathForFile`); el núcleo comprueba que sea un archivo
 *    regular que existe (nunca una carpeta ni un dispositivo). Después la ventana solo maneja el
 *    `id` de la revisión: nunca vuelve a mandar una ruta.
 *  - La clave de VirusTotal viaja una vez hacia dentro y se guarda cifrada en el almacén de
 *    secretos (como las claves de IA); la ventana solo ve si hay una y sus 4 últimos caracteres.
 *    Solo se manda a virustotal.com y nunca aparece en una respuesta ni en un error.
 *  - Subir el archivo y mandarlo a la papelera exigen `confirmado === true`; subir pide además
 *    un diálogo nativo de este proceso (la ventana no puede saltárselo).
 *  - Nunca se ejecuta, se abre ni se borra el archivo revisado.
 */
import { validarRutaInfo, type Nucleo } from '@pel/core';
import type { AlmacenSecretos, EstadoSecreto } from './secretos';

export interface ContextoRevisarArchivo {
  elegirArchivo(extensiones?: string[]): Promise<string | null>;
  abrirUrl(url: string): Promise<void>;
  mostrarEnCarpeta(ruta: string): void;
  /**
   * Diálogo NATIVO de este proceso antes de subir un archivo a VirusTotal: aunque la ventana
   * mande `confirmado: true`, nada se sube sin que la persona lo acepte aquí. true = subir.
   */
  confirmarSubidaVirusTotal?(nombre: string): Promise<boolean>;
  secretos: Pick<AlmacenSecretos, 'guardar' | 'leer' | 'borrar' | 'estado' | 'disponible'>;
}

type Manejador = (n: Nucleo, s: ContextoRevisarArchivo, ...args: unknown[]) => unknown;

const invalido = (nombre: string): Error => new Error(`Argumento no válido: ${nombre}`);

/** Id de una revisión (UUID que da el núcleo). */
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** Id de un análisis de VirusTotal. */
const ID_ANALISIS = /^[A-Za-z0-9_=-]{8,200}$/;
/** Las claves de la API de VirusTotal son letras y números (hoy, 64 hexadecimales). */
const CLAVE_VT = /^[A-Za-z0-9]{32,128}$/;

export const ID_SECRETO_VIRUSTOTAL = 'virustotal' as const;

function idRevision(v: unknown): string {
  if (typeof v !== 'string' || !ID.test(v)) throw invalido('id');
  return v;
}

function idAnalisis(v: unknown): string {
  if (typeof v !== 'string' || !ID_ANALISIS.test(v)) throw invalido('analisis');
  return v;
}

/** La clave guardada (null si no hay); si no se puede descifrar, como si no hubiera. */
async function claveGuardada(s: ContextoRevisarArchivo): Promise<string | null> {
  try {
    return await s.secretos.leer(ID_SECRETO_VIRUSTOTAL);
  } catch {
    return null;
  }
}

/** Ninguna respuesta sale con la clave dentro (por si un servidor la devolviera). */
function sinClave<T>(valor: T, clave: string | null): T {
  if (clave && JSON.stringify(valor ?? null).includes(clave)) {
    throw new Error('La respuesta contenía la clave y no se envió.');
  }
  return valor;
}

async function estadoClave(s: ContextoRevisarArchivo): Promise<EstadoSecreto> {
  try {
    return await s.secretos.estado(ID_SECRETO_VIRUSTOTAL);
  } catch {
    return { configurada: false, final: null };
  }
}

export const MANEJADORES_REVISAR_ARCHIVO = {
  'revisarArchivo.estado': async (n, s) => ({
    ...n.revisarArchivo.estado(),
    clave: await estadoClave(s),
    cifrado: s.secretos.disponible(),
  }),
  'revisarArchivo.elegir': async (n, s) => {
    const ruta = await s.elegirArchivo();
    if (!ruta) return null;
    return n.revisarArchivo.preparar(validarRutaInfo(ruta));
  },
  // La ruta la sacó el preload del `File` soltado; aquí se valida su forma y el núcleo comprueba
  // que sea un archivo regular.
  'revisarArchivo.soltado': (n, _s, ruta) => n.revisarArchivo.preparar(validarRutaInfo(ruta)),
  'revisarArchivo.antivirus': (n, _s, id) => n.revisarArchivo.antivirus(idRevision(id)),
  'revisarArchivo.virusTotal': async (n, s, id) => {
    const i = idRevision(id);
    const clave = await claveGuardada(s);
    return sinClave(await n.revisarArchivo.virusTotal(i, clave), clave);
  },
  'revisarArchivo.subir': async (n, s, id, confirmado) => {
    const i = idRevision(id);
    if (confirmado !== true) return { ok: false, motivo: 'sinConfirmar' };
    const ruta = n.revisarArchivo.ruta(i);
    const nombre = ruta ? (ruta.split(/[\\/]/).pop() ?? '') : '';
    // Sin diálogo nativo (pruebas, otro proceso) no se sube nada.
    const aceptada = s.confirmarSubidaVirusTotal
      ? await s.confirmarSubidaVirusTotal(nombre)
      : false;
    if (!aceptada) return { ok: false, motivo: 'cancelado' };
    const clave = await claveGuardada(s);
    return sinClave(await n.revisarArchivo.subir(i, clave, true), clave);
  },
  'revisarArchivo.analisis': async (n, s, analisis) => {
    const a = idAnalisis(analisis);
    const clave = await claveGuardada(s);
    return sinClave(await n.revisarArchivo.analisis(a, clave), clave);
  },
  'revisarArchivo.cancelar': (n) => n.revisarArchivo.cancelar(),
  'revisarArchivo.papelera': (n, _s, id, confirmado) => {
    const i = idRevision(id);
    if (confirmado !== true) return { ok: false, motivo: 'sinConfirmar' };
    return n.revisarArchivo.aPapelera(i, true);
  },
  'revisarArchivo.abrirCarpeta': (n, s, id) => {
    const ruta = n.revisarArchivo.ruta(idRevision(id));
    if (!ruta) return { ok: false };
    s.mostrarEnCarpeta(ruta);
    return { ok: true };
  },
  // Solo viaja la huella: la dirección la arma el núcleo con el sha256 de la revisión.
  'revisarArchivo.verEnVirusTotal': async (n, s, id) => {
    const url = n.revisarArchivo.pagina(idRevision(id));
    if (!url) return { ok: false };
    await s.abrirUrl(url);
    return { ok: true };
  },
  'revisarArchivo.guardarClave': async (_n, s, clave) => {
    const k = typeof clave === 'string' ? clave.trim() : '';
    if (!CLAVE_VT.test(k)) return { ok: false, motivo: 'formato' };
    if (!s.secretos.disponible()) return { ok: false, motivo: 'sinCifrado' };
    await s.secretos.guardar(ID_SECRETO_VIRUSTOTAL, k);
    return { ok: true, clave: await estadoClave(s) };
  },
  'revisarArchivo.borrarClave': async (_n, s) => {
    await s.secretos.borrar(ID_SECRETO_VIRUSTOTAL);
    return estadoClave(s);
  },
} satisfies Record<string, Manejador>;

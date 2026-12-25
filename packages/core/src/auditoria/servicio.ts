import { mkdir, readdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { enmascararSecretos } from '../patronesSecretos';
import type { Rutas } from '../rutas';
import type { Sitio } from '../tipos';
import { escribirAtomico } from '../sitios/urlbase';
import { auditar } from './auditoria';
import { CARPETAS_IGNORADAS, MAX_ARCHIVOS, MAX_BYTES_ARCHIVO } from './constantes';
import { MAX_REGLAS } from './personalizadas';
import {
  ResultadoAuditoriaSeguridadSchema,
  type DepsAuditoria,
  type EstadoAuditoriaSeguridad,
  type OpcionesAuditoria,
  type OpcionesSonda,
  type ProgresoAuditoriaSeguridad,
  type RespuestaSonda,
  type ResultadoAuditoriaSeguridad,
} from './tipos';

/** Un nombre de equipo que solo puede ser este mismo equipo (nunca un sitio de internet). */
const LOOPBACK = /^(localhost|127(?:\.\d{1,3}){3}|\[?::1\]?|0\.0\.0\.0)$/i;
const esLocal = (host: string): boolean => LOOPBACK.test(host) || /\.(test|localhost)$/i.test(host);

const PLAZO_SONDA_MS = 8000;
const MAX_CUERPO = 256 * 1024;

/** Recorre la carpeta del proyecto y devuelve las rutas de archivo (sin las carpetas ignoradas). */
async function recorrer(raiz: string, max: number): Promise<string[]> {
  const fuera: string[] = [];
  const cola: string[] = [''];
  while (cola.length > 0 && fuera.length < max) {
    const rel = cola.shift()!;
    let entradas;
    try {
      entradas = await readdir(path.join(raiz, rel), { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entradas) {
      const hijo = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) {
        if (e.name === '.git') {
          fuera.push('.git/HEAD'); // marca de que es un repositorio, sin recorrerlo
          continue;
        }
        if (CARPETAS_IGNORADAS.includes(e.name) || CARPETAS_IGNORADAS.includes(hijo)) continue;
        cola.push(hijo);
      } else if (e.isFile()) {
        fuera.push(hijo);
        if (fuera.length >= max) break;
      }
    }
  }
  return fuera;
}

/** Lee un archivo del proyecto como texto; null si no se puede o parece binario. */
async function leerArchivo(raiz: string, rel: string): Promise<string | null> {
  try {
    const buf = await readFile(path.join(raiz, rel));
    const trozo = buf.length > MAX_BYTES_ARCHIVO ? buf.subarray(0, MAX_BYTES_ARCHIVO) : buf;
    if (trozo.includes(0)) return null;
    return trozo.toString('utf8');
  } catch {
    return null;
  }
}

const MAX_MD_REGLA = 64 * 1024;

/** Lee las auditorías propias del proyecto en `<proyecto>/.wolfcore/auditorias/*.md`. */
async function leerReglas(carpeta: string): Promise<{ nombre: string; md: string }[]> {
  const dir = path.join(carpeta, '.wolfcore', 'auditorias');
  let entradas;
  try {
    entradas = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const salida: { nombre: string; md: string }[] = [];
  for (const e of entradas) {
    if (salida.length >= MAX_REGLAS) break;
    if (!e.isFile() || !e.name.toLowerCase().endsWith('.md')) continue;
    try {
      const buf = await readFile(path.join(dir, e.name));
      if (buf.length <= MAX_MD_REGLA)
        salida.push({ nombre: e.name.replace(/\.md$/i, ''), md: buf.toString('utf8') });
    } catch {
      /* un archivo ilegible se salta */
    }
  }
  return salida;
}

/** Una sonda GET atada al origen local del sitio: nunca sale de ese equipo. */
export function crearSonda(origen: string, buscar: typeof fetch): DepsAuditoria['sonda'] {
  const raiz = origen.endsWith('/') ? origen : origen + '/';
  const origenRaiz = new URL(raiz).origin;
  return async (ruta: string, o: OpcionesSonda): Promise<RespuestaSonda> => {
    try {
      // La barra invertida la normaliza el analizador de URL como «/», así que `/\\x` o `/\/x`
      // acabarían en otro host/puerto: se rechaza de raíz (defensa aunque el esquema ya la filtre).
      if (ruta.includes('\\'))
        return { codigo: null, cabeceras: {}, cuerpo: '', fallo: 'no_local' };
      const u = new URL(ruta.replace(/^\//, ''), raiz);
      // Nunca salir del propio sitio: mismo esquema, host Y puerto. Así una regla «.md» no puede
      // sondar otro equipo ni otro puerto local (p. ej. 3306 de MySQL o el de pgAdmin/Docker).
      if (u.origin !== origenRaiz || !esLocal(u.hostname))
        return { codigo: null, cabeceras: {}, cuerpo: '', fallo: 'no_local' };
      for (const [k, v] of Object.entries(o.consulta ?? {})) u.searchParams.set(k, v);
      const control = new AbortController();
      const t = setTimeout(() => control.abort(), PLAZO_SONDA_MS);
      const alAbortar = (): void => control.abort();
      o.senal.addEventListener('abort', alAbortar, { once: true });
      try {
        const r = await buscar(u, { method: 'GET', redirect: 'manual', signal: control.signal });
        const cabeceras: Record<string, string> = {};
        r.headers.forEach((val, key) => {
          cabeceras[key.toLowerCase()] = val;
        });
        const buf = Buffer.from(await r.arrayBuffer());
        const cuerpo = (buf.length > MAX_CUERPO ? buf.subarray(0, MAX_CUERPO) : buf).toString(
          'utf8',
        );
        return { codigo: r.status, cabeceras, cuerpo, fallo: null };
      } finally {
        clearTimeout(t);
        o.senal.removeEventListener('abort', alAbortar);
      }
    } catch (e) {
      return { codigo: null, cabeceras: {}, cuerpo: '', fallo: (e as Error).name || 'error' };
    }
  };
}

const PNG_PORTADA = 'portada.png';

export interface DepsAuditoriaSeguridad {
  rutas: Pick<Rutas, 'resultadoAuditoria' | 'capturasAuditoria'>;
  leerSitios: () => Promise<Sitio[]>;
  /** Dirección local del proyecto, con el puerto y el https que de verdad usa. */
  urlDe: (sitio: Sitio) => Promise<string>;
  /** Valores secretos del proyecto, que nunca salen en un resultado. */
  secretos: (sitio: Sitio) => Promise<string[]>;
  /** Para pruebas: por defecto, el `fetch` global. */
  buscar?: typeof fetch;
  ahora?: () => Date;
}

/**
 * «Auditar seguridad» (R20): revisa un proyecto LOCAL sin ejecutarlo ni tocar su base de datos.
 * Analiza su código y, si se piden sondas, pide páginas al sitio local con GET. Va una a la vez.
 * El navegador para las capturas de evidencia lo pone la app con `fijarCaptura` (es opcional).
 */
export class AuditoriaSeguridad {
  private actual: { control: AbortController; progreso: ProgresoAuditoriaSeguridad } | null = null;
  private readonly ultimos = new Map<string, ResultadoAuditoriaSeguridad>();
  private captura: ((url: string, destino: string, senal: AbortSignal) => Promise<boolean>) | null =
    null;

  constructor(private readonly d: DepsAuditoriaSeguridad) {}

  /** La app da el navegador que guarda una captura PNG de una dirección local. */
  fijarCaptura(fn: (url: string, destino: string, senal: AbortSignal) => Promise<boolean>): void {
    this.captura = fn;
  }

  async iniciar(
    sitioId: string,
    opciones: OpcionesAuditoria,
  ): Promise<ResultadoAuditoriaSeguridad> {
    if (this.actual) {
      throw new ErrorWolf(
        'auditoria.en_curso',
        'Ya hay una auditoría en curso: espere a que termine.',
      );
    }
    const sitio = (await this.leerSitios()).find((s) => s.id === sitioId);
    if (!sitio) throw new ErrorWolf('auditoria.sin_sitio', 'No se encontró el proyecto.');

    const control = new AbortController();
    this.actual = { control, progreso: { fase: 'codigo', hechos: 0, total: 0, actual: '' } };
    try {
      const secretos = await this.d.secretos(sitio).catch(() => []);
      const limpiar = (t: string): string => enmascararSecretos(ocultar(t, secretos));
      const url = await this.d.urlDe(sitio).catch(() => '');
      let origen = '';
      let host = '';
      let esHttps = false;
      try {
        const u = new URL(url);
        origen = u.origin;
        host = u.hostname;
        esHttps = u.protocol === 'https:';
      } catch {
        origen = '';
      }
      const local = origen !== '' && esLocal(host);
      const buscar = this.d.buscar ?? fetch;
      const carpetaCapturas = this.d.rutas.capturasAuditoria(sitioId);

      const deps: DepsAuditoria = {
        arbol: () => recorrer(sitio.carpeta, MAX_ARCHIVOS + 100),
        leer: (rel) => leerArchivo(sitio.carpeta, rel),
        sonda: opciones.sondas && local ? crearSonda(origen, buscar) : undefined,
        reglasPersonalizadas:
          opciones.sondas && local ? () => leerReglas(sitio.carpeta) : undefined,
        captura:
          opciones.capturas && local && this.captura
            ? async (ruta, senal) => {
                try {
                  await mkdir(carpetaCapturas, { recursive: true });
                  const destino = path.join(carpetaCapturas, PNG_PORTADA);
                  const ok = await this.captura!(origen + ruta.replace(/^\//, ''), destino, senal);
                  return ok ? PNG_PORTADA : null;
                } catch {
                  return null;
                }
              }
            : undefined,
        urlSitio: url,
        esHttps,
        limpiar,
        alAvance: (p) => {
          if (this.actual) this.actual.progreso = p;
        },
        senal: control.signal,
        ahora: this.d.ahora,
      };

      const resultado = await auditar(deps, opciones);
      this.ultimos.set(sitioId, resultado);
      await this.guardar(sitioId, resultado).catch(() => undefined);
      return resultado;
    } finally {
      this.actual = null;
    }
  }

  progreso(): ProgresoAuditoriaSeguridad | null {
    return this.actual ? { ...this.actual.progreso } : null;
  }

  cancelar(): boolean {
    if (!this.actual) return false;
    this.actual.control.abort();
    return true;
  }

  async estado(sitioId: string): Promise<EstadoAuditoriaSeguridad> {
    const ultimo = this.ultimos.get(sitioId) ?? (await this.cargar(sitioId));
    return { enCurso: this.actual ? { ...this.actual.progreso } : null, ultimo: ultimo ?? null };
  }

  /** Borra las capturas de evidencia de una auditoría (el informe se queda). */
  async borrarCapturas(sitioId: string): Promise<void> {
    await rm(this.d.rutas.capturasAuditoria(sitioId), { recursive: true, force: true }).catch(
      () => undefined,
    );
    const u = this.ultimos.get(sitioId);
    if (u && u.capturas.length > 0) {
      const sinCapturas = { ...u, capturas: [] };
      this.ultimos.set(sitioId, sinCapturas);
      await this.guardar(sitioId, sinCapturas).catch(() => undefined);
    }
  }

  private leerSitios(): Promise<Sitio[]> {
    return this.d.leerSitios();
  }

  private async guardar(sitioId: string, r: ResultadoAuditoriaSeguridad): Promise<void> {
    const f = this.d.rutas.resultadoAuditoria(sitioId);
    await mkdir(path.dirname(f), { recursive: true });
    await escribirAtomico(f, Buffer.from(JSON.stringify(r)));
  }

  private async cargar(sitioId: string): Promise<ResultadoAuditoriaSeguridad | null> {
    try {
      const txt = await readFile(this.d.rutas.resultadoAuditoria(sitioId), 'utf8');
      const p = ResultadoAuditoriaSeguridadSchema.safeParse(JSON.parse(txt));
      if (p.success) {
        this.ultimos.set(sitioId, p.data);
        return p.data;
      }
    } catch {
      /* no hay auditoría anterior */
    }
    return null;
  }
}

/** Oculta los valores secretos literales del proyecto (además del enmascarado por patrones). */
function ocultar(texto: string, secretos: readonly string[]): string {
  let t = texto;
  for (const s of secretos) {
    if (s && s.length >= 4) t = t.split(s).join('***');
  }
  return t;
}

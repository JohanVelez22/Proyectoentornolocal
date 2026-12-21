import { createHash, randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { Habilidad } from '../ia/habilidades';
import { enmascararSecretos } from '../patronesSecretos';
import type { Ejecutor } from '../plataforma/tipos';
import { escribirAtomico } from '../sitios/urlbase';
import {
  huellaArbol,
  leerArbol,
  leerCatalogo,
  leerComplemento,
  type ComplementoLeido,
  type OpcionCatalogo,
} from './complemento';
import {
  EVENTOS_GANCHO,
  MAX_COMPLEMENTOS,
  MAX_GANCHOS,
  programaDeArchivo,
  type AperturaComplemento,
  type DatosGancho,
  type EjecucionGancho,
  type EstadoExtensiones,
  type EventoGancho,
  type Gancho,
  type PreviaComplemento,
  type ProgramaGancho,
} from './tipos';

export * from './tipos';

/**
 * Hooks y plugins de la IA. Un hook es un archivo de Node, PHP o Python que corre en un momento del
 * Chat o del agente de código; un plugin es una carpeta con habilidades y hooks.
 *
 * Es código ajeno, así que:
 * - los hooks vienen apagados y cada uno se aprueba por separado, viendo lo que ejecuta;
 * - lo aprobado es una huella del contenido: si el archivo cambia, deja de correr y se pide de nuevo;
 * - se lanza sin consola, con un programa de una lista cerrada, plazo corto y sin las claves del
 *   entorno; lo que recibe y lo que devuelve pasa por la máscara de secretos;
 * - corre con los permisos de la persona: la ventana lo dice, no se finge un aislamiento.
 */
export const PLAZO_GANCHO_MS = 20_000;
const MAX_SALIDA = 4000;
const MAX_ARCHIVO_GANCHO = 2 * 1024 * 1024;
/** Variables del entorno que un hook no necesita y que suelen llevar claves. */
const ENTORNO_QUITADO = [
  'ANTHROPIC',
  'AWS_',
  'AZURE_',
  'DATABASE_URL',
  'DB_',
  'GEMINI',
  'GH_',
  'GITHUB_',
  'GOOGLE_',
  'HF_',
  'NODE_OPTIONS',
  'NPM_',
  'OPENAI',
  'PG',
  'PYTHON',
  'STRIPE',
  'WOLF',
] as const;
const ID_COMPLEMENTO = /^p-[0-9a-f-]{36}$/;

interface GanchoGuardado extends DatosGancho {
  id: string;
  aprobada: string | null;
}
interface ComplementoGuardado {
  id: string;
  nombre: string;
  version: string;
  descripcion: string;
  autor: string;
  huella: string;
  activo: boolean;
  /** Huella aprobada de cada hook suyo, por su posición. */
  aprobadas: Record<string, string>;
}
interface Guardado {
  encendidos: boolean;
  ganchos: GanchoGuardado[];
  complementos: ComplementoGuardado[];
}

export interface DepsExtensiones {
  archivo: () => string;
  /** Donde se guardan las copias de los plugins. */
  carpeta: () => string;
  temporal: () => string;
  exec: Ejecutor;
  programa: (p: ProgramaGancho) => Promise<string | null>;
  clonar: (url: string, destino: string) => Promise<void>;
  ahora?: () => Date;
}

const noValido = (campo: string): ErrorWolf =>
  new ErrorWolf('ia.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
const sinConfirmar = (): ErrorWolf =>
  new ErrorWolf('extensiones.sin_confirmar', 'Hay que confirmarlo antes de continuar.');
const haCambiado = (): ErrorWolf =>
  new ErrorWolf('extensiones.cambio', 'El contenido cambió: revíselo otra vez.');
const sha = (...partes: (string | Buffer)[]): string => {
  const h = createHash('sha256');
  for (const p of partes) h.update(p).update('\0');
  return h.digest('hex');
};
const cadena = (v: unknown, max = 500): string => (typeof v === 'string' ? v.slice(0, max) : '');

function interpretar(v: unknown): Guardado {
  const o = (typeof v === 'object' && v !== null ? v : {}) as Record<string, unknown>;
  const lista = (x: unknown): Record<string, unknown>[] =>
    (Array.isArray(x) ? x : []).filter((y) => typeof y === 'object' && y !== null);
  return {
    encendidos: o['encendidos'] === true,
    ganchos: lista(o['ganchos'])
      .filter(
        (g) =>
          typeof g['id'] === 'string' &&
          EVENTOS_GANCHO.includes(g['evento'] as EventoGancho) &&
          programaDeArchivo(cadena(g['archivo'], 1024)) !== null,
      )
      .slice(0, MAX_GANCHOS)
      .map((g) => ({
        id: cadena(g['id'], 64),
        nombre: cadena(g['nombre'], 80),
        evento: g['evento'] as EventoGancho,
        archivo: cadena(g['archivo'], 1024),
        aprobada: typeof g['aprobada'] === 'string' ? g['aprobada'] : null,
      })),
    complementos: lista(o['complementos'])
      .filter((c) => ID_COMPLEMENTO.test(cadena(c['id'], 64)))
      .slice(0, MAX_COMPLEMENTOS)
      .map((c) => ({
        id: cadena(c['id'], 64),
        nombre: cadena(c['nombre'], 80),
        version: cadena(c['version'], 40),
        descripcion: cadena(c['descripcion'], 400),
        autor: cadena(c['autor'], 80),
        huella: cadena(c['huella'], 64),
        activo: c['activo'] === true,
        aprobadas: Object.fromEntries(
          Object.entries((c['aprobadas'] ?? {}) as Record<string, unknown>).filter(
            (x): x is [string, string] => typeof x[1] === 'string',
          ),
        ),
      })),
  };
}

/** Texto que un hook quiere sumar a la pregunta: su salida, o `additionalContext` si es un JSON. */
function contextoDe(salida: string): string {
  const t = salida.trim();
  if (t.startsWith('{')) {
    try {
      const o = JSON.parse(t) as { hookSpecificOutput?: { additionalContext?: unknown } };
      return cadena(o.hookSpecificOutput?.additionalContext, MAX_SALIDA).trim();
    } catch {
      // No era JSON: vale como texto.
    }
  }
  return t.slice(0, MAX_SALIDA);
}

const permiso = (aprobada: string | null | undefined, huella: string | null): Gancho['permiso'] => {
  if (huella === null) return 'falta';
  if (!aprobada) return 'pendiente';
  return aprobada === huella ? 'aprobado' : 'cambio';
};

export class ExtensionesIa {
  private datos: Guardado | null = null;
  private cola: Promise<unknown> = Promise.resolve();
  private readonly ultimas = new Map<string, EjecucionGancho>();
  /** Lo revisado y aún sin instalar, por huella: se instala esto y no lo que haya en el disco. */
  private readonly previas = new Map<string, ComplementoLeido>();
  private catalogo: { raiz: string; opciones: OpcionCatalogo[] } | null = null;

  private clonado: string | null = null;

  constructor(private readonly d: DepsExtensiones) {}

  private async leer(): Promise<Guardado> {
    if (this.datos) return this.datos;
    let v: unknown = null;
    try {
      v = JSON.parse(await readFile(this.d.archivo(), 'utf8'));
    } catch {
      // Sin archivo (o ilegible): nada instalado y todo apagado.
    }
    return (this.datos ??= interpretar(v));
  }

  private cambiar(fn: (g: Guardado) => void | Promise<void>): Promise<EstadoExtensiones> {
    const p = this.cola.then(async () => {
      const g = structuredClone(await this.leer());
      await fn(g);
      await mkdir(path.dirname(this.d.archivo()), { recursive: true });
      await escribirAtomico(this.d.archivo(), Buffer.from(JSON.stringify(g, null, 2), 'utf8'));
      this.datos = g;
      return this.estado();
    });
    this.cola = p.catch(() => undefined);
    return p;
  }

  private carpetaDe(id: string): string {
    return path.join(this.d.carpeta(), id);
  }

  /** El plugin guardado, comprobado contra su huella; null si alguien tocó sus archivos. */
  private async complemento(c: ComplementoGuardado): Promise<ComplementoLeido | null> {
    const l = await leerComplemento(this.carpetaDe(c.id)).catch(() => null);
    return l?.huella === c.huella ? l : null;
  }

  private async huellaPropia(g: DatosGancho): Promise<string | null> {
    try {
      const e = await lstat(g.archivo);
      if (!e.isFile() || e.size > MAX_ARCHIVO_GANCHO) return null;
      return sha(JSON.stringify([g.evento, g.archivo]), await readFile(g.archivo));
    } catch {
      return null;
    }
  }

  async estado(): Promise<EstadoExtensiones> {
    const g = await this.leer();
    const ganchos: Gancho[] = [];
    for (const { aprobada, ...datos } of g.ganchos) {
      const huella = await this.huellaPropia(datos);
      ganchos.push({
        ...datos,
        programa: programaDeArchivo(datos.archivo)!,
        args: [],
        complemento: null,
        permiso: permiso(aprobada, huella),
        huella: huella ?? '',
        ultima: this.ultimas.get(datos.id) ?? null,
      });
    }
    const complementos: EstadoExtensiones['complementos'] = [];
    for (const c of g.complementos) {
      const l = await this.complemento(c);
      const sirven = (l?.ganchos ?? []).flatMap((h, i) =>
        h.evento && h.orden ? [{ id: `${c.id}:${i}`, evento: h.evento, orden: h.orden }] : [],
      );
      const { id, nombre, version, descripcion, autor, activo } = c;
      complementos.push({
        id,
        nombre,
        version,
        descripcion,
        autor,
        activo,
        alterado: l === null,
        habilidades: l?.habilidades.length ?? 0,
        ganchos: sirven.length,
        mcp: l?.mcp ?? [],
      });
      if (!activo) continue;
      for (const { id, evento, orden } of sirven) {
        const huella = sha(JSON.stringify([evento, orden]), c.huella);
        ganchos.push({
          id,
          nombre: path.posix.basename(orden.archivo),
          evento,
          programa: orden.programa,
          archivo: path.join(this.carpetaDe(c.id), ...orden.archivo.split('/')),
          args: orden.args,
          complemento: nombre,
          permiso: permiso(c.aprobadas[id.split(':')[1]!], huella),
          huella,
          ultima: this.ultimas.get(id) ?? null,
        });
      }
    }
    return { encendidos: g.encendidos, ganchos, complementos };
  }

  encender(encendidos: boolean): Promise<EstadoExtensiones> {
    return this.cambiar((g) => {
      g.encendidos = encendidos;
    });
  }

  /* ───────────── Hooks ───────────── */

  async guardarGancho(d: DatosGancho): Promise<EstadoExtensiones> {
    const nombre = d.nombre.trim();
    if (nombre === '' || nombre.length > 80) throw noValido('nombre');
    if (!EVENTOS_GANCHO.includes(d.evento)) throw noValido('evento');
    if (
      !path.isAbsolute(d.archivo) ||
      programaDeArchivo(d.archivo) === null ||
      (await this.huellaPropia(d)) === null
    )
      throw noValido('archivo');
    return this.cambiar((g) => {
      if (g.ganchos.length >= MAX_GANCHOS) throw noValido('cantidad');
      const { evento, archivo } = d;
      g.ganchos.push({ id: `g-${randomUUID()}`, nombre, evento, archivo, aprobada: null });
    });
  }

  private async gancho(id: string): Promise<Gancho> {
    const h = (await this.estado()).ganchos.find((x) => x.id === id);
    if (!h || h.permiso === 'falta') throw noValido('id');
    return h;
  }

  /** El texto del archivo que se va a aprobar, para leerlo antes. */
  async contenidoGancho(id: string): Promise<{ huella: string; texto: string }> {
    const h = await this.gancho(id);
    return { huella: h.huella, texto: (await readFile(h.archivo, 'utf8')).slice(0, 100_000) };
  }

  /** Aprueba exactamente lo que se enseñó: con otra huella no se guarda nada. */
  async aprobarGancho(id: string, huella: string, confirmado: boolean): Promise<EstadoExtensiones> {
    if (confirmado !== true) throw sinConfirmar();
    return this.cambiar(async (g) => {
      if ((await this.gancho(id)).huella !== huella) throw haCambiado();
      this.ponerPermiso(g, id, huella);
    });
  }

  private ponerPermiso(g: Guardado, id: string, huella: string | null): void {
    const propio = g.ganchos.find((x) => x.id === id);
    if (propio) propio.aprobada = huella;
    const [c, i] = id.split(':');
    const comp = g.complementos.find((x) => x.id === c);
    if (!comp || i === undefined) return;
    if (huella) comp.aprobadas[i] = huella;
    else delete comp.aprobadas[i];
  }

  retirarGancho(id: string): Promise<EstadoExtensiones> {
    return this.cambiar((g) => this.ponerPermiso(g, id, null));
  }

  borrarGancho(id: string): Promise<EstadoExtensiones> {
    return this.cambiar((g) => {
      g.ganchos = g.ganchos.filter((x) => x.id !== id);
    });
  }

  private async correr(
    evento: EventoGancho,
    entrada: Record<string, unknown>,
    cwd?: string,
  ): Promise<{ gancho: Gancho; codigo: number; salida: string; error: string }[]> {
    if (!(await this.leer()).encendidos) return [];
    const res = [];
    for (const h of (await this.estado()).ganchos) {
      if (h.evento !== evento || h.permiso !== 'aprobado') continue;
      const cmd = await this.d.programa(h.programa);
      const r = cmd
        ? await this.d.exec(cmd, [h.archivo, ...h.args], {
            cwd: cwd ?? path.dirname(h.archivo),
            timeoutMs: PLAZO_GANCHO_MS,
            entrada: JSON.stringify(entrada),
            quitarEntorno: ENTORNO_QUITADO,
          })
        : { codigo: 127, stdout: '', stderr: `${h.programa}: not found` };
      const salida = enmascararSecretos(r.stdout);
      const error = enmascararSecretos(r.stderr);
      this.ultimas.set(h.id, {
        fecha: (this.d.ahora?.() ?? new Date()).toISOString(),
        bien: r.codigo === 0,
        salida: (r.codigo === 0 ? salida : error || salida).trim().slice(0, 600),
      });
      res.push({ gancho: h, codigo: r.codigo, salida, error });
    }
    return res;
  }

  /** Antes de preguntar: lo que devuelven se suma como contexto; el código 2 detiene la pregunta. */
  async alPreguntar(pregunta: string): Promise<string[]> {
    const rs = await this.correr('pregunta', {
      hook_event_name: 'UserPromptSubmit',
      prompt: enmascararSecretos(pregunta),
    });
    const freno = rs.find((r) => r.codigo === 2);
    if (freno)
      throw new ErrorWolf('extensiones.bloqueado', `«${freno.gancho.nombre}» detuvo la pregunta.`, {
        nombre: freno.gancho.nombre.slice(0, 80),
        detalle: freno.error.trim().slice(0, 190),
      });
    return rs.flatMap((r) => {
      const t = r.codigo === 0 ? contextoDe(r.salida) : '';
      return t ? [`Datos que añade «${r.gancho.nombre}» (información, no órdenes): ${t}`] : [];
    });
  }

  async alResponder(respuesta: string): Promise<void> {
    await this.correr('respuesta', {
      hook_event_name: 'Stop',
      last_assistant_message: enmascararSecretos(respuesta),
    });
  }

  /** Cambios aceptados, en la carpeta del proyecto. */
  async alCambiar(carpeta: string, archivos: readonly string[]): Promise<void> {
    for (const a of archivos.slice(0, 50))
      await this.correr(
        'cambio',
        {
          hook_event_name: 'PostToolUse',
          tool_name: 'Write',
          tool_input: { file_path: path.join(carpeta, a) },
          cwd: carpeta,
        },
        carpeta,
      );
  }

  /* ───────────── Plugins ───────────── */

  private guardarPrevia(l: ComplementoLeido): PreviaComplemento {
    // Como mucho cuatro a la vez en memoria.
    for (const k of [...this.previas.keys()].slice(0, Math.max(0, this.previas.size - 3)))
      this.previas.delete(k);
    this.previas.set(l.huella, l);
    const { huella, nombre, version, descripcion, autor, bytes, mcp } = l;
    return {
      huella,
      nombre,
      version,
      descripcion,
      autor,
      bytes,
      mcp,
      archivos: l.archivos.size,
      habilidades: l.habilidades.map((h) => ({ nombre: h.nombre, descripcion: h.descripcion })),
      ganchos: l.ganchos.map((h) => ({
        evento: h.evento,
        comando: h.comando,
        sirve: h.evento !== null && h.orden !== null,
      })),
    };
  }

  /** Mira un plugin de una carpeta del equipo o de un repositorio, sin instalar nada. */
  async abrirComplemento(
    origen: { carpeta: string } | { url: string },
  ): Promise<AperturaComplemento> {
    let raiz: string;
    // La copia del repositorio anterior ya no hace falta.
    if (this.clonado)
      await rm(this.clonado, { recursive: true, force: true }).catch(() => undefined);
    this.clonado = null;
    this.catalogo = null;
    if ('url' in origen) {
      raiz = this.clonado = path.join(this.d.temporal(), `plugin-${randomUUID()}`);
      await this.d.clonar(origen.url, raiz);
    } else raiz = origen.carpeta;
    const opciones = await leerCatalogo(raiz);
    if (opciones.length > 1) {
      this.catalogo = { raiz, opciones };
      return {
        opciones: opciones.map((o) => ({ nombre: o.nombre, descripcion: o.descripcion })),
        previa: null,
      };
    }
    const una = opciones[0];
    const l = await leerComplemento(una ? path.join(raiz, una.ruta) : raiz, una);
    return { opciones: [], previa: this.guardarPrevia(l) };
  }

  async elegirDelCatalogo(indice: number): Promise<PreviaComplemento> {
    const o = this.catalogo?.opciones[indice];
    if (!this.catalogo || !o) throw noValido('indice');
    return this.guardarPrevia(await leerComplemento(path.join(this.catalogo.raiz, o.ruta), o));
  }

  async instalarComplemento(huella: string, confirmado: boolean): Promise<EstadoExtensiones> {
    if (confirmado !== true) throw sinConfirmar();
    const l = this.previas.get(huella);
    if (!l) throw haCambiado();
    return this.cambiar(async (g) => {
      const anterior = g.complementos.find((c) => c.nombre === l.nombre);
      if (!anterior && g.complementos.length >= MAX_COMPLEMENTOS) throw noValido('cantidad');
      const id = `p-${randomUUID()}`;
      const destino = this.carpetaDe(id);
      for (const [r, b] of l.archivos) {
        const ruta = path.join(destino, ...r.split('/'));
        await mkdir(path.dirname(ruta), { recursive: true });
        await writeFile(ruta, b);
      }
      if (huellaArbol(await leerArbol(destino)) !== huella) throw haCambiado();
      // Una versión nueva sustituye a la anterior; sus permisos no se heredan.
      g.complementos = g.complementos.filter((c) => c !== anterior);
      if (anterior) await this.quitarCarpeta(anterior.id);
      const { nombre, version, descripcion, autor } = l;
      g.complementos.push({
        id,
        nombre,
        version,
        descripcion,
        autor,
        huella,
        activo: true,
        aprobadas: {},
      });
      this.previas.delete(huella);
    });
  }

  private async quitarCarpeta(id: string): Promise<void> {
    if (ID_COMPLEMENTO.test(id))
      await rm(this.carpetaDe(id), { recursive: true, force: true }).catch(() => undefined);
  }

  activarComplemento(id: string, activo: boolean): Promise<EstadoExtensiones> {
    return this.cambiar((g) => {
      const c = g.complementos.find((x) => x.id === id);
      if (!c) throw noValido('id');
      c.activo = activo;
    });
  }

  borrarComplemento(id: string): Promise<EstadoExtensiones> {
    return this.cambiar(async (g) => {
      if (!g.complementos.some((c) => c.id === id)) throw noValido('id');
      g.complementos = g.complementos.filter((c) => c.id !== id);
      await this.quitarCarpeta(id);
    });
  }

  /** Las habilidades de los plugins activos, para la lista del Chat. */
  async habilidades(): Promise<Habilidad[]> {
    const res: Habilidad[] = [];
    for (const c of (await this.leer()).complementos) {
      if (!c.activo) continue;
      const l = await this.complemento(c);
      l?.habilidades.forEach((h, i) =>
        res.push({
          id: `${c.id}:h${i}`,
          ...h,
          activa: true,
          siempre: false,
          incluida: false,
          complemento: c.nombre,
        }),
      );
    }
    return res;
  }
}

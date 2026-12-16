/**
 * Historial del Chat (G3c): un archivo propio en la carpeta de datos (`etc/chat.json`), escrito de
 * forma atómica, con topes de conversaciones, mensajes y tamaño. Lo que se guarda es solo texto:
 * ni imágenes (solo cuántas había), ni claves de proveedor. Todo texto que entra pasa por
 * `quitarSecretos`, de modo que ni siquiera lo que la persona pegó (o lo que el modelo repitió)
 * llega a disco con forma de clave.
 *
 * También guarda qué proveedores de la nube tienen el aviso aceptado (con la huella de su
 * dirección: si el proveedor pasa a apuntar a otro sitio, la aceptación deja de valer).
 */
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { ErrorWolf } from '../errores';
import { escribirAtomico } from '../sitios/urlbase';
import { quitarSecretos } from './guardia';
import {
  MAX_DOCUMENTOS_CHAT,
  type RecorteDocumento,
  type TipoDocumentoChat,
} from './limitesDocumentos';

export const MAX_CONVERSACIONES = 200;
export const MAX_MENSAJES_CONVERSACION = 500;
export const MAX_TEXTO_MENSAJE = 100_000;
export const MAX_TITULO = 80;
export const MAX_BYTES_CHAT = 20 * 1024 * 1024;
const MAX_TITULO_AUTO = 60;
/** Nombre de un documento adjunto tal como se guarda. */
export const MAX_NOMBRE_DOCUMENTO = 255;
const MAX_NUBE = 100;

const ID_CONVERSACION = /^c-[0-9a-f]{16}$/;
const ID_MENSAJE = /^m-[0-9a-f]{16}$/;
const ID_PROVEEDOR = /^[a-z0-9][a-z0-9-]{0,39}$/;

const MensajeSchema = z.object({
  id: z.string().regex(ID_MENSAJE),
  rol: z.enum(['usuario', 'asistente']),
  texto: z.string().max(MAX_TEXTO_MENSAJE),
  creado: z.number().finite().nonnegative(),
  modelo: z.string().max(200).optional(),
  proveedor: z.string().max(60).optional(),
  incompleta: z.boolean().optional(),
  cortada: z.boolean().optional(),
  imagenes: z.number().int().min(0).max(16).optional(),
  /** P3b: qué documentos llevaba (nombre, tipo, tamaño y cuánto se usó); nunca su texto. */
  documentos: z
    .array(
      z.object({
        nombre: z.string().max(MAX_NOMBRE_DOCUMENTO),
        tipo: z.enum(['pdf', 'docx', 'xlsx', 'texto']),
        bytes: z.number().int().nonnegative(),
        recorte: z
          .union([
            z.object({
              por: z.literal('paginas'),
              usadas: z.number().int().nonnegative(),
              total: z.number().int().nonnegative(),
            }),
            z.object({
              por: z.literal('caracteres'),
              usados: z.number().int().nonnegative(),
              total: z.number().int().nonnegative(),
            }),
          ])
          .optional(),
      }),
    )
    .max(MAX_DOCUMENTOS_CHAT)
    .optional(),
  tokens: z
    .object({
      entrada: z.number().finite().nonnegative(),
      salida: z.number().finite().nonnegative(),
    })
    .optional(),
});
export type MensajeGuardado = z.output<typeof MensajeSchema>;

const ConversacionBaseSchema = z.object({
  id: z.string().regex(ID_CONVERSACION),
  titulo: z.string().max(MAX_TITULO),
  tituloAuto: z.boolean().default(true),
  creada: z.number().finite().nonnegative(),
  actualizada: z.number().finite().nonnegative(),
  mensajes: z.array(z.unknown()).default([]),
});

export interface Conversacion {
  id: string;
  titulo: string;
  /** El título lo puso el programa (sigue a la primera pregunta); renombrar lo fija. */
  tituloAuto: boolean;
  creada: number;
  actualizada: number;
  mensajes: MensajeGuardado[];
}

export interface ResumenConversacion {
  id: string;
  titulo: string;
  creada: number;
  actualizada: number;
  mensajes: number;
}

/** Una conversación hallada por `buscar`: su resumen y, si coincidió un mensaje, el trozo. */
export interface ConversacionHallada extends ResumenConversacion {
  fragmento: string | null;
}

/** Texto que se busca en el historial y resultados que se devuelven, como máximo. */
export const MAX_CONSULTA_HISTORIAL = 100;
export const MAX_RESULTADOS_HISTORIAL = 50;
const MARGEN_FRAGMENTO = 40;

/** Minúsculas y sin tildes: «cancion» encuentra «Canción». */
const plegar = (t: string): string =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

interface AceptacionNube {
  proveedorId: string;
  huella: string;
  en: number;
}

interface Datos {
  conversaciones: Conversacion[];
  nube: AceptacionNube[];
}

export interface NuevoMensaje {
  rol: 'usuario' | 'asistente';
  texto: string;
  modelo?: string;
  proveedor?: string;
  incompleta?: boolean;
  cortada?: boolean;
  imagenes?: number;
  documentos?: DocumentoMensaje[];
  tokens?: { entrada: number; salida: number };
}

/** Un documento que llevaba un mensaje (P3b): lo que se ve en la conversación, sin su texto. */
export interface DocumentoMensaje {
  nombre: string;
  tipo: TipoDocumentoChat;
  bytes: number;
  recorte?: RecorteDocumento;
}

/** Nombre de documento apto para guardar y mostrar: una línea, sin controles ni rutas, acotado. */
export function nombreDocumentoSeguro(nombre: string): string {
  const base =
    String(nombre ?? '')
      .split(/[\\/]/)
      .pop() ?? '';
  let r = '';
  for (const ch of base) {
    const c = ch.charCodeAt(0);
    // Controles, y los que cambian el sentido del texto (un «exe.pdf» que se lee al revés).
    const bidi = (c >= 0x202a && c <= 0x202e) || (c >= 0x2066 && c <= 0x2069) || c === 0x200f;
    if (c < 0x20 || c === 0x7f || (c >= 0x80 && c < 0xa0) || bidi) continue;
    r += ch;
  }
  r = r.replace(/\s+/g, ' ').trim();
  return (r === '' ? 'documento' : r).slice(0, MAX_NOMBRE_DOCUMENTO);
}

export interface DepsAlmacenChat {
  archivo: string;
  ahora?: () => number;
  maxBytes?: number;
  /**
   * P4b: ¿se guarda el historial? Con `false` lo nuevo vive solo en memoria (la conversación sigue
   * funcionando hasta cerrar la app) y nunca llega al disco, ni aunque después se vuelva a activar.
   */
  persistir?: () => Promise<boolean> | boolean;
}

const argumento = (campo: string): ErrorWolf =>
  new ErrorWolf('chat.argumento_invalido', `Argumento no válido: ${campo}`, { campo });

function comprobarId(id: unknown): string {
  if (typeof id !== 'string' || !ID_CONVERSACION.test(id)) throw argumento('id');
  return id;
}

/** Texto de una línea para un título: sin Markdown, sin saltos y recortado con «…». */
export function tituloAutomatico(texto: string): string {
  const linea =
    texto
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l !== '') ?? '';
  const limpia = linea
    .replace(/^```+\s*/, '')
    .replace(/^[#>*\-+\s]+/, '')
    .replace(/[*_`~]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return limpia.length > MAX_TITULO_AUTO
    ? `${limpia.slice(0, MAX_TITULO_AUTO - 1).trimEnd()}…`
    : limpia;
}

const recortar = (t: string, max: number): string =>
  t.length > max ? `${t.slice(0, max - 1)}…` : t;

export class AlmacenChat {
  private cola: Promise<unknown> = Promise.resolve();
  private datos: Datos | null = null;
  /** P4b: lo creado con el historial apagado (conversaciones y mensajes): nunca se escribe. */
  private readonly efimeras = new Set<string>();
  private readonly mensajesEfimeros = new Set<string>();

  constructor(private readonly d: DepsAlmacenChat) {}

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  private async cargar(): Promise<Datos> {
    if (this.datos) return this.datos;
    let texto: string;
    try {
      texto = await readFile(this.d.archivo, 'utf8');
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT')
        return (this.datos = { conversaciones: [], nube: [] });
      throw new ErrorWolf('chat.no_guardado', 'No se pudo leer el historial del Chat.');
    }
    let crudo: unknown;
    try {
      crudo = JSON.parse(texto.replace(/^\uFEFF/, ''));
    } catch {
      // Ilegible: se aparta (nunca se pisa ni se pierde) y se empieza con uno vacío.
      const fecha = new Date().toISOString().replace(/[:.]/g, '-');
      await rename(
        this.d.archivo,
        path.join(path.dirname(this.d.archivo), `chat.corrupto-${fecha}.json`),
      ).catch(() => undefined);
      return (this.datos = { conversaciones: [], nube: [] });
    }
    return (this.datos = this.depurar(crudo));
  }

  /** Lo válido de un archivo cualquiera: lo roto se descarta sin perder lo demás. */
  private depurar(crudo: unknown): Datos {
    const o = (crudo !== null && typeof crudo === 'object' ? crudo : {}) as Record<string, unknown>;
    const conversaciones: Conversacion[] = [];
    const vistos = new Set<string>();
    for (const c of Array.isArray(o['conversaciones']) ? o['conversaciones'] : []) {
      const r = ConversacionBaseSchema.safeParse(c);
      if (!r.success || vistos.has(r.data.id)) continue;
      vistos.add(r.data.id);
      const mensajes: MensajeGuardado[] = [];
      for (const m of r.data.mensajes) {
        const rm = MensajeSchema.safeParse(m);
        if (rm.success) mensajes.push(rm.data);
      }
      conversaciones.push({ ...r.data, mensajes: mensajes.slice(-MAX_MENSAJES_CONVERSACION) });
      if (conversaciones.length >= MAX_CONVERSACIONES) break;
    }
    const nube: AceptacionNube[] = [];
    for (const n of Array.isArray(o['nube']) ? o['nube'] : []) {
      const x = n as Partial<AceptacionNube> | null;
      if (
        x &&
        typeof x.proveedorId === 'string' &&
        ID_PROVEEDOR.test(x.proveedorId) &&
        typeof x.huella === 'string' &&
        x.huella.length <= 300 &&
        typeof x.en === 'number' &&
        !nube.some((y) => y.proveedorId === x.proveedorId)
      ) {
        nube.push({ proveedorId: x.proveedorId, huella: x.huella, en: x.en });
      }
      if (nube.length >= MAX_NUBE) break;
    }
    return { conversaciones, nube };
  }

  /** Aplica los topes: conversaciones, mensajes y tamaño del archivo (lo más antiguo se va primero). */
  private podar(d: Datos, protegida?: string): void {
    for (const c of d.conversaciones) {
      if (c.mensajes.length > MAX_MENSAJES_CONVERSACION) {
        c.mensajes = c.mensajes.slice(-MAX_MENSAJES_CONVERSACION);
      }
    }
    const antiguasPrimero = (): Conversacion[] =>
      d.conversaciones
        .filter((c) => c.id !== protegida)
        .sort((a, b) => a.actualizada - b.actualizada);
    while (d.conversaciones.length > MAX_CONVERSACIONES) {
      const v = antiguasPrimero()[0];
      if (!v) break;
      d.conversaciones = d.conversaciones.filter((c) => c !== v);
    }
    const max = this.d.maxBytes ?? MAX_BYTES_CHAT;
    while (Buffer.byteLength(JSON.stringify(d)) > max) {
      const v = antiguasPrimero()[0];
      if (v) {
        d.conversaciones = d.conversaciones.filter((c) => c !== v);
        continue;
      }
      // Solo queda la que se está usando: se le quitan sus mensajes más viejos.
      const c = d.conversaciones[0];
      if (!c || c.mensajes.length <= 1) break;
      c.mensajes = c.mensajes.slice(Math.ceil(c.mensajes.length / 4));
    }
  }

  private async guardar(d: Datos): Promise<void> {
    try {
      await mkdir(path.dirname(this.d.archivo), { recursive: true });
      await escribirAtomico(
        this.d.archivo,
        Buffer.from(`${JSON.stringify({ version: 1, ...this.paraDisco(d) })}\n`, 'utf8'),
      );
    } catch {
      // El disco no coincide con la memoria: la próxima operación vuelve a leerlo.
      this.datos = null;
      throw new ErrorWolf('chat.no_guardado', 'No se pudo guardar el historial del Chat.');
    }
  }

  /** ¿Se guarda el historial? Si la preferencia no se puede leer, se guarda (lo de siempre). */
  private async persiste(): Promise<boolean> {
    if (!this.d.persistir) return true;
    try {
      return (await this.d.persistir()) !== false;
    } catch {
      return true;
    }
  }

  /** Lo que va al disco: sin lo creado mientras el historial estaba apagado. */
  private paraDisco(d: Datos): Datos {
    if (this.efimeras.size === 0 && this.mensajesEfimeros.size === 0) return d;
    return {
      nube: d.nube,
      conversaciones: d.conversaciones
        .filter((c) => !this.efimeras.has(c.id))
        .map((c) =>
          c.mensajes.some((m) => this.mensajesEfimeros.has(m.id))
            ? { ...c, mensajes: c.mensajes.filter((m) => !this.mensajesEfimeros.has(m.id)) }
            : c,
        ),
    };
  }

  private serializar<T>(fn: () => Promise<T>): Promise<T> {
    const r = this.cola.then(fn, fn);
    this.cola = r.then(
      () => undefined,
      () => undefined,
    );
    return r;
  }

  private mutar<T>(fn: (d: Datos) => T, protegida?: string): Promise<T> {
    return this.serializar(async () => {
      const d = await this.cargar();
      const antes = this.datos;
      let r: T;
      try {
        r = fn(d);
      } catch (e) {
        // La función puede haber tocado algo antes de fallar: se vuelve a leer del disco.
        if (antes === d) this.datos = null;
        throw e;
      }
      this.podar(d, protegida);
      await this.guardar(d);
      return r;
    });
  }

  private encontrar(d: Datos, id: string): Conversacion {
    const c = d.conversaciones.find((x) => x.id === comprobarId(id));
    if (!c) throw new ErrorWolf('chat.no_existe', 'La conversación ya no existe.');
    return c;
  }

  private copia(c: Conversacion): Conversacion {
    return structuredClone(c);
  }

  async listar(): Promise<ResumenConversacion[]> {
    return this.serializar(async () =>
      (await this.cargar()).conversaciones
        .map((c) => ({
          id: c.id,
          titulo: c.titulo,
          creada: c.creada,
          actualizada: c.actualizada,
          mensajes: c.mensajes.length,
        }))
        .sort((a, b) => b.actualizada - a.actualizada),
    );
  }

  /**
   * P4b: conversaciones cuyo título o algún mensaje contiene `consulta` (sin distinguir mayúsculas
   * ni tildes), la más reciente primero. Con la consulta vacía devuelve la lista entera.
   */
  async buscar(consulta: string): Promise<ConversacionHallada[]> {
    const q = plegar(String(consulta ?? '').slice(0, MAX_CONSULTA_HISTORIAL)).trim();
    return this.serializar(async () => {
      const halladas: ConversacionHallada[] = [];
      const todas = [...(await this.cargar()).conversaciones].sort(
        (a, b) => b.actualizada - a.actualizada,
      );
      for (const c of todas) {
        let fragmento: string | null = null;
        let coincide = q === '' || plegar(c.titulo).includes(q);
        if (q !== '') {
          for (const m of c.mensajes) {
            const i = plegar(m.texto).indexOf(q);
            if (i < 0) continue;
            coincide = true;
            // El plegado conserva la longitud salvo en letras compuestas: el corte es aproximado.
            const desde = Math.max(0, i - MARGEN_FRAGMENTO);
            fragmento = `${desde > 0 ? '…' : ''}${m.texto
              .slice(desde, i + q.length + MARGEN_FRAGMENTO)
              .replace(/\s+/g, ' ')
              .trim()}…`;
            break;
          }
        }
        if (!coincide) continue;
        halladas.push({
          id: c.id,
          titulo: c.titulo,
          creada: c.creada,
          actualizada: c.actualizada,
          mensajes: c.mensajes.length,
          fragmento,
        });
        if (halladas.length >= MAX_RESULTADOS_HISTORIAL) break;
      }
      return halladas;
    });
  }

  async obtener(id: string): Promise<Conversacion> {
    comprobarId(id);
    return this.serializar(async () => this.copia(this.encontrar(await this.cargar(), id)));
  }

  async crear(): Promise<Conversacion> {
    const persiste = await this.persiste();
    return this.mutar((d) => {
      const t = this.ahora();
      const c: Conversacion = {
        id: `c-${randomBytes(8).toString('hex')}`,
        titulo: '',
        tituloAuto: true,
        creada: t,
        actualizada: t,
        mensajes: [],
      };
      d.conversaciones.push(c);
      if (!persiste) this.efimeras.add(c.id);
      return this.copia(c);
    });
  }

  async agregarMensaje(id: string, m: NuevoMensaje): Promise<Conversacion> {
    comprobarId(id);
    const persiste = await this.persiste();
    return this.mutar((d) => {
      const c = this.encontrar(d, id);
      const texto = recortar(quitarSecretos(String(m.texto ?? '')), MAX_TEXTO_MENSAJE);
      const msg: MensajeGuardado = {
        id: `m-${randomBytes(8).toString('hex')}`,
        rol: m.rol,
        texto,
        creado: this.ahora(),
        ...(m.modelo ? { modelo: m.modelo.slice(0, 200) } : {}),
        ...(m.proveedor ? { proveedor: m.proveedor.slice(0, 60) } : {}),
        ...(m.incompleta ? { incompleta: true } : {}),
        ...(m.cortada ? { cortada: true } : {}),
        ...(m.imagenes ? { imagenes: Math.min(16, Math.max(0, Math.floor(m.imagenes))) } : {}),
        ...(m.documentos?.length
          ? {
              documentos: m.documentos.slice(0, MAX_DOCUMENTOS_CHAT).map((x) => ({
                nombre: quitarSecretos(nombreDocumentoSeguro(x.nombre)).slice(
                  0,
                  MAX_NOMBRE_DOCUMENTO,
                ),
                tipo: x.tipo,
                bytes: Math.max(0, Math.floor(x.bytes)),
                ...(x.recorte ? { recorte: { ...x.recorte } } : {}),
              })),
            }
          : {}),
        ...(m.tokens ? { tokens: m.tokens } : {}),
      };
      c.mensajes.push(msg);
      if (!persiste) this.mensajesEfimeros.add(msg.id);
      c.actualizada = this.ahora();
      // El título sale de la primera pregunta con texto y no se vuelve a tocar.
      if (c.tituloAuto && c.titulo === '' && m.rol === 'usuario')
        c.titulo = tituloAutomatico(texto);
      return this.copia(c);
    }, id);
  }

  /** Quita el último mensaje si es del asistente (para pedir otra respuesta). */
  async quitarUltimoDelAsistente(id: string): Promise<Conversacion> {
    comprobarId(id);
    return this.mutar((d) => {
      const c = this.encontrar(d, id);
      if (c.mensajes[c.mensajes.length - 1]?.rol === 'asistente') c.mensajes.pop();
      return this.copia(c);
    }, id);
  }

  async renombrar(id: string, titulo: string): Promise<Conversacion> {
    comprobarId(id);
    const t = recortar(
      quitarSecretos(String(titulo ?? ''))
        .replace(/\s+/g, ' ')
        .trim(),
      MAX_TITULO,
    );
    if (t === '') throw argumento('titulo');
    return this.mutar((d) => {
      const c = this.encontrar(d, id);
      c.titulo = t;
      c.tituloAuto = false;
      return this.copia(c);
    }, id);
  }

  async borrar(id: string): Promise<void> {
    comprobarId(id);
    await this.mutar((d) => {
      this.encontrar(d, id);
      d.conversaciones = d.conversaciones.filter((c) => c.id !== id);
    });
  }

  /** Borra todas las conversaciones (lo aceptado de la nube se queda: es una preferencia). */
  async borrarTodo(): Promise<void> {
    await this.mutar((d) => {
      d.conversaciones = [];
    });
  }

  // ---- Aviso de la nube ----

  async nubeAceptada(proveedorId: string, huella: string): Promise<boolean> {
    return this.serializar(async () =>
      (await this.cargar()).nube.some((n) => n.proveedorId === proveedorId && n.huella === huella),
    );
  }

  /** Los proveedores con el aviso aceptado; con `huellas`, solo los que siguen apuntando al mismo sitio. */
  async listaNubeAceptada(huellas?: ReadonlyMap<string, string>): Promise<string[]> {
    return this.serializar(async () =>
      (await this.cargar()).nube
        .filter((n) => !huellas || huellas.get(n.proveedorId) === n.huella)
        .map((n) => n.proveedorId),
    );
  }

  async aceptarNube(proveedorId: string, huella: string): Promise<void> {
    if (!ID_PROVEEDOR.test(proveedorId)) throw argumento('proveedorId');
    if (typeof huella !== 'string' || huella === '' || huella.length > 300)
      throw argumento('huella');
    await this.mutar((d) => {
      d.nube = d.nube.filter((n) => n.proveedorId !== proveedorId);
      d.nube.push({ proveedorId, huella, en: this.ahora() });
      if (d.nube.length > MAX_NUBE) d.nube.shift();
    });
  }

  async revocarNube(proveedorId: string): Promise<void> {
    await this.mutar((d) => {
      d.nube = d.nube.filter((n) => n.proveedorId !== proveedorId);
    });
  }
}

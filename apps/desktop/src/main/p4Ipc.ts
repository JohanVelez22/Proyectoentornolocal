/**
 * IPC de P4b «funciones con razón de ser»: búsqueda en el historial del Chat, historial de Zen-Pas,
 * ajustes de P4 (historial, cambios remotos de Git, avisos por correo), «Comprobar ahora» de los
 * remotos y «Enviar prueba» del correo. Cada ruta valida sus argumentos antes de llegar al núcleo:
 *  - ids con su forma exacta, textos y números con límite, claves cerradas en los objetos;
 *  - borrar una conversación y enviar la prueba exigen `confirmado === true`;
 *  - aquí nunca entra ni sale una clave: la del SMTP la lee el proceso principal de su almacén.
 */
import {
  CATEGORIAS_CORREO,
  MAX_CONSULTA_HISTORIAL,
  MIN_MINUTOS_REMOTOS,
  type CambiosP4,
  type ConversacionHallada,
  type CorreoAvisos,
  type Nucleo,
} from '@pel/core';
import type { TextosP4Main } from '../shared/textosP4';
import { confirmadoChat, idConversacionChat, idCorto, textoChat } from './validacion';

/** Lo que usan estas rutas del contexto del IPC. */
export interface ContextoP4 {
  chat: () => { buscar(consulta: string): Promise<ConversacionHallada[]> };
  correoAvisos: () => CorreoAvisos;
  textosP4: () => TextosP4Main;
  abrirUrl: (url: string) => Promise<void>;
}

type Manejador = (n: Nucleo, s: ContextoP4, ...args: unknown[]) => unknown;

const invalido = (nombre: string): Error => new Error(`Argumento no válido: ${nombre}`);

/** Tope de un turno de Zen-Pas que llega de la ventana (el almacén recorta al suyo). */
export const MAX_TEXTO_TURNO = 200_000;
const MAX_MINUTOS_REMOTOS = 24 * 60;
const CORREO = /^[^\s@<>,;]{1,64}@[^\s@<>,;]{1,189}$/;
const ID_PROVEEDOR = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

function objeto(v: unknown, nombre: string, claves: readonly string[]): Record<string, unknown> {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) throw invalido(nombre);
  const o = v as Record<string, unknown>;
  for (const k of Object.keys(o)) if (!claves.includes(k)) throw invalido(`${nombre}.${k}`);
  return o;
}

function booleano(v: unknown, nombre: string): boolean {
  if (typeof v !== 'boolean') throw invalido(nombre);
  return v;
}

const ID_NOVEDAD = /^(?:issue|pr|coment):\d{1,20}$/;
function idNovedad(v: unknown): string {
  if (typeof v !== 'string' || !ID_NOVEDAD.test(v)) throw invalido('novedad');
  return v;
}
/** `null` (todas) o una lista corta de ids de novedades. */
function idsNovedades(v: unknown): string[] | null {
  if (v === null) return null;
  if (!Array.isArray(v) || v.length === 0 || v.length > 200) throw invalido('novedades');
  return v.map(idNovedad);
}

const consulta = (v: unknown): string => textoChat(v, MAX_CONSULTA_HISTORIAL, 'consulta');

/** Los cambios de P4 que manda Ajustes: solo claves conocidas y valores en rango. */
export function cambiosP4(v: unknown): CambiosP4 {
  const o = objeto(v, 'cambios', ['historial', 'remotos', 'correo']);
  const c: CambiosP4 = {};
  if (o['historial'] !== undefined) c.historial = booleano(o['historial'], 'historial');
  if (o['remotos'] !== undefined) {
    const r = objeto(o['remotos'], 'remotos', ['activo', 'minutos']);
    c.remotos = {};
    if (r['activo'] !== undefined) c.remotos.activo = booleano(r['activo'], 'remotos.activo');
    if (r['minutos'] !== undefined) {
      const m = r['minutos'];
      if (
        typeof m !== 'number' ||
        !Number.isInteger(m) ||
        m < MIN_MINUTOS_REMOTOS ||
        m > MAX_MINUTOS_REMOTOS
      )
        throw invalido('remotos.minutos');
      c.remotos.minutos = m;
    }
  }
  if (o['correo'] !== undefined) {
    const r = objeto(o['correo'], 'correo', [
      'activo',
      'proveedorId',
      'para',
      ...CATEGORIAS_CORREO,
    ]);
    c.correo = {};
    if (r['activo'] !== undefined) c.correo.activo = booleano(r['activo'], 'correo.activo');
    for (const k of CATEGORIAS_CORREO) {
      if (r[k] !== undefined) c.correo[k] = booleano(r[k], `correo.${k}`);
    }
    if (r['proveedorId'] !== undefined) {
      const p = r['proveedorId'];
      if (p !== null && (typeof p !== 'string' || !ID_PROVEEDOR.test(p)))
        throw invalido('correo.proveedorId');
      c.correo.proveedorId = p;
    }
    if (r['para'] !== undefined) {
      const p = r['para'];
      if (typeof p !== 'string' || p.length > 254) throw invalido('correo.para');
      const t = p.trim();
      if (t !== '' && !CORREO.test(t)) throw invalido('correo.para');
      c.correo.para = t;
    }
  }
  return c;
}

function textoTurno(v: unknown, campo: string): string {
  const t = textoChat(v, MAX_TEXTO_TURNO, campo);
  if (t.trim() === '') throw invalido(campo);
  return t;
}

export const MANEJADORES_P4 = {
  // ---- Historial del Chat: buscar en títulos y mensajes guardados ----
  'chat.buscar': (_n, s, q) => s.chat().buscar(consulta(q)),
  // ---- Historial de Zen-Pas: mismo almacén que el Chat, en su propio archivo ----
  'zenpas.conversaciones': (n) => n.historialZenpas.listar(),
  'zenpas.buscar': (n, _s, q) => n.historialZenpas.buscar(consulta(q)),
  'zenpas.obtener': (n, _s, id) => n.historialZenpas.obtener(idConversacionChat(id)),
  /**
   * Guarda una pregunta y su respuesta (sin secretos: el almacén los quita) en la conversación
   * `id`, o en una nueva si es `null`. Devuelve el id y el título de la conversación.
   */
  'zenpas.guardarTurno': async (n, _s, id, pregunta, respuesta) => {
    const p = textoTurno(pregunta, 'pregunta');
    const r = textoTurno(respuesta, 'respuesta');
    const h = n.historialZenpas;
    const destino = id === null || id === undefined ? (await h.crear()).id : idConversacionChat(id);
    await h.agregarMensaje(destino, { rol: 'usuario', texto: p });
    const c = await h.agregarMensaje(destino, { rol: 'asistente', texto: r });
    return { id: c.id, titulo: c.titulo };
  },
  'zenpas.renombrar': (n, _s, id, titulo) =>
    n.historialZenpas.renombrar(idConversacionChat(id), textoChat(titulo, 400, 'titulo')),
  'zenpas.borrar': (n, _s, id, confirmado) => {
    confirmadoChat(confirmado);
    return n.historialZenpas.borrar(idConversacionChat(id));
  },
  // ---- Ajustes de P4 ----
  'p4.leer': async (n) => (await n.config.leer()).p4,
  'p4.configurar': async (n, s, cambios) => {
    const c = cambiosP4(cambios);
    // El proveedor tiene que existir (si no, lanza el error del catálogo de Correo).
    if (c.correo?.proveedorId) await n.smtp.proveedor(c.correo.proveedorId);
    const p4 = await n.configurarP4(c);
    // Cambiar el correo es volver a intentarlo: se levanta la pausa por fallos seguidos.
    if (c.correo) s.correoAvisos().reanudar();
    return p4;
  },
  // ---- Cambios remotos de los repositorios ----
  'remotos.estado': (n) => n.remotos.estado(),
  'remotos.revisar': (n) => n.remotos.revisar(),
  // ---- Novedades del remoto de un proyecto (P11): commits entrantes y, con GitHub conectado,
  // issues, pull requests y comentarios. Solo lectura. ----
  'remotos.novedades': (n, _s, sitioId, actualizar) =>
    n.novedadesRemoto(idCorto(sitioId, 'sitio'), booleano(actualizar ?? false, 'actualizar')),
  'remotos.marcarLeidas': (n, _s, sitioId, ids) =>
    n.marcarNovedadesLeidas(idCorto(sitioId, 'sitio'), idsNovedades(ids)),
  /** Abre la novedad en el navegador: el núcleo solo devuelve direcciones de https://github.com. */
  'remotos.abrirNovedad': async (n, s, sitioId, id) => {
    const sitio = idCorto(sitioId, 'sitio');
    const novedad = idNovedad(id);
    await s.abrirUrl(await n.urlNovedadGithub(sitio, novedad));
    await n.marcarNovedadesLeidas(sitio, [novedad]);
  },
  // ---- Avisos por correo ----
  'avisosCorreo.estado': (_n, s) => s.correoAvisos().estado(),
  /** «Reintentar» del aviso de pausa: los correos vuelven a salir sin esperar a que caduque. */
  'avisosCorreo.reintentar': (_n, s) => {
    s.correoAvisos().reanudar();
    return s.correoAvisos().estado();
  },
  /** «Enviar prueba»: exige la confirmación del diálogo. Devuelve si salió o el código del fallo. */
  'avisosCorreo.probar': async (_n, s, confirmado) => {
    confirmadoChat(confirmado);
    const t = s.textosP4();
    return s.correoAvisos().probar(true, {
      asunto: t.correoPruebaAsunto,
      texto: `${t.correoPruebaTexto}\n\n${t.correoPie}`,
    });
  },
} satisfies Record<string, Manejador>;

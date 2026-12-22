import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { IdAgente } from '../agentes/idsAgente';
import { ErrorWolf } from '../errores';
import { secretosEnTexto } from '../git/publicarGithub';
import {
  aBytes,
  leerArchivo,
  listarProyecto,
  MAX_ARCHIVO_AGENTE,
  type TextoAgente,
} from './proyecto';
import type { PasoAgente } from './agente';

/**
 * Los asistentes de suscripción (Claude Code, Codex, Gemini, Qwen) trabajando sin ventana. Nunca se
 * les da el proyecto: se les da una COPIA en una carpeta temporal, sin `.env`, sin claves, sin `.git`
 * ni dependencias, y al terminar se compara con el original. Lo que cambió son las propuestas. La
 * cuenta es la que la persona ya tenga iniciada en cada programa; WolfCore Dev no la ve.
 *
 * Solo pueden leer y escribir archivos: sin consola. Los argumentos salen de la documentación oficial
 * de cada uno (code.claude.com/docs/en/cli-reference, openai/codex `exec`, gemini-cli y qwen-code
 * «headless»), y la petición va por la entrada estándar, nunca en la línea de órdenes.
 */
export const ASISTENTES_AGENTE = {
  'claude-code': [
    '-p',
    '--output-format',
    'stream-json',
    '--verbose',
    '--permission-mode',
    'acceptEdits',
    '--tools',
    'Read,Edit,Write,Glob,Grep',
    '--strict-mcp-config',
  ],
  codex: [
    'exec',
    '--json',
    '--skip-git-repo-check',
    '--ephemeral',
    '--sandbox',
    'workspace-write',
    '-',
  ],
  'gemini-cli': ['--approval-mode', 'auto_edit', '--output-format', 'stream-json'],
  'qwen-code': ['--approval-mode', 'auto-edit', '--output-format', 'stream-json'],
} as const satisfies Partial<Record<IdAgente, readonly string[]>>;
export type IdAsistenteAgente = keyof typeof ASISTENTES_AGENTE;
export const esAsistenteAgente = (v: unknown): v is IdAsistenteAgente =>
  typeof v === 'string' && Object.hasOwn(ASISTENTES_AGENTE, v);

/**
 * Para escribir un texto (el mensaje de commit) sin tocar nada: el mismo modo sin ventana, en solo
 * lectura. Claude Code sin ninguna herramienta, Codex en su `sandbox` de solo lectura, y Gemini y
 * Qwen en modo `default`, que sin ventana no puede pedir permiso para escribir ni usar la consola.
 */
export const ARGUMENTOS_SOLO_TEXTO: Record<IdAsistenteAgente, readonly string[]> = {
  'claude-code': [
    '-p',
    '--output-format',
    'stream-json',
    '--verbose',
    '--permission-mode',
    'default',
    '--tools',
    '',
    '--strict-mcp-config',
  ],
  codex: ['exec', '--json', '--skip-git-repo-check', '--ephemeral', '--sandbox', 'read-only', '-'],
  'gemini-cli': ['--approval-mode', 'default', '--output-format', 'stream-json'],
  'qwen-code': ['--approval-mode', 'default', '--output-format', 'stream-json'],
};

export const PLAZO_ASISTENTE_MS = 20 * 60_000;
const MAX_COPIA = 60 * 1024 * 1024;

export interface SalidaAsistente {
  codigo: number | null;
  error: string;
}
export interface DepsAsistente {
  raiz: string;
  nombre: string;
  id: IdAsistenteAgente;
  peticion: string;
  idioma: string;
  propuesto: ReadonlyMap<string, string | null>;
  /** Lanza el programa en `cwd`; `alLinea` recibe cada línea de su salida. */
  lanzar(
    args: readonly string[],
    o: {
      cwd: string;
      entrada: string;
      alLinea: (l: string) => void;
      senal?: AbortSignal | undefined;
    },
  ): Promise<SalidaAsistente>;
  alPaso(p: PasoAgente): void;
  alTexto(t: string): void;
  senal?: AbortSignal | undefined;
}

const txt = (v: unknown): string => (typeof v === 'string' ? v : '');
const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};

const PASO_HERRAMIENTA: readonly [RegExp, PasoAgente['que']][] = [
  [/^(?:read|read_file|read_many_files|readfile)$/i, 'leer'],
  [/^(?:grep|glob|search|search_file_content|grep_search|list_directory|ls)$/i, 'buscar'],
  [/^(?:write|write_file|create)$/i, 'crear'],
  [/^(?:edit|multiedit|replace|apply_patch)$/i, 'editar'],
];

/** Una línea de su salida (JSON) → lo que se le enseña a la persona. Lo que no se reconoce se ignora. */
export function leerLineaAsistente(
  linea: string,
  copia: string,
): { texto?: string; pasos: PasoAgente[]; fallo?: string } {
  let d: Record<string, unknown>;
  try {
    d = obj(JSON.parse(linea));
  } catch {
    return { pasos: [] };
  }
  const pasos: PasoAgente[] = [];
  const rel = (v: string): string => {
    const r = path.relative(copia, path.resolve(copia, v)).replace(/\\/g, '/');
    return r.startsWith('..') || path.isAbsolute(r) ? path.basename(v) : r;
  };
  const herramienta = (nombre: string, e: Record<string, unknown>): void => {
    const que = PASO_HERRAMIENTA.find(([re]) => re.test(nombre))?.[1];
    if (!que) return;
    const ruta = txt(e['file_path']) || txt(e['path']) || txt(e['absolute_path']);
    const detalle =
      que === 'buscar' ? txt(e['pattern']) || txt(e['query']) || rel(ruta) : ruta && rel(ruta);
    if (detalle) pasos.push({ que, detalle: detalle.slice(0, 200) });
  };
  // Claude Code y Qwen: `assistant` con partes de texto y de herramienta; `result` al final.
  if (d['type'] === 'assistant') {
    let texto = '';
    const partes = obj(d['message'])['content'];
    for (const p of Array.isArray(partes) ? partes.map(obj) : []) {
      if (p['type'] === 'text') texto += txt(p['text']);
      if (p['type'] === 'tool_use') herramienta(txt(p['name']), obj(p['input']));
    }
    return { pasos, ...(texto ? { texto } : {}) };
  }
  if (d['type'] === 'result') {
    const texto = txt(d['result']);
    if (d['is_error'] === true || d['status'] === 'error')
      return { pasos, fallo: texto || txt(obj(d['error'])['message']) || txt(d['subtype']) };
    return { pasos, ...(texto ? { texto } : {}) };
  }
  // Codex: `item.completed` con su tipo; `turn.failed` y `error`.
  if (txt(d['type']).startsWith('item.')) {
    const i = obj(d['item']);
    if (i['type'] === 'agent_message' && d['type'] === 'item.completed')
      return { pasos, texto: txt(i['text']) };
    if (i['type'] === 'file_change' && d['type'] === 'item.completed') {
      for (const c of Array.isArray(i['changes']) ? i['changes'].map(obj) : []) {
        const que = c['kind'] === 'add' ? 'crear' : c['kind'] === 'delete' ? 'borrar' : 'editar';
        if (txt(c['path'])) pasos.push({ que, detalle: rel(txt(c['path'])).slice(0, 200) });
      }
    }
    return { pasos };
  }
  if (d['type'] === 'turn.failed') return { pasos, fallo: txt(obj(d['error'])['message']) };
  if (d['type'] === 'error')
    return { pasos, fallo: txt(d['message']) || txt(obj(d['error'])['message']) };
  // Gemini: `message` del asistente (a trozos) y `tool_use`.
  if (d['type'] === 'tool_use')
    herramienta(txt(d['tool_name']) || txt(d['name']), obj(d['parameters'] ?? d['input']));
  if (d['type'] === 'message' && d['role'] === 'assistant')
    return { pasos, texto: txt(d['content']) };
  return { pasos };
}

const SIN_SESION =
  /log ?in|sign ?in|not authenticated|unauthorized|authenticat|api key|credential|\b401\b/i;
const SIN_CUOTA = /rate.?limit|quota|usage limit|limit reached|\b429\b/i;

/** Lo que dijo el programa al fallar → el error que se enseña (sin su salida). */
export function errorAsistente(nombre: string, detalle: string): ErrorWolf {
  const codigo = SIN_CUOTA.test(detalle)
    ? 'agente.asistente_cuota'
    : SIN_SESION.test(detalle)
      ? 'agente.asistente_sesion'
      : 'agente.asistente_fallo';
  const mensaje = {
    'agente.asistente_cuota': `${nombre} llegó al límite de uso de su plan.`,
    'agente.asistente_sesion': `${nombre} no tiene la sesión iniciada.`,
    'agente.asistente_fallo': `${nombre} no pudo terminar.`,
  }[codigo];
  return new ErrorWolf(codigo, mensaje, { agente: nombre });
}

/** Trabaja en la copia y devuelve cada archivo cambiado (null = borrado) y lo que dijo. */
export async function trabajarConAsistente(
  d: DepsAsistente,
): Promise<{ texto: string; cambios: Map<string, string | null>; omitidos: string[] }> {
  const copia = await mkdtemp(path.join(tmpdir(), 'wolfcore-agente-'));
  try {
    const dados = new Map<string, string>();
    const omitidos: string[] = [];
    let total = 0;
    const { archivos } = await listarProyecto(d.raiz);
    const poner = async (ruta: string, t: TextoAgente): Promise<void> => {
      const destino = path.join(copia, ruta);
      await mkdir(path.dirname(destino), { recursive: true });
      const datos = aBytes(t);
      total += datos.length;
      if (total > MAX_COPIA) {
        throw new ErrorWolf(
          'agente.proyecto_grande',
          'El proyecto es demasiado grande para dárselo entero a un asistente.',
        );
      }
      await writeFile(destino, datos);
      dados.set(ruta, t.texto);
    };
    for (const a of archivos) {
      d.senal?.throwIfAborted();
      const p = d.propuesto.get(a.ruta);
      if (p === null || a.bytes > MAX_ARCHIVO_AGENTE) continue;
      const t = await leerArchivo(d.raiz, a.ruta).catch(() => null);
      if (!t) continue;
      const texto = p ?? t.texto;
      if (secretosEnTexto(texto, 1).length > 0) {
        omitidos.push(a.ruta);
        d.alPaso({ que: 'omitir', detalle: a.ruta });
        continue;
      }
      await poner(a.ruta, { ...t, texto });
    }
    for (const [ruta, texto] of d.propuesto)
      if (texto !== null && !dados.has(ruta) && !omitidos.includes(ruta))
        await poner(ruta, { texto, crlf: false, bom: false });

    const entrada = [
      'Edit the project in the current folder. It is a working copy: the person will review every change before it is saved.',
      'You can only read and write files here. Do not run commands, do not commit, and do not leave the folder.',
      omitidos.length > 0
        ? `These files exist but are not included because they contain keys: ${omitidos.slice(0, 30).join(', ')}. Do not create them.`
        : '',
      `At the end, say in one or two short sentences, in ${d.idioma}, what changed and what to check.`,
      '',
      `REQUEST:\n${d.peticion}`,
    ]
      .filter((l, i) => l !== '' || i === 4)
      .join('\n');

    let texto = '';
    let suelto = '';
    let fallo = '';
    const salida = await d.lanzar(ASISTENTES_AGENTE[d.id], {
      cwd: copia,
      entrada,
      senal: d.senal,
      alLinea: (l) => {
        const r = leerLineaAsistente(l, copia);
        for (const p of r.pasos) d.alPaso(p);
        // Tras usar una herramienta empieza otro mensaje.
        if (r.pasos.length > 0) suelto = '';
        if (r.fallo) fallo = r.fallo;
        if (!r.texto) return;
        // Gemini manda el mensaje a trozos; los demás, entero.
        if (d.id === 'gemini-cli') texto = suelto += r.texto;
        else texto = r.texto;
        d.alTexto(texto);
      },
    });
    d.senal?.throwIfAborted();
    if (salida.codigo !== 0 || fallo) throw errorAsistente(d.nombre, `${fallo}\n${salida.error}`);

    const cambios = new Map<string, string | null>();
    const vistos = new Set<string>();
    for (const a of (await listarProyecto(copia)).archivos) {
      if (omitidos.includes(a.ruta)) continue;
      const t = await leerArchivo(copia, a.ruta).catch(() => null);
      vistos.add(a.ruta);
      if (t && dados.get(a.ruta) !== t.texto) cambios.set(a.ruta, t.texto);
    }
    for (const r of dados.keys()) if (!vistos.has(r)) cambios.set(r, null);
    return { texto: texto.trim(), cambios, omitidos };
  } finally {
    await rm(copia, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(
      () => undefined,
    );
  }
}

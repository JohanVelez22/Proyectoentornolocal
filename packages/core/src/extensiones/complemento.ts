import { createHash } from 'node:crypto';
import { lstat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { leerSkillMd, MAX_TEXTO_HABILIDAD } from '../ia/habilidadesTexto';
import type { EventoGancho, ProgramaGancho } from './tipos';

/**
 * Lectura de un complemento (el formato de los plugins de Claude Code): `.claude-plugin/plugin.json`,
 * `skills/<x>/SKILL.md`, `commands/*.md`, `hooks/hooks.json` y `.mcp.json`. Aquí solo se lee: nada se
 * ejecuta ni se instala. Lo leído queda en memoria con su huella, y es exactamente lo que se copia
 * después; así no puede cambiar entre lo que la persona revisó y lo que se guarda.
 */
export const MAX_ARCHIVOS_COMPLEMENTO = 400;
export const MAX_BYTES_COMPLEMENTO = 10 * 1024 * 1024;
const MAX_HONDO = 8;

export interface HabilidadComplemento {
  nombre: string;
  descripcion: string;
  texto: string;
}
export interface GanchoComplemento {
  evento: EventoGancho | null;
  /** Lo que escribió el autor, tal cual. */
  comando: string;
  /** null = usa algo que WolfCore Dev no ejecuta (una consola, otro programa…). */
  orden: { programa: ProgramaGancho; archivo: string; args: string[] } | null;
}
export interface ComplementoLeido {
  nombre: string;
  version: string;
  descripcion: string;
  autor: string;
  habilidades: HabilidadComplemento[];
  ganchos: GanchoComplemento[];
  /** Nombres de los servidores MCP que declara: se enseñan, no se arrancan. */
  mcp: string[];
  huella: string;
  bytes: number;
  archivos: Map<string, Buffer>;
}

const corto = (v: unknown, max: number): string =>
  typeof v === 'string'
    ? v
        // eslint-disable-next-line no-control-regex
        .replace(/[\x00-\x1f\x7f]+/g, ' ')
        .trim()
        .slice(0, max)
    : '';
const objeto = (v: unknown): Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const json = (b: Buffer | undefined): Record<string, unknown> => {
  if (!b) return {};
  try {
    return objeto(JSON.parse(b.toString('utf8').replace(/^\uFEFF/, '')));
  } catch {
    return {};
  }
};
const noValido = (): ErrorWolf =>
  new ErrorWolf('extensiones.no_valido', 'Esa carpeta no es un plugin que se pueda usar.');

/** Todos los archivos de una carpeta, sin `.git`. Los enlaces se rechazan: podrían apuntar fuera. */
export async function leerArbol(raiz: string): Promise<Map<string, Buffer>> {
  const res = new Map<string, Buffer>();
  let bytes = 0;
  const bajar = async (rel: string, hondo: number): Promise<void> => {
    if (hondo > MAX_HONDO) throw noValido();
    for (const e of await readdir(path.join(raiz, rel), { withFileTypes: true })) {
      if (e.name === '.git') continue;
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isSymbolicLink())
        throw new ErrorWolf('extensiones.con_enlaces', 'El plugin contiene enlaces.', {
          ruta: r.slice(0, 190),
        });
      if (e.isDirectory()) await bajar(r, hondo + 1);
      else if (e.isFile()) {
        const { size } = await lstat(path.join(raiz, r));
        bytes += size;
        if (res.size >= MAX_ARCHIVOS_COMPLEMENTO || bytes > MAX_BYTES_COMPLEMENTO)
          throw new ErrorWolf('extensiones.muy_grande', 'El plugin es demasiado grande.', {
            archivos: MAX_ARCHIVOS_COMPLEMENTO,
            megas: MAX_BYTES_COMPLEMENTO / 1024 / 1024,
          });
        res.set(r, await readFile(path.join(raiz, r)));
      }
    }
  };
  await bajar('', 0);
  return res;
}

/** Huella de todo el contenido: nombres, tamaños y bytes, en orden fijo. */
export function huellaArbol(archivos: ReadonlyMap<string, Buffer>): string {
  const h = createHash('sha256');
  for (const r of [...archivos.keys()].sort()) {
    const b = archivos.get(r)!;
    h.update(`${JSON.stringify(r)}:${b.length}\n`).update(b);
  }
  return h.digest('hex');
}

/** Separa una línea de comando por espacios y comillas, sin interpretar nada más. */
export function separarComando(linea: string): string[] | null {
  // Tuberías, redirecciones, variables y sustituciones necesitan una consola: aquí no hay.
  if (/[|&;<>`$%\n\r]/.test(linea)) return null;
  const res: string[] = [];
  const re = /\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+))(?=\s|$)/gy;
  let usado = 0;
  for (let m = re.exec(linea); m; m = re.exec(linea)) {
    res.push(m[1] ?? m[2] ?? m[3] ?? '');
    usado = re.lastIndex;
  }
  return linea.slice(usado).trim() === '' && res.length > 0 ? res : null;
}

const PROGRAMAS: Record<string, ProgramaGancho> = {
  node: 'node',
  php: 'php',
  python: 'python',
  python3: 'python',
};

function interpretarOrden(
  comando: string,
  archivos: ReadonlyMap<string, Buffer>,
): GanchoComplemento['orden'] {
  const partes = separarComando(
    comando.replace(/\$\{CLAUDE_PLUGIN_ROOT\}|\$CLAUDE_PLUGIN_ROOT\b/g, '.'),
  );
  if (!partes) return null;
  const programa = Object.hasOwn(PROGRAMAS, partes[0]!) ? PROGRAMAS[partes[0]!] : undefined;
  const archivo = path.posix.normalize((partes[1] ?? '').replace(/\\/g, '/'));
  if (!programa || !archivos.has(archivo) || partes.length > 22) return null;
  return { programa, archivo, args: partes.slice(2) };
}

/** Los nombres de evento de Claude Code que tienen un momento equivalente en WolfCore Dev. */
function eventoDe(nombre: string, matcher: unknown): EventoGancho | null {
  if (nombre === 'UserPromptSubmit') return 'pregunta';
  if (nombre === 'Stop') return 'respuesta';
  if (nombre !== 'PostToolUse') return null;
  const m = typeof matcher === 'string' ? matcher : '';
  return m === '' || m === '*' || /\b(?:Write|Edit|MultiEdit)\b/.test(m) ? 'cambio' : null;
}

export interface OpcionCatalogo {
  nombre: string;
  descripcion: string;
  /** Carpeta dentro del repositorio. */
  ruta: string;
  /** Solo estas carpetas de habilidades, si el catálogo las enumera. */
  habilidades?: string[];
}
const rutaInterna = (v: unknown): string | null => {
  if (typeof v !== 'string') return null;
  const r = path.posix.normalize(v.replace(/\\/g, '/') || '.').replace(/\/$/, '');
  return r.startsWith('..') || r.startsWith('/') || r.includes(':') ? null : r;
};

/** Un repositorio puede ser un catálogo con varios plugins: los que están dentro de él. */
export async function leerCatalogo(raiz: string): Promise<OpcionCatalogo[]> {
  const b = await readFile(path.join(raiz, '.claude-plugin', 'marketplace.json')).catch(
    () => undefined,
  );
  const lista = json(b)['plugins'];
  if (!Array.isArray(lista)) return [];
  return lista.slice(0, 300).flatMap((x) => {
    const p = objeto(x);
    const ruta = rutaInterna(p['source']);
    const nombre = corto(p['name'], 80);
    if (ruta === null || nombre === '') return [];
    const habilidades = Array.isArray(p['skills'])
      ? p['skills'].flatMap((s) => rutaInterna(s) ?? [])
      : undefined;
    return [
      {
        nombre,
        descripcion: corto(p['description'], 300),
        ruta,
        ...(habilidades ? { habilidades } : {}),
      },
    ];
  });
}

export async function leerComplemento(
  carpeta: string,
  o: { nombre?: string; descripcion?: string; habilidades?: string[] } = {},
): Promise<ComplementoLeido> {
  let archivos: Map<string, Buffer>;
  if (o.habilidades) {
    // Un catálogo de habilidades: solo las suyas, no el repositorio entero.
    archivos = new Map();
    for (const h of o.habilidades)
      for (const [r, b] of await leerArbol(path.join(carpeta, h)))
        archivos.set(`skills/${path.posix.basename(h)}/${r}`, b);
  } else archivos = await leerArbol(carpeta);

  const manifiesto = json(
    archivos.get('.claude-plugin/plugin.json') ?? archivos.get('plugin.json'),
  );
  const habilidades: HabilidadComplemento[] = [];
  for (const r of [...archivos.keys()].sort()) {
    const esHabilidad = r === 'SKILL.md' || /^skills\/(?:[^/]+\/){1,2}SKILL\.md$/i.test(r);
    if (!esHabilidad && !/^commands\/[^/]+\.md$/i.test(r)) continue;
    const l = leerSkillMd(archivos.get(r)!.toString('utf8'));
    if (l.texto === '') continue;
    const partes = r.split('/');
    const propio = esHabilidad ? partes.at(-2) : `/${partes.at(-1)!.slice(0, -3)}`;
    habilidades.push({
      nombre: l.nombre || propio || o.nombre || path.basename(carpeta).slice(0, 80),
      descripcion: l.descripcion,
      texto: l.texto.slice(0, MAX_TEXTO_HABILIDAD),
    });
  }
  const ganchos: GanchoComplemento[] = [];
  const eventos = objeto(json(archivos.get('hooks/hooks.json'))['hooks']);
  for (const [nombre, grupos] of Object.entries(eventos)) {
    for (const g of Array.isArray(grupos) ? grupos : []) {
      const { matcher, hooks } = objeto(g);
      for (const h of Array.isArray(hooks) ? hooks : []) {
        const comando = corto(objeto(h)['command'], 500);
        if (comando === '' || ganchos.length >= 40) continue;
        ganchos.push({
          evento: eventoDe(nombre, matcher),
          comando,
          orden: interpretarOrden(comando, archivos),
        });
      }
    }
  }
  const crudoMcp = json(archivos.get('.mcp.json'));
  const mcp = Object.keys(objeto(crudoMcp['mcpServers'] ?? crudoMcp))
    .slice(0, 40)
    .map((x) => corto(x, 80));
  if (habilidades.length === 0 && ganchos.length === 0 && mcp.length === 0) throw noValido();
  const autor = manifiesto['author'];
  return {
    nombre: corto(manifiesto['name'], 80) || o.nombre || path.basename(carpeta).slice(0, 80),
    version: corto(manifiesto['version'], 40),
    descripcion: corto(manifiesto['description'], 400) || (o.descripcion ?? ''),
    autor: corto(typeof autor === 'string' ? autor : objeto(autor)['name'], 80),
    habilidades: habilidades.slice(0, 100),
    ganchos,
    mcp,
    huella: huellaArbol(archivos),
    bytes: [...archivos.values()].reduce((n, b) => n + b.length, 0),
    archivos,
  };
}

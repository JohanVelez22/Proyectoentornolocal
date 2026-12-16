import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { rutaSistema32 } from './raizSistema';

/**
 * WSL (F12, idea 25), mínimo: detectar WSL y listar las distribuciones con
 * `wsl.exe --list --verbose` (ruta absoluta de System32). Solo LEE: no arranca ninguna
 * distribución, no instala nada ni activa características de Windows (eso pide administrador y
 * reinicio: la interfaz solo lo explica).
 */
export interface DistroWsl {
  nombre: string;
  /** La que lleva `*` en la lista. */
  porDefecto: boolean;
  /** Texto de Windows, en el idioma del sistema (Running, En ejecución…): solo se muestra. */
  estado: string;
  /** 1 o 2. */
  version: 1 | 2;
  /** Distribuciones internas de Docker Desktop o Rancher: no se ofrecen para abrir una terminal. */
  interna: boolean;
}

export type EstadoWsl = 'no-disponible' | 'sin-distribuciones' | 'listo';

export interface ResultadoWsl {
  estado: EstadoWsl;
  /** Ruta absoluta de wsl.exe (solo si existe). */
  ruta: string | null;
  distribuciones: DistroWsl[];
}

const NOMBRE_VALIDO = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
export const nombreDistroValido = (n: unknown): n is string =>
  typeof n === 'string' && NOMBRE_VALIDO.test(n);

/** `wsl.exe` escribe en UTF-16LE (con o sin BOM); si no lo parece, UTF-8. */
export function decodificarSalidaWsl(buf: Buffer): string {
  let texto: string;
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    texto = buf.subarray(2).toString('utf16le');
  } else {
    let ceros = 0;
    for (let i = 1; i < buf.length; i += 2) if (buf[i] === 0) ceros++;
    texto =
      buf.length >= 4 && ceros >= buf.length / 4 ? buf.toString('utf16le') : buf.toString('utf8');
  }
  texto = texto.replace(/\0/g, '');
  return texto.charCodeAt(0) === 0xfeff ? texto.slice(1) : texto;
}

/**
 * Filas de `--list --verbose`. La cabecera y los textos de estado salen en el idioma de Windows,
 * así que no se interpretan: una fila es `[*] nombre … estado … 1|2`; lo que no encaja
 * (la cabecera, avisos, líneas vacías) se descarta.
 */
export function interpretarListaWsl(texto: string): DistroWsl[] {
  const res: DistroWsl[] = [];
  for (const linea of texto.split(/\r?\n/)) {
    const m = /^\s*(\*)?\s*(\S+)\s+(.+?)\s+([12])\s*$/.exec(linea);
    if (!m || !nombreDistroValido(m[2])) continue;
    res.push({
      nombre: m[2],
      porDefecto: m[1] === '*',
      estado: m[3]!.slice(0, 40),
      version: m[4] === '1' ? 1 : 2,
      interna: /^(docker-desktop|rancher-desktop)/i.test(m[2]),
    });
  }
  return res;
}

export type EjecutarWsl = (
  archivo: string,
  args: string[],
) => Promise<{ codigo: number; salida: Buffer }>;

export const ejecutarWslReal: EjecutarWsl = (archivo, args) =>
  new Promise((resolver) => {
    execFile(
      archivo,
      args,
      { windowsHide: true, timeout: 10_000, maxBuffer: 256 * 1024, encoding: 'buffer' },
      (e, salida) => {
        const codigo = e ? (typeof e.code === 'number' ? e.code : 1) : 0;
        resolver({ codigo, salida: Buffer.isBuffer(salida) ? salida : Buffer.alloc(0) });
      },
    );
  });

export async function listarWsl(
  entorno: NodeJS.ProcessEnv = process.env,
  existe: (ruta: string) => boolean = existsSync,
  ejecutar: EjecutarWsl = ejecutarWslReal,
): Promise<ResultadoWsl> {
  const ruta = rutaSistema32(entorno, 'wsl.exe');
  if (!existe(ruta)) return { estado: 'no-disponible', ruta: null, distribuciones: [] };
  try {
    const r = await ejecutar(ruta, ['--list', '--verbose']);
    const distribuciones =
      r.codigo === 0 ? interpretarListaWsl(decodificarSalidaWsl(r.salida)) : [];
    return {
      estado: distribuciones.length > 0 ? 'listo' : 'sin-distribuciones',
      ruta,
      distribuciones,
    };
  } catch {
    return { estado: 'sin-distribuciones', ruta, distribuciones: [] };
  }
}

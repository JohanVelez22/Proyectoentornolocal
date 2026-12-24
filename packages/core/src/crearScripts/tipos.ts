/**
 * Crear scripts: sistemas, tipos de archivo y reglas comunes (extensión, saltos de línea, citas).
 * Todo es puro: aquí no se lee ni se escribe nada.
 */

export const SISTEMAS_SCRIPT = ['windows', 'linux', 'macos'] as const;
export type SistemaScript = (typeof SISTEMAS_SCRIPT)[number];

/** `bat`/`cmd`: Símbolo del sistema; `ps1`: PowerShell; `sh`: bash; `command`: doble clic en Finder. */
export const TIPOS_SCRIPT = ['bat', 'cmd', 'ps1', 'sh', 'command'] as const;
export type TipoScript = (typeof TIPOS_SCRIPT)[number];

/** Los tipos que se ofrecen para cada sistema, en el orden en que se proponen. */
export const TIPOS_DEL_SISTEMA: Readonly<Record<SistemaScript, readonly TipoScript[]>> = {
  windows: ['ps1', 'bat', 'cmd'],
  linux: ['sh'],
  macos: ['sh', 'command'],
};

/** Solo estos se pueden convertir en un .exe (y solo en Windows). */
export const TIPOS_CONVERTIBLES: readonly TipoScript[] = ['bat', 'cmd', 'ps1'];

/** Tope del contenido de un script (también lo que vuelve de la IA). */
export const MAX_BYTES_SCRIPT = 512 * 1024;

export type FamiliaScript = 'batch' | 'powershell' | 'posix';

export const esSistemaScript = (v: unknown): v is SistemaScript =>
  typeof v === 'string' && (SISTEMAS_SCRIPT as readonly string[]).includes(v);

export const esTipoScript = (v: unknown): v is TipoScript =>
  typeof v === 'string' && (TIPOS_SCRIPT as readonly string[]).includes(v);

export const tipoDelSistema = (sistema: SistemaScript, tipo: TipoScript): boolean =>
  TIPOS_DEL_SISTEMA[sistema].includes(tipo);

export const extensionDe = (tipo: TipoScript): string => `.${tipo}`;

export function familiaDe(tipo: TipoScript): FamiliaScript {
  if (tipo === 'ps1') return 'powershell';
  if (tipo === 'bat' || tipo === 'cmd') return 'batch';
  return 'posix';
}

/**
 * El texto listo para escribir: saltos CRLF en Windows (cmd lee mal un .bat con LF sueltos) y LF
 * en Linux y macOS (bash falla con `\r`). Sin BOM en el texto: el de PowerShell se pone al escribir.
 */
export function normalizarScript(texto: string, tipo: TipoScript): string {
  const lf = texto.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const conFinal = lf.endsWith('\n') ? lf : `${lf}\n`;
  return familiaDe(tipo) === 'posix' ? conFinal : conFinal.replace(/\n/g, '\r\n');
}

/** Bytes que se escriben: UTF-8, con BOM en PowerShell (Windows PowerShell 5.1 lo necesita). */
export function bytesDeScript(texto: string, tipo: TipoScript): Buffer {
  const cuerpo = Buffer.from(normalizarScript(texto, tipo), 'utf8');
  return tipo === 'ps1' ? Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), cuerpo]) : cuerpo;
}

/** Nombre de archivo sencillo a partir de un texto: letras, números y guiones. */
export function nombreSencillo(texto: string, respaldo = 'script'): string {
  const limpio = texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '');
  return limpio === '' ? respaldo : limpio;
}

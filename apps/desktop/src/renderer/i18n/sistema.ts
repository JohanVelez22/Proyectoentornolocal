/**
 * Textos según el sistema del equipo. Los diccionarios se escriben para Windows; en Linux y macOS
 * lo que hace el sistema («Windows pedirá permiso…», «voces de Windows») se dice con el suyo.
 * No se tocan los nombres propios (Windows Sandbox, Windows Terminal, Windows 11…) ni las frases
 * que ya hablan de los tres sistemas o comparan uno con otro.
 */
export type SistemaVentana = 'windows' | 'linux' | 'macos';

/** Sistema en que corre la ventana (Electron lo dice en `navigator`). */
export function sistemaVentana(agente?: string): SistemaVentana {
  const a = agente ?? (typeof navigator === 'undefined' ? '' : navigator.userAgent);
  if (/Macintosh|Mac OS X/.test(a)) return 'macos';
  if (/Linux|X11/.test(a) && !/Windows|jsdom/.test(a)) return 'linux';
  return 'windows';
}

const NOMBRE: Record<Exclude<SistemaVentana, 'windows'>, string> = {
  linux: 'Linux',
  macos: 'macOS',
};

const PROPIOS =
  /Windows (?=Sandbox|Terminal|Home|Pro\b|Enterprise|Server|Defender|Media|Subsystem|\d)/;
const DE_VARIOS = /Linux|macOS|\bMac\b|WSL|Hyper-V|PowerShell|Microsoft/;

/** Una frase escrita para Windows, con el nombre del sistema del equipo. */
export function adaptarTexto(texto: string, sistema: SistemaVentana): string {
  if (sistema === 'windows') return texto;
  // Detalles entre paréntesis que solo existen en Windows.
  const t = texto.replace(/\s?[（(](?:UAC|winget[^()（）]*)[)）]/g, '');
  if (!t.includes('Windows') || PROPIOS.test(t) || DE_VARIOS.test(t)) return t;
  return t.replaceAll('Windows', NOMBRE[sistema]);
}

const hechos = new WeakMap<object, unknown>();

/** Hoja del diccionario (texto, función que da un texto o lista) para el sistema del equipo. */
export function adaptarHoja(v: unknown, sistema: SistemaVentana): unknown {
  if (sistema === 'windows') return v;
  if (typeof v === 'string') return adaptarTexto(v, sistema);
  if (typeof v !== 'function' && !Array.isArray(v)) return v;
  const previo = hechos.get(v);
  if (previo !== undefined) return previo;
  const nuevo =
    typeof v === 'function'
      ? (...a: unknown[]) => {
          const r = (v as (...x: unknown[]) => unknown)(...a);
          return typeof r === 'string' ? adaptarTexto(r, sistema) : r;
        }
      : v.map((x) => adaptarHoja(x, sistema));
  hechos.set(v, nuevo);
  return nuevo;
}

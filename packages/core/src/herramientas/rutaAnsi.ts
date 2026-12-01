import type { Ejecutor } from '../plataforma/tipos';
import { rutaSistema32 } from '../plataforma/raizSistema';

/**
 * Los programas de voz que se lanzan (whisper.cpp, sherpa-onnx) abren sus archivos con rutas de la
 * línea de comandos en la página de códigos ANSI de Windows, no en UTF-8: un carácter que esa
 * página no tiene se pierde y el programa no encuentra el archivo. Lo que no se puede evitar de
 * otro modo (el modelo vive en la carpeta de datos del usuario y no se copia: pesa cientos de MB)
 * se comprueba antes y se explica.
 *
 * La página real del sistema (`ACP` del registro, leído con el `reg.exe` de System32) decide qué
 * caracteres valen: las de una sola letra por byte (1250 a 1258 y 874) y las de dos bytes
 * (932 japonés, 936, 949 y 950) se construyen con el decodificador de texto del propio Node, sin
 * tablas escritas a mano; la 65001 (UTF-8 del sistema) admite todo salvo NUL y sustitutos sueltos.
 * Si la página no se puede determinar, o es una que no se conoce, se usa la del oeste de Europa
 * (Windows-1252: ASCII, Latin-1 y la franja de signos de 0x80 a 0x9F) como siempre.
 */
const SIGNOS_1252 = new Set([
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0160, 0x2039, 0x0152,
  0x017d, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a,
  0x0153, 0x017e, 0x0178,
]);

export const PAGINA_ANSI_POR_OMISION = 1252;

/** Etiqueta del decodificador de texto de cada página de un byte por letra. */
const UN_BYTE: Readonly<Record<number, string>> = {
  874: 'windows-874',
  1250: 'windows-1250',
  1251: 'windows-1251',
  1253: 'windows-1253',
  1254: 'windows-1254',
  1255: 'windows-1255',
  1256: 'windows-1256',
  1257: 'windows-1257',
  1258: 'windows-1258',
};
/** Páginas de dos bytes (el primero, de 0x81 a 0xFE; el segundo, de 0x40 a 0xFE). */
const DOS_BYTES: Readonly<Record<number, string>> = {
  932: 'shift_jis',
  936: 'gbk',
  949: 'euc-kr',
  950: 'big5',
};

const conjuntos = new Map<number, ReadonlySet<number> | null>();

/** Conjunto de caracteres (no ASCII) de una página, o null si este Node no la decodifica. */
function conjuntoDePagina(pagina: number): ReadonlySet<number> | null {
  if (conjuntos.has(pagina)) return conjuntos.get(pagina) ?? null;
  let r: Set<number> | null = null;
  try {
    const un = UN_BYTE[pagina];
    const dos = DOS_BYTES[pagina];
    if (un || dos) {
      const dec = new TextDecoder(un ?? dos!);
      r = new Set<number>();
      const añadir = (bytes: number[]): void => {
        const t = dec.decode(Uint8Array.from(bytes));
        const cps = [...t];
        // Una letra válida da exactamente un carácter, que no es el de reemplazo ni un control C1.
        if (cps.length !== 1) return;
        const n = cps[0]!.codePointAt(0)!;
        if (n === 0xfffd || (n >= 0x80 && n <= 0x9f)) return;
        r!.add(n);
      };
      for (let b = 0x80; b <= 0xff; b++) añadir([b]);
      if (dos) {
        for (let a = 0x81; a <= 0xfe; a++) for (let b = 0x40; b <= 0xfe; b++) añadir([a, b]);
      }
    }
  } catch {
    r = null;
  }
  conjuntos.set(pagina, r);
  return r;
}

/** ¿Cabe el texto (una ruta o una frase) en la página de códigos ANSI dada (por omisión, 1252)? */
export function rutaRepresentableEnAnsi(
  ruta: string,
  pagina: number = PAGINA_ANSI_POR_OMISION,
): boolean {
  if (pagina === 65001) {
    for (const c of ruta) {
      const n = c.codePointAt(0)!;
      if (n === 0 || (n >= 0xd800 && n <= 0xdfff)) return false;
    }
    return true;
  }
  const conjunto = conjuntoDePagina(pagina);
  for (const c of ruta) {
    const n = c.codePointAt(0)!;
    if (n === 0) return false;
    if (n < 0x80) continue;
    if (conjunto) {
      if (conjunto.has(n)) continue;
    } else if ((n >= 0xa0 && n <= 0xff) || SIGNOS_1252.has(n)) {
      continue;
    }
    return false;
  }
  return true;
}

const CLAVE_PAGINAS = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Nls\\CodePage';

/** Número de página que sale de `reg query … /v ACP` (`ACP    REG_SZ    1252`), o null. */
export function paginaDeSalidaReg(salida: string): number | null {
  const m = /^\s*ACP\s+REG_SZ\s+(\d{2,6})\s*$/m.exec(salida);
  return m ? Number(m[1]) : null;
}

/**
 * Página de códigos ANSI del sistema (la que usan los programas con rutas de la línea de
 * comandos): `ACP` del registro por el `reg.exe` de System32 (ruta absoluta, sin shell). Si no se
 * puede leer, 1252.
 */
export async function paginaAnsiDelSistema(
  exec: Ejecutor,
  entorno: NodeJS.ProcessEnv = process.env,
): Promise<number> {
  try {
    const r = await exec(rutaSistema32(entorno, 'reg.exe'), ['query', CLAVE_PAGINAS, '/v', 'ACP'], {
      timeoutMs: 10_000,
    });
    if (r.codigo === 0) return paginaDeSalidaReg(r.stdout) ?? PAGINA_ANSI_POR_OMISION;
  } catch {
    // Sin registro (otro sistema) o sin permiso: la página de siempre.
  }
  return PAGINA_ANSI_POR_OMISION;
}

/** La página que da la dependencia inyectada, o 1252 si no la hay o falla. */
export async function paginaAnsiDe(dar?: () => Promise<number>): Promise<number> {
  if (!dar) return PAGINA_ANSI_POR_OMISION;
  try {
    const n = await dar();
    return Number.isInteger(n) && n > 0 ? n : PAGINA_ANSI_POR_OMISION;
  } catch {
    return PAGINA_ANSI_POR_OMISION;
  }
}

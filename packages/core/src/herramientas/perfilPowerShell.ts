import { createHash } from 'node:crypto';
import { lstat, mkdir, readFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { exigirSinEnlaces, respaldarConfigAgente } from '../agentes/configArchivo';
import { ErrorWolf } from '../errores';
import { literalPowerShell } from '../plataforma/literalPowerShell';
import { escribirAtomico } from '../sitios/urlbase';

/**
 * Bloque de Oh My Posh en el `$PROFILE` de PowerShell (F6, idea 27; R4: vista previa, copia con
 * fecha y escritura atómica, un solo camino de escritura).
 *
 * - Un solo bloque entre marcas de WolfCore Dev; lo de fuera de las marcas queda byte a byte.
 * - Este módulo SOLO lee y escribe el archivo: nunca ejecuta el perfil ni lanza ningún proceso.
 * - Marcas incompletas, repetidas o desordenadas: error `ia.reglas_marcas_rotas`, sin escribir.
 * - UTF-16 o bytes que no son UTF-8: `agentes.config_ilegible`, sin escribir.
 */
export const MARCA_INICIO_PERFIL = '# >>> WolfCore Dev: Oh My Posh (no editar a mano) >>>';
/** La misma marca con «+sep»: WolfCore puso una línea en blanco antes del bloque; al quitarlo se quita. */
export const MARCA_INICIO_PERFIL_SEP = '# >>> WolfCore Dev: Oh My Posh (no editar a mano) +sep >>>';
export const MARCA_FIN_PERFIL = '# <<< WolfCore Dev: Oh My Posh <<<';

const PREFIJO_INICIO = '# >>> WolfCore Dev: Oh My Posh';
const PREFIJO_FIN = '# <<< WolfCore Dev: Oh My Posh';
const BOM = String.fromCharCode(0xfeff);
/** Letras fuera de ASCII (incluye el BOM mismo, que ya se separó antes de mirar). */
const TIENE_NO_ASCII = /[\u0080-￿]/;

/** Más grande que esto no es un perfil: no se lee ni se modifica. */
export const MAX_BYTES_PERFIL = 1024 * 1024;

export interface OpcionesBloquePerfil {
  /** Ruta absoluta del `oh-my-posh.exe`. */
  ejecutable: string;
  /** Archivo de configuración (tema) existente del usuario; sin él se usa el tema por omisión. */
  config?: string | null;
  /**
   * Ruta absoluta de un tema oficial ya verificado (G2t). Si el archivo faltara al abrir la
   * terminal, arranca con el tema por omisión en vez de llenar de errores cada sesión.
   */
  tema?: string | null;
}

/**
 * Bloque entre marcas (LF, termina en salto). Solo llama a `oh-my-posh init` si el ejecutable
 * existe, para que un perfil con la ruta borrada no llene de errores cada terminal.
 */
export function bloquePerfil(o: OpcionesBloquePerfil): string {
  const exe = literalPowerShell(o.ejecutable);
  const cfg = o.config ? ` --config ${literalPowerShell(o.config)}` : '';
  if (o.tema) {
    return [
      MARCA_INICIO_PERFIL,
      `if (Test-Path -LiteralPath ${exe}) {`,
      `  Set-Alias -Name oh-my-posh -Value ${exe}`,
      `  $wolfTema = ${literalPowerShell(o.tema)}`,
      '  if (Test-Path -LiteralPath $wolfTema) {',
      `    & ${exe} init pwsh --config $wolfTema | Invoke-Expression`,
      '  } else {',
      `    & ${exe} init pwsh | Invoke-Expression`,
      '  }',
      '}',
      MARCA_FIN_PERFIL,
      '',
    ].join('\n');
  }
  return [
    MARCA_INICIO_PERFIL,
    `if (Test-Path -LiteralPath ${exe}) {`,
    // Llamada por ruta completa: el alias evita depender del PATH (no se toca el PATH del usuario).
    `  Set-Alias -Name oh-my-posh -Value ${exe}`,
    `  & ${exe} init pwsh${cfg} | Invoke-Expression`,
    '}',
    MARCA_FIN_PERFIL,
    '',
  ].join('\n');
}

/** Bloque para `~/.bashrc` o `~/.zshrc` (Linux y macOS), con las mismas marcas y precauciones. */
export function bloqueShell(shell: 'bash' | 'zsh', o: OpcionesBloquePerfil): string {
  const lit = (t: string): string => {
    // eslint-disable-next-line no-control-regex
    if (/[\u0000-\u001f\u007f]/.test(t)) throw new Error('Ruta no válida para el perfil');
    return `'${t.replaceAll("'", "'\\''")}'`;
  };
  const exe = lit(o.ejecutable);
  const iniciar = (config = ''): string => `eval "$(${exe} init ${shell}${config})"`;
  return [
    MARCA_INICIO_PERFIL,
    `if [ -x ${exe} ]; then`,
    `  alias oh-my-posh=${lit(exe)}`,
    ...(o.tema
      ? [
          `  wolfTema=${lit(o.tema)}`,
          '  if [ -f "$wolfTema" ]; then',
          `    ${iniciar(' --config "$wolfTema"')}`,
          '  else',
          `    ${iniciar()}`,
          '  fi',
        ]
      : [`  ${iniciar(o.config ? ` --config ${lit(o.config)}` : '')}`]),
    'fi',
    MARCA_FIN_PERFIL,
    '',
  ].join('\n');
}

export type AccionPerfil = 'crear' | 'agregar' | 'reemplazar' | 'quitar' | 'sin_cambios';

function marcasRotas(archivo: string): ErrorWolf {
  return new ErrorWolf(
    'ia.reglas_marcas_rotas',
    `Las marcas de WolfCore Dev de ${archivo} están incompletas o repetidas.`,
    { archivo },
  );
}

function ubicarBloque(lineas: string[], archivo: string): { ini: number; fin: number } | null {
  const inicios: number[] = [];
  const fines: number[] = [];
  lineas.forEach((l, i) => {
    const t = l.trim();
    if (t.startsWith(PREFIJO_INICIO) && t.endsWith('>>>')) inicios.push(i);
    else if (t.startsWith(PREFIJO_FIN) && t.endsWith('<<<')) fines.push(i);
  });
  if (inicios.length === 0 && fines.length === 0) return null;
  if (inicios.length !== 1 || fines.length !== 1 || inicios[0]! > fines[0]!) {
    throw marcasRotas(archivo);
  }
  return { ini: inicios[0]!, fin: fines[0]! };
}

const conSeparador = (propio: string[]): string[] => [MARCA_INICIO_PERFIL_SEP, ...propio.slice(1)];

/**
 * Pone el bloque en el texto del perfil: lo crea, lo agrega al final o reemplaza el bloque
 * anterior EN SU SITIO. Se conservan el BOM y el fin de línea del archivo.
 */
export function ponerBloquePerfil(
  actual: string | null,
  bloque: string,
  archivo = 'perfil',
): { texto: string; accion: AccionPerfil } {
  const propio = bloque.replace(/\n$/, '').split('\n');
  // El BOM es cosa de PowerShell: en un .bashrc o .zshrc sería un error de sintaxis.
  const noAscii = !/^\.\w+rc$/.test(archivo) && TIENE_NO_ASCII.test(bloque);
  // Windows PowerShell 5.1 lee como ANSI un archivo sin BOM: con letras no ASCII hace falta el BOM.
  if (actual === null) return { texto: (noAscii ? BOM : '') + bloque, accion: 'crear' };
  const bom = actual.startsWith(BOM) ? BOM : '';
  const cuerpo = actual.slice(bom.length);
  const eol = cuerpo.includes('\r\n') ? '\r\n' : '\n';
  const lineas = cuerpo.split(/\r?\n/);
  const donde = ubicarBloque(lineas, archivo);
  if (noAscii && bom === '' && TIENE_NO_ASCII.test(cuerpo)) {
    // Sin BOM y con texto no ASCII ya escrito (¿ANSI?): no se adivina la codificación.
    throw new ErrorWolf(
      'agentes.config_ilegible',
      `No se pudo interpretar ${archivo}; no se modificó.`,
      { archivo, motivo: 'invalido' },
    );
  }
  // Un perfil ASCII sin BOM que recibe letras no ASCII lleva BOM (si no, 5.1 las lee como ANSI).
  const bomSalida = bom === '' && noAscii ? BOM : bom;
  if (donde === null) {
    if (cuerpo === '') return { texto: bomSalida + propio.join(eol) + eol, accion: 'agregar' };
    const base = /\r?\n$/.test(cuerpo) ? cuerpo : cuerpo + eol;
    return {
      texto: `${bomSalida}${base}${eol}${conSeparador(propio).join(eol)}${eol}`,
      accion: 'agregar',
    };
  }
  const nueva = lineas[donde.ini]!.includes('+sep') ? conSeparador(propio) : propio;
  const despues = lineas.slice(donde.fin + 1);
  const salida = [
    ...lineas.slice(0, donde.ini),
    ...nueva,
    ...(despues.length > 0 ? despues : ['']),
  ];
  const texto = bomSalida + salida.join(eol);
  return { texto, accion: texto === actual ? 'sin_cambios' : 'reemplazar' };
}

/** Quita el bloque y deja todo lo demás igual. Sin bloque, nada que quitar. */
export function quitarBloquePerfil(
  actual: string | null,
  archivo = 'perfil',
): { texto: string; accion: 'quitar' | 'sin_cambios' } {
  if (actual === null) return { texto: '', accion: 'sin_cambios' };
  const bom = actual.startsWith(BOM) ? BOM : '';
  const cuerpo = actual.slice(bom.length);
  const eol = cuerpo.includes('\r\n') ? '\r\n' : '\n';
  const lineas = cuerpo.split(/\r?\n/);
  const donde = ubicarBloque(lineas, archivo);
  if (donde === null) return { texto: actual, accion: 'sin_cambios' };
  const antes = lineas.slice(0, donde.ini);
  if (
    lineas[donde.ini]!.includes('+sep') &&
    antes.length > 0 &&
    antes[antes.length - 1]!.trim() === ''
  ) {
    antes.pop();
  }
  const despues = lineas.slice(donde.fin + 1);
  const salida = [...antes, ...(despues.length > 0 ? despues : [''])];
  const texto = salida.length === 1 && salida[0] === '' ? '' : bom + salida.join(eol);
  return { texto, accion: 'quitar' };
}

/** Poner (con `bloque`) o quitar (con `null`). */
export function calcularPerfil(
  actual: string | null,
  bloque: string | null,
  archivo = 'perfil',
): { texto: string; accion: AccionPerfil } {
  return bloque === null
    ? quitarBloquePerfil(actual, archivo)
    : ponerBloquePerfil(actual, bloque, archivo);
}

export const huellaPerfil = (texto: string): string =>
  createHash('sha256').update(texto, 'utf8').digest('hex');

function ilegible(ruta: string, motivo: 'invalido' | 'demasiado_grande'): ErrorWolf {
  return new ErrorWolf(
    'agentes.config_ilegible',
    `No se pudo interpretar ${path.basename(ruta)}; no se modificó.`,
    { archivo: path.basename(ruta), motivo },
  );
}

export interface OpcionesPerfil {
  /** Carpeta (la de inicio) desde la que cada componente de la ruta se comprueba con `lstat`. */
  raizSinEnlaces?: string;
  /** Fecha de la copia (pruebas). */
  ahora?: Date;
}

/** Texto del perfil con su BOM como carácter; null si no existe. No sigue enlaces. */
export async function leerPerfil(ruta: string, o: OpcionesPerfil = {}): Promise<string | null> {
  await exigirSinEnlaces(o.raizSinEnlaces ?? path.parse(ruta).root, ruta);
  let info;
  try {
    info = await lstat(ruta);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw e;
  }
  if (info.isSymbolicLink()) {
    throw new ErrorWolf(
      'asistentes.enlace_rechazado',
      `${path.basename(ruta)} es un enlace: no se modifica.`,
      { archivo: path.basename(ruta) },
    );
  }
  if (!info.isFile()) throw ilegible(ruta, 'invalido');
  if (info.size > MAX_BYTES_PERFIL) throw ilegible(ruta, 'demasiado_grande');
  const bytes = await readFile(ruta);
  const utf16 =
    bytes.length >= 2 &&
    ((bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff));
  if (utf16 || bytes.includes(0)) throw ilegible(ruta, 'invalido');
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    throw ilegible(ruta, 'invalido');
  }
}

export interface VistaPerfil {
  ruta: string;
  existe: boolean;
  antes: string;
  despues: string;
  /** Huella (SHA-256) de lo que se escribiría: `aplicarPerfil` la exige igual. */
  huella: string;
  accion: AccionPerfil;
  hayBloque: boolean;
  cambia: boolean;
}

/** Lo que se escribiría, sin tocar nada. */
export async function vistaPreviaPerfil(
  ruta: string,
  bloque: string | null,
  o: OpcionesPerfil = {},
): Promise<VistaPerfil> {
  const actual = await leerPerfil(ruta, o);
  const nombre = path.basename(ruta);
  const hayBloque =
    actual !== null && actual.split(/\r?\n/).some((l) => l.trim().startsWith(PREFIJO_INICIO));
  const r = calcularPerfil(actual, bloque, nombre);
  const despues = r.accion === 'sin_cambios' ? (actual ?? '') : r.texto;
  return {
    ruta,
    existe: actual !== null,
    antes: actual ?? '',
    despues,
    huella: huellaPerfil(despues),
    accion: r.accion,
    hayBloque,
    cambia: r.accion !== 'sin_cambios',
  };
}

/** Solo para pruebas: un punto justo antes del reemplazo (simula una carrera). */
export interface GanchosPerfil {
  antesDeReemplazar?: () => Promise<void>;
}

/**
 * Escribe EXACTAMENTE lo que mostró la vista previa (`huellaEsperada`), con copia con fecha del
 * perfil anterior y reemplazo atómico. Si el archivo cambia entre la lectura y el reemplazo (otro
 * programa lo guardó), falla con `agentes.config_en_uso` sin pisar lo escrito.
 */
export async function aplicarPerfil(
  ruta: string,
  bloque: string | null,
  o: OpcionesPerfil & { huellaEsperada: string },
  ganchos: GanchosPerfil = {},
): Promise<{ respaldo: string | null; cambiado: boolean }> {
  const actual = await leerPerfil(ruta, o);
  const r = calcularPerfil(actual, bloque, path.basename(ruta));
  const despues = r.accion === 'sin_cambios' ? (actual ?? '') : r.texto;
  if (huellaPerfil(despues) !== o.huellaEsperada) {
    throw new ErrorWolf(
      'asistentes.vista_desfasada',
      'El archivo cambió desde la vista previa: revísela de nuevo.',
    );
  }
  if (r.accion === 'sin_cambios') return { respaldo: null, cambiado: false };
  const respaldo = await respaldarConfigAgente(ruta, o.ahora, undefined, { rechazarEnlaces: true });
  await mkdir(path.dirname(ruta), { recursive: true });
  await escribirAtomico(ruta, Buffer.from(r.texto, 'utf8'), {
    renombrar: async (tmp, destino) => {
      await ganchos.antesDeReemplazar?.();
      await exigirSinEnlaces(o.raizSinEnlaces ?? path.parse(ruta).root, ruta);
      const ahora = await leerPerfil(
        destino,
        o.raizSinEnlaces === undefined ? {} : { raizSinEnlaces: o.raizSinEnlaces },
      );
      if (ahora !== actual) {
        throw new ErrorWolf(
          'agentes.config_en_uso',
          `${path.basename(ruta)} cambió mientras se editaba: ciérrelo en otros programas y vuelva a intentarlo.`,
          { archivo: path.basename(ruta) },
        );
      }
      await rename(tmp, destino);
    },
  });
  return { respaldo, cambiado: true };
}

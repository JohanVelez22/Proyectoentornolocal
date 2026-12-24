/**
 * Crear scripts: plantillas, generar con la IA que ya tiene configurada la aplicación, guardar con
 * la extensión correcta y, en Windows, convertir un .bat/.cmd/.ps1 en un .exe con icono.
 *
 * Reglas que este servicio no rompe nunca:
 * - Nunca ejecuta el script ni el .exe: solo los escribe donde la persona eligió.
 * - csc.exe se usa por su ruta absoluta bajo la carpeta de Windows (la da la plataforma) y con
 *   `execFile` y un arreglo de argumentos: nada pasa por un shell ni por el PATH.
 * - La compilación se hace en una carpeta de trabajo propia dentro de los datos de la app (nunca en
 *   %TEMP%), que se borra al terminar. Compilar exige `confirmado === true`.
 * - Lo que pide la persona a la IA sale sin secretos cuando el modelo es de la nube.
 */

import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { quitarSecretos } from '../chat/guardia';
import type { MotorPreparado } from '../chat/servicio';
import {
  argumentosCsc,
  fuenteLanzador,
  icoDesde,
  MAX_BYTES_ICONO,
  nombreLanzador,
  type ResultadoIconoScript,
} from './ejecutable';
import { generarPlantilla, ordenProgramacion, horaValidaScript } from './plantillas';
import { PlantillasPropias } from './propias';
import type {
  PeticionPlantillaScript,
  ProgramacionScript,
  ResultadoPlantillaScript,
} from './plantillas';
import { detectarRiesgos, type RiesgoScript } from './riesgos';
import {
  bytesDeScript,
  esSistemaScript,
  esTipoScript,
  extensionDe,
  MAX_BYTES_SCRIPT,
  TIPOS_CONVERTIBLES,
  tipoDelSistema,
  type SistemaScript,
  type TipoScript,
} from './tipos';

/** Plazo de csc: un lanzador de este tamaño compila en uno o dos segundos. */
export const PLAZO_COMPILAR_MS = 60_000;
/** Largo máximo de lo que se pide a la IA. */
export const MAX_DESCRIPCION_IA = 4000;
/** Largo máximo de la explicación que se muestra. */
export const MAX_EXPLICACION_IA = 6000;
/** Tope del script que se pide a la IA que adapte a otro tipo (lo demás no cabe en un pedido). */
export const MAX_ADAPTAR_IA = 64 * 1024;

export interface EstadoCrearScripts {
  /** ¿Se puede convertir a .exe? (Windows con el csc del .NET Framework 4). */
  compilador: boolean;
}

/** Ejecuta csc; resuelve con su salida si terminó bien y rechaza (con la salida) si no. */
export type EjecutarCompilador = (
  ejecutable: string,
  argumentos: string[],
  carpeta: string,
) => Promise<{ salida: string }>;

export interface DepsCrearScripts {
  /** Carpeta de trabajo propia dentro de los datos de la app (`run/crear-scripts`). */
  carpetaTrabajo: () => string;
  /** Ruta ABSOLUTA de csc.exe (bajo la carpeta de Windows), o null si no está. */
  compilador: () => string | null;
  /** Solo pruebas: cómo se ejecuta csc. */
  ejecutar?: EjecutarCompilador;
  /** Archivo de las plantillas propias (`etc/plantillas-scripts.json`). */
  rutaPropias?: () => string;
}

export interface PeticionGuardarScript {
  contenido?: unknown;
  tipo?: unknown;
}

export type ResultadoGuardarScript =
  | { ok: true; ruta: string; bytes: number; ejecutable: boolean }
  | { ok: false; motivo: 'tipo' | 'contenido' | 'fallo' };

export interface PeticionCompilar {
  contenido?: unknown;
  tipo?: unknown;
  /** true: consola visible; false: sin ventana. */
  consola?: unknown;
  /** Bytes del icono (.ico o .png de hasta 256×256), en base64. Opcional. */
  icono?: unknown;
}

export type MotivoCompilar =
  | 'sinCompilador'
  | 'sinConfirmar'
  | 'tipo'
  | 'contenido'
  | 'iconoInvalido'
  | 'pngGrande'
  | 'ocupado'
  | 'fallo';

export type ResultadoCompilar =
  | { ok: true; ruta: string; bytes: number }
  | { ok: false; motivo: MotivoCompilar; detalle?: string };

export interface PeticionScriptIa {
  descripcion?: unknown;
  sistema?: unknown;
  tipo?: unknown;
  /** Idioma de la interfaz (dos letras): el de la explicación y los comentarios. */
  idioma?: unknown;
  /**
   * Adaptar un script que ya existe (de otra plantilla o tipo) al `tipo` pedido. Con esto, la
   * descripción es opcional: se usa como indicación extra.
   */
  adaptar?: { tipo?: unknown; contenido?: unknown };
}

export type ResultadoScriptIa =
  | {
      ok: true;
      contenido: string;
      explicacion: string;
      riesgos: RiesgoScript[];
      modelo: string;
      proveedor: string;
      local: boolean;
    }
  | { ok: false; motivo: 'descripcion' | 'sistema' | 'tipo' | 'sinScript' | 'cancelada' };

const IDIOMAS_IA: Readonly<Record<string, string>> = {
  es: 'Spanish',
  en: 'English',
  pt: 'Portuguese',
  fr: 'French',
  de: 'German',
  it: 'Italian',
  nl: 'Dutch',
  pl: 'Polish',
  ru: 'Russian',
  uk: 'Ukrainian',
  tr: 'Turkish',
  hi: 'Hindi',
  id: 'Indonesian',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Simplified Chinese',
};

const DESCRIPCION_TIPO: Record<TipoScript, string> = {
  bat: 'a Windows batch file (.bat) for cmd.exe; start with @echo off',
  cmd: 'a Windows command script (.cmd) for cmd.exe; start with @echo off',
  ps1: 'a PowerShell script (.ps1) that works in Windows PowerShell 5.1',
  sh: 'a bash script (.sh); start with a shebang line',
  command:
    'a macOS .command script (bash, opened by double-click in Finder); start with #!/bin/bash',
};

const NOMBRE_SISTEMA: Record<SistemaScript, string> = {
  windows: 'Windows 10/11',
  linux: 'Linux (Red Hat, Fedora, Debian or Ubuntu)',
  macos: 'macOS',
};

/** Instrucción de sistema para la IA: un solo bloque de código, explicación corta, seguro por defecto. */
export function instruccionScriptIa(
  sistema: SistemaScript,
  tipo: TipoScript,
  idioma: string,
): string {
  const lengua = IDIOMAS_IA[idioma] ?? 'English';
  return [
    'You write automation scripts for people who are not experts.',
    `Target system: ${NOMBRE_SISTEMA[sistema]}. Script type: ${DESCRIPCION_TIPO[tipo]}.`,
    'Reply with exactly ONE fenced code block that contains the complete script, and after it a short explanation',
    `in ${lengua}: what the script does, how to run it, and which values to change. Write the comments in the script in ${lengua} too.`,
    'Rules:',
    '- Safe by default: do not delete, overwrite, format, shut down, change permissions or security settings unless the request clearly asks for it.',
    '- If the script must do something destructive, say it clearly in the explanation and make the script ask for confirmation first.',
    '- Never put passwords, tokens or API keys in the script: read them from environment variables or ask for them.',
    '- Put the values the person may want to change (paths, names, hours) as variables at the top.',
    '- Check for errors and exit with a non-zero code when something fails.',
    '- Do not use the network to download and run code.',
  ].join('\n');
}

/** El pedido para traducir un script a otro tipo, con el original entre vallas de código. */
export function pedidoAdaptarIa(
  desde: TipoScript,
  hacia: TipoScript,
  contenido: string,
  indicacion: string,
): string {
  const valla = contenido.includes('```') ? '~~~~' : '```';
  return [
    `Rewrite this ${DESCRIPCION_TIPO[desde].split(';')[0]} as ${DESCRIPCION_TIPO[hacia].split(';')[0]}.`,
    'Keep exactly the same behaviour, the same variables at the top and the same safety checks.',
    'If something has no direct equivalent, use the closest safe option and say it in the explanation.',
    indicacion ? `Extra instructions from the person: ${indicacion}` : '',
    '',
    `${valla}${desde}`,
    contenido.replace(/\s+$/, ''),
    valla,
  ]
    .filter((l, i, a) => l !== '' || a[i - 1] !== '')
    .join('\n');
}

/** Separa la respuesta de la IA: el primer bloque de código es el script; el resto, la explicación. */
export function separarRespuestaIa(
  texto: string,
): { contenido: string; explicacion: string } | null {
  const m = /```[^\n`]*\n([\s\S]*?)```/.exec(texto);
  if (!m) return null;
  const contenido = (m[1] ?? '').replace(/\s+$/, '');
  if (contenido.trim() === '') return null;
  const explicacion = (texto.slice(0, m.index) + texto.slice(m.index + m[0].length))
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, MAX_EXPLICACION_IA);
  return { contenido: `${contenido}\n`, explicacion };
}

const textoScript = (v: unknown): string | null =>
  typeof v === 'string' &&
  v.trim() !== '' &&
  Buffer.byteLength(v, 'utf8') <= MAX_BYTES_SCRIPT &&
  !v.includes('\0')
    ? v
    : null;

const ejecutarCsc: EjecutarCompilador = (ejecutable, argumentos, carpeta) =>
  new Promise((resolver, rechazar) => {
    execFile(
      ejecutable,
      argumentos,
      { cwd: carpeta, windowsHide: true, timeout: PLAZO_COMPILAR_MS, maxBuffer: 1024 * 1024 },
      (error, stdout, stderr) => {
        const salida = `${stdout ?? ''}${stderr ?? ''}`;
        if (error) rechazar(Object.assign(new Error('csc'), { salida }));
        else resolver({ salida });
      },
    );
  });

/** Las líneas de error de csc, sin rutas de la carpeta de trabajo (bastan el código y el texto). */
function detalleCsc(salida: string, carpeta: string): string {
  return salida
    .split(/\r?\n/)
    .filter((l) => /error\s+CS\d+/i.test(l))
    .map((l) => l.split(carpeta).join('').trim())
    .slice(0, 5)
    .join('\n')
    .slice(0, 800);
}

export class CrearScripts {
  private compilando = false;

  constructor(private readonly deps: DepsCrearScripts) {}

  estado(): EstadoCrearScripts {
    const csc = this.deps.compilador();
    return { compilador: csc !== null };
  }

  private propiasServ?: PlantillasPropias;

  /** Las plantillas propias de la persona (crear, editar, borrar, importar y exportar). */
  get propias(): PlantillasPropias {
    const ruta = this.deps.rutaPropias;
    if (!ruta) throw new Error('Plantillas propias no disponibles');
    return (this.propiasServ ??= new PlantillasPropias({ ruta: ruta() }));
  }

  plantilla(peticion: PeticionPlantillaScript): ResultadoPlantillaScript {
    return generarPlantilla(peticion !== null && typeof peticion === 'object' ? peticion : {});
  }

  /** La orden para programar un script ya guardado (solo la orden; nunca se programa aquí). */
  programacion(
    sistema: unknown,
    tipo: unknown,
    ruta: unknown,
    hora: unknown,
  ): ProgramacionScript | null {
    if (!esSistemaScript(sistema) || !esTipoScript(tipo) || !tipoDelSistema(sistema, tipo)) {
      return null;
    }
    if (
      typeof ruta !== 'string' ||
      ruta.length < 3 ||
      ruta.length > 400 ||
      !horaValidaScript(hora)
    ) {
      return null;
    }
    // eslint-disable-next-line no-control-regex -- una ruta con controles o comillas no se ofrece
    if (/["\x00-\x1f]/.test(ruta)) return null;
    return ordenProgramacion(sistema, tipo, ruta, hora, path.basename(ruta.replace(/\\/g, '/')));
  }

  /**
   * Escribe el script en `destino` (la ruta que eligió la persona en «Guardar como», ya con su
   * extensión): saltos de línea del sistema, BOM en PowerShell y, en .sh/.command, permiso de
   * ejecución (chmod 755; en Windows no cambia nada).
   */
  async guardar(destino: string, peticion: PeticionGuardarScript): Promise<ResultadoGuardarScript> {
    const p = peticion !== null && typeof peticion === 'object' ? peticion : {};
    if (!esTipoScript(p.tipo)) return { ok: false, motivo: 'tipo' };
    const contenido = textoScript(p.contenido);
    if (contenido === null) return { ok: false, motivo: 'contenido' };
    const bytes = bytesDeScript(contenido, p.tipo);
    try {
      await fs.writeFile(destino, bytes);
      const ejecutable = p.tipo === 'sh' || p.tipo === 'command';
      if (ejecutable) await fs.chmod(destino, 0o755);
      return { ok: true, ruta: destino, bytes: bytes.length, ejecutable };
    } catch {
      return { ok: false, motivo: 'fallo' };
    }
  }

  /** Comprueba (y convierte si es PNG) un icono en base64 sin escribir nada. */
  icono(base64: unknown): ResultadoIconoScript {
    if (typeof base64 !== 'string' || base64.length > Math.ceil((MAX_BYTES_ICONO * 4) / 3) + 4) {
      return { ok: false, motivo: 'iconoInvalido' };
    }
    return icoDesde(Buffer.from(base64, 'base64'));
  }

  /**
   * Compila el lanzador con el script incrustado y deja el .exe en `destino`. Una compilación a la
   * vez. La carpeta de trabajo se borra siempre al terminar.
   */
  async compilar(
    destino: string,
    peticion: PeticionCompilar,
    confirmado: unknown,
  ): Promise<ResultadoCompilar> {
    if (confirmado !== true) return { ok: false, motivo: 'sinConfirmar' };
    const csc = this.deps.compilador();
    if (csc === null) return { ok: false, motivo: 'sinCompilador' };
    const p = peticion !== null && typeof peticion === 'object' ? peticion : {};
    if (!esTipoScript(p.tipo) || !TIPOS_CONVERTIBLES.includes(p.tipo)) {
      return { ok: false, motivo: 'tipo' };
    }
    const tipo = p.tipo as 'bat' | 'cmd' | 'ps1';
    const contenido = textoScript(p.contenido);
    if (contenido === null) return { ok: false, motivo: 'contenido' };
    let ico: Buffer | null = null;
    if (p.icono !== undefined && p.icono !== null) {
      const r = this.icono(p.icono);
      if (!r.ok) return { ok: false, motivo: r.motivo };
      ico = r.ico;
    }
    if (this.compilando) return { ok: false, motivo: 'ocupado' };
    this.compilando = true;
    const raiz = this.deps.carpetaTrabajo();
    const carpeta = path.join(raiz, randomUUID());
    try {
      // Una coma en la ruta partiría el argumento /resource de csc: no se compila ahí.
      if (carpeta.includes(',')) return { ok: false, motivo: 'fallo' };
      await fs.mkdir(carpeta, { recursive: true });
      const nombre = nombreLanzador(path.basename(destino));
      const fuente = path.join(carpeta, 'lanzador.cs');
      const script = path.join(carpeta, `script${extensionDe(tipo)}`);
      const salida = path.join(carpeta, 'salida.exe');
      const icono = ico ? path.join(carpeta, 'icono.ico') : null;
      await fs.writeFile(
        fuente,
        `\uFEFF${fuenteLanzador({ tipo, nombre, consola: p.consola !== false })}`,
        'utf8',
      );
      await fs.writeFile(script, bytesDeScript(contenido, tipo));
      if (icono && ico) await fs.writeFile(icono, ico);
      try {
        await (this.deps.ejecutar ?? ejecutarCsc)(
          csc,
          argumentosCsc({ fuente, script, salida, icono, consola: p.consola !== false }),
          carpeta,
        );
      } catch (e) {
        const texto = (e as { salida?: unknown }).salida;
        const detalle = typeof texto === 'string' ? detalleCsc(texto, carpeta) : '';
        return { ok: false, motivo: 'fallo', ...(detalle ? { detalle } : {}) };
      }
      const info = await fs.stat(salida).catch(() => null);
      if (!info?.isFile() || info.size === 0) return { ok: false, motivo: 'fallo' };
      await fs.copyFile(salida, destino);
      return { ok: true, ruta: destino, bytes: info.size };
    } catch {
      return { ok: false, motivo: 'fallo' };
    } finally {
      this.compilando = false;
      await fs
        .rm(carpeta, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 })
        .catch(() => undefined);
    }
  }

  /**
   * Pide el script a la IA configurada (el mismo modelo del Chat: local, suscripción o clave).
   * `preparar` lo da quien llama (exige el aviso de la nube igual que el Chat). No guarda nada.
   */
  async generarConIa(
    peticion: PeticionScriptIa,
    o: { preparar: () => Promise<MotorPreparado>; senal?: AbortSignal },
  ): Promise<ResultadoScriptIa> {
    const p = peticion !== null && typeof peticion === 'object' ? peticion : {};
    const descripcion = typeof p.descripcion === 'string' ? p.descripcion.trim() : '';
    const adaptar =
      p.adaptar !== undefined && p.adaptar !== null && typeof p.adaptar === 'object'
        ? p.adaptar
        : null;
    if (p.adaptar !== undefined && !adaptar) return { ok: false, motivo: 'descripcion' };
    if ((!adaptar && descripcion.length < 4) || descripcion.length > MAX_DESCRIPCION_IA) {
      return { ok: false, motivo: 'descripcion' };
    }
    if (!esSistemaScript(p.sistema)) return { ok: false, motivo: 'sistema' };
    if (!esTipoScript(p.tipo) || !tipoDelSistema(p.sistema, p.tipo)) {
      return { ok: false, motivo: 'tipo' };
    }
    let original: { tipo: TipoScript; contenido: string } | null = null;
    if (adaptar) {
      const contenido = textoScript(adaptar.contenido);
      if (!esTipoScript(adaptar.tipo)) return { ok: false, motivo: 'tipo' };
      if (contenido === null || Buffer.byteLength(contenido, 'utf8') > MAX_ADAPTAR_IA) {
        return { ok: false, motivo: 'descripcion' };
      }
      original = { tipo: adaptar.tipo, contenido };
    }
    const idioma = typeof p.idioma === 'string' && /^[a-z]{2}$/.test(p.idioma) ? p.idioma : 'en';
    const motor = await o.preparar();
    const texto = original
      ? pedidoAdaptarIa(original.tipo, p.tipo, original.contenido, descripcion)
      : descripcion;
    const pedido = motor.local ? texto : quitarSecretos(texto);
    const r = await motor.conversar([{ rol: 'usuario', texto: pedido }], {
      sistema: instruccionScriptIa(p.sistema, p.tipo, idioma),
      alTexto: () => undefined,
      ...(o.senal ? { senal: o.senal } : {}),
    });
    if (o.senal?.aborted) return { ok: false, motivo: 'cancelada' };
    const partes = separarRespuestaIa(r.texto);
    if (!partes || Buffer.byteLength(partes.contenido, 'utf8') > MAX_BYTES_SCRIPT) {
      return { ok: false, motivo: 'sinScript' };
    }
    return {
      ok: true,
      contenido: partes.contenido,
      explicacion: partes.explicacion,
      riesgos: detectarRiesgos(partes.contenido),
      modelo: motor.modelo,
      proveedor: motor.nombre,
      local: motor.local,
    };
  }
}

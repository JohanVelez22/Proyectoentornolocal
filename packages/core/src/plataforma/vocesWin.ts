import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { leerCabeceraWav, wavCanonico } from '../herramientas/audioWav';
import { rutaPowerShell } from './procesosWin';
import type { Ejecutor } from './tipos';

/**
 * Voces de Windows SIN descarga (P4a): las que ya trae el sistema, como respaldo sin internet (lo que
 * hace pyttsx3 en el asistente Zenpas). Dos familias, las dos por la PowerShell de System32 (ruta
 * absoluta) y con un script CONSTANTE:
 *  - `sapi`: las voces de escritorio (SAPI 5) por `System.Speech`, que se carga con
 *    `[Reflection.Assembly]::LoadWithPartialName` (es un ensamblado de .NET ya instalado: no se
 *    compila nada);
 *  - `onecore`: las voces modernas (Configuración › Hora e idioma › Voz) por la API de WinRT
 *    `Windows.Media.SpeechSynthesis`, que Windows PowerShell 5.1 proyecta sin compilar nada.
 *
 * Nada de lo que escribe la persona entra en el script: la voz, el texto, la velocidad y el archivo de
 * salida viajan por la ENTRADA ESTÁNDAR como JSON en base64 (ASCII puro, sin problemas de página de
 * códigos ni de comillas), y el script los lee como datos. El WAV sale a una carpeta temporal propia.
 *
 * LIMITACIÓN (voces naturales del Narrador): Windows 11 las instala como paquetes del Narrador y, a
 * día de hoy, NO las publica ni en SAPI ni en `SpeechSynthesizer.AllVoices`; solo aparecen aquí si
 * una versión de Windows las expone por OneCore. No se usa ningún adaptador de terceros.
 */

export interface VozWindows {
  /** `sapi:<nombre>` u `onecore:<token>`. */
  id: string;
  origen: 'sapi' | 'onecore';
  nombre: string;
  /** `es-MX`, `en-US`… */
  idioma: string;
  genero: 'f' | 'm' | null;
}

export interface ResultadoVozWindows {
  wav: Uint8Array;
  segundos: number;
  frecuenciaHz: number;
}

export const LIMITES_VOZ_WINDOWS = {
  textoMax: 5000,
  velocidadMin: 0.5,
  velocidadMax: 2,
  wavMax: 100 * 1024 * 1024,
  /** Como mucho estas voces en la lista (un equipo normal tiene menos de veinte). */
  vocesMax: 300,
} as const;

const PLAZO_LISTAR_MS = 30_000;
export const PLAZO_VOZ_WINDOWS_MS = 3 * 60 * 1000;
/** La lista de voces solo cambia al instalar un idioma: se recuerda un rato. */
const VIGENCIA_LISTA_MS = 60_000;

const NOMBRE_SAPI = /^[\p{L}\p{N}][\p{L}\p{N} ._()-]{0,79}$/u;
const TOKEN_ONECORE = /^[A-Za-z0-9_.-]{1,80}$/;
const IDIOMA = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}$/;

/** ¿Es un id de voz de Windows bien formado? (lo que se acepta de fuera). */
export function esIdVozWindows(id: unknown): id is string {
  if (typeof id !== 'string') return false;
  if (id.startsWith('sapi:')) return NOMBRE_SAPI.test(id.slice(5));
  if (id.startsWith('onecore:')) return TOKEN_ONECORE.test(id.slice(8));
  return false;
}

/** Lista las voces instaladas (JSON compacto por la salida, en UTF-8). Sin nada de fuera. */
export const SCRIPT_LISTAR_VOCES = [
  "$ErrorActionPreference = 'Stop'",
  '$r = @()',
  'try {',
  "  [void][Reflection.Assembly]::LoadWithPartialName('System.Speech')",
  '  $s = New-Object System.Speech.Synthesis.SpeechSynthesizer',
  '  foreach ($v in $s.GetInstalledVoices()) {',
  '    if ($v.Enabled) {',
  '      $i = $v.VoiceInfo',
  "      $r += [pscustomobject]@{ o = 'sapi'; id = $i.Name; n = $i.Name; l = $i.Culture.Name; g = [string]$i.Gender }",
  '    }',
  '  }',
  '  $s.Dispose()',
  '} catch {}',
  'try {',
  '  $t = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]',
  '  foreach ($v in $t::AllVoices) {',
  "    $r += [pscustomobject]@{ o = 'onecore'; id = $v.Id; n = $v.DisplayName; l = $v.Language; g = [string]$v.Gender }",
  '  }',
  '} catch {}',
  '[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)',
  'ConvertTo-Json -Compress -InputObject @($r)',
].join('\n');

/**
 * Lee de la entrada estándar `{ o, id, t, r, v, f }` (JSON en base64) y escribe el WAV en `f`.
 * Sale con 3 si la voz ya no está instalada.
 */
export const SCRIPT_HABLAR_WINDOWS = [
  "$ErrorActionPreference = 'Stop'",
  '$p = ConvertFrom-Json ([Text.Encoding]::UTF8.GetString([Convert]::FromBase64String([Console]::In.ReadToEnd().Trim())))',
  "if ($p.o -eq 'sapi') {",
  "  [void][Reflection.Assembly]::LoadWithPartialName('System.Speech')",
  '  $s = New-Object System.Speech.Synthesis.SpeechSynthesizer',
  '  try {',
  '    try { $s.SelectVoice([string]$p.id) } catch { exit 3 }',
  '    $s.Rate = [int]$p.r',
  '    $s.SetOutputToWaveFile([string]$p.f)',
  '    $s.Speak([string]$p.t)',
  '  } finally { $s.Dispose() }',
  '} else {',
  '  $t = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]',
  '  [void][Windows.Media.SpeechSynthesis.SpeechSynthesisStream, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]',
  "  [void][Reflection.Assembly]::LoadWithPartialName('System.Runtime.WindowsRuntime')",
  '  $v = $null',
  "  foreach ($x in $t::AllVoices) { if ($x.Id.EndsWith('\\' + [string]$p.id)) { $v = $x } }",
  '  if ($null -eq $v) { exit 3 }',
  '  $s = $t::new()',
  '  $s.Voice = $v',
  '  $s.Options.SpeakingRate = [double]$p.v',
  '  $op = $s.SynthesizeTextToStreamAsync([string]$p.t)',
  '  $m = $null',
  '  foreach ($x in [System.WindowsRuntimeSystemExtensions].GetMethods()) {',
  "    if ($x.Name -eq 'AsTask' -and $x.IsGenericMethod -and $x.GetParameters().Count -eq 1 -and $x.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1') { $m = $x }",
  '  }',
  '  $task = $m.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null, @($op))',
  '  if (-not $task.Wait(170000)) { exit 4 }',
  '  $e = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($task.Result)',
  '  $f = [IO.File]::Create([string]$p.f)',
  '  try { $e.CopyTo($f) } finally { $f.Dispose(); $e.Dispose(); $s.Dispose() }',
  '}',
].join('\n');

const generoDe = (g: unknown): 'f' | 'm' | null =>
  g === 'Female' ? 'f' : g === 'Male' ? 'm' : null;

/** Interpreta la salida del script de la lista; lo que no tenga buena forma se descarta. */
export function interpretarVocesWindows(salida: string): VozWindows[] {
  let datos: unknown;
  try {
    datos = JSON.parse(salida.trim().replace(/^\uFEFF/, ''));
  } catch {
    return [];
  }
  if (!Array.isArray(datos)) return [];
  const voces: VozWindows[] = [];
  const vistos = new Set<string>();
  for (const x of datos.slice(0, LIMITES_VOZ_WINDOWS.vocesMax * 2)) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>;
    const nombre = typeof o['n'] === 'string' ? o['n'].trim().slice(0, 80) : '';
    const idioma = typeof o['l'] === 'string' && IDIOMA.test(o['l']) ? o['l'] : null;
    if (nombre === '' || idioma === null || typeof o['id'] !== 'string') continue;
    let id: string;
    if (o['o'] === 'sapi') id = `sapi:${o['id']}`;
    // El id de OneCore es la ruta de su token en el registro: se guarda solo el último tramo.
    else if (o['o'] === 'onecore') id = `onecore:${o['id'].slice(o['id'].lastIndexOf('\\') + 1)}`;
    else continue;
    if (!esIdVozWindows(id) || vistos.has(id)) continue;
    vistos.add(id);
    voces.push({ id, origen: o['o'], nombre, idioma, genero: generoDe(o['g']) });
    if (voces.length >= LIMITES_VOZ_WINDOWS.vocesMax) break;
  }
  return voces;
}

/** Velocidad (0,5–2) → `Rate` de SAPI (−10…10; 10 es el triple de rápido). */
export const ritmoSapi = (velocidad: number): number =>
  Math.max(-10, Math.min(10, Math.round((10 * Math.log(velocidad)) / Math.log(3))));

/** Texto listo para leer: sin controles y con el espacio unificado. */
export function prepararTextoWindows(texto: string): string {
  let limpio = '';
  for (const c of texto) {
    const n = c.codePointAt(0)!;
    limpio += n < 0x20 || (n >= 0x7f && n <= 0x9f) || (n >= 0xd800 && n <= 0xdfff) ? ' ' : c;
  }
  return limpio.replace(/\s+/g, ' ').trim();
}

export interface DependenciasVocesWindows {
  ejecutar: Ejecutor;
  /** Carpeta base de los temporales de la app (dentro se crea una propia por síntesis). */
  carpetaTemporal: () => Promise<string>;
  env?: NodeJS.ProcessEnv;
  /** Solo pruebas: por omisión, el sistema real. */
  plataforma?: NodeJS.Platform;
  plazoMs?: number;
  ahora?: () => number;
}

export interface EntradaVozWindows {
  voz: string;
  texto: string;
  /** 0,5 a 2 (1 = normal). */
  velocidad: number;
  senal?: AbortSignal | undefined;
}

const fallo = (): ErrorWolf =>
  new ErrorWolf('herramientas.voz_fallo', 'No se pudo convertir el texto en voz.');

export class VocesWindows {
  private readonly env: NodeJS.ProcessEnv;
  private readonly windows: boolean;
  private lista: { voces: VozWindows[]; cuando: number } | null = null;
  private ocupada = false;
  private control: AbortController | null = null;

  constructor(private readonly d: DependenciasVocesWindows) {
    this.env = d.env ?? process.env;
    this.windows = (d.plataforma ?? process.platform) === 'win32';
  }

  /** Solo hay voces de Windows en Windows. */
  get disponible(): boolean {
    return this.windows;
  }

  /** Las voces instaladas (vacío fuera de Windows o si no se pudo leer). */
  async listar(forzar = false): Promise<VozWindows[]> {
    if (!this.windows) return [];
    const ahora = (this.d.ahora ?? Date.now)();
    if (!forzar && this.lista && ahora - this.lista.cuando < VIGENCIA_LISTA_MS) {
      return this.lista.voces;
    }
    let voces: VozWindows[] = [];
    try {
      const r = await this.d.ejecutar(
        rutaPowerShell(this.env),
        ['-NoProfile', '-NonInteractive', '-Command', SCRIPT_LISTAR_VOCES],
        { timeoutMs: PLAZO_LISTAR_MS },
      );
      if (r.codigo === 0) voces = interpretarVocesWindows(r.stdout);
    } catch {
      voces = [];
    }
    this.lista = { voces, cuando: ahora };
    return voces;
  }

  /** Convierte el texto en un WAV con una voz instalada. Una síntesis a la vez. */
  async sintetizar(o: EntradaVozWindows): Promise<ResultadoVozWindows> {
    if (!this.windows || !esIdVozWindows(o.voz)) {
      throw new ErrorWolf('herramientas.voz_no_instalada', 'Esa voz no existe.');
    }
    if (
      typeof o.velocidad !== 'number' ||
      !Number.isFinite(o.velocidad) ||
      o.velocidad < LIMITES_VOZ_WINDOWS.velocidadMin ||
      o.velocidad > LIMITES_VOZ_WINDOWS.velocidadMax
    ) {
      throw fallo();
    }
    const texto = prepararTextoWindows(typeof o.texto === 'string' ? o.texto : '');
    if (texto === '') {
      throw new ErrorWolf('herramientas.voz_texto_vacio', 'Escriba el texto que quiere escuchar.');
    }
    if (texto.length > LIMITES_VOZ_WINDOWS.textoMax) {
      throw new ErrorWolf(
        'herramientas.voz_texto_largo',
        'El texto es demasiado largo para convertirlo de una vez.',
        { maximo: LIMITES_VOZ_WINDOWS.textoMax },
      );
    }
    if (this.ocupada) {
      throw new ErrorWolf(
        'herramientas.voz_ocupada',
        'Ya hay una conversión en curso: espere a que termine.',
      );
    }
    this.ocupada = true;
    const control = new AbortController();
    this.control = o.senal ? null : control;
    const alAbortarFuera = (): void => control.abort();
    if (o.senal?.aborted) control.abort();
    else o.senal?.addEventListener('abort', alAbortarFuera, { once: true });
    const cancelada = (): ErrorWolf =>
      new ErrorWolf('herramientas.voz_cancelada', 'Conversión cancelada.');
    let dir: string | null = null;
    try {
      if (control.signal.aborted) throw cancelada();
      dir = await mkdtemp(path.join(path.resolve(await this.d.carpetaTemporal()), 'vozwin-'));
      const salida = path.join(dir, 'salida.wav');
      const sapi = o.voz.startsWith('sapi:');
      const peticion = {
        o: sapi ? 'sapi' : 'onecore',
        id: o.voz.slice(o.voz.indexOf(':') + 1),
        t: texto,
        r: ritmoSapi(o.velocidad),
        v: o.velocidad,
        f: salida,
      };
      const plazoMs = this.d.plazoMs ?? PLAZO_VOZ_WINDOWS_MS;
      let codigo: number | null;
      try {
        const r = await this.d.ejecutar(
          rutaPowerShell(this.env),
          ['-NoProfile', '-NonInteractive', '-Command', SCRIPT_HABLAR_WINDOWS],
          {
            timeoutMs: plazoMs,
            cwd: dir,
            entrada: Buffer.from(JSON.stringify(peticion), 'utf8').toString('base64'),
            senal: control.signal,
          },
        );
        codigo = r.codigo;
      } catch {
        if (control.signal.aborted) throw cancelada();
        throw fallo();
      }
      if (control.signal.aborted) throw cancelada();
      if (codigo === 3) {
        this.lista = null;
        throw new ErrorWolf('herramientas.voz_no_instalada', 'Esa voz no está instalada.');
      }
      if (codigo !== 0) throw fallo();
      const st = await stat(salida).catch(() => null);
      if (!st?.isFile() || st.size > LIMITES_VOZ_WINDOWS.wavMax) throw fallo();
      // Windows escribe un `fmt ` de 18 bytes: se deja con la cabecera de 44 que espera la ventana.
      const wav = wavCanonico(new Uint8Array(await readFile(salida)));
      const cab = wav ? leerCabeceraWav(wav) : null;
      if (!wav || !cab) throw fallo();
      return { wav, segundos: cab.segundos, frecuenciaHz: cab.frecuenciaHz };
    } finally {
      o.senal?.removeEventListener('abort', alAbortarFuera);
      this.control = null;
      this.ocupada = false;
      if (dir) {
        await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }).catch(
          () => undefined,
        );
      }
    }
  }

  /** Cancela la síntesis en curso pedida sin señal propia (la de la ventana). */
  cancelar(): void {
    this.control?.abort();
  }
}

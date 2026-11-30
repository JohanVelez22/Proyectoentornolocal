import { createHash } from 'node:crypto';
import { literalPowerShell } from './literalPowerShell';
import { SALIDA_COPIA, cabeEnLineaElevada } from './hostsAdmin';
import { SCRIPT_DIFUNDIR_ENTORNO, codificarPowerShell, scriptLeer } from './pathUsuarioWin';
import { rutaPowerShell } from './procesosWin';
import type { AccesoPathSistema, Ejecutor, ResultadoEscritura } from './tipos';

/**
 * PATH del SISTEMA (HKLM) en Windows. Leer no necesita permisos; escribir corre un script
 * ELEVADO (un solo UAC) por el camino elevado de la app (`elevar` de la plataforma). El script
 * elevado: solo .NET (sin `Add-Type`), nada escrito en `%TEMP%`, el valor viaja dentro del
 * propio script (Base64 de UTF-8, validado aquí), y antes de escribir comprueba que el valor
 * actual sigue siendo el que se mostró a la persona (por su SHA-256): si alguien lo cambió
 * mientras se esperaba el permiso, no toca nada. Conserva REG_EXPAND_SZ.
 */
export const SUBCLAVE_PATH_SISTEMA =
  'SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment';

/**
 * Tope del PATH del sistema que se escribe con elevación. El valor viaja en Base64 dentro del
 * script y el script va otra vez en Base64 (UTF-16) en dos líneas de comandos de Windows, que no
 * pueden pasar de 32 767 caracteres: con valores en ASCII, 8191 ya no cabe y 7500 sí (con holgura).
 * `cabeEnLineaElevada` lo comprueba para cada valor concreto (los que no son ASCII crecen más).
 */
export const TOPE_PATH_SISTEMA = 7500;
/** Máximo del valor dentro del script elevado (el máximo del registro para un REG_EXPAND_SZ). */
const MAX_VALOR_SCRIPT = 32_767;

/** Salidas propias del script elevado del PATH del sistema. */
export const SALIDA_PATH_SISTEMA = {
  /** La clave del registro no existe o no se pudo abrir para escribir. */
  sinClave: 3,
  /** El valor ya no es el que se mostró a la persona. */
  cambiado: 71,
  /** El valor que llegó no es válido. */
  valorInvalido: 72,
} as const;

const base64Utf8 = (t: string): string => Buffer.from(t, 'utf8').toString('base64');
export const sha256Utf8 = (t: string): string =>
  createHash('sha256').update(Buffer.from(t, 'utf8')).digest('hex');

/** Script que corre ELEVADO. `limiteUnixMs`: si el permiso se contestó después, no hace nada. */
export function scriptEscribirPathSistema(
  valor: string,
  esperado: string,
  limiteUnixMs: number | null,
  subclave: string = SUBCLAVE_PATH_SISTEMA,
): string {
  if (
    valor.length === 0 ||
    valor.length > MAX_VALOR_SCRIPT ||
    // eslint-disable-next-line no-control-regex
    /[\u0000-\u001f]/.test(valor)
  ) {
    throw new Error('Valor del PATH del sistema no válido');
  }
  const script = [
    "$ErrorActionPreference = 'Stop'",
    ...(limiteUnixMs === null
      ? []
      : [
          `if ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() -gt ${Math.floor(limiteUnixMs)}) { exit ${SALIDA_COPIA.vencido} }`,
        ]),
    `$k = [Microsoft.Win32.Registry]::LocalMachine.OpenSubKey(${literalPowerShell(subclave)}, $true)`,
    `if ($null -eq $k) { exit ${SALIDA_PATH_SISTEMA.sinClave} }`,
    'try {',
    "  $actual = [string]$k.GetValue('Path', '', [Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)",
    "  $h = [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($actual))).Replace('-', '').ToLowerInvariant()",
    `  if ($h -ne '${sha256Utf8(esperado)}') { exit ${SALIDA_PATH_SISTEMA.cambiado} }`,
    `  $nuevo = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${base64Utf8(valor)}'))`,
    `  if ($nuevo.Length -eq 0 -or $nuevo.Length -gt ${MAX_VALOR_SCRIPT}) { exit ${SALIDA_PATH_SISTEMA.valorInvalido} }`,
    "  $k.SetValue('Path', $nuevo, [Microsoft.Win32.RegistryValueKind]::ExpandString)",
    '} finally { $k.Close() }',
    'exit 0',
  ].join('\n');
  // Un comando elevado que no cabe en la línea de comandos de Windows no se genera.
  if (!cabeEnLineaElevada(script)) throw new Error('El valor no cabe en el comando elevado');
  return script;
}

export interface OpcionesPathSistemaWindows {
  exec: Ejecutor;
  /** Corre el script en una PowerShell elevada (la cola y el UAC son de la plataforma). */
  elevar: (script: string) => Promise<ResultadoEscritura>;
  entorno: NodeJS.ProcessEnv;
  /** Solo pruebas. */
  subclave?: string;
  ahora?: () => number;
}

const deBase64 = (b: string): string => Buffer.from(b, 'base64').toString('utf16le');

export class PathSistemaWindows implements AccesoPathSistema {
  constructor(private readonly o: OpcionesPathSistemaWindows) {}

  private get subclave(): string {
    return this.o.subclave ?? SUBCLAVE_PATH_SISTEMA;
  }

  async valorCrudo(): Promise<{ valor: string; tipo: string }> {
    const r = await this.o.exec(
      rutaPowerShell(this.o.entorno),
      codificarPowerShell(scriptLeer(this.subclave, 'LocalMachine')),
      { timeoutMs: 30_000 },
    );
    const salida = r.stdout.trim();
    if (r.codigo === 0 && salida === 'SIN') return { valor: '', tipo: 'ExpandString' };
    const m = /^OK (String|ExpandString)(?: ([A-Za-z0-9+/=]*))?$/.exec(salida);
    if (r.codigo !== 0 || !m) throw new Error('No se pudo leer el PATH del sistema.');
    const valor = deBase64(m[2] ?? '');
    if (valor.includes('�')) {
      throw new Error('El PATH del sistema contiene caracteres que no se pudieron leer bien.');
    }
    return { valor, tipo: m[1]! };
  }

  /** ¿Cabe este valor en el comando elevado? (sin pedir nada ni tocar nada). */
  cabe(valor: string, esperado: string): boolean {
    try {
      scriptEscribirPathSistema(valor, esperado, null, this.subclave);
      return true;
    } catch {
      return false;
    }
  }

  async escribir(
    valor: string,
    esperado: string,
    confirmado: boolean,
  ): Promise<ResultadoEscritura> {
    if (confirmado !== true) {
      return { ok: false, motivo: 'denegado', detalle: 'falta la confirmación' };
    }
    const ahora = (this.o.ahora ?? Date.now)();
    // Valida antes de pedir el permiso: un valor inválido no abre ningún UAC.
    let script: string;
    try {
      script = scriptEscribirPathSistema(valor, esperado, ahora + 120_000, this.subclave);
    } catch {
      return { ok: false, motivo: 'error', detalle: 'no-cabe' };
    }
    const r = await this.o.elevar(script);
    if (!r.ok) {
      if (r.motivo === 'error' && r.detalle === `código ${SALIDA_PATH_SISTEMA.cambiado}`) {
        return { ok: false, motivo: 'error', detalle: 'cambio-concurrente' };
      }
      return r;
    }
    // Se comprueba lo que quedó; el aviso a las ventanas es un extra (si falla, el PATH ya está).
    const escrito = await this.valorCrudo().catch(() => null);
    if (escrito?.valor !== valor) {
      return { ok: false, motivo: 'error', detalle: 'no-quedo-como-se-esperaba' };
    }
    await this.o
      .exec(rutaPowerShell(this.o.entorno), codificarPowerShell(SCRIPT_DIFUNDIR_ENTORNO), {
        timeoutMs: 30_000,
      })
      .catch(() => undefined);
    return { ok: true };
  }
}

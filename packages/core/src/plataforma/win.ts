import { ordenesCaracteristicas } from './caracteristicasWin';
import { raizSistema } from './raizSistema';
import {
  argsDefender,
  PLAZO_ESCANER_MS,
  rutaDefender,
  type EscanerLocal,
  type SalidaEscanerLocal,
} from './escanerLocal';
import { rutaWinget } from './winget';
import { execFile } from 'node:child_process';
import { entornoDelHijo } from '../procesos/entorno';
import { randomUUID } from 'node:crypto';
import { existsSync, readdirSync } from 'node:fs';
import { open, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { arch, homedir, tmpdir, userInfo } from 'node:os';
import path from 'node:path';
import { scriptInstalarMsi, validarMsi } from './msiElevadoWin';
import {
  interpretarEstadoTunel,
  scriptActivarTunel,
  scriptDesactivarTunel,
  scriptEstadoTunel,
  scriptInstalarWireguard,
  scriptVerificarFirmaInstalador,
  validarInstaladorWg,
  validarNombreTunel as validarNombreTunelWin,
  validarRutaConf,
} from './wireguardWin';
import { entornoWindowsPowerShell } from './entornoPowerShell';
import { literalPowerShell } from './literalPowerShell';
import {
  interpretarTamanoPapelera,
  interpretarVaciarPapelera,
  SCRIPT_TAMANO_PAPELERA,
  SCRIPT_VACIAR_PAPELERA,
} from './papeleraWin';
import {
  interpretarDesinstalarAppx,
  interpretarListaAppx,
  SCRIPT_DESINSTALAR_APPX,
  SCRIPT_LISTAR_APPX,
} from './appxWin';
import {
  DETALLE_SALIDA_FINALIZAR,
  interpretarInspeccion,
  scriptFinalizarElevado,
  scriptInspeccionProcesos,
  type InfoProceso,
  type ObjetivoFinalizarElevado,
  type ResultadoFinalizarElevado,
} from './inspeccionProcesosWin';
import { detectarVirtualizacion, type EntornoVirtualizado } from './virtualizacionWin';
import { rutaBasePorDefecto } from './carpetas';
import { detectarCarpetasNubeWin } from './carpetasNubeWin';
import { leerSesionesPuttyWin } from './terminalRemota';
import { crearDetectorSoloNubeWin } from './soloNubeWin';
import { ajenasDeRegistro, candidatasAjenasWin } from './ajenasWin';
import {
  bloquesDeRegistro,
  CLAVES_UNINSTALL,
  editoresDeBloques,
  programasRegistrados,
} from './editoresRegistroWin';
import { editoresWindows, NOMBRES_EDITOR } from './editoresWin';
import {
  bloquesPem,
  interpretarAntivirus,
  interpretarProfilesIni,
  interpretarRangosReservados,
  interpretarServiciosSistema,
  NOMBRE_SERVICIO,
  NOMBRE_VARIABLE,
  SCRIPT_ANTIVIRUS,
  SCRIPT_RAICES,
  scriptLeerVariableUsuario,
  SCRIPT_VCREDIST,
  scriptServicios,
  scriptVariableUsuario,
} from './diagnosticoWin';
import {
  codificarComando,
  MOTIVO_SALIDA_COPIA,
  literal,
  MOTIVO_SALIDA_SERVICIO,
  PREFIJO_TEMPORAL_DISCOS,
  PREFIJO_TEMPORAL_HOSTS,
  SALIDA_COPIA,
  SALIDA_SERVICIO,
  scriptCopiaHosts,
  scriptElevar,
  sha256,
} from './hostsAdmin';
import {
  admiteSinPermiso,
  ARCHIVO_PETICION,
  rutaTareaHosts,
  scriptInstalarPermiso,
  scriptQuitarPermiso,
} from './permisoHosts';
import {
  interpretarPerfilRed,
  interpretarReglasEntrada,
  NOMBRE_REGLA_LISTA,
  SCRIPT_REGLAS_ENTRADA,
  scriptPerfilRed,
  type PerfilRed,
  type ReglasEntrada,
} from './firewallWin';
import {
  cuerpoQuitarReglas,
  cuerpoRestaurarReglas,
  DETALLE_ALMACEN_INSEGURO,
  interpretarAlmacen,
  interpretarReglasExportadas,
  SALIDA_FIREWALL,
  SCRIPT_LEER_ALMACEN,
  scriptCargador,
  scriptExportarReglas,
  sha256Hex,
  type ReglaExportada,
  type ReglaPorQuitar,
  type ReglaPorRestaurar,
  type RegistroProtegido,
} from './firewallCambiosWin';
import { ejecutarWslReal, listarWsl, type EjecutarWsl, type ResultadoWsl } from './wslWin';
import {
  SCRIPT_REQUISITOS_WSL,
  diagnosticarWsl,
  distrosEnLinea,
  pasosInstalarWsl,
  type DiagnosticoWsl,
  type DistroWslInstalable,
} from './wslGuiadoWin';
import {
  BASE_SALIDA_PASO,
  registroDePasos,
  scriptPasos,
  type EstadoPasos,
  type PasoElevado,
  type ResultadoPasosElevados,
} from './pasosElevadosWin';
import { interpretarLecturaHklm, scriptLeerHklm, type OpHklm } from './registroHklmWin';
import { pasosHomeAPro, scriptPuntoRestauracion, detalleSalidaPunto } from './edicionProWin';
import {
  leerProteccionSistema,
  rutaProteccionSistema,
  type ProteccionSistema,
} from './proteccionSistemaWin';
import { leerEdicionWindows, type EdicionWindows } from './edicionWin';
import {
  carpetasVetadasWindows,
  disponibilidadSandbox,
  interpretarRequisitosSandbox,
  pasosActivarSandbox,
  SCRIPT_REQUISITOS_SANDBOX,
  type CarpetasVetadasSandbox,
  rutaWindowsSandbox,
  type DisponibilidadSandbox,
} from './sandboxWin';
import { crearLanzadorOculto, type LanzadorOculto } from './lanzarOculto';
import { interpretarNetstatTodos, interpretarTasklist, interpretarTasklistTodos } from './netstat';
import { aBase64, codificarPowerShell, PathUsuarioWindows } from './pathUsuarioWin';
import { PathSistemaWindows } from './pathSistemaWin';
import {
  ProcesosWindows,
  descendientesEnTabla,
  rutaPowerShell,
  rutaSistema32,
} from './procesosWin';
import { ProcesosUsuarioWindows } from './procesosUsuarioWin';
import {
  interpretarEstadoPantalla,
  interpretarMemoriaSistema,
  interpretarVaciado,
  SCRIPT_ESTADO_PANTALLA,
  SALIDA_PURGA,
  SCRIPT_MEMORIA_SISTEMA,
  scriptPurgarListaEspera,
  scriptVaciarWorkingSets,
} from './memoriaWin';
import { interpretarAtributos } from './atributosWin';
import {
  SALIDA_QUITAR_CARPETA,
  SCRIPT_ADAPTADORES,
  SCRIPT_CARPETAS_COMPARTIDAS,
  SCRIPT_VECINOS,
  argumentosPing,
  interpretarAdaptadores,
  interpretarCarpetasCompartidas,
  interpretarNetView,
  interpretarPing,
  interpretarVecinos,
  motivoNetView,
  scriptQuitarCarpeta,
  type AdaptadorRed,
  type CarpetaCompartida,
  type OpcionesPing,
  type ResultadoPing,
  type ResultadoRecursos,
  type VecinoRed,
} from './redWin';
import { interpretarConexion, SCRIPT_CONEXION, type InterfazConexion } from './conexionRed';
import { ErrorWolf } from '../errores';
import { conControl, validarIpPrivada, validarNombreRecurso } from '../miRed/validacion';
import { interpretarUnidades, SCRIPT_UNIDADES } from './unidadesWin';
import { interpretarFormatoUnidades, SCRIPT_FORMATO_UNIDADES } from './formatoDiscosWin';
import {
  interpretarEquipo,
  interpretarNvidiaSmi,
  SCRIPT_EQUIPO,
  rutasNvidiaSmi,
  scriptNvidiaSmi,
  type GpuNvidia,
} from './equipoWin';
import { equipoDesconocido, type InfoEquipo } from '../equipo/tipos';
import { interpretarEventosDisco } from '../discos/eventos';
import type {
  EventoDisco,
  FormatoUnidad,
  LecturaDiscos,
  ResultadoLecturaAdmin,
} from '../discos/tipos';
import {
  cuerpoSaludDiscosAdmin,
  DETALLE_SALUD_INSEGURA,
  interpretarLecturaRegistro,
  interpretarSaludDiscos,
  SALIDA_SALUD_ADMIN,
  SCRIPT_EVENTOS_DISCO,
  SCRIPT_LEER_SALUD_ADMIN,
  SCRIPT_SALUD_DISCOS,
} from './saludDiscosWin';
import {
  type AnclasLimpieza,
  interpretarAnclas,
  lecturaReal,
  letraUnidad,
  navegadoresDeProcesos,
  rutasLimpiezaWindows,
  SCRIPT_ANCLAS_LIMPIEZA,
  SCRIPT_ES_ADMIN,
  scriptTipoUnidad,
} from './limpiezaWin';
import {
  abrirTerminalWindows,
  leerRutaDockerRegistro,
  leerRutaGitRegistro,
  existeEntrada,
  lanzarEnConsolaNueva,
  lanzarSeparado,
  terminalesWindows,
  type LanzadorSeparado,
} from './terminalWin';
import { CLAVE_DESINSTALAR_RUSTUP, desinstalarEnCarpeta } from './rustupRegistro';
import { nombreEjecutable, sistemaActual, sistemaBinarios } from './sistema';
import { crearJobDeLaApp, type JobDeLaApp } from './jobWin';
import { ARGS_WINGET_VCREDIST } from '../acuerdosWinget';

export { interpretarTasklist, interpretarTasklistTodos } from './netstat';
import type {
  AccesoPathSistema,
  AccesoPathUsuario,
  CarpetaNubeDetectada,
  ComandoManual,
  EstadoAntivirus,
  EstadoCaptura,
  ConexionActiva,
  IdentidadUsuario,
  EstadoPantalla,
  MemoriaSistema,
  ObjetivoVaciado,
  ResultadoPurga,
  ResultadoVaciadoProceso,
  ProcesoUsuario,
  NavegadorLimpieza,
  RutasCategoriaLimpieza,
  Ejecutor,
  IdCatalogo,
  InstalacionAjena,
  MuestraPlataforma,
  OpcionesEscrituraAdmin,
  OpcionesAbrirTerminal,
  PerfilFirefoxSistema,
  TerminalDisponible,
  EditorDisponible,
  PlataformaCompleta,
  RangoPuertos,
  ResultadoEscritura,
  ServicioSistema,
  AtributosArchivo,
  UnidadDisco,
  UsoProceso,
  ContadorDisco,
  LecturaRegistro,
  LecturaServicio,
  TipoRegistro,
} from './tipos';
import {
  analizarPlanesEnergia,
  analizarRegQuery,
  analizarServicios,
  scriptReiniciarExplorador,
  validarDatoReg,
  validarRutaReg,
} from './optimizarRegistroWin';
import {
  construirEntradasInicio,
  esBinarioInicioValido,
  interpretarListadoInicio,
  scriptBorrarInicio,
  scriptFijarInicio,
  scriptLeerInicio,
  scriptListarInicio,
} from './inicioWin';
import type {
  AplicacionDns,
  AppxInstalada,
  EntradaInicio,
  InterfazDns,
  UbicacionInicio,
} from './tipos';
import { interpretarListarDns, scriptAplicarDns, SCRIPT_LISTAR_DNS } from './dnsWin';
import { permisoAceptado, type MotivoPermiso } from './permisoAdmin';

export const ejecutorPorDefecto: Ejecutor = (cmd, args, opts) =>
  new Promise((resolve) => {
    const propio =
      opts?.env || opts?.quitarEntorno
        ? entornoDelHijo(process.env, { env: opts.env, quitarEntorno: opts.quitarEntorno })
        : undefined;
    const env = entornoWindowsPowerShell(cmd, propio ?? process.env) ?? propio;
    const hijo = execFile(
      cmd,
      args,
      {
        windowsHide: true,
        encoding: 'utf8',
        timeout: opts?.timeoutMs,
        cwd: opts?.cwd,
        maxBuffer: 16 * 1024 * 1024,
        ...(opts?.senal ? { signal: opts.senal } : {}),
        ...(env ? { env } : {}),
      },
      (err, stdout, stderr) => {
        const code = (err as { code?: unknown } | null)?.code;
        const codigo = err === null ? 0 : typeof code === 'number' ? code : 1;
        resolve({
          codigo,
          stdout: String(stdout ?? ''),
          stderr: String(stderr ?? '') || (err?.message ?? ''),
        });
      },
    );
    if (opts?.entrada !== undefined) {
      hijo.stdin?.on('error', () => undefined);
      hijo.stdin?.end(opts.entrada);
    }
  });

/** PID en escucha de cada puerto pedido (una sola pasada por la salida de netstat). */
export function interpretarNetstatVarios(salida: string, puertos: number[]): Map<number, number> {
  const res = new Map<number, number>();
  for (const p of new Set(puertos)) {
    const pid = interpretarNetstat(salida, p);
    if (pid !== null) res.set(p, pid);
  }
  return res;
}

/** Hosts locales que cuentan como "en escucha" para un servicio propio. */
const HOSTS_ESCUCHA = new Set(['0.0.0.0', '::', '::1', '127.0.0.1']);

/** PID TCP en escucha en el puerto (todas las interfaces o loopback), o null. */
export function interpretarNetstat(salida: string, puerto: number): number | null {
  const f = interpretarNetstatTodos(salida).find(
    (x) => x.protocolo === 'TCP' && x.puerto === puerto && HOSTS_ESCUCHA.has(x.direccion),
  );
  return f ? f.pid : null;
}

/**
 * Lee el valor 0..3 de la salida de `fsutil behavior query disablelastaccess`. Exige el `=` y que
 * tras el dígito NO venga más hex, para no tomar el 0 de un valor hexadecimal como `0x80000002`
 * (algunas compilaciones lo muestran así). `null` si no hay un 0..3 claro → el ajuste se trata como
 * «no disponible» y no se aplica.
 */
export function interpretarUltimoAccesoNtfs(salida: string): string | null {
  const m = salida.match(/disablelastaccess\s*=\s*([0-3])(?![0-9a-fx])/i);
  return m ? m[1]! : null;
}

/* ───────────── Métricas (una sola consulta de PowerShell por muestra) ───────────── */

const MUESTRA_VACIA = (): MuestraPlataforma => ({ procesos: [], red: null });

/** Número finito y no negativo, o null. */
function numero(v: unknown): number | null {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : null;
}

/** ConvertTo-Json desenvuelve los arreglos de un elemento y deja null los vacíos. */
function comoLista(v: unknown): Record<string, unknown>[] {
  const lista = Array.isArray(v) ? v : v === null || v === undefined ? [] : [v];
  return lista.filter((x): x is Record<string, unknown> => typeof x === 'object' && x !== null);
}

/**
 * Interpreta la salida JSON del script de `muestraSistemaWindows` (`{p: procesos, n: adaptadores}`).
 * Nunca lanza: lo que no se entienda se descarta.
 */
export function interpretarMuestraWindows(salida: string): MuestraPlataforma {
  const i = salida.indexOf('{');
  if (i < 0) return MUESTRA_VACIA();
  let dato: unknown;
  try {
    dato = JSON.parse(salida.slice(i));
  } catch {
    return MUESTRA_VACIA();
  }
  if (typeof dato !== 'object' || dato === null || Array.isArray(dato)) return MUESTRA_VACIA();
  const { p, n, d, c, k } = dato as {
    p?: unknown;
    n?: unknown;
    d?: unknown;
    c?: unknown;
    k?: unknown;
  };
  const procesos: UsoProceso[] = [];
  for (const x of comoLista(p)) {
    const pid = numero(x.IDProcess);
    if (pid === null || !Number.isInteger(pid) || pid <= 0) continue;
    procesos.push({
      pid,
      cpu: numero(x.PercentProcessorTime) ?? 0,
      ramBytes: numero(x.WorkingSetPrivate) ?? numero(x.WorkingSet) ?? 0,
      uptimeS: numero(x.ElapsedTime) ?? 0,
    });
  }
  let rx = 0;
  let tx = 0;
  let adaptadores = 0;
  for (const x of comoLista(n)) {
    const r = numero(x.ReceivedBytes);
    const t = numero(x.SentBytes);
    if (r === null || t === null) continue;
    rx += r;
    tx += t;
    adaptadores++;
  }
  const discos = interpretarDiscos(d);
  const procesador = interpretarProcesador(c, k);
  return {
    procesos,
    red: adaptadores > 0 ? { rx, tx } : null,
    ...(discos ? { discos } : {}),
    ...(procesador ? { procesador } : {}),
  };
}

/**
 * Velocidad actual del procesador (`ProcessorFrequency` × `PercentProcessorPerformance` / 100, como
 * el Administrador de tareas) y, si vinieron (`k`), núcleos físicos e hilos sumando los zócalos.
 * Sin ninguno de los dos, null.
 */
function interpretarProcesador(
  c: unknown,
  k: unknown,
): { mhz: number | null; nucleos: number | null; hilos: number | null } | null {
  const fila = comoLista(c)[0];
  const base = fila ? numero(fila.ProcessorFrequency) : null;
  const rendimiento = fila ? numero(fila.PercentProcessorPerformance) : null;
  const mhz =
    base !== null && base > 0 && rendimiento !== null && rendimiento > 0
      ? Math.round((base * rendimiento) / 100)
      : null;
  let nucleos: number | null = null;
  let hilos: number | null = null;
  for (const x of comoLista(k)) {
    const n = numero(x.NumberOfCores);
    const h = numero(x.NumberOfLogicalProcessors);
    if (n !== null && n > 0) nucleos = (nucleos ?? 0) + n;
    if (h !== null && h > 0) hilos = (hilos ?? 0) + h;
  }
  if (mhz === null && nucleos === null && hilos === null) return null;
  return { mhz, nucleos, hilos };
}

/**
 * Contadores en bruto de `Win32_PerfRawData_PerfDisk_LogicalDisk`, solo de las unidades con letra
 * (sin `_Total` ni volúmenes sin letra). Sin la clave `d`, null (no se pudo leer); una fila
 * incompleta se descarta.
 */
function interpretarDiscos(d: unknown): ContadorDisco[] | null {
  if (d === undefined) return null;
  const res: ContadorDisco[] = [];
  for (const x of comoLista(d)) {
    const unidad = typeof x.Name === 'string' ? x.Name.trim().toUpperCase() : '';
    if (!/^[A-Z]:$/.test(unidad)) continue;
    const leidos = numero(x.DiskReadBytesPerSec);
    const escritos = numero(x.DiskWriteBytesPerSec);
    const inactivo = numero(x.PercentIdleTime);
    const tiempo = numero(x.Timestamp_PerfTime);
    const frecuencia = numero(x.Frequency_PerfTime);
    if (
      leidos === null ||
      escritos === null ||
      inactivo === null ||
      tiempo === null ||
      frecuencia === null ||
      frecuencia <= 0
    ) {
      continue;
    }
    res.push({ unidad, leidos, escritos, inactivo, tiempo, frecuencia });
  }
  return res.sort((a, b) => a.unidad.localeCompare(b.unidad));
}

/**
 * Script de la muestra: CPU y RAM de los PIDs pedidos y los contadores de red de los adaptadores
 * físicos, en JSON compacto.
 */
export function scriptMuestraWindows(pids: number[], conNucleos = false): string {
  const validos = [...new Set(pids)].filter((p) => Number.isInteger(p) && p > 0);
  const filtro = validos.map((p) => `IDProcess=${p}`).join(' OR ');
  return [
    "$ErrorActionPreference = 'SilentlyContinue'",
    '[Console]::OutputEncoding = [Text.Encoding]::UTF8',
    '$p = @()',
    ...(validos.length > 0
      ? [
          `$p = @(Get-CimInstance -ClassName Win32_PerfFormattedData_PerfProc_Process -Filter "${filtro}" | Select-Object IDProcess,PercentProcessorTime,WorkingSetPrivate,WorkingSet,ElapsedTime)`,
        ]
      : []),
    // Solo adaptadores físicos: los virtuales (Hyper-V, VPN, WSL) repiten el mismo tráfico.
    '$f = @(Get-NetAdapter -Physical | ForEach-Object Name)',
    '$n = @(Get-NetAdapterStatistics | Where-Object { $f -contains $_.Name } | Select-Object Name,ReceivedBytes,SentBytes)',
    // Disco (D2b): contadores en bruto de las unidades con letra, en la misma consulta (sin otro
    // proceso). Las velocidades y el % de actividad salen de la diferencia entre dos muestras.
    "$d = @(Get-CimInstance -ClassName Win32_PerfRawData_PerfDisk_LogicalDisk | Where-Object { $_.Name -match '^[A-Za-z]:$' } | Select-Object Name,DiskReadBytesPerSec,DiskWriteBytesPerSec,PercentIdleTime,Timestamp_PerfTime,Frequency_PerfTime)",
    // Procesador (ronda usuario): velocidad actual, en cada muestra (un contador ya formateado).
    '$c = @(Get-CimInstance -ClassName Win32_PerfFormattedData_Counters_ProcessorInformation -Filter "Name=\'_Total\'" | Select-Object ProcessorFrequency,PercentProcessorPerformance)',
    // Núcleos e hilos no cambian: solo se piden hasta tenerlos (la consulta es más lenta).
    ...(conNucleos
      ? [
          '$k = @(Get-CimInstance -ClassName Win32_Processor | Select-Object NumberOfCores,NumberOfLogicalProcessors)',
        ]
      : ['$k = $null']),
    'ConvertTo-Json -Compress -Depth 3 -InputObject ([pscustomobject]@{ p = $p; n = $n; d = $d; c = $c; k = $k })',
  ].join('\n');
}

/**
 * Una muestra del sistema con un solo PowerShell oculto (`windowsHide` del ejecutor), nunca uno
 * por servicio. Si PowerShell falla o no responde, devuelve una muestra vacía (no lanza).
 */
export async function muestraSistemaWindows(
  ejecutar: Ejecutor,
  pids: number[],
  opciones: { nucleos?: boolean } = {},
): Promise<MuestraPlataforma> {
  try {
    const r = await ejecutar(
      rutaPowerShell(process.env),
      [
        '-NoLogo',
        '-NoProfile',
        '-NonInteractive',
        '-ExecutionPolicy',
        'Bypass',
        '-EncodedCommand',
        Buffer.from(scriptMuestraWindows(pids, opciones.nucleos === true), 'utf16le').toString(
          'base64',
        ),
      ],
      // Con núcleos (la consulta lenta, solo al principio) se espera un poco más.
      { timeoutMs: opciones.nucleos === true ? 20_000 : 10_000 },
    );
    if (r.codigo !== 0) return MUESTRA_VACIA();
    return interpretarMuestraWindows(r.stdout);
  } catch {
    return MUESTRA_VACIA();
  }
}

/** ¿Existe el proceso? `process.kill(pid, 0)` no envía nada: solo lo consulta al sistema. */
export function pidExiste(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    // EPERM: existe pero es de otro usuario o del sistema.
    return (e as NodeJS.ErrnoException).code === 'EPERM';
  }
}

/**
 * Ruta de un ejecutable en Windows: primero las carpetas del PATH (sin comillas, vacías ni
 * relativas), luego `extras`. Se prueba `<nombre>.exe` en cada una; null si no está.
 */
export function buscarEjecutableWindows(
  nombre: string,
  o: { entorno: NodeJS.ProcessEnv; existe: (ruta: string) => boolean; extras?: readonly string[] },
): string | null {
  const clave = Object.keys(o.entorno).find((k) => k.toLowerCase() === 'path') ?? 'Path';
  const dirs = (o.entorno[clave] ?? '')
    .split(';')
    .map((d) => d.trim().replace(/^"|"$/g, ''))
    .filter(Boolean);
  // Solo carpetas absolutas con unidad (`C:\…`): una entrada relativa (`.`, `bin`) o sin unidad
  // (`\x`) depende de la carpeta actual del proceso y podría ejecutar un programa del proyecto.
  for (const dir of [...dirs, ...(o.extras ?? [])].filter((d) => /^[A-Za-z]:[\\/]/.test(d))) {
    const r = path.win32.join(dir, nombreEjecutable(nombre));
    if (o.existe(r)) return r;
  }
  return null;
}

/** En un .cmd, `%` se duplica para que no se expanda. */
const paraCmd = (ruta: string): string => ruta.replace(/%/g, '%%');

/**
 * Ruta de `destino` vista desde la carpeta de un shim .cmd: `%~dp0..\..\bin\php\8.4\php.exe`.
 * Sin ruta relativa posible (otra unidad), la absoluta.
 */
export function relativaAlShim(dirShim: string, destino: string): string {
  const rel = path.win32.relative(dirShim, destino);
  if (rel === '' || path.win32.isAbsolute(rel)) return paraCmd(destino);
  return `%~dp0${paraCmd(rel)}`;
}

/** vswhere.exe del instalador de Visual Studio. */
export function rutaVswhere(programFilesX86?: string): string {
  const pf = programFilesX86 ?? process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)';
  return path.win32.join(pf, 'Microsoft Visual Studio', 'Installer', 'vswhere.exe');
}

/** vcvars64.bat de una instalación de Visual Studio / Build Tools. */
export const rutaVcvars64 = (vs: string): string =>
  path.win32.join(vs, 'VC', 'Auxiliary', 'Build', 'vcvars64.bat');

/** Intérprete de comandos del sistema (para ejecutar un .cmd). */
export const interpreteComandos = (): string => rutaSistema32(process.env, 'cmd.exe');

/**
 * tar.exe de Windows (bsdtar en System32, no el de Git). El de macOS también es bsdtar; en Linux se
 * prefiere `bsdtar` si está instalado, porque el tar de GNU no abre 7z ni RAR.
 */
export const rutaTarSistema = (): string =>
  sistemaBinarios() === 'win32'
    ? rutaSistema32(process.env, 'tar.exe')
    : (['/usr/bin/bsdtar'].find((r) => existsSync(r)) ?? '/usr/bin/tar');

/** msiexec.exe de Windows (extrae un .msi sin instalarlo con `/a`). */
export const rutaMsiexecSistema = (): string => rutaSistema32(process.env, 'msiexec.exe');

export interface OpcionesPlataformaWindows {
  /** Variables de entorno (por defecto, las del proceso). */
  entorno?: NodeJS.ProcessEnv;
  /**
   * ¿Existe el archivo? Por defecto, `existsSync` o, si dice que no, `lstat` (así se ven los
   * alias de la Tienda como `wt.exe`, cuyo `stat` da EACCES).
   */
  existeRuta?: (ruta: string) => boolean;
  /** Lanzador de las terminales visibles (programas de consola en una consola nueva). */
  lanzarSeparado?: LanzadorSeparado;
  /** Lanzador de programas con ventana propia (Windows Terminal). */
  lanzarGui?: LanzadorSeparado;
  /** Cómo se ejecuta `wsl.exe` (por defecto, el real; las pruebas lo sustituyen). */
  ejecutarWsl?: EjecutarWsl;
  arquitectura?: string;
  /** Carpeta de los temporales de hosts (por defecto, %TEMP%). */
  carpetaTemporal?: string;
  /** Escribe el temporal de la escritura elevada (por defecto `writeFile`; las pruebas lo detienen). */
  escribirTemporal?: (ruta: string, datos: Buffer) => Promise<void>;
  /**
   * ¿Leer del registro dónde está Git for Windows? Por defecto sí, salvo con `entorno` inyectado
   * (pruebas), para no ejecutar PowerShell real.
   */
  gitRegistro?: boolean;
  /**
   * Anclas de la limpieza de disco (por defecto, el perfil del token y `GetFolderPath` con el
   * PowerShell del sistema; las pruebas las inyectan).
   */
  anclasLimpieza?: () => Promise<AnclasLimpieza | null>;
  /** Tipo de unidad (`Win32_LogicalDisk.DriveType`) de una letra; por defecto, con PowerShell. */
  tipoUnidad?: (letra: string) => Promise<number | null>;
  /** Nombres dentro de una carpeta (versiones de Defender); por defecto `readdirSync`. */
  listarCarpeta?: (carpeta: string) => string[];
}

/** Script que compara el dueño de la ruta (SID) con el del usuario actual. La ruta va como literal. */
export function scriptDuenoDeRuta(ruta: string): string {
  return [
    "$ErrorActionPreference = 'Stop'",
    `$o = (Get-Acl -LiteralPath ${literalPowerShell(ruta)}).GetOwner([System.Security.Principal.SecurityIdentifier]).Value`,
    '$yo = [System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value',
    "if ($o -eq $yo) { [Console]::Out.Write('SI') } else { [Console]::Out.Write('NO') }",
  ].join('\n');
}

/** Lo que se espera a la tarea del permiso único antes de pedir el permiso normal. */
const PLAZO_TAREA_HOSTS_MS = 12_000;

export class PlataformaWindows implements PlataformaCompleta {
  private contador = 0;
  /**
   * Solo un refuerzo: ids de lecturas con administrador ya aceptadas. Cada lectura estrena un id
   * (pid, contador y UUID), así que el control que de verdad impide repetir una lectura es la
   * ventana de tiempo y el id incrustado en el valor del registro (`interpretarLecturaRegistro`).
   * Esta lista solo cubre un reintento interno con el mismo id; crece un id por lectura aceptada.
   */
  private readonly idsLeidosAdmin = new Set<string>();
  /** PowerShell exteriores que esperan un UAC (se cortan al cerrar la app). */
  private readonly elevaciones = new Set<AbortController>();
  /** Un solo UAC a la vez (hosts, servicios…): cada elevación espera a la anterior. */
  private colaElevacion: Promise<unknown> = Promise.resolve();
  private generacion = 0;
  private readonly carpetaTemporal: string;
  private readonly escribirTemporal: (ruta: string, datos: Buffer) => Promise<void>;
  private readonly entorno: NodeJS.ProcessEnv;
  private readonly existeRuta: (ruta: string) => boolean;
  private readonly listarCarpeta: (carpeta: string) => string[];
  private readonly lanzarSeparado: LanzadorSeparado;
  private readonly lanzarGui: LanzadorSeparado;
  private readonly ejecutarWsl: EjecutarWsl;
  private readonly arquitectura: string;
  private readonly gitRegistro: boolean;
  private rutaGitLeida: Promise<string | null> | null = null;
  private rutaDockerLeida: Promise<string | null> | null = null;
  /** SID del usuario actual (whoami), leído una vez. */
  private sidLeido: Promise<string | null> | null = null;

  constructor(
    private readonly ejecutar: Ejecutor = ejecutorPorDefecto,
    private readonly existe: (pid: number) => boolean = pidExiste,
    o: OpcionesPlataformaWindows = {},
  ) {
    this.entorno = o.entorno ?? process.env;
    this.existeRuta = o.existeRuta ?? ((r) => existsSync(r) || existeEntrada(r));
    this.listarCarpeta =
      o.listarCarpeta ??
      ((c) => {
        try {
          return readdirSync(c);
        } catch {
          return [];
        }
      });
    this.lanzarSeparado = o.lanzarSeparado ?? lanzarEnConsolaNueva;
    this.lanzarGui = o.lanzarGui ?? lanzarSeparado;
    this.ejecutarWsl = o.ejecutarWsl ?? ejecutarWslReal;
    this.arquitectura = o.arquitectura ?? arch();
    this.carpetaTemporal = o.carpetaTemporal ?? tmpdir();
    this.escribirTemporal = o.escribirTemporal ?? ((ruta, datos) => writeFile(ruta, datos));
    this.gitRegistro = o.gitRegistro ?? o.entorno === undefined;
    this.anclasInyectadas = o.anclasLimpieza ?? null;
    this.tipoUnidadInyectado = o.tipoUnidad ?? null;
  }

  /** Carpeta de Git for Windows del registro (una lectura por sesión). */
  private rutaGit(): Promise<string | null> {
    if (!this.gitRegistro) return Promise.resolve(null);
    this.rutaGitLeida ??= leerRutaGitRegistro(this.ejecutar);
    return this.rutaGitLeida;
  }

  carpetaDatos(): string {
    return rutaBasePorDefecto(this.entorno, 'win32');
  }

  carpetaInicio(): string {
    return this.entorno.USERPROFILE || homedir();
  }

  carpetaConfigApps(): string {
    return this.entorno.APPDATA || path.win32.join(this.carpetaInicio(), 'AppData', 'Roaming');
  }

  carpetasDelSistema(): string[] {
    const e = this.entorno;
    const lista = [
      raizSistema(e),
      e.ProgramFiles || 'C:\\Program Files',
      e['ProgramFiles(x86)'] || 'C:\\Program Files (x86)',
      e.ProgramW6432 || '',
      e.ProgramData || 'C:\\ProgramData',
    ];
    return [...new Set(lista.filter((r) => r !== ''))];
  }

  carpetasPerfil(): string[] {
    const e = this.entorno;
    const lista = [
      e.APPDATA || '',
      e.LOCALAPPDATA || '',
      path.win32.join(this.carpetaInicio(), 'AppData'),
    ];
    return [...new Set(lista.filter((r) => r !== ''))];
  }

  idCatalogo(): IdCatalogo {
    return this.arquitectura === 'arm64' ? 'win-arm64' : 'win-x64';
  }

  nombreEjecutable(base: string): string {
    return nombreEjecutable(base);
  }

  carpetasNpmGlobal(): string[] {
    const appData = this.entorno.APPDATA;
    return appData ? [path.win32.join(appData, 'npm')] : [];
  }

  /**
   * `C:\laragon`, `C:\xampp`, las carpetas de Herd (`%USERPROFILE%\Herd` y su configuración
   * `%USERPROFILE%\.config\herd`) y las de FlyEnv, WampServer, ServBay y EnvKit
   * (`candidatasAjenasWin`; con el entorno real, también las que dice el registro, solo lectura),
   * las que existan. Solo mira si la carpeta existe; no abre ningún archivo.
   */
  async instalacionesAjenas(): Promise<InstalacionAjena[]> {
    const sd = this.entorno.SystemDrive ?? '';
    const unidad = /^[A-Za-z]:$/.test(sd) ? sd : 'C:';
    const inicio = this.carpetaInicio();
    const candidatas: InstalacionAjena[] = [
      { programa: 'laragon', raiz: path.win32.join(unidad, '\\', 'laragon') },
      { programa: 'xampp', raiz: path.win32.join(unidad, '\\', 'xampp') },
      { programa: 'herd', raiz: path.win32.join(inicio, 'Herd') },
      { programa: 'herd', raiz: path.win32.join(inicio, '.config', 'herd') },
      ...candidatasAjenasWin(this.entorno, unidad, inicio),
    ];
    // Como con Git: el registro solo se consulta con el entorno real (las pruebas no lo tocan).
    if (this.gitRegistro) {
      const reg = rutaSistema32(this.entorno, 'reg.exe');
      for (const clave of CLAVES_UNINSTALL) {
        const salida = await this.ejecutar(reg, ['query', clave, '/s'], { timeoutMs: 15_000 })
          .then((r) => r.stdout)
          .catch(() => '');
        candidatas.push(...ajenasDeRegistro(bloquesDeRegistro(salida)));
      }
    }
    const hay: InstalacionAjena[] = [];
    const vistas = new Set<string>();
    for (const c of candidatas) {
      const clave = `${c.programa}|${c.raiz.toLowerCase()}`;
      if (vistas.has(clave)) continue;
      vistas.add(clave);
      try {
        if ((await stat(c.raiz)).isDirectory()) hay.push(c);
      } catch {
        // no está instalado
      }
    }
    return hay;
  }

  /**
   * Tailscale ya instalado: `tailscale.exe` del PATH o de `Program Files\Tailscale`. La sesión se
   * lee con `status --json` (solo lectura); sin ejecutable o sin sesión, `sesion` es false.
   */
  async tailscale(): Promise<{ ruta: string | null; sesion: boolean }> {
    const extras = [
      this.entorno.ProgramFiles,
      this.entorno.ProgramW6432,
      this.entorno['ProgramFiles(x86)'],
    ]
      .filter((d): d is string => typeof d === 'string' && d !== '')
      .map((d) => path.win32.join(d, 'Tailscale'));
    const ruta = await this.buscarEjecutable('tailscale', extras);
    if (!ruta) return { ruta: null, sesion: false };
    try {
      const r = await this.ejecutar(ruta, ['status', '--json'], {
        timeoutMs: 8000,
        // Variables de Tailscale del usuario (TS_SOCKET, TS_AUTHKEY…) no cambian a qué demonio se habla.
        quitarEntorno: ['TS_', 'TAILSCALE_'],
      });
      if (r.codigo !== 0) return { ruta, sesion: false };
      const estado = (JSON.parse(r.stdout) as { BackendState?: unknown }).BackendState;
      return { ruta, sesion: estado === 'Running' };
    } catch {
      return { ruta, sesion: false };
    }
  }

  async carpetasContenedores(motor: 'docker' | 'podman'): Promise<string[]> {
    // Se lee del registro solo donde también se lee el de Git (sin `entorno` inyectado en pruebas).
    const deRegistro = async (): Promise<string[]> => {
      if (!this.gitRegistro) return [];
      this.rutaDockerLeida ??= leerRutaDockerRegistro(this.ejecutar);
      const app = await this.rutaDockerLeida;
      return app ? [path.win32.join(app, 'resources', 'bin')] : [];
    };
    const pf = this.entorno.ProgramW6432 ?? this.entorno.ProgramFiles ?? 'C:\\Program Files';
    if (motor === 'docker') {
      return [...(await deRegistro()), path.win32.join(pf, 'Docker', 'Docker', 'resources', 'bin')];
    }
    const local = this.entorno.LOCALAPPDATA;
    return [
      path.win32.join(pf, 'RedHat', 'Podman'),
      ...(local
        ? [
            path.win32.join(local, 'Programs', 'Podman'),
            path.win32.join(local, 'Programs', 'RedHat', 'Podman'),
          ]
        : []),
    ];
  }

  async buscarEjecutable(nombre: string, extras: string[] = []): Promise<string | null> {
    const directo = buscarEjecutableWindows(nombre, {
      entorno: this.entorno,
      existe: this.existeRuta,
      extras,
    });
    if (directo || !this.gitRegistro) return directo;
    // Un programa recién instalado (npm, winget, el instalador de Claude Code) añade su carpeta al
    // PATH del USUARIO en el registro, pero este proceso conserva el PATH con el que arrancó: se
    // mira también el del registro (solo lectura).
    const dirs = await this.rutasPathUsuario();
    return buscarEjecutableWindows(nombre, {
      entorno: {},
      existe: this.existeRuta,
      extras: dirs,
    });
  }

  private pathRegistro?: { en: number; dirs: Promise<string[]> };

  /** Carpetas del PATH del usuario en el registro, con las %VARIABLES% expandidas (5 s en caché). */
  private rutasPathUsuario(): Promise<string[]> {
    const ahora = Date.now();
    if (this.pathRegistro && ahora - this.pathRegistro.en < 5000) return this.pathRegistro.dirs;
    const dirs = this.pathUsuario()
      .leer()
      .then((l) => l.map((d) => d.replace(/%([^%]+)%/g, (m, v: string) => this.entorno[v] ?? m)))
      .catch(() => [] as string[]);
    this.pathRegistro = { en: ahora, dirs };
    return dirs;
  }

  pathUsuario(o: { respaldo?: string } = {}): AccesoPathUsuario {
    return new PathUsuarioWindows({ exec: this.ejecutar, ...o });
  }

  pathSistema(): AccesoPathSistema {
    return new PathSistemaWindows({
      exec: this.ejecutar,
      elevar: (script) => this.elevar(script, 120_000, 'variables'),
      entorno: this.entorno,
    });
  }

  async leerVariableUsuario(nombre: string): Promise<string | null> {
    if (!NOMBRE_VARIABLE.test(nombre)) throw new Error(`Nombre de variable no válido: ${nombre}`);
    const r = await this.ejecutar(
      rutaPowerShell(this.entorno),
      codificarPowerShell(scriptLeerVariableUsuario(nombre)),
      {
        timeoutMs: 15_000,
      },
    );
    if (r.codigo !== 0) {
      throw new Error(`No se pudo leer la variable del usuario: ${r.stderr.trim() || r.codigo}`);
    }
    const b64 = r.stdout.trim();
    if (!b64) return null;
    const valor = Buffer.from(b64, 'base64').toString('utf16le');
    return valor === '' ? null : valor;
  }

  async variableUsuario(nombre: string, valor: string | null): Promise<ResultadoEscritura> {
    if (!NOMBRE_VARIABLE.test(nombre) || nombre.toLowerCase() === 'path') {
      return { ok: false, motivo: 'error', detalle: `Nombre de variable no válido: ${nombre}` };
    }
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(scriptVariableUsuario(nombre, valor === null)),
        { timeoutMs: 30_000, ...(valor !== null ? { entrada: aBase64(valor) } : {}) },
      );
      if (r.codigo === 0) return { ok: true };
      const detalle = r.stderr.trim();
      return detalle ? { ok: false, motivo: 'error', detalle } : { ok: false, motivo: 'error' };
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    }
  }

  async abrirTerminal(cwd: string, o: OpcionesAbrirTerminal = {}): Promise<void> {
    return abrirTerminalWindows(cwd, o, {
      entorno: this.entorno,
      rutaGit: await this.rutaGit(),
      existe: this.existeRuta,
      lanzar: this.lanzarSeparado,
      lanzarGui: this.lanzarGui,
    });
  }

  async terminalesInstaladas(): Promise<TerminalDisponible[]> {
    return terminalesWindows(this.entorno, this.existeRuta, await this.rutaGit());
  }

  /** Lo último leído del registro (lo mira cada menú de «Abrir en» y cada botón de editor). */
  private programasReg: { valor: Promise<Record<string, string>[]>; leido: number } | null = null;

  async programasInstalados(antiguedadMs = 60_000): Promise<Record<string, string>[]> {
    if (!this.programasReg || Date.now() - this.programasReg.leido > antiguedadMs) {
      const valor = programasRegistrados(
        this.entorno,
        async (archivo, args, plazoMs) =>
          (await this.ejecutar(archivo, args, { timeoutMs: plazoMs })).stdout,
      ).catch(() => []);
      this.programasReg = { valor, leido: Date.now() };
    }
    return this.programasReg.valor;
  }

  async editoresInstalados(): Promise<EditorDisponible[]> {
    const conocidos = editoresWindows(this.entorno, { existe: this.existeRuta });
    // Lo que las rutas conocidas no ven (otra unidad, otra carpeta, un derivado de VS Code): el
    // registro, solo lectura. Si falla, queda lo conocido.
    // Lo recordado un minuto se comprueba: un editor desinstalado entretanto no se ofrece.
    const delRegistro = editoresDeBloques(await this.programasInstalados(), this.existeRuta);
    const ids = new Set(conocidos.map((e) => e.id));
    const orden = Object.keys(NOMBRES_EDITOR);
    return [...conocidos, ...delRegistro.filter((e) => !ids.has(e.id))].sort(
      (a, b) => orden.indexOf(a.id) - orden.indexOf(b.id),
    );
  }

  /** Fuera de Windows (solo en pruebas) no hay PowerShell: ninguno. */
  lanzadorOculto(carpetaTmp: string): LanzadorOculto | null {
    if (sistemaActual() !== 'win32') return null;
    return crearLanzadorOculto({
      procesoVivo: (pid) => this.procesoVivo(pid),
      matarArbol: (pid) => this.matarArbol(pid),
      carpetaTmp,
    });
  }

  async descendientes(pids: number[]): Promise<Map<number, number[]>> {
    const tabla = await new ProcesosWindows(this.ejecutar, this.entorno).tabla();
    if (!tabla) throw new Error('No se pudo leer la tabla de procesos.');
    return descendientesEnTabla(tabla, pids);
  }

  async rangosReservados(protocolo: 'tcp'): Promise<RangoPuertos[]> {
    const r = await this.ejecutar(
      rutaSistema32(this.entorno, 'netsh.exe'),
      ['interface', 'ipv4', 'show', 'excludedportrange', `protocol=${protocolo}`],
      { timeoutMs: 15000 },
    );
    if (r.codigo !== 0) throw new Error(`netsh falló: ${r.stderr.trim() || r.codigo}`);
    return interpretarRangosReservados(r.stdout);
  }

  async serviciosSistema(nombres: string[]): Promise<ServicioSistema[]> {
    for (const n of nombres) {
      if (!NOMBRE_SERVICIO.test(n)) throw new Error(`Nombre de servicio no válido: ${n}`);
    }
    if (nombres.length === 0) return [];
    const r = await this.ejecutar(
      rutaPowerShell(this.entorno),
      codificarPowerShell(scriptServicios(nombres)),
      {
        timeoutMs: 20000,
      },
    );
    return interpretarServiciosSistema(r.stdout, nombres);
  }

  async limpiarEntradaRustup(carpetaDatos: string): Promise<'ausente' | 'quitada' | 'ajena'> {
    const clave = `HKCU:\\${CLAVE_DESINSTALAR_RUSTUP}`;
    const leer = await this.ejecutar(
      rutaPowerShell(this.entorno),
      codificarPowerShell(
        [
          "$ErrorActionPreference = 'SilentlyContinue'",
          `$k = ${literal(clave)}`,
          "if (-not (Test-Path -LiteralPath $k)) { [Console]::Out.Write('AUSENTE'); exit 0 }",
          "[Console]::Out.Write('U:' + [string](Get-ItemProperty -LiteralPath $k).UninstallString)",
        ].join('\n'),
      ),
      { timeoutMs: 15000 },
    );
    const salida = leer.stdout.trim();
    if (leer.codigo !== 0 || salida === 'AUSENTE') return 'ausente';
    if (!salida.startsWith('U:') || !desinstalarEnCarpeta(salida.slice(2), carpetaDatos)) {
      return 'ajena';
    }
    // Solo se borra la clave de Rustup cuyo desinstalador está en nuestra carpeta de datos.
    await this.ejecutar(
      rutaPowerShell(this.entorno),
      codificarPowerShell(
        `Remove-Item -LiteralPath ${literal(clave)} -Recurse -Force -ErrorAction SilentlyContinue`,
      ),
      { timeoutMs: 15000 },
    );
    return 'quitada';
  }

  async enlazadorMsvc(): Promise<boolean> {
    const exe = rutaVswhere(this.entorno['ProgramFiles(x86)']);
    if (!this.existeRuta(exe)) return false;
    try {
      const r = await this.ejecutar(
        exe,
        [
          '-latest',
          '-products',
          '*',
          '-requires',
          'Microsoft.VisualStudio.Component.VC.Tools.x86.x64',
          '-property',
          'installationPath',
        ],
        { timeoutMs: 15000 },
      );
      return r.codigo === 0 && r.stdout.trim() !== '';
    } catch {
      return false;
    }
  }

  async entornoVirtualizado(carpetaDatos: string): Promise<EntornoVirtualizado> {
    // `process.windowsStore` lo pone Electron cuando el proceso tiene identidad de paquete.
    const paquete = (process as { windowsStore?: boolean }).windowsStore === true ? 'MSIX' : null;
    return detectarVirtualizacion(
      {
        identidadPaquete: () => paquete,
        carpetaLocal: () =>
          this.entorno.LOCALAPPDATA || path.win32.join(this.carpetaInicio(), 'AppData', 'Local'),
        listar: async (dir) => {
          try {
            return (await readdir(dir, { withFileTypes: true }))
              .filter((e) => e.isDirectory())
              .map((e) => e.name);
          } catch {
            return [];
          }
        },
        existe: async (ruta) => (await stat(ruta).catch(() => null))?.isDirectory() === true,
      },
      carpetaDatos,
    );
  }

  async vcRedistInstalado(): Promise<boolean> {
    const r = await this.ejecutar(
      rutaPowerShell(this.entorno),
      codificarPowerShell(SCRIPT_VCREDIST),
      {
        timeoutMs: 15000,
      },
    );
    // No poder mirar no es «no está»: el Doctor lo dice como revisión sin hacer, no como un fallo.
    if (r.codigo !== 0) throw new Error('No se pudo leer si Visual C++ está instalado.');
    return r.stdout.trim() === '1';
  }

  /**
   * Corre `fn` cuando terminó la elevación anterior. Si mientras esperaba se cerró la app
   * (`cancelarEscriturasAdmin`), no abre ningún UAC.
   */
  private enCola(
    fn: () => Promise<ResultadoEscritura>,
    vencimientoUnixMs?: number,
  ): Promise<ResultadoEscritura> {
    const generacion = this.generacion;
    const correr = (): Promise<ResultadoEscritura> =>
      generacion === this.generacion &&
      (vencimientoUnixMs === undefined || Date.now() < vencimientoUnixMs)
        ? fn()
        : Promise.resolve({ ok: false, motivo: 'tiempo' });
    const p = this.colaElevacion.then(correr, correr);
    this.colaElevacion = p.catch(() => undefined);
    return p;
  }

  /** `enCola`, con la ventana propia que anuncia el permiso antes de la del sistema. */
  private enColaConPermiso(
    motivo: MotivoPermiso,
    fn: () => Promise<ResultadoEscritura>,
  ): Promise<ResultadoEscritura> {
    return this.enCola(async () => {
      const generacion = this.generacion;
      if (!(await permisoAceptado(motivo))) return { ok: false, motivo: 'cancelado' };
      if (generacion !== this.generacion) return { ok: false, motivo: 'tiempo' };
      return fn();
    });
  }

  /**
   * Corre `interno` en una PowerShell elevada (UAC) y espera su código. Se corta al cerrar la app
   * (`cancelarEscriturasAdmin`) o al vencer `tiempoLimiteMs`.
   */
  private elevar(
    interno: string,
    tiempoLimiteMs = 120_000,
    motivo: MotivoPermiso = 'general',
  ): Promise<ResultadoEscritura> {
    return this.enColaConPermiso(motivo, () => this.elevarAhora(interno, tiempoLimiteMs));
  }

  private async elevarAhora(interno: string, tiempoLimiteMs: number): Promise<ResultadoEscritura> {
    const ctl = new AbortController();
    this.elevaciones.add(ctl);
    try {
      // El PowerShell exterior (sin elevar) también por su ruta absoluta de System32.
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        ['-NoProfile', '-Command', scriptElevar(codificarComando(interno))],
        { timeoutMs: tiempoLimiteMs, senal: ctl.signal },
      );
      if (r.codigo === 0) return { ok: true };
      // El lanzador ya no existía al aceptarse el permiso (F7): la app había dejado de esperar.
      if (r.codigo === SALIDA_COPIA.huerfano) return { ok: false, motivo: 'tiempo' };
      if (r.codigo === SALIDA_COPIA.cancelado || /cancel/i.test(r.stderr)) {
        return { ok: false, motivo: 'cancelado' };
      }
      if (ctl.signal.aborted) return { ok: false, motivo: 'tiempo' };
      const propio = MOTIVO_SALIDA_SERVICIO[r.codigo];
      if (propio) return propio;
      const fin = DETALLE_SALIDA_FINALIZAR[r.codigo];
      if (fin) return { ok: false, motivo: 'error', detalle: fin };
      return { ok: false, motivo: 'error', detalle: `código ${r.codigo}` };
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    } finally {
      this.elevaciones.delete(ctl);
    }
  }

  async detenerServicioSistema(nombre: string): Promise<ResultadoEscritura> {
    if (!NOMBRE_SERVICIO.test(nombre)) throw new Error(`Nombre de servicio no válido: ${nombre}`);
    // Solo .NET (sin Stop-Service, que vive en un módulo); espera STOPPED con plazo.
    const estado = '[ServiceProcess.ServiceControllerStatus]::Stopped';
    return this.elevar(
      [
        "$ErrorActionPreference = 'Stop'",
        "$null = [Reflection.Assembly]::LoadWithPartialName('System.ServiceProcess')",
        'try {',
        `  $s = [ServiceProcess.ServiceController]::new(${literal(nombre)})`,
        // Stop() también detiene los dependientes en marcha: si los hay, no se toca nada (igual
        // que `Stop-Service` sin -Force, el comando manual que se muestra).
        `  if (@($s.DependentServices | Where-Object { $_.Status -ne ${estado} }).Count -gt 0) { exit ${SALIDA_SERVICIO.dependientes} }`,
        `  if ($s.Status -ne ${estado}) { $s.Stop() }`,
        `  $s.WaitForStatus(${estado}, [TimeSpan]::FromSeconds(60))`,
        `} catch [System.ServiceProcess.TimeoutException] { exit ${SALIDA_SERVICIO.plazo} } catch { exit ${SALIDA_SERVICIO.fallo} }`,
        'exit 0',
      ].join('\n'),
      180_000,
      'servicio',
    );
  }

  async quitarSoloLecturaHosts(): Promise<ResultadoEscritura> {
    return this.elevar(
      [
        "$ErrorActionPreference = 'Stop'",
        "$d = [IO.Path]::Combine([Environment]::SystemDirectory, 'drivers', 'etc', 'hosts')",
        '[IO.File]::SetAttributes($d, ([IO.File]::GetAttributes($d) -band -bnot [IO.FileAttributes]::ReadOnly))',
        'exit 0',
      ].join('\n'),
      120_000,
      'hosts',
    );
  }

  /**
   * Corre pasos elevados (UAC, UN solo permiso). El script comprueba el plazo al empezar, corre
   * cada programa desde `System32` y sale con `60 + paso` si uno falla: de ahí sale el registro de
   * qué se ejecutó. Si el proceso se corta a medias (plazo o cierre de la app), el registro dice
   * `desconocido` en vez de afirmar algo.
   */
  private async elevarPasos(
    pasos: PasoElevado[],
    plazo: number,
    regops: readonly OpHklm[] = [],
  ): Promise<ResultadoPasosElevados> {
    scriptPasos(pasos, null, regops); // valida antes de pedir nada
    let empezo = 0;
    const r = await this.enColaConPermiso('sistema', () => {
      empezo = Date.now();
      return this.elevarAhora(scriptPasos(pasos, empezo + 120_000, regops), plazo);
    });
    const con = (resultado: ResultadoEscritura, e: EstadoPasos): ResultadoPasosElevados => ({
      resultado,
      pasos: registroDePasos(pasos, e),
    });
    if (r.ok) return con(r, { tipo: 'ok' });
    if (r.motivo === 'cancelado') return con(r, { tipo: 'nada' });
    if (r.motivo === 'tiempo')
      return con(r, empezo === 0 ? { tipo: 'nada' } : { tipo: 'incierto' });
    const salida = /^código (\d+)$/.exec(r.detalle ?? '')?.[1];
    const n = salida === undefined ? NaN : Number(salida);
    if (n === SALIDA_COPIA.vencido) return con({ ok: false, motivo: 'tiempo' }, { tipo: 'nada' });
    if (n >= BASE_SALIDA_PASO && n < BASE_SALIDA_PASO + pasos.length) {
      const indice = n - BASE_SALIDA_PASO;
      return con(
        { ok: false, motivo: 'error', detalle: `paso ${indice + 1}` },
        { tipo: 'fallo', indice },
      );
    }
    return con(r, { tipo: 'incierto' });
  }

  /** `wsl.exe --install` elevado (un UAC). `distro`: de la lista cerrada, o null para solo el motor. */
  async instalarWsl(distro: string | null): Promise<ResultadoPasosElevados> {
    return this.elevarPasos(pasosInstalarWsl(distro), 30 * 60_000);
  }

  /** Home a Pro con la clave genérica pública (ver `edicionProWin.ts`); un UAC. */
  async cambiarEdicionAPro(): Promise<ResultadoPasosElevados> {
    return this.elevarPasos(pasosHomeAPro(), 20 * 60_000);
  }

  /** Punto de restauración con `Checkpoint-Computer`, elevado (un UAC). */
  async crearPuntoRestauracion(descripcion?: string): Promise<ResultadoEscritura> {
    const r = await this.enColaConPermiso('sistema', () =>
      this.elevarAhora(scriptPuntoRestauracion(descripcion), 5 * 60_000),
    );
    if (r.ok || r.motivo !== 'error') return r;
    const codigo = /^código (\d+)$/.exec(r.detalle ?? '')?.[1];
    const detalle = codigo === undefined ? null : detalleSalidaPunto(Number(codigo));
    return detalle ? { ok: false, motivo: 'error', detalle } : r;
  }

  /** `shutdown.exe /r /t 60` de System32: reinicia en 60 s y se puede cancelar. Sin elevar. */
  async programarReinicio(): Promise<ResultadoEscritura> {
    return this.shutdown(['/r', '/t', '60']);
  }

  /** `shutdown.exe /a`: cancela el reinicio programado. */
  async cancelarReinicio(): Promise<ResultadoEscritura> {
    return this.shutdown(['/a']);
  }

  private async shutdown(args: string[]): Promise<ResultadoEscritura> {
    try {
      const r = await this.ejecutar(rutaSistema32(this.entorno, 'shutdown.exe'), args, {
        timeoutMs: 15_000,
      });
      return r.codigo === 0
        ? { ok: true }
        : { ok: false, motivo: 'error', detalle: `código ${r.codigo}` };
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    }
  }

  /**
   * Instala un MSI ya verificado con `msiexec` ELEVADO (un UAC). El script vuelve a comprobar la
   * huella con el archivo bloqueado contra escritura (ver `msiElevadoWin.ts`). SOLO tras la
   * confirmación de la persona.
   */
  async instalarMsiElevado(ruta: string, sha256: string): Promise<ResultadoEscritura> {
    validarMsi(ruta, sha256);
    return this.enColaConPermiso('sistema', () =>
      this.elevarAhora(scriptInstalarMsi(ruta, sha256, Date.now() + 120_000), 30 * 60_000),
    );
  }

  async wireguardActivar(conf: string): Promise<ResultadoEscritura> {
    validarRutaConf(conf);
    return this.enColaConPermiso('sistema', () =>
      this.elevarAhora(scriptActivarTunel(conf, Date.now() + 120_000), 30 * 60_000),
    );
  }

  async wireguardDesactivar(nombre: string): Promise<ResultadoEscritura> {
    validarNombreTunelWin(nombre);
    return this.enColaConPermiso('sistema', () =>
      this.elevarAhora(scriptDesactivarTunel(nombre, Date.now() + 120_000), 30 * 60_000),
    );
  }

  async wireguardEstado(nombre: string): Promise<'activo' | 'inactivo' | 'ausente'> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(scriptEstadoTunel(nombre)),
        { timeoutMs: 15_000 },
      );
      if (r.codigo !== 0) return 'ausente';
      return interpretarEstadoTunel(r.stdout);
    } catch {
      return 'ausente';
    }
  }

  async wireguardInstalar(ruta: string, sha256: string, log: string): Promise<ResultadoEscritura> {
    validarInstaladorWg(ruta, sha256, log);
    return this.enColaConPermiso('sistema', () =>
      this.elevarAhora(
        scriptInstalarWireguard(ruta, sha256, log, Date.now() + 120_000),
        30 * 60_000,
      ),
    );
  }

  async wireguardVerificarFirmaInstalador(ruta: string): Promise<boolean> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(scriptVerificarFirmaInstalador(ruta)),
        { timeoutMs: 30_000 },
      );
      return r.codigo === 0 && r.stdout.trim() === 'valida';
    } catch {
      return false;
    }
  }

  async wireguardProgramaInstalado(): Promise<boolean> {
    const exe = path.win32.join(
      this.entorno.ProgramFiles || 'C:\\Program Files',
      'WireGuard',
      'wireguard.exe',
    );
    return this.existeRuta(exe);
  }

  async instalarVcRedist(): Promise<ResultadoEscritura> {
    // El alias de App Installer en WindowsApps; nunca el PATH ni el nombre a secas.
    const winget = rutaWinget(this.entorno, this.existeRuta);
    if (!winget) {
      return { ok: false, motivo: 'error', detalle: 'winget no está disponible en este equipo' };
    }
    try {
      // El instalador de Microsoft pide su propio permiso de administrador.
      const r = await this.ejecutar(winget, [...ARGS_WINGET_VCREDIST], { timeoutMs: 15 * 60_000 });
      if (r.codigo === 0 || (await this.vcRedistInstalado().catch(() => false)))
        return { ok: true };
      return { ok: false, motivo: 'error', detalle: `winget terminó con el código ${r.codigo}` };
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    }
  }

  async antivirus(carpeta: string): Promise<EstadoAntivirus | null> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_ANTIVIRUS),
        {
          timeoutMs: 20_000,
        },
      );
      if (r.codigo !== 0) return null;
      return interpretarAntivirus(r.stdout, carpeta);
    } catch {
      return null;
    }
  }

  /**
   * `icacls` de System32 (nunca uno del PATH): quita los permisos heredados y deja solo al
   * usuario actual con control total. Lo usa el archivo del token de la captura de dumps.
   */
  async restringirAlUsuario(ruta: string, o: { carpeta?: boolean } = {}): Promise<boolean> {
    // Por SID (no por USERNAME/USERDOMAIN, que vienen del entorno) y con whoami e icacls de la
    // carpeta del sistema validada (una SystemRoot rara no elige qué ejecutable corre).
    const sistema32 = path.win32.join(raizSistema(this.entorno), 'System32');
    try {
      const sid = await this.sidUsuario();
      if (!sid) return false;
      const r = await this.ejecutar(
        path.win32.join(sistema32, 'icacls.exe'),
        [ruta, '/inheritance:r', '/grant:r', `*${sid}:${o.carpeta ? '(OI)(CI)' : ''}(F)`],
        { timeoutMs: 15_000 },
      );
      return r.codigo === 0;
    } catch {
      this.sidLeido = null;
      return false;
    }
  }

  /** Dueño de la ruta (SID) contra el SID del usuario actual, en un solo PowerShell. */
  async duenoEsUsuario(ruta: string): Promise<boolean> {
    const script = scriptDuenoDeRuta(ruta);
    try {
      const r = await this.ejecutar(rutaPowerShell(this.entorno), codificarPowerShell(script), {
        timeoutMs: 20_000,
      });
      return r.codigo === 0 && r.stdout.trim() === 'SI';
    } catch {
      return false;
    }
  }

  comandoManual(c: ComandoManual): string {
    switch (c.tipo) {
      case 'liberar-rangos':
        // Reiniciar WinNAT reparte de nuevo los rangos reservados de Hyper-V/WSL/Docker.
        return 'net stop winnat; net start winnat';
      case 'exclusion-antivirus':
        return `Add-MpPreference -ExclusionPath ${literal(c.carpeta)}`;
      case 'quitar-solo-lectura-hosts':
        return "attrib -R ([IO.Path]::Combine([Environment]::SystemDirectory, 'drivers', 'etc', 'hosts'))";
      case 'detener-servicio':
        if (!NOMBRE_SERVICIO.test(c.nombre)) {
          throw new Error(`Nombre de servicio no válido: ${c.nombre}`);
        }
        return `Stop-Service -Name ${literal(c.nombre)}`;
      case 'instalar-vcredist':
        return 'winget install --id Microsoft.VCRedist.2015+.x64 --exact --source winget';
      case 'instalar-build-tools':
        return 'winget install --id Microsoft.VisualStudio.2022.BuildTools --exact --source winget --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"';
      case 'regla-firewall-lan': {
        if (!Number.isInteger(c.puerto) || c.puerto < 1 || c.puerto > 65535) {
          throw new Error(`Puerto no válido: ${c.puerto}`);
        }
        const nombre = `WolfCore Dev red local ${c.puerto}`;
        // Solo la subred local y solo redes privadas (la de casa u oficina), nunca públicas. Si ya
        // hay una regla con ese nombre se reemplaza (no se acumulan).
        return [
          `Remove-NetFirewallRule -DisplayName ${literal(nombre)} -ErrorAction SilentlyContinue`,
          `New-NetFirewallRule -DisplayName ${literal(nombre)} -Direction Inbound -Protocol TCP -LocalPort ${c.puerto} -Action Allow -Profile Private -RemoteAddress LocalSubnet${c.programa ? ` -Program ${literal(c.programa)}` : ''}`,
        ].join('; ');
      }
      case 'quitar-reglas-firewall':
        return c.nombres
          .filter((n) => NOMBRE_REGLA_LISTA.test(n))
          .map((n) => `Remove-NetFirewallRule -Name ${literal(n)}`)
          .join('; ');
    }
  }

  async perfilRedDe(ip: string): Promise<PerfilRed | null> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(scriptPerfilRed(ip)),
        {
          timeoutMs: 15_000,
        },
      );
      return r.codigo === 0 ? interpretarPerfilRed(r.stdout) : null;
    } catch {
      return null;
    }
  }

  /** LibreOffice ya instalado en Program Files (solo comprueba que soffice exista). */
  async libreOffice(): Promise<string | null> {
    const bases = [
      this.entorno.ProgramFiles,
      this.entorno.ProgramW6432,
      this.entorno['ProgramFiles(x86)'],
    ].filter((d): d is string => typeof d === 'string' && d !== '');
    for (const b of bases) {
      const ruta = path.win32.join(b, 'LibreOffice', 'program', 'soffice.exe');
      if (this.existeRuta(ruta)) return ruta;
    }
    return null;
  }

  /** Windows no pide permiso para capturar la pantalla (`desktopCapturer` basta). */
  async capturaDisponible(): Promise<EstadoCaptura> {
    return { disponible: true, permiso: 'no_aplica' };
  }

  private procesosUsuario(): ProcesosUsuarioWindows {
    return new ProcesosUsuarioWindows(this.ejecutar, this.entorno);
  }

  /** Procesos del usuario y la sesión actuales (solo lee; sin servicios de Windows). */
  procesosDelUsuario(): Promise<ProcesoUsuario[]> {
    return this.procesosUsuario().listar();
  }

  /** Hora de inicio de un PID (consulta puntual) o null si no existe. */
  inicioDeProceso(pid: number): Promise<string | null> {
    return this.procesosUsuario().inicioDe(pid);
  }

  /** `inicio` es `ToFileTimeUtc` (intervalos de 100 ns desde 1601): se pasa a milisegundos de 1970. */
  inicioAnteriorA(inicio: string, instanteMs: number): boolean {
    if (!/^\d{1,19}$/.test(inicio)) return false;
    const ms = Number(BigInt(inicio) / 10_000n) - 11_644_473_600_000;
    return Number.isFinite(ms) && ms < instanteMs;
  }

  /** Conexiones TCP en curso (para no detener un servicio que se está usando). */
  conexionesActivas(): Promise<ConexionActiva[]> {
    return this.procesosUsuario().conexiones();
  }

  /** Memoria física (CIM, sin elevar); null si no se pudo medir. */
  async memoriaDelSistema(): Promise<MemoriaSistema | null> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_MEMORIA_SISTEMA),
        { timeoutMs: 20_000 },
      );
      return r.codigo === 0 ? interpretarMemoriaSistema(r.stdout) : null;
    } catch {
      return null;
    }
  }

  /** `EmptyWorkingSet` por PID, sin elevar y sin terminar nada (ver `memoriaWin.ts`). */
  async vaciarWorkingSets(objetivos: ObjetivoVaciado[]): Promise<ResultadoVaciadoProceso[]> {
    if (objetivos.length === 0) return [];
    const r = await this.ejecutar(
      rutaPowerShell(this.entorno),
      codificarPowerShell(scriptVaciarWorkingSets(objetivos)),
      { timeoutMs: 120_000 },
    );
    const hechos = interpretarVaciado(r.stdout, objetivos);
    // Si PowerShell se cortó (plazo de Node) o falló a medias, lo que ya imprimió es lo hecho: se
    // devuelve eso y el resto queda sin contar. Solo si no hizo nada se avisa del fallo.
    if (r.codigo !== 0 && hechos.length === 0) {
      throw new ErrorWolf('memoria.no_disponible', 'No se pudo vaciar la memoria de los procesos.');
    }
    return hechos;
  }

  /** ¿Juego o pantalla completa? (`SHQueryUserNotificationState`, sin elevar); null si no se pudo leer. */
  async estadoPantalla(): Promise<EstadoPantalla | null> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_ESTADO_PANTALLA),
        { timeoutMs: 20_000 },
      );
      return r.codigo === 0 ? interpretarEstadoPantalla(r.stdout) : null;
    } catch {
      return null;
    }
  }

  /** Vacía la lista de espera y la caché de archivos con UAC (cola de elevaciones, plazo, sin salida). */
  async purgarListaEspera(): Promise<ResultadoPurga> {
    const r = await this.elevar(scriptPurgarListaEspera(), 150_000, 'memoria');
    if (r.ok || r.motivo !== 'error') return r;
    const salida = /^código (\d+)$/.exec(r.detalle ?? '')?.[1];
    if (salida === String(SALIDA_PURGA.privilegio)) {
      return {
        ok: false,
        motivo: 'denegado',
        detalle: 'Windows no concedió el privilegio necesario',
      };
    }
    if (salida === String(SALIDA_PURGA.listaEspera)) {
      return { ok: false, motivo: 'error', detalle: 'Windows no vació la lista de espera' };
    }
    if (salida === String(SALIDA_PURGA.cacheArchivos)) {
      // La lista de espera sí se vació: es un estado propio, no un fallo de todo.
      return {
        ok: false,
        motivo: 'sin-cache',
        detalle: 'la lista de espera se vació, pero no la caché de archivos',
      };
    }
    return r;
  }

  identidadActual(): Promise<IdentidadUsuario> {
    return this.procesosUsuario().identidad();
  }

  rutasProtegidas(): string[] {
    return this.procesosUsuario().rutasProtegidas();
  }

  // ---- Limpieza de disco (D37) ----

  private enviarAPapelera: ((ruta: string) => Promise<void>) | null = null;
  private readonly anclasInyectadas: (() => Promise<AnclasLimpieza | null>) | null;
  private readonly tipoUnidadInyectado: ((letra: string) => Promise<number | null>) | null;
  /** Anclas leídas una vez por sesión (si la lectura falla, se reintenta la próxima vez). */
  private anclasLeidas: Promise<AnclasLimpieza | null> | null = null;
  /** Tipo de cada unidad, leído una vez. */
  private readonly tiposUnidad = new Map<string, Promise<number | null>>();

  async rutasLimpieza(carpetaDatos: string): Promise<RutasCategoriaLimpieza[]> {
    return rutasLimpiezaWindows(this.entorno, carpetaDatos, lecturaReal, await this.anclas());
  }

  /** Perfil del token y carpetas de `GetFolderPath`; nunca de las variables de entorno. */
  private anclas(): Promise<AnclasLimpieza | null> {
    if (this.anclasInyectadas) return this.anclasInyectadas();
    this.anclasLeidas ??= (async () => {
      try {
        const perfil = userInfo().homedir;
        const r = await this.ejecutar(
          rutaPowerShell(this.entorno),
          codificarPowerShell(SCRIPT_ANCLAS_LIMPIEZA),
          { timeoutMs: 30_000 },
        );
        return r.codigo === 0 ? interpretarAnclas(r.stdout, perfil) : null;
      } catch {
        return null;
      }
    })();
    const p = this.anclasLeidas;
    void p.then((a) => {
      if (a === null && this.anclasLeidas === p) this.anclasLeidas = null;
    });
    return p;
  }

  /** DriveType de la unidad (3 = disco fijo local); null si no se puede saber. */
  private tipoUnidad(letra: string): Promise<number | null> {
    if (this.tipoUnidadInyectado) return this.tipoUnidadInyectado(letra);
    let p = this.tiposUnidad.get(letra);
    if (!p) {
      p = (async () => {
        try {
          const r = await this.ejecutar(
            rutaPowerShell(this.entorno),
            codificarPowerShell(scriptTipoUnidad(letra)),
            { timeoutMs: 20_000 },
          );
          const n = Number.parseInt(r.stdout.trim(), 10);
          return r.codigo === 0 && Number.isInteger(n) ? n : null;
        } catch {
          return null;
        }
      })();
      this.tiposUnidad.set(letra, p);
    }
    return p;
  }

  /**
   * Navegadores abiertos según los nombres de TODOS los procesos (`tasklist` de System32); si no se
   * lee, falla. Antes se usaba la tabla de procesos del usuario (PowerShell con dueño, memoria y
   * ventanas de cada proceso), que tarda 3-5 s; aquí solo hacen falta los nombres. Mirar todas las
   * sesiones es más prudente: un navegador de otra sesión también cuenta como abierto.
   */
  async navegadoresAbiertos(): Promise<NavegadorLimpieza[]> {
    const r = await this.ejecutar(
      rutaSistema32(this.entorno, 'tasklist.exe'),
      ['/FO', 'CSV', '/NH'],
      {
        timeoutMs: 15_000,
      },
    );
    const nombres = [...interpretarTasklistTodos(r.stdout).values()];
    // Sin código 0 o sin ningún proceso leído no se sabe: se falla (y la caché se trata como abierta).
    if (r.codigo !== 0 || nombres.length === 0) {
      throw new ErrorWolf('memoria.no_disponible', 'No se pudieron leer los procesos.');
    }
    return navegadoresDeProcesos(nombres);
  }

  /** WSL: lista de distribuciones (solo lectura, `wsl.exe` de System32). */
  wslDistribuciones(): Promise<ResultadoWsl> {
    return listarWsl(this.entorno, this.existeRuta, this.ejecutarWsl);
  }

  /** WSL guiado (G3s): estado y requisitos, todo de solo lectura y sin administrador. */
  wslDiagnostico(): Promise<DiagnosticoWsl> {
    return diagnosticarWsl({
      entorno: this.entorno,
      existe: this.existeRuta,
      ejecutar: this.ejecutarWsl,
      leer: async () => {
        const r = await this.ejecutar(
          rutaPowerShell(this.entorno),
          codificarPowerShell(SCRIPT_REQUISITOS_WSL),
          { timeoutMs: 30_000 },
        );
        if (r.codigo !== 0) throw new Error('no se pudieron leer los requisitos');
        return r.stdout;
      },
    });
  }

  /**
   * «Características de Windows»: OptionalFeatures.exe pide administrador en su manifiesto, así
   * que no se lanza directo (EACCES) sino con el Explorador, que deja a Windows pedir el permiso.
   * Si no se puede, Configuración › Características opcionales y, al final, el Panel de control.
   */
  async abrirCaracteristicasWindows(): Promise<boolean> {
    for (const o of ordenesCaracteristicas(this.entorno, this.arquitectura, this.existeRuta)) {
      try {
        await this.lanzarGui(o.cmd, o.args, { cwd: raizSistema(this.entorno), env: this.entorno });
        return true;
      } catch {
        // Se prueba la siguiente vía.
      }
    }
    return false;
  }

  wslDistribucionesEnLinea(): Promise<DistroWslInstalable[]> {
    return distrosEnLinea({
      entorno: this.entorno,
      existe: this.existeRuta,
      ejecutar: this.ejecutarWsl,
    });
  }

  /** Edición de Windows (solo lectura de `EditionID`, sin administrador). */
  edicionWindows(): Promise<EdicionWindows | null> {
    // Con el ejecutor de la plataforma (las pruebas lo sustituyen); cada llamada lee de nuevo
    // (nada en caché: tras cambiar de Home a Pro se ve la edición nueva).
    return leerEdicionWindows(this.entorno, async (archivo, args) => {
      const r = await this.ejecutar(archivo, args, { timeoutMs: 8000 });
      if (r.codigo !== 0) throw new Error(`código ${r.codigo}`);
      return r.stdout;
    });
  }

  /** Protección del sistema, solo lectura (registro, sin administrador). */
  proteccionSistema(): Promise<ProteccionSistema> {
    return leerProteccionSistema(this.entorno, async (archivo, args) => {
      const r = await this.ejecutar(archivo, args, { timeoutMs: 8000 });
      if (r.codigo !== 0) throw new Error(`código ${r.codigo}`);
      return r.stdout;
    });
  }

  /**
   * Abre «Propiedades del sistema › Protección del sistema» (`SystemPropertiesProtection.exe`
   * de System32, ruta absoluta, sin argumentos y sin elevar; el programa pide el permiso solo si
   * la persona pulsa Configurar). false si no existe o no se pudo lanzar.
   */
  async abrirProteccionSistema(): Promise<boolean> {
    const ruta = rutaProteccionSistema(this.entorno);
    if (!this.existeRuta(ruta)) return false;
    try {
      await this.lanzarGui(ruta, [], { cwd: raizSistema(this.entorno), env: this.entorno });
      return true;
    } catch {
      return false;
    }
  }

  /** La característica de Windows Sandbox se activó en esta sesión (falta reiniciar). */
  private sandboxActivadoEnSesion = false;

  /**
   * Windows Sandbox (G5c): si existe el ejecutable, disponible. Si no, la edición (`EditionID`) y
   * los requisitos (característica, virtualización), todo de solo lectura y sin administrador.
   * Nada se guarda: cada consulta lee el estado actual (tras cambiar de edición o reiniciar).
   */
  async windowsSandbox(): Promise<DisponibilidadSandbox> {
    if (this.existeRuta(rutaWindowsSandbox(this.entorno))) return disponibilidadSandbox(true, null);
    const [edicion, requisitos] = await Promise.all([
      this.edicionWindows().catch(() => null),
      this.ejecutar(rutaPowerShell(this.entorno), codificarPowerShell(SCRIPT_REQUISITOS_SANDBOX), {
        timeoutMs: 30_000,
      })
        .then((r) => (r.codigo === 0 ? interpretarRequisitosSandbox(r.stdout) : null))
        .catch(() => null),
    ]);
    return disponibilidadSandbox(false, edicion, requisitos, this.sandboxActivadoEnSesion);
  }

  /** `dism.exe /Online /Enable-Feature` elevado (un UAC), sin reiniciar. */
  async activarWindowsSandbox(): Promise<ResultadoPasosElevados> {
    const r = await this.elevarPasos(pasosActivarSandbox(), 20 * 60_000);
    if (r.resultado.ok) this.sandboxActivadoEnSesion = true;
    return r;
  }

  /** Perfil, carpetas del usuario y del sistema que el Sandbox nunca mapea (B2). */
  carpetasVetadasSandbox(): CarpetasVetadasSandbox {
    return carpetasVetadasWindows(this.entorno, this.rutasProtegidas());
  }

  /** `System32\OpenSSH\ssh-keygen.exe` por ruta absoluta, o null si Windows no lo trae. */
  generadorClavesSsh(): string | null {
    const ruta = rutaSistema32(this.entorno, 'OpenSSH', 'ssh-keygen.exe');
    return this.existeRuta(ruta) ? ruta : null;
  }

  /** csc.exe del .NET Framework 4 bajo la carpeta de Windows (64 bits primero). */
  compiladorCsharp(): string | null {
    const raiz = raizSistema(this.entorno);
    for (const marco of ['Framework64', 'Framework']) {
      const ruta = path.win32.join(raiz, 'Microsoft.NET', marco, 'v4.0.30319', 'csc.exe');
      if (this.existeRuta(ruta)) return ruta;
    }
    return null;
  }

  /** Microsoft Defender (`MpCmdRun`) por ruta absoluta; si no está, no hay nada que instalar. */
  escanerLocal(): EscanerLocal {
    const ruta = rutaDefender(this.entorno, this.existeRuta, this.listarCarpeta);
    return ruta
      ? { disponible: true, motor: 'defender', ejecutable: ruta }
      : { disponible: false, motor: 'defender', instalar: [] };
  }

  /** Defender revisa UN archivo sin reparar nada; sin shell, sin elevar y con plazo. */
  async escanearConAntivirus(
    archivo: string,
    o: { senal?: AbortSignal } = {},
  ): Promise<SalidaEscanerLocal | null> {
    const e = this.escanerLocal();
    if (!e.disponible) return null;
    const r = await this.ejecutar(e.ejecutable, argsDefender(archivo), {
      timeoutMs: PLAZO_ESCANER_MS,
      ...(o.senal ? { senal: o.senal } : {}),
    });
    return { motor: 'defender', codigo: r.codigo, salida: `${r.stdout}\n${r.stderr}` };
  }

  /** `WindowsSandbox.exe <archivo.wsb>` por ruta absoluta, ventana propia, sin elevar. */
  async abrirWindowsSandbox(archivoWsb: string): Promise<void> {
    const ruta = rutaWindowsSandbox(this.entorno);
    if (!this.existeRuta(ruta)) {
      throw new ErrorWolf('sandbox.no_disponible', 'Windows Sandbox no está disponible.');
    }
    await this.lanzarGui(ruta, [archivoWsb], { cwd: raizSistema(this.entorno), env: this.entorno });
  }

  async unidadesLocales(): Promise<UnidadDisco[]> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_UNIDADES),
        // Con margen: en un equipo recién instalado o cargado (p. ej. con un análisis en marcha)
        // PowerShell tarda en arrancar.
        { timeoutMs: 40_000 },
      );
      return r.codigo === 0 ? interpretarUnidades(r.stdout) : [];
    } catch {
      return [];
    }
  }

  async atributosArchivo(ruta: string): Promise<AtributosArchivo | null> {
    try {
      // `/D` incluye a las carpetas; sin shell: la ruta va como un solo argumento.
      const r = await this.ejecutar(rutaSistema32(this.entorno, 'attrib.exe'), ['/D', ruta], {
        timeoutMs: 10_000,
      });
      return r.codigo === 0 ? interpretarAtributos(r.stdout) : null;
    } catch {
      return null;
    }
  }

  async infoEquipo(): Promise<InfoEquipo> {
    const ps = rutaPowerShell(this.entorno);
    try {
      const [principal, smi] = await Promise.all([
        this.ejecutar(ps, codificarPowerShell(SCRIPT_EQUIPO), { timeoutMs: 25_000 }),
        // nvidia-smi puede tardar o no existir: con su propio plazo, y sin él se sigue igual.
        this.ejecutar(ps, codificarPowerShell(scriptNvidiaSmi(rutasNvidiaSmi(this.entorno))), {
          timeoutMs: 8_000,
        }).then(
          (r): GpuNvidia[] => (r.codigo === 0 ? interpretarNvidiaSmi(r.stdout) : []),
          (): GpuNvidia[] => [],
        ),
      ]);
      return principal.codigo === 0
        ? interpretarEquipo(principal.stdout, smi)
        : equipoDesconocido();
    } catch {
      return equipoDesconocido();
    }
  }

  /** Salud de los discos (D57): solo consulta, sin administrador; `null` si no se pudo leer. */
  async saludDiscos(): Promise<LecturaDiscos | null> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_SALUD_DISCOS),
        { timeoutMs: 40_000 },
      );
      return r.codigo === 0 ? interpretarSaludDiscos(r.stdout) : null;
    } catch {
      return null;
    }
  }

  /** Formato de las unidades (GPT/MBR, NTFS…): solo consulta, sin administrador; `[]` si falla. */
  async formatoUnidades(): Promise<FormatoUnidad[]> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_FORMATO_UNIDADES),
        { timeoutMs: 20_000 },
      );
      return r.codigo === 0 ? interpretarFormatoUnidades(r.stdout) : [];
    } catch {
      return [];
    }
  }

  /** Eventos del disco de los últimos 30 días (registro System), con plazo; `null` si falla. */
  async eventosDisco(): Promise<EventoDisco[] | null> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_EVENTOS_DISCO),
        { timeoutMs: 40_000 },
      );
      return r.codigo === 0
        ? interpretarEventosDisco(r.stdout, undefined, {
            equipo: this.entorno.COMPUTERNAME,
            usuario: this.entorno.USERNAME,
          })
        : null;
    } catch {
      return null;
    }
  }

  /**
   * La lectura de la salud de los discos con permisos de administrador (UAC). SOLO la llama quien
   * ya tiene el clic de la persona (nunca el sondeo en segundo plano). Mismo patrón que los
   * cambios del cortafuegos: cola de elevaciones, el cuerpo va en un temporal con su SHA-256
   * comprobado dentro del comando elevado, ruta absoluta de PowerShell y plazo.
   *
   * El proceso elevado NO escribe en el sistema de archivos: deja el JSON en un valor del registro
   * (`HKLM\SOFTWARE\WolfCoreDev\SaludDiscos`, protegido como el del cortafuegos) con el id de esta
   * petición y su hora. La app, sin elevar, comprueba el dueño y la ACL de la clave, lee el valor
   * y lo acepta solo si el id es el suyo, es reciente, cabe en el tope y cumple el esquema.
   */
  async saludDiscosAdmin(): Promise<ResultadoLecturaAdmin> {
    const plazo = 90_000;
    const id = `${process.pid}-${++this.contador}-${randomUUID().slice(0, 8)}`;
    const cuerpoRuta = path.join(this.carpetaTemporal, `${PREFIJO_TEMPORAL_DISCOS}${id}.txt`);
    const desde = Date.now();
    try {
      const datos = Buffer.from(cuerpoSaludDiscosAdmin(id), 'utf8');
      await this.escribirTemporal(cuerpoRuta, datos);
      const r = await this.enColaConPermiso('general', () =>
        this.elevarAhora(scriptCargador(cuerpoRuta, sha256Hex(datos)), plazo),
      );
      if (!r.ok) {
        const codigo = /^código (\d+)$/.exec(r.detalle ?? '')?.[1];
        if (codigo === String(SALIDA_SALUD_ADMIN.almacenInseguro)) {
          return { ok: false, motivo: 'error', detalle: DETALLE_SALUD_INSEGURA };
        }
        return { ok: false, motivo: r.motivo, ...(r.detalle ? { detalle: r.detalle } : {}) };
      }
      if (this.idsLeidosAdmin.has(id)) {
        return { ok: false, motivo: 'error', detalle: 'la petición ya se usó' };
      }
      const salida = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_LEER_SALUD_ADMIN),
        { timeoutMs: 30_000 },
      );
      if (salida.codigo !== 0) {
        return { ok: false, motivo: 'error', detalle: 'no se pudo leer el registro' };
      }
      const v = interpretarLecturaRegistro(salida.stdout, { id, desde, ahora: Date.now() });
      if (!v.ok) return { ok: false, motivo: 'error', detalle: v.detalle };
      // Un id de un solo uso: aunque el valor siga en el registro, esta petición no se repite.
      this.idsLeidosAdmin.add(id);
      return { ok: true, lectura: v.lectura };
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    } finally {
      await rm(cuerpoRuta, { force: true }).catch(() => undefined);
    }
  }

  async esAdministrador(): Promise<boolean> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_ES_ADMIN),
        { timeoutMs: 20_000 },
      );
      return r.codigo === 0 && r.stdout.trim().toLowerCase() === 'true';
    } catch {
      return false;
    }
  }

  // ---- Mi red (D53) ----

  /** Lee algo de la red con el PowerShell de System32 (ruta absoluta, -EncodedCommand), sin elevar. */
  private async leerRed<T>(
    script: string,
    interpretar: (salida: string) => T | null,
  ): Promise<T | null> {
    try {
      const r = await this.ejecutar(rutaPowerShell(this.entorno), codificarPowerShell(script), {
        // Con el equipo cargado estos cmdlets pasan de 20 s.
        timeoutMs: 60_000,
      });
      return r.codigo === 0 ? interpretar(r.stdout) : null;
    } catch {
      return null;
    }
  }

  carpetasCompartidas(): Promise<CarpetaCompartida[] | null> {
    return this.leerRed(SCRIPT_CARPETAS_COMPARTIDAS, interpretarCarpetasCompartidas);
  }

  adaptadoresRed(): Promise<AdaptadorRed[] | null> {
    return this.leerRed(SCRIPT_ADAPTADORES, interpretarAdaptadores);
  }

  vecinosRed(): Promise<VecinoRed[] | null> {
    return this.leerRed(SCRIPT_VECINOS, interpretarVecinos);
  }

  conexionRed(): Promise<InterfazConexion[] | null> {
    return this.leerRed(SCRIPT_CONEXION, interpretarConexion);
  }

  /**
   * Quita un recurso compartido con elevación (UAC). El nombre se valida aquí también (nunca los
   * que terminan en `$`) y la ruta que vio la persona (el script elevado solo quita la carpeta si
   * sigue siendo esa). El plazo del script elevado se calcula cuando de verdad empieza, tras esperar
   * la cola: si el UAC se contesta pasado el plazo, el script sale sin tocar nada; y si vence el
   * plazo exterior (se corta el proceso), el resultado es `tiempo`.
   */
  async dejarDeCompartir(nombre: string, ruta: string): Promise<ResultadoEscritura> {
    validarNombreRecurso(nombre);
    if (typeof ruta !== 'string' || ruta === '' || ruta.length > 1000 || conControl(ruta)) {
      throw new ErrorWolf(
        'red.carpeta_no_valida',
        'Esa carpeta compartida no se puede quitar desde aquí.',
      );
    }
    const plazo = 90_000;
    const margen = 15_000;
    let empezo = 0;
    const r = await this.enColaConPermiso('general', () => {
      empezo = Date.now();
      return this.elevarAhora(scriptQuitarCarpeta(nombre, ruta, empezo + plazo - margen), plazo);
    });
    if (r.ok || r.motivo !== 'error') return r;
    // El plazo exterior cortó el proceso (sin código propio): es un plazo vencido, no un fallo.
    if (Date.now() - empezo >= plazo) return { ok: false, motivo: 'tiempo' };
    const salida = /^código (\d+)$/.exec(r.detalle ?? '')?.[1];
    // Ya no estaba compartida: el resultado que se quería.
    if (salida === String(SALIDA_QUITAR_CARPETA.noExiste)) return { ok: true };
    if (salida === String(SALIDA_QUITAR_CARPETA.vencido)) return { ok: false, motivo: 'tiempo' };
    if (salida === String(SALIDA_QUITAR_CARPETA.noPermitida)) {
      return { ok: false, motivo: 'denegado', detalle: 'no es una carpeta compartida normal' };
    }
    if (salida === String(SALIDA_QUITAR_CARPETA.cambio)) {
      return { ok: false, motivo: 'error', detalle: 'la carpeta compartida cambió' };
    }
    return r;
  }

  /** `ping.exe` de System32 por ruta absoluta, sin shell; cancelable (se mata el proceso). */
  async pingEquipo(ip: string, o: OpcionesPing): Promise<ResultadoPing> {
    const args = argumentosPing(ip, o);
    if (o.senal?.aborted)
      return { enviados: o.intentos, recibidos: 0, tiemposMs: [], cancelado: true };
    let r;
    try {
      r = await this.ejecutar(rutaSistema32(this.entorno, 'ping.exe'), args, {
        timeoutMs: o.intentos * (o.plazoMs + 1000) + 3000,
        ...(o.senal ? { senal: o.senal } : {}),
      });
    } catch (e) {
      throw new ErrorWolf('red.lectura_fallo', 'No se pudo hacer el ping.', undefined, {
        cause: e,
      });
    }
    const res = interpretarPing(r.stdout, ip, o.intentos);
    return o.senal?.aborted ? { ...res, cancelado: true } : res;
  }

  /** `net.exe view` de System32 por ruta absoluta, sin shell: una consulta SMB, no un escaneo. */
  async recursosDeEquipo(ip: string, senal?: AbortSignal): Promise<ResultadoRecursos> {
    validarIpPrivada(ip);
    try {
      const r = await this.ejecutar(rutaSistema32(this.entorno, 'net.exe'), ['view', `\\\\${ip}`], {
        timeoutMs: 20_000,
        ...(senal ? { senal } : {}),
      });
      if (r.codigo === 0) return { ok: true, recursos: interpretarNetView(r.stdout) };
      return { ok: false, motivo: motivoNetView(`${r.stdout} ${r.stderr}`) };
    } catch {
      return { ok: false, motivo: 'error' };
    }
  }

  registrarPapelera(enviar: (ruta: string) => Promise<void>): void {
    this.enviarAPapelera = enviar;
  }

  async tamanoPapelera(): Promise<{ bytes: number; elementos: number } | null> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_TAMANO_PAPELERA),
        // Si no contesta en 20 s, se devuelve `null` (desconocido): nunca se bloquea ni se asume 0.
        { timeoutMs: 20_000 },
      );
      if (r.codigo !== 0) return null;
      return interpretarTamanoPapelera(r.stdout);
    } catch {
      return null;
    }
  }

  async vaciarPapelera(): Promise<boolean> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_VACIAR_PAPELERA),
        { timeoutMs: 120_000 },
      );
      if (r.codigo !== 0) return false;
      return interpretarVaciarPapelera(r.stdout);
    } catch {
      return false;
    }
  }

  async listarAppx(): Promise<AppxInstalada[]> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_LISTAR_APPX),
        { timeoutMs: 30_000 },
      );
      if (r.codigo !== 0) return [];
      return interpretarListaAppx(r.stdout);
    } catch {
      return [];
    }
  }

  async desinstalarAppx(nombreCompleto: string): Promise<boolean> {
    if (nombreCompleto.trim() === '') return false;
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_DESINSTALAR_APPX),
        // El nombre va por entorno en Base64 (UTF-16LE), NUNCA interpolado en el script.
        { timeoutMs: 60_000, env: { WOLF_PKG: aBase64(nombreCompleto) } },
      );
      if (r.codigo !== 0) return false;
      return interpretarDesinstalarAppx(r.stdout);
    } catch {
      return false;
    }
  }

  async listarDns(): Promise<InterfazDns[]> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_LISTAR_DNS),
        { timeoutMs: 60_000 },
      );
      if (r.codigo !== 0) return [];
      return interpretarListarDns(r.stdout) ?? [];
    } catch {
      return [];
    }
  }

  async aplicarDns(items: readonly AplicacionDns[]): Promise<ResultadoEscritura> {
    if (items.length === 0) return { ok: true };
    const plazo = 120_000;
    const margen = 15_000;
    // El script literal (índices e IP ya validados) lleva su propio plazo UTC: un UAC aceptado
    // tarde no toca nada. Un solo UAC para todo el lote.
    return this.enColaConPermiso('sistema', () => {
      const empezo = Date.now();
      return this.elevarAhora(scriptAplicarDns(items, empezo + plazo - margen), plazo);
    });
  }

  async aPapelera(ruta: string): Promise<boolean> {
    if (!this.enviarAPapelera) return false;
    // Solo en un disco fijo local: en un USB o una unidad de red la papelera no existe o borra
    // sin preguntar, así que ni se intenta (quien llama lo cuenta como `sin-papelera`).
    const letra = letraUnidad(ruta);
    if (letra === null || (await this.tipoUnidad(letra)) !== 3) return false;
    try {
      await this.enviarAPapelera(ruta);
      return true;
    } catch {
      return false;
    }
  }

  async reglasEntradaPermitidas(): Promise<ReglasEntrada> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_REGLAS_ENTRADA),
        {
          timeoutMs: 60_000,
        },
      );
      if (r.codigo !== 0) return { ok: false, reglas: [] };
      return { ok: true, reglas: interpretarReglasEntrada(r.stdout) };
    } catch {
      return { ok: false, reglas: [] };
    }
  }

  async exportarReglasFirewall(nombres: string[]): Promise<ReglaExportada[] | null> {
    if (nombres.length === 0) return [];
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(scriptExportarReglas(nombres)),
        {
          timeoutMs: 60_000,
        },
      );
      if (r.codigo !== 0) return null;
      return interpretarReglasExportadas(r.stdout);
    } catch {
      return null;
    }
  }

  /**
   * Corre el cuerpo de un script de cortafuegos elevado (UAC). El cuerpo va en un archivo
   * temporal con su SHA-256 comprobado dentro del comando elevado, así que el comando no crece
   * con el número de reglas. El plazo interno se calcula al empezar de verdad (tras esperar la
   * cola) y deja un margen antes del límite externo, para que el script pare solo antes de que
   * lo corten a medias.
   */
  private async elevarConCuerpo(
    cuerpo: (limiteUnixMs: number) => string,
  ): Promise<ResultadoEscritura> {
    const plazo = 180_000;
    const margen = 30_000;
    const tmp = path.join(
      this.carpetaTemporal,
      `${PREFIJO_TEMPORAL_HOSTS}${process.pid}-${++this.contador}-${randomUUID().slice(0, 8)}.txt`,
    );
    try {
      const r = await this.enColaConPermiso('cortafuegos', async () => {
        const datos = Buffer.from(cuerpo(Date.now() + plazo - margen), 'utf8');
        await this.escribirTemporal(tmp, datos);
        return this.elevarAhora(scriptCargador(tmp, sha256Hex(datos)), plazo);
      });
      if (r.ok || r.motivo !== 'error') return r;
      const salida = /^código (\d+)$/.exec(r.detalle ?? '')?.[1];
      // Alguna regla se saltó o se acabó el plazo a medias: no es un fallo total, quien llama
      // relee qué quedó. Una carpeta protegida que no es de fiar sí es un fallo.
      if (salida === String(SALIDA_FIREWALL.saltadas)) return { ok: true };
      if (salida === String(SALIDA_FIREWALL.vencido)) return { ok: false, motivo: 'tiempo' };
      if (salida === String(SALIDA_FIREWALL.almacenInseguro)) {
        return { ok: false, motivo: 'error', detalle: DETALLE_ALMACEN_INSEGURO };
      }
      return r;
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    } finally {
      await rm(tmp, { force: true }).catch(() => undefined);
    }
  }

  async quitarReglasFirewall(reglas: ReglaPorQuitar[]): Promise<ResultadoEscritura> {
    if (reglas.length === 0) return { ok: true };
    return this.elevarConCuerpo((limite) => cuerpoQuitarReglas(reglas, limite));
  }

  async restaurarReglasFirewall(reglas: ReglaPorRestaurar[]): Promise<ResultadoEscritura> {
    if (reglas.length === 0) return { ok: true };
    return this.elevarConCuerpo((limite) => cuerpoRestaurarReglas(reglas, limite));
  }

  /**
   * Copias protegidas de las reglas quitadas, leídas SIN elevar de la clave fija del registro
   * (`RUTA_CLAVE_ALMACEN`) solo para mostrarlas. El script elevado vuelve a leer la clave,
   * comprueba su dueño y su DACL y exige que la huella sea la que se mostró aquí.
   */
  async leerAlmacenFirewall(): Promise<RegistroProtegido[] | null> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(SCRIPT_LEER_ALMACEN),
        {
          timeoutMs: 30_000,
        },
      );
      return r.codigo === 0 ? interpretarAlmacen(r.stdout) : null;
    } catch {
      return null;
    }
  }

  async perfilesFirefox(): Promise<PerfilFirefoxSistema[]> {
    const appdata =
      this.entorno.APPDATA ?? path.win32.join(this.carpetaInicio(), 'AppData', 'Roaming');
    const base = path.win32.join(appdata, 'Mozilla', 'Firefox');
    let texto: string;
    try {
      texto = await readFile(path.win32.join(base, 'profiles.ini'), 'utf8');
    } catch {
      return [];
    }
    return interpretarProfilesIni(texto, base);
  }

  /**
   * Firefox abre `parent.lock` sin compartir y lo borra al cerrarse: si no se puede abrir, el
   * perfil está en uso. Uno que se abre es un resto de un cierre brusco.
   */
  async firefoxEnUso(perfil: string): Promise<boolean> {
    try {
      const f = await open(path.win32.join(perfil, 'parent.lock'), 'r+');
      await f.close();
      return false;
    } catch (e) {
      const codigo = (e as NodeJS.ErrnoException).code;
      return codigo === 'EBUSY' || codigo === 'EPERM' || codigo === 'EACCES';
    }
  }

  async raicesSistema(): Promise<string> {
    const r = await this.ejecutar(
      rutaPowerShell(this.entorno),
      codificarPowerShell(SCRIPT_RAICES),
      {
        timeoutMs: 30_000,
      },
    );
    if (r.codigo !== 0) {
      throw new Error(`No se pudieron leer las raíces del sistema: ${r.stderr.trim() || r.codigo}`);
    }
    return bloquesPem(r.stdout)
      .map(
        (b) => `${b}
`,
      )
      .join('');
  }

  /** SID del usuario actual; null si whoami falla (se vuelve a intentar la próxima vez). */
  private async sidUsuario(): Promise<string | null> {
    this.sidLeido ??= this.ejecutar(
      rutaSistema32(this.entorno, 'whoami.exe'),
      ['/user', '/fo', 'csv', '/nh'],
      { timeoutMs: 15_000 },
    ).then((r) => (r.codigo === 0 ? (/"(S-1-\d+(?:-\d+)+)"/.exec(r.stdout)?.[1] ?? null) : null));
    try {
      const sid = await this.sidLeido;
      if (!sid) this.sidLeido = null;
      return sid;
    } catch {
      this.sidLeido = null;
      return null;
    }
  }

  /* ───────────── Permiso único para los dominios (ver permisoHosts.ts) ───────────── */

  /** ¿Está puesta la tarea? Se recuerda el sí; el no se vuelve a mirar. */
  private permisoHostsPuesto = false;
  private rutaPeticionHosts(): string {
    return path.join(this.carpetaTemporal, ARCHIVO_PETICION);
  }

  async permisoHosts(): Promise<boolean> {
    if (this.permisoHostsPuesto) return true;
    const sid = await this.sidUsuario();
    if (!sid) return false;
    const r = await this.ejecutar(
      rutaSistema32(this.entorno, 'schtasks.exe'),
      ['/Query', '/TN', rutaTareaHosts(sid, this.rutaPeticionHosts())],
      { timeoutMs: 15_000 },
    ).catch(() => null);
    return (this.permisoHostsPuesto = r?.codigo === 0);
  }

  async darPermisoHosts(): Promise<ResultadoEscritura> {
    const sid = await this.sidUsuario();
    if (!sid) return { ok: false, motivo: 'error', detalle: 'no se pudo identificar al usuario' };
    this.permisoHostsPuesto = false;
    const r = await this.elevar(
      scriptInstalarPermiso(sid, this.rutaPeticionHosts()),
      120_000,
      'hosts',
    );
    if (!r.ok) return r;
    return (await this.permisoHosts())
      ? r
      : { ok: false, motivo: 'error', detalle: 'Windows no guardó la tarea' };
  }

  async quitarPermisoHosts(): Promise<ResultadoEscritura> {
    const sid = await this.sidUsuario();
    if (!sid) return { ok: false, motivo: 'error', detalle: 'no se pudo identificar al usuario' };
    if (!(await this.permisoHosts())) return { ok: true };
    this.permisoHostsPuesto = false;
    // La tarea deja que su usuario la borre: normalmente no hace falta pedir nada.
    const r = await this.ejecutar(
      rutaSistema32(this.entorno, 'schtasks.exe'),
      ['/Delete', '/F', '/TN', rutaTareaHosts(sid, this.rutaPeticionHosts())],
      { timeoutMs: 15_000 },
    ).catch(() => null);
    return r?.codigo === 0 ? { ok: true } : this.elevar(scriptQuitarPermiso(sid), 120_000, 'hosts');
  }

  /** Escribe hosts con la tarea, sin ventanas. `false`: no se pudo y toca pedir el permiso normal. */
  private async escribirConPermisoHosts(datos: Buffer, senal: AbortSignal): Promise<boolean> {
    const destino = this.rutaHosts();
    const peticion = this.rutaPeticionHosts();
    const actual = await readFile(destino).catch(() => null);
    if (!actual || !admiteSinPermiso(actual.toString('utf8'), datos.toString('utf8'))) return false;
    const sid = await this.sidUsuario();
    if (!sid || !(await this.permisoHosts())) return false;
    try {
      await this.escribirTemporal(peticion, datos);
      const r = await this.ejecutar(
        rutaSistema32(this.entorno, 'schtasks.exe'),
        ['/Run', '/TN', rutaTareaHosts(sid, peticion)],
        { timeoutMs: 15_000, senal },
      );
      if (r.codigo !== 0) {
        this.permisoHostsPuesto = false;
        return false;
      }
      const limite = Date.now() + PLAZO_TAREA_HOSTS_MS;
      while (Date.now() < limite && !senal.aborted) {
        if ((await readFile(destino).catch(() => null))?.equals(datos)) return true;
        await new Promise((ok) => setTimeout(ok, 100));
      }
      return false;
    } catch {
      return false;
    } finally {
      // Sin la petición, una tarea que arranque tarde no escribe nada.
      await rm(peticion, { force: true }).catch(() => undefined);
    }
  }

  rutaHosts(): string {
    return rutaSistema32(this.entorno, 'drivers', 'etc', 'hosts');
  }

  escribirComoAdmin(
    destino: string,
    contenido: string,
    o: OpcionesEscrituraAdmin = {},
  ): Promise<ResultadoEscritura> {
    return this.enCola(() => {
      // El plazo cuenta desde que la escritura sale de la cola, sin pasar el vencimiento.
      const restante =
        o.vencimientoUnixMs !== undefined ? o.vencimientoUnixMs - Date.now() : undefined;
      const plazo =
        restante === undefined
          ? o.tiempoLimiteMs
          : Math.max(1, Math.min(o.tiempoLimiteMs ?? restante, restante));
      return this.escribirComoAdminAhora(destino, contenido, {
        ...o,
        ...(plazo !== undefined ? { tiempoLimiteMs: plazo } : {}),
      });
    }, o.vencimientoUnixMs);
  }

  private async escribirComoAdminAhora(
    destino: string,
    contenido: string,
    o: OpcionesEscrituraAdmin,
  ): Promise<ResultadoEscritura> {
    const tmp = path.join(
      this.carpetaTemporal,
      `${PREFIJO_TEMPORAL_HOSTS}${process.pid}-${++this.contador}-${randomUUID().slice(0, 8)}.txt`,
    );
    const ctl = new AbortController();
    this.elevaciones.add(ctl);
    try {
      const datos = Buffer.from(contenido, 'utf8');
      if (
        destino.toLowerCase() === this.rutaHosts().toLowerCase() &&
        (await this.escribirConPermisoHosts(datos, ctl.signal))
      ) {
        return { ok: true };
      }
      await this.escribirTemporal(tmp, datos);
      // Cancelada mientras se preparaba el temporal (la app se cierra): no se abre ningún UAC.
      if (ctl.signal.aborted) return { ok: false, motivo: 'tiempo' };
      // El script elevado se comprueba a sí mismo antes de copiar: un UAC aceptado tarde (o un
      // temporal que no se pudo borrar) no escribe nada.
      // El hosts del sistema lo ubica el script elevado con la API (no con %SystemRoot%).
      const esHostsSistema = destino.toLowerCase() === this.rutaHosts().toLowerCase();
      if (!(await permisoAceptado('hosts'))) return { ok: false, motivo: 'cancelado' };
      if (ctl.signal.aborted) return { ok: false, motivo: 'tiempo' };
      const interno = scriptCopiaHosts({
        temporal: tmp,
        destino: esHostsSistema ? null : destino,
        limiteUnixMs: o.tiempoLimiteMs
          ? Math.min(Date.now() + o.tiempoLimiteMs, o.vencimientoUnixMs ?? Infinity)
          : (o.vencimientoUnixMs ?? null),
        hashTemporal: sha256(datos),
        hashPrevio: o.hashPrevio ?? null,
      });
      const externo = scriptElevar(codificarComando(interno));
      const desde = Date.now();
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        ['-NoProfile', '-Command', externo],
        {
          ...(o.tiempoLimiteMs ? { timeoutMs: o.tiempoLimiteMs } : {}),
          senal: ctl.signal,
        },
      );
      if (r.codigo !== 0 && /cancel/i.test(r.stderr)) return { ok: false, motivo: 'cancelado' };
      const mapeado = MOTIVO_SALIDA_COPIA[r.codigo];
      if (mapeado) return mapeado;
      const vencido =
        ctl.signal.aborted ||
        (o.tiempoLimiteMs !== undefined &&
          r.codigo !== 0 &&
          Date.now() - desde >= o.tiempoLimiteMs);
      let actual: Buffer | null = null;
      try {
        actual = await readFile(destino);
      } catch {
        actual = null;
      }
      if (actual !== null && actual.equals(datos)) return { ok: true };
      if (vencido) return { ok: false, motivo: 'tiempo' };
      const detalle = r.stderr.trim();
      return detalle
        ? { ok: false, motivo: 'denegado', detalle }
        : { ok: false, motivo: 'denegado' };
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    } finally {
      this.elevaciones.delete(ctl);
      await rm(tmp, { force: true }).catch(() => undefined);
    }
  }

  /** Corta las PowerShell que esperan un UAC (al cerrar la app o terminar la sesión). */
  cancelarEscriturasAdmin(): void {
    this.generacion++;
    for (const c of this.elevaciones) c.abort();
    this.elevaciones.clear();
  }

  /** Borra los temporales de hosts que dejaron otras ejecuciones (otro PID que ya terminó). */
  async limpiarTemporalesAdmin(): Promise<void> {
    let nombres: string[];
    try {
      nombres = await readdir(this.carpetaTemporal);
    } catch {
      return;
    }
    for (const n of nombres) {
      // Los de hosts/cortafuegos y los de la lectura de discos (también los `pel-hosts-discos-` y
      // los `.json` de salida de versiones anteriores).
      const m = new RegExp(
        `^(?:${PREFIJO_TEMPORAL_HOSTS}(?:discos-)?|${PREFIJO_TEMPORAL_DISCOS})(\\d+)-[\\w-]+\\.(?:txt|json)$`,
      ).exec(n);
      // Solo los de procesos que ya no existen: otra instancia viva puede estar esperando su UAC.
      if (!m || Number(m[1]) === process.pid || this.existe(Number(m[1]))) continue;
      await rm(path.join(this.carpetaTemporal, n), { force: true }).catch(() => undefined);
    }
  }

  /** En Windows cualquier programa del usuario puede abrir cualquier puerto libre. */
  puertoMinimoSinPrivilegios(): number {
    return 1;
  }

  async quienUsaPuerto(puerto: number): Promise<{ pid: number; nombre: string } | null> {
    const r = await this.ejecutar(
      rutaSistema32(this.entorno, 'netstat.exe'),
      ['-ano', '-p', 'TCP'],
      { timeoutMs: 15000 },
    );
    const pid = interpretarNetstat(r.stdout, puerto);
    if (pid === null) return null;
    const t = await this.ejecutar(
      rutaSistema32(this.entorno, 'tasklist.exe'),
      ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'],
      {
        timeoutMs: 15000,
      },
    );
    return interpretarTasklist(t.stdout) ?? { pid, nombre: 'desconocido' };
  }

  async duenosDePuertos(puertos: number[]): Promise<Map<number, { pid: number; nombre: string }>> {
    const res = new Map<number, { pid: number; nombre: string }>();
    if (puertos.length === 0) return res;
    const r = await this.ejecutar(
      rutaSistema32(this.entorno, 'netstat.exe'),
      ['-ano', '-p', 'TCP'],
      { timeoutMs: 15000 },
    );
    const pids = interpretarNetstatVarios(r.stdout, puertos);
    if (pids.size === 0) return res;
    // Preguntar por uno o dos procesos tarda la mitad que pedir la lista entera.
    const distintos = [...new Set(pids.values())];
    const filtros = distintos.length <= 2 ? distintos.map((p) => ['/FI', `PID eq ${p}`]) : [[]];
    const salidas = await Promise.all(
      filtros.map((f) =>
        this.ejecutar(rutaSistema32(this.entorno, 'tasklist.exe'), [...f, '/FO', 'CSV', '/NH'], {
          timeoutMs: 15000,
        }),
      ),
    );
    const nombres = interpretarTasklistTodos(salidas.map((t) => t.stdout).join('\n'));
    for (const [puerto, pid] of pids)
      res.set(puerto, { pid, nombre: nombres.get(pid) ?? 'desconocido' });
    return res;
  }

  async instalarCertificadoUsuario(rutaCrt: string): Promise<ResultadoEscritura> {
    return this.certutil(['-user', '-addstore', 'Root', rutaCrt]);
  }

  async quitarCertificadoUsuario(huella: string): Promise<ResultadoEscritura> {
    if (!/^[0-9A-Fa-f]{40}$/.test(huella))
      return { ok: false, motivo: 'error', detalle: 'Huella no válida' };
    return this.certutil(['-user', '-delstore', 'Root', huella]);
  }

  async certificadoInstalado(huella: string): Promise<boolean> {
    if (!/^[0-9A-Fa-f]{40}$/.test(huella)) return false;
    const r = await this.ejecutar(
      rutaSistema32(this.entorno, 'certutil.exe'),
      ['-user', '-store', 'Root', huella],
      {
        timeoutMs: 15000,
      },
    );
    return r.codigo === 0;
  }

  /**
   * certutil siempre sobre el almacén del usuario. Solo ERROR_CANCELLED (0x800704C7) es una
   * cancelación; "no encontrado" (0x80092004) al quitar ya es el resultado buscado.
   */
  private async certutil(args: string[]): Promise<ResultadoEscritura> {
    // Sin límite corto: Windows muestra su propio aviso de confirmación y espera al usuario.
    const r = await this.ejecutar(rutaSistema32(this.entorno, 'certutil.exe'), args, {
      timeoutMs: 120000,
    });
    if (r.codigo === 0) return { ok: true };
    const texto = `${r.stderr}${r.stdout}`.trim();
    const bajo = texto.toLowerCase();
    if (r.codigo === -2147023673 || bajo.includes('0x800704c7') || bajo.includes('cancel')) {
      return { ok: false, motivo: 'cancelado', detalle: texto };
    }
    if (
      args.includes('-delstore') &&
      (r.codigo === -2146885628 || bajo.includes('0x80092004') || bajo.includes('not found'))
    ) {
      return { ok: true };
    }
    return { ok: false, motivo: 'error', detalle: texto };
  }

  async procesoVivo(pid: number): Promise<{ vivo: boolean; ejecutable?: string }> {
    const t = await this.ejecutar(
      rutaSistema32(this.entorno, 'tasklist.exe'),
      ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'],
      {
        timeoutMs: 15000,
      },
    );
    const p = interpretarTasklist(t.stdout);
    if (p && p.pid === pid) return { vivo: true, ejecutable: p.nombre };
    // Con el sistema ocupado tasklist puede fallar o volver vacío con el proceso vivo: darlo
    // por muerto dejaba el servicio en "error" y su proceso huérfano. Se confirma antes.
    return this.existe(pid) ? { vivo: true } : { vivo: false };
  }

  async inicioProceso(pid: number): Promise<string | null> {
    if (!Number.isInteger(pid) || pid <= 0) return null;
    try {
      // CreationDate de Win32_Process como FILETIME UTC: no depende de la zona ni del idioma.
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        [
          '-NoProfile',
          '-NonInteractive',
          '-Command',
          `$p = Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}'; if ($p) { $p.CreationDate.ToFileTimeUtc() }`,
        ],
        { timeoutMs: 15000 },
      );
      const texto = r.stdout.trim();
      return r.codigo === 0 && /^\d+$/.test(texto) ? texto : null;
    } catch {
      return null;
    }
  }

  async rutaProceso(pid: number): Promise<string | null> {
    if (!Number.isInteger(pid) || pid <= 0) return null;
    try {
      // En Base64 UTF-8: la carpeta de datos puede tener tildes y la consola usa la página OEM.
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        [
          '-NoProfile',
          '-NonInteractive',
          '-Command',
          `$p = Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}'; if ($p -and $p.ExecutablePath) { [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($p.ExecutablePath)) }`,
        ],
        { timeoutMs: 15000 },
      );
      const texto = r.stdout.trim();
      if (r.codigo !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(texto)) return null;
      const ruta = Buffer.from(texto, 'base64').toString('utf8');
      return path.win32.isAbsolute(ruta) && !ruta.includes('\0') ? ruta : null;
    } catch {
      return null;
    }
  }

  async inspeccionarProcesos(pids: number[]): Promise<Map<number, InfoProceso>> {
    const validos = [...new Set(pids)]
      .filter((p) => Number.isSafeInteger(p) && p >= 5)
      .slice(0, 64);
    if (validos.length === 0) return new Map();
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(scriptInspeccionProcesos(validos)),
        { timeoutMs: 30_000 },
      );
      return r.codigo === 0 ? interpretarInspeccion(r.stdout, validos) : new Map();
    } catch {
      return new Map();
    }
  }

  async finalizarProcesoElevado(o: ObjetivoFinalizarElevado): Promise<ResultadoFinalizarElevado> {
    // Valida antes de pedir nada: un PID, una ruta o una hora raros no llegan a abrir el UAC.
    const interno = scriptFinalizarElevado(o);
    const r = await this.elevar(interno, 120_000, 'proceso');
    if (r.ok) return 'finalizado';
    if (r.motivo === 'cancelado' || r.motivo === 'tiempo' || r.motivo === 'denegado')
      return r.motivo;
    const propio = Object.values(DETALLE_SALIDA_FINALIZAR).find((d) => d === r.detalle);
    return propio ?? 'error';
  }

  async matarArbol(pid: number): Promise<void> {
    await this.ejecutar(
      rutaSistema32(this.entorno, 'taskkill.exe'),
      ['/PID', String(pid), '/T', '/F'],
      { timeoutMs: 15000 },
    );
  }

  /** Job Object de la app (F8): se crea la primera vez y vive hasta que la app termina. */
  private jobApp: Promise<JobDeLaApp | null> | null = null;

  async atarAlCicloDeVida(
    pid: number,
    esperado?: { ruta: string; desdeMs: number },
  ): Promise<boolean> {
    this.jobApp ??= crearJobDeLaApp();
    const job = await this.jobApp;
    this.jobListo = job;
    if (job === null) return false;
    return job.asignar(pid, esperado);
  }

  /** El Job ya creado (undefined mientras no se pidió ninguno; null si no se pudo crear). */
  private jobListo: JobDeLaApp | null | undefined;

  motivoSinAtar(pid: number): string | null {
    if (this.jobListo === null) {
      return 'no se pudo crear el Job de la app (koffi o kernel32 no cargaron)';
    }
    return this.jobListo?.motivo(pid) ?? null;
  }

  async abrirUrl(url: string): Promise<void> {
    let u: URL;
    try {
      u = new URL(url);
    } catch {
      throw new Error(`URL no permitida: ${url}`);
    }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
      throw new Error(`URL no permitida: ${url}`);
    }
    await this.ejecutar(rutaSistema32(this.entorno, 'rundll32.exe'), [
      'url.dll,FileProtocolHandler',
      u.href,
    ]);
  }

  ejecutable(nombre: 'nginx' | 'httpd' | 'php-cgi' | 'php' | 'cloudflared'): string {
    return `${nombre}.exe`;
  }

  /** Marcadores «solo en la nube» por sus atributos (GetFileAttributesW; nunca descarga). */
  detectorSoloNube(): Promise<((ruta: string) => boolean) | null> {
    return crearDetectorSoloNubeWin();
  }

  /** Sesiones guardadas de PuTTY (terminal remota): `reg.exe query`, solo lectura. */
  sesionesPutty(): Promise<string> {
    return leerSesionesPuttyWin(
      this.entorno,
      async (archivo, args, plazoMs) =>
        (await this.ejecutar(archivo, args, { timeoutMs: plazoMs })).stdout,
    );
  }

  /** OneDrive, Google Drive y Dropbox: solo lectura del entorno, del registro y de info.json. */
  carpetasNube(): Promise<CarpetaNubeDetectada[]> {
    return detectarCarpetasNubeWin({
      entorno: this.entorno,
      ejecutar: async (archivo, args, plazoMs) =>
        (await this.ejecutar(archivo, args, { timeoutMs: plazoMs })).stdout,
    }).catch(() => []);
  }

  private documentos: string | null = null;

  async carpetaDocumentos(): Promise<string> {
    if (this.documentos) return this.documentos;
    try {
      // UTF-8 para que una carpeta con tildes (o redirigida a OneDrive) llegue bien.
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        [
          '-NoProfile',
          '-Command',
          "[Console]::OutputEncoding=[Text.Encoding]::UTF8; [Environment]::GetFolderPath('MyDocuments')",
        ],
        { timeoutMs: 15000 },
      );
      const ruta = r.stdout.trim();
      if (r.codigo === 0 && path.win32.isAbsolute(ruta)) {
        this.documentos = ruta;
        return ruta;
      }
    } catch {
      // se usa la ruta de siempre
    }
    return path.win32.join(process.env.USERPROFILE ?? homedir(), 'Documents');
  }

  // --- Optimizar Windows (ronda 1.0.2) ---
  async optLeerRegistro(ruta: string, nombre: string): Promise<LecturaRegistro> {
    validarRutaReg(ruta, nombre);
    const reg = rutaSistema32(this.entorno, 'reg.exe');
    try {
      const r = await this.ejecutar(reg, ['query', ruta, '/v', nombre], { timeoutMs: 15_000 });
      if (r.codigo !== 0) return { ausente: true };
      return analizarRegQuery(r.stdout, nombre);
    } catch {
      return { ausente: true };
    }
  }

  async optEscribirRegistro(
    ruta: string,
    nombre: string,
    tipo: TipoRegistro,
    dato: string,
  ): Promise<ResultadoEscritura> {
    validarRutaReg(ruta, nombre);
    validarDatoReg(tipo, dato);
    const reg = rutaSistema32(this.entorno, 'reg.exe');
    try {
      const r = await this.ejecutar(
        reg,
        ['add', ruta, '/v', nombre, '/t', tipo, '/d', dato, '/f'],
        {
          timeoutMs: 15_000,
        },
      );
      return r.codigo === 0
        ? { ok: true }
        : {
            ok: false,
            motivo: 'error',
            detalle: r.stderr.trim() || `reg add salió con ${r.codigo}`,
          };
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    }
  }

  async optBorrarRegistro(ruta: string, nombre: string): Promise<ResultadoEscritura> {
    validarRutaReg(ruta, nombre);
    const reg = rutaSistema32(this.entorno, 'reg.exe');
    try {
      // Si el valor ya no existe, `reg delete` sale con código ≠ 0; se considera hecho igualmente.
      await this.ejecutar(reg, ['delete', ruta, '/v', nombre, '/f'], { timeoutMs: 15_000 });
      return { ok: true };
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    }
  }

  async optLeerServicios(nombres: readonly string[]): Promise<Record<string, LecturaServicio>> {
    const seguros = nombres.filter((n) => /^[A-Za-z0-9._-]{1,64}$/.test(n));
    if (seguros.length === 0) return analizarServicios('', nombres);
    const lista = seguros.join(',');
    const guion = `Get-Service -Name ${lista} -ErrorAction SilentlyContinue | ForEach-Object { '{0}|{1}' -f $_.Name, $_.StartType }`;
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        ['-NoProfile', '-Command', guion],
        { timeoutMs: 20_000 },
      );
      return analizarServicios(r.stdout, nombres);
    } catch {
      return analizarServicios('', nombres);
    }
  }

  async optPlanesEnergia(): Promise<{ activo: string; guids: string[] }> {
    try {
      const r = await this.ejecutar(rutaSistema32(this.entorno, 'powercfg.exe'), ['/list'], {
        timeoutMs: 15_000,
      });
      return analizarPlanesEnergia(r.stdout);
    } catch {
      return { activo: '', guids: [] };
    }
  }

  /**
   * ¿El disco donde está Windows es SSD? Mapea la unidad de sistema (C:) a su partición, disco y
   * disco físico, y lo trata como SSD solo si MediaType es SSD, o si es NVMe cuando MediaType viene
   * «Unspecified» (controladores/VM/RAID que no lo informan). Cualquier otra cosa → `false`. Lectura
   * pura, sin elevar. Ante cualquier fallo, `false` (conservador: no ofrecer SysMain por las dudas).
   */
  async optDiscoSistemaSsd(): Promise<boolean> {
    const guion = [
      "$ErrorActionPreference = 'Stop'",
      'try {',
      "  $sys = ($env:SystemDrive).TrimEnd(':')",
      '  $pd = Get-Partition -DriveLetter $sys | Get-Disk | Get-PhysicalDisk | Select-Object -First 1',
      "  $out = 'NO'",
      '  if ($pd) {',
      '    $mt = [string]$pd.MediaType; $bt = [string]$pd.BusType',
      "    if ($mt -eq 'SSD') { $out = 'SSD' }",
      "    elseif ($mt -eq 'Unspecified' -and $bt -eq 'NVMe') { $out = 'SSD' }",
      '  }',
      '  Write-Output $out',
      "} catch { Write-Output 'NO' }",
    ].join('\n');
    try {
      const r = await this.ejecutar(rutaPowerShell(this.entorno), codificarPowerShell(guion), {
        timeoutMs: 20_000,
      });
      return r.stdout.trim() === 'SSD';
    } catch {
      return false;
    }
  }

  /**
   * Estado actual de un comando de sistema, SIN elevar (solo lectura). Hoy solo el marcado de
   * último acceso NTFS: `fsutil behavior query disablelastaccess` → '0'..'3'. `null` si no se lee.
   */
  async optEstadoComando(comando: string): Promise<string | null> {
    if (comando !== 'ntfs-ultimo-acceso') return null;
    try {
      const r = await this.ejecutar(
        rutaSistema32(this.entorno, 'fsutil.exe'),
        ['behavior', 'query', 'disablelastaccess'],
        { timeoutMs: 15_000 },
      );
      return interpretarUltimoAccesoNtfs(r.stdout);
    } catch {
      return null;
    }
  }

  /**
   * Lee un valor de DIRECTIVA de HKLM SIN elevar (las claves de la allowlist son world-readable), en
   * la vista de 64 bits, igual que el escritor. `ausente` si no está o no se puede leer.
   */
  async optLeerRegistroHklm(clave: string, nombre: string): Promise<LecturaRegistro> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(scriptLeerHklm(clave, nombre)),
        { timeoutMs: 15_000 },
      );
      return interpretarLecturaHklm(r.stdout);
    } catch {
      return { ausente: true };
    }
  }

  async optAplicarElevado(plan: {
    pasos: PasoElevado[];
    regops: OpHklm[];
  }): Promise<ResultadoEscritura> {
    const r = await this.elevarPasos(plan.pasos, 20 * 60_000, plan.regops);
    return r.resultado;
  }

  async reiniciarExplorador(): Promise<ResultadoEscritura> {
    try {
      // Solo el shell de ESTA sesión, por PID (nunca por nombre); reinicio con ruta absoluta.
      await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(scriptReiniciarExplorador()),
        { timeoutMs: 20_000 },
      );
      return { ok: true };
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    }
  }

  // --- Gestor de programas de inicio (Bloque D, HKCU) ---

  /**
   * Enumera las entradas de inicio de HKCU (Run, Run32 y carpeta Inicio del usuario) cruzándolas con
   * StartupApproved. SOLO lee; el script es independiente del idioma (usa las APIs del registro y la
   * carpeta «Startup» por su id, no por su nombre traducido). Ante cualquier fallo → `[]`.
   */
  async optListarInicio(): Promise<EntradaInicio[]> {
    try {
      const r = await this.ejecutar(
        rutaPowerShell(this.entorno),
        codificarPowerShell(scriptListarInicio()),
        { timeoutMs: 25_000 },
      );
      return construirEntradasInicio(interpretarListadoInicio(r.stdout.trim()));
    } catch {
      return [];
    }
  }

  /** Lee el binario de StartupApproved (.NET Registry; el nombre entra por base64), o `null`. */
  async optLeerEstadoInicio(ubicacion: UbicacionInicio, nombre: string): Promise<string | null> {
    let guion: string;
    try {
      guion = scriptLeerInicio(ubicacion, nombre);
    } catch {
      return null;
    }
    try {
      const r = await this.ejecutar(rutaPowerShell(this.entorno), codificarPowerShell(guion), {
        timeoutMs: 15_000,
      });
      const hex = r.stdout.trim().toLowerCase();
      return esBinarioInicioValido(hex) ? hex : null;
    } catch {
      return null;
    }
  }

  /** Fija el binario de StartupApproved con .NET SetValue(Binary). El constructor es el backstop. */
  async optFijarEstadoInicio(
    ubicacion: UbicacionInicio,
    nombre: string,
    hex: string,
  ): Promise<ResultadoEscritura> {
    let guion: string;
    try {
      guion = scriptFijarInicio(ubicacion, nombre, hex);
    } catch {
      return { ok: false, motivo: 'error', detalle: 'operación de inicio no válida' };
    }
    try {
      const r = await this.ejecutar(rutaPowerShell(this.entorno), codificarPowerShell(guion), {
        timeoutMs: 15_000,
      });
      return r.codigo === 0
        ? { ok: true }
        : { ok: false, motivo: 'error', detalle: r.stderr.trim() || `salió con ${r.codigo}` };
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    }
  }

  /** Borra el valor de StartupApproved con .NET DeleteValue. Nunca toca Run ni el `.lnk`. */
  async optBorrarEstadoInicio(
    ubicacion: UbicacionInicio,
    nombre: string,
  ): Promise<ResultadoEscritura> {
    let guion: string;
    try {
      guion = scriptBorrarInicio(ubicacion, nombre);
    } catch {
      return { ok: false, motivo: 'error', detalle: 'operación de inicio no válida' };
    }
    try {
      const r = await this.ejecutar(rutaPowerShell(this.entorno), codificarPowerShell(guion), {
        timeoutMs: 15_000,
      });
      return r.codigo === 0
        ? { ok: true }
        : { ok: false, motivo: 'error', detalle: r.stderr.trim() || `salió con ${r.codigo}` };
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    }
  }
}

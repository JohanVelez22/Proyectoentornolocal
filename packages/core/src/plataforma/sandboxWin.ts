import path from 'node:path';
import type { EdicionWindows } from './edicionWin';
import type { PasoElevado } from './pasosElevadosWin';
import { esRutaDeUnidad, rutaSistema32 } from './raizSistema';

/**
 * Windows Sandbox (G5c): abrir una carpeta en una máquina desechable de Windows.
 *
 * - Disponible solo si existe `System32\WindowsSandbox.exe` (Windows lo pone al activar la
 *   característica «Espacio aislado de Windows», `Containers-DisposableClientVM`, que solo existe
 *   en Pro, Enterprise y Education, y al reiniciar).
 * - Si la edición la admite y falta, se ofrece activarla (P1, 11-dic) con UN permiso de
 *   administrador: `dism.exe /Online /Enable-Feature` de System32 con argumentos fijos y sin
 *   reiniciar; el reinicio es otra acción que pide la persona. Nunca se cambia de edición aquí.
 * - El `.wsb` lo genera WolfCore Dev: la carpeta mapeada en SOLO LECTURA (salvo que se pida
 *   escritura, con aviso) o ninguna, sin otras carpetas del usuario, la red desactivada salvo que
 *   se pida, sin micrófono, cámara, impresoras, GPU virtual ni portapapeles compartido, y con el
 *   cliente protegido.
 */
export type MotivoSinSandbox =
  'no-windows' | 'edicion-home' | 'no-activada' | 'reinicio-pendiente' | 'virtualizacion-apagada';

export type TriEstadoSandbox = 'si' | 'no' | 'desconocido';

export interface DisponibilidadSandbox {
  disponible: boolean;
  /** Por qué no está disponible (null si lo está). */
  motivo: MotivoSinSandbox | null;
  /**
   * ¿Se puede activar desde la app? Solo sin el ejecutable, en una edición que la admite (o en la
   * que Windows lista la característica) y sin una activación anterior que espera el reinicio.
   */
  activable?: boolean;
  /** Nombre del producto («Windows 11 Pro»), si se pudo leer; solo para explicarlo. */
  producto?: string;
}

/** Lo que se lee (sin administrador) cuando falta el ejecutable. */
export interface RequisitosSandbox {
  /** `Containers-DisposableClientVM` activada; `desconocido` si Windows no la lista o falla. */
  caracteristica: TriEstadoSandbox;
  virtualizacion: TriEstadoSandbox;
  reinicioPendiente: TriEstadoSandbox;
}

export const CARACTERISTICA_SANDBOX = 'Containers-DisposableClientVM';

/** Ruta absoluta de `WindowsSandbox.exe`, siempre bajo la carpeta de Windows (raizSistema). */
export const rutaWindowsSandbox = (entorno: NodeJS.ProcessEnv): string =>
  rutaSistema32(entorno, 'WindowsSandbox.exe');

/**
 * Disponibilidad a partir de si existe el ejecutable, la edición (de `EditionID`, nunca de
 * `ProductName`, que en Windows 11 sigue diciendo «Windows 10 Pro») y, si se leyeron, los
 * requisitos. `activadaEnSesion`: la app ya la activó en esta sesión y falta reiniciar.
 */
export function disponibilidadSandbox(
  existeEjecutable: boolean,
  edicion: EdicionWindows | null,
  requisitos: RequisitosSandbox | null = null,
  activadaEnSesion = false,
): DisponibilidadSandbox {
  if (existeEjecutable) return { disponible: true, motivo: null };
  const producto = edicion?.producto ? { producto: edicion.producto } : {};
  const no = (motivo: MotivoSinSandbox, activable = false): DisponibilidadSandbox => ({
    disponible: false,
    motivo,
    activable,
    ...producto,
  });
  if (edicion?.clase === 'home') return no('edicion-home');
  // Activada pero sin el ejecutable: Windows lo pone al reiniciar.
  if (activadaEnSesion || requisitos?.caracteristica === 'si') return no('reinicio-pendiente');
  if (requisitos?.virtualizacion === 'no') return no('virtualizacion-apagada');
  // Se ofrece si la edición la admite o si Windows lista la característica (aunque apagada).
  return no('no-activada', edicion?.clase === 'pro' || requisitos?.caracteristica === 'no');
}

/** Solo lectura: WMI (sin módulos) y el registro. Una línea `clave=valor` por dato. */
export const SCRIPT_REQUISITOS_SANDBOX = [
  "$ErrorActionPreference = 'Stop'",
  "function Get-CaractWolf([string]$n) { try { $r = @(([wmisearcher](\"SELECT InstallState FROM Win32_OptionalFeature WHERE Name='\" + $n + \"'\")).Get()); if ($r.Count -eq 0) { 'desconocido' } elseif ([int]$r[0].InstallState -eq 1) { 'si' } else { 'no' } } catch { 'desconocido' } }",
  "function Get-VirtWolf { try { $h = @(([wmisearcher]'SELECT HypervisorPresent FROM Win32_ComputerSystem').Get()); if ($h.Count -gt 0 -and $h[0].HypervisorPresent -eq $true) { return 'si' }; $p = @(([wmisearcher]'SELECT VirtualizationFirmwareEnabled FROM Win32_Processor').Get()); if ($p.Count -eq 0 -or $null -eq $p[0].VirtualizationFirmwareEnabled) { return 'desconocido' }; if ($p[0].VirtualizationFirmwareEnabled -eq $true) { 'si' } else { 'no' } } catch { 'desconocido' } }",
  "function Test-ClaveWolf([string]$r) { try { $k = [Microsoft.Win32.Registry]::LocalMachine.OpenSubKey($r); if ($null -ne $k) { $k.Close(); 'si' } else { 'no' } } catch { 'desconocido' } }",
  "$rb = Test-ClaveWolf 'SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Component Based Servicing\\RebootPending'",
  `[Console]::Out.WriteLine('sandbox=' + (Get-CaractWolf '${CARACTERISTICA_SANDBOX}'))`,
  "[Console]::Out.WriteLine('virt=' + (Get-VirtWolf))",
  "[Console]::Out.WriteLine('reinicio=' + $rb)",
].join('\n');

const tri = (v: string | undefined): TriEstadoSandbox =>
  v === 'si' || v === 'no' ? v : 'desconocido';

export function interpretarRequisitosSandbox(salida: string): RequisitosSandbox {
  const m = new Map<string, string>();
  for (const l of salida.split(/\r?\n/)) {
    const x = /^([a-z]{1,10})=([a-z]{1,12})\s*$/.exec(l.trim());
    if (x) m.set(x[1]!, x[2]!);
  }
  return {
    caracteristica: tri(m.get('sandbox')),
    virtualizacion: tri(m.get('virt')),
    reinicioPendiente: tri(m.get('reinicio')),
  };
}

/**
 * Qué se ejecuta elevado para activar Windows Sandbox: DISM de System32 con argumentos fijos y
 * sin reiniciar. 3010 es «hecho, falta reiniciar».
 */
export function pasosActivarSandbox(): PasoElevado[] {
  return [
    {
      archivo: 'dism.exe',
      args: [
        '/Online',
        '/Enable-Feature',
        `/FeatureName:${CARACTERISTICA_SANDBOX}`,
        '/All',
        '/NoRestart',
        '/Quiet',
      ],
      ok: [0, 3010],
    },
  ];
}

/** Carpeta del proyecto dentro del Sandbox (fija: el nombre del proyecto no entra en el XML). */
export const CARPETA_EN_SANDBOX = String.raw`C:\Users\WDAGUtilityAccount\Desktop\Proyecto`;
/** Carpeta elegida desde Herramientas dentro del Sandbox (fija, como la del proyecto). */
export const CARPETA_ELEGIDA_EN_SANDBOX = String.raw`C:\Users\WDAGUtilityAccount\Desktop\Carpeta`;

export interface OpcionesWsb {
  /** Dónde aparece dentro (por omisión, la carpeta «Proyecto»). */
  destino?: string;
  /** Mapear con escritura (por omisión, solo lectura). */
  escritura?: boolean;
}

const escaparXml = (t: string): string =>
  t
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/**
 * Contenido del `.wsb`. `carpeta` debe ser una ruta de unidad absoluta (sin UNC ni `..` ni
 * caracteres de control); si no, lanza (nunca se mapea algo que no sea la carpeta pedida).
 * `carpeta === null`: un Sandbox vacío, sin ninguna carpeta del equipo.
 */
export function generarWsb(carpeta: string | null, red: boolean, o: OpcionesWsb = {}): string {
  // eslint-disable-next-line no-control-regex
  if (carpeta !== null && (!esRutaDeUnidad(carpeta) || /[\u0000-\u001f]/.test(carpeta))) {
    throw new Error('Carpeta de proyecto no válida para Windows Sandbox');
  }
  return [
    '<Configuration>',
    `  <Networking>${red ? 'Default' : 'Disable'}</Networking>`,
    '  <VGpu>Disable</VGpu>',
    '  <AudioInput>Disable</AudioInput>',
    '  <VideoInput>Disable</VideoInput>',
    '  <PrinterRedirection>Disable</PrinterRedirection>',
    // Sin portapapeles compartido y con el cliente protegido (AppContainer) de Windows Sandbox.
    '  <ClipboardRedirection>Disable</ClipboardRedirection>',
    '  <ProtectedClient>Enable</ProtectedClient>',
    ...(carpeta === null
      ? []
      : [
          '  <MappedFolders>',
          '    <MappedFolder>',
          `      <HostFolder>${escaparXml(carpeta)}</HostFolder>`,
          `      <SandboxFolder>${o.destino ?? CARPETA_EN_SANDBOX}</SandboxFolder>`,
          `      <ReadOnly>${o.escritura === true ? 'false' : 'true'}</ReadOnly>`,
          '    </MappedFolder>',
          '  </MappedFolders>',
        ]),
    '</Configuration>',
    '',
  ].join('\r\n');
}

/**
 * Carpetas que nunca se mapean (B2): las del usuario (el perfil, su carpeta padre y sus carpetas
 * conocidas) no pueden ser ni contener la carpeta mapeada; las del sistema, además, tampoco
 * pueden contenerla.
 */
export interface CarpetasVetadasSandbox {
  usuario: string[];
  sistema: string[];
}

/** Listas de Windows a partir del entorno (más las rutas protegidas del sistema ya conocidas). */
export function carpetasVetadasWindows(
  e: NodeJS.ProcessEnv,
  protegidas: readonly string[],
): CarpetasVetadasSandbox {
  const j = path.win32.join;
  const usuario: string[] = [];
  const perfil = e.USERPROFILE;
  if (perfil && esRutaDeUnidad(perfil)) {
    usuario.push(perfil, path.win32.dirname(perfil));
    for (const c of [
      'Desktop',
      'Documents',
      'Downloads',
      'Pictures',
      'Music',
      'Videos',
      'OneDrive',
      'AppData',
      j('AppData', 'Local'),
      j('AppData', 'LocalLow'),
      j('AppData', 'Roaming'),
      '.ssh',
    ]) {
      usuario.push(j(perfil, c));
    }
  }
  for (const v of [e.PUBLIC, e.OneDrive, e.LOCALAPPDATA, e.APPDATA]) {
    if (v && esRutaDeUnidad(v)) usuario.push(v);
  }
  const sistema = [
    ...protegidas,
    e.ProgramFiles ?? String.raw`C:\Program Files`,
    e['ProgramFiles(x86)'] ?? String.raw`C:\Program Files (x86)`,
    e.ProgramData ?? String.raw`C:\ProgramData`,
  ].filter((r) => esRutaDeUnidad(r));
  return { usuario, sistema };
}

const relWin = (de: string, a: string): string => path.win32.relative(de, a);
/** ¿`hija` es `madre` o está dentro? (rutas de Windows, sin distinguir mayúsculas). */
export function contieneWin(madre: string, hija: string): boolean {
  const r = relWin(madre, hija);
  return r === '' || (!r.startsWith('..') && !path.win32.isAbsolute(r));
}

/**
 * ¿Se puede mapear `carpeta`? No si es o contiene una carpeta vetada (del usuario, del sistema o
 * `extra`, como la carpeta de datos de WolfCore Dev), ni si está dentro de una del sistema.
 */
export function carpetaVetada(
  carpeta: string,
  v: CarpetasVetadasSandbox,
  extra: readonly string[] = [],
): boolean {
  for (const r of [...v.usuario, ...v.sistema, ...extra]) if (contieneWin(carpeta, r)) return true;
  return v.sistema.some((s) => contieneWin(s, carpeta));
}

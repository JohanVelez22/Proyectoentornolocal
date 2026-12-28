import type {
  EventoDisco,
  FormatoUnidad,
  LecturaDiscos,
  ResultadoLecturaAdmin,
} from '../discos/tipos';
import { equipoDesconocido, type InfoEquipo } from '../equipo/tipos';
import { ErrorWolf } from '../errores';
import {
  DETALLE_ALMACEN_INSEGURO,
  reglaRestaurable,
  sha256Hex,
  type ReglaExportada,
  type ReglaPorQuitar,
  type ReglaPorRestaurar,
  type RegistroProtegido,
} from './firewallCambiosWin';
import { PROGRAMAS_VIGILADOS, type PerfilRed, type ReglasEntrada } from './firewallWin';
import { resolverReal } from './rutaReal';
import type { EscanerLocal, SalidaEscanerLocal } from './escanerLocal';
import { argumentosPing } from './redWin';
import type { InterfazConexion } from './conexionRed';
import type {
  AdaptadorRed,
  CarpetaCompartida,
  OpcionesPing,
  ResultadoPing,
  ResultadoRecursos,
  VecinoRed,
} from './redWin';
import { validarIpPrivada, validarNombreRecurso } from '../miRed/validacion';
import { desinstalarEnCarpeta } from './rustupRegistro';
import { chmod, mkdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { LanzadorOculto } from './lanzarOculto';
import { descendientesDeHijos } from './procesosWin';
import { ENTORNO_REAL, type EntornoVirtualizado } from './virtualizacionWin';
import type {
  AccesoPathSistema,
  AccesoPathUsuario,
  CarpetaNubeDetectada,
  ComandoManual,
  EditorDisponible,
  EstadoAntivirus,
  EstadoCaptura,
  ConexionActiva,
  EstadoPantalla,
  MemoriaSistema,
  ObjetivoVaciado,
  ResultadoPurga,
  ResultadoVaciadoProceso,
  IdentidadUsuario,
  ProcesoUsuario,
  NavegadorLimpieza,
  RutasCategoriaLimpieza,
  IdCatalogo,
  IdTerminal,
  InstalacionAjena,
  OpcionesAbrirTerminal,
  PerfilFirefoxSistema,
  PlataformaCompleta,
  RangoPuertos,
  ResultadoEscritura,
  ServicioSistema,
  TerminalDisponible,
  AtributosArchivo,
  UnidadDisco,
  AppxInstalada,
  AplicacionDns,
  InterfazDns,
} from './tipos';
import type { EdicionWindows } from './edicionWin';
import type { ProteccionSistema } from './proteccionSistemaWin';
import type {
  InfoProceso,
  ObjetivoFinalizarElevado,
  ResultadoFinalizarElevado,
} from './inspeccionProcesosWin';
import {
  pasosActivarSandbox,
  type CarpetasVetadasSandbox,
  type DisponibilidadSandbox,
} from './sandboxWin';
import type { ResultadoWsl } from './wslWin';
import { CATALOGO_DISTROS_WSL, pasosInstalarWsl } from './wslGuiadoWin';
import type { DiagnosticoWsl, DistroWslInstalable } from './wslGuiadoWin';
import { registroDePasos, type ResultadoPasosElevados } from './pasosElevadosWin';
import { pasosHomeAPro } from './edicionProWin';

export interface OpcionesPlataformaFalsa {
  carpetaDatos?: string;
  carpetaInicio?: string;
  /** Carpeta de configuración de las aplicaciones (`%APPDATA%`). */
  carpetaConfigApps?: string;
  /** Archivo hosts (por defecto, uno que nadie usa: escribir en él falla). */
  rutaHosts?: string;
  idCatalogo?: IdCatalogo;
  /** Sufijo de los ejecutables (por defecto `.exe`, como en Windows). */
  sufijoEjecutable?: string;
}

/** Terminales que la plataforma falsa dice tener (las pruebas pueden cambiarlas). */
export const TERMINALES_FALSAS: TerminalDisponible[] = [
  { id: 'powershell', nombre: 'Windows PowerShell', ruta: 'C:/Windows/powershell.exe' },
  { id: 'cmd', nombre: 'Símbolo del sistema (cmd)', ruta: 'C:/Windows/cmd.exe' },
];

/** Editores que la plataforma falsa dice tener (las pruebas pueden cambiarlos). */
export const EDITORES_FALSOS: EditorDisponible[] = [
  { id: 'vscode', nombre: 'Visual Studio Code', ruta: 'C:/Falso/Code.exe' },
  { id: 'sublime', nombre: 'Sublime Text', ruta: 'C:/Falso/sublime_text.exe' },
];

/**
 * Plataforma para pruebas: todo en memoria y registrado en campos públicos. Nunca toca el
 * sistema real (ni el hosts, ni el almacén de certificados, ni el PATH ni las variables del
 * usuario, ni abre ventanas). Lo único que escribe en disco es el respaldo del PATH y el hosts,
 * y solo en las rutas que le pasa la prueba.
 */
export class PlataformaFalsa implements PlataformaCompleta {
  /** PATH del usuario. */
  path: string[] = [];
  /** Variables de entorno persistentes del usuario. */
  readonly variables = new Map<string, string>();
  /** Terminales pedidas. */
  readonly terminales: {
    cwd: string;
    env?: Record<string, string | undefined>;
    comando?: string[];
    terminal?: IdTerminal | null;
  }[] = [];
  /** Ejecutables que `buscarEjecutable` encuentra (nombre → ruta). */
  readonly ejecutables = new Map<string, string>();
  /** Hijos directos de cada PID (`descendientes` los recorre). */
  readonly hijos = new Map<number, number[]>();
  /** Procesos vivos (PID → ejecutable). */
  readonly procesos = new Map<number, string>();
  /** Ruta completa del ejecutable de cada PID (`rutaProceso`). */
  readonly rutasProceso = new Map<number, string>();
  /** Dueños de puertos. */
  readonly puertos = new Map<number, { pid: number; nombre: string }>();
  /** Huellas de certificados instalados. */
  readonly certificados = new Set<string>();
  readonly urlsAbiertas: string[] = [];
  readonly matados: number[] = [];
  rangos: RangoPuertos[] = [];
  servicios = new Map<string, ServicioSistema['estado']>();
  vcRedist = true;
  /** Lo que devuelve `entornoVirtualizado`. */
  virtualizado: EntornoVirtualizado = ENTORNO_REAL;
  /** Lo que devuelve `enlazadorMsvc`. */
  enlazador = true;
  /** `UninstallString` de la entrada de rustup en el registro falso (null: no hay). */
  entradaRustup: string | null = null;
  /** Veces que se pidió instalar el VC++. */
  vcRedistInstalaciones = 0;
  /** Servicios del sistema detenidos con elevación. */
  readonly serviciosDetenidos: string[] = [];
  /** Veces que se quitó el solo lectura del hosts (lo quita de verdad en `rutaHosts`). */
  soloLecturaQuitado = 0;
  /** Lo que devuelve `antivirus` (null: sin antivirus o ilegible). */
  antivirusEstado: EstadoAntivirus | null = null;
  /** Instalaciones de Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay y EnvKit que dice haber (`instalacionesAjenas`). */
  instalaciones: InstalacionAjena[] = [];
  /** Perfil de red por IP (`perfilRedDe`); sin entrada, null. */
  perfiles = new Map<string, PerfilRed>();
  /** Lo que devuelve `reglasEntradaPermitidas`. */
  reglasEntrada: ReglasEntrada = { ok: true, reglas: [] };
  /** Reglas que existen pero no salen en `reglasEntrada` (p. ej. una que pasó a Block). */
  reglasFirewallExtra: ReglaExportada[] = [];
  /** Datos de la regla completa por `Name` (lo que no se indique, valores de una regla de entrada Allow). */
  readonly reglasFirewallDetalle = new Map<string, Partial<ReglaExportada>>();
  /** Simula el UAC: true = el usuario contesta que no. */
  uacCancelado = false;
  /** Reglas que el "script elevado" no consigue borrar (error de Windows). */
  readonly firewallNoBorrables = new Set<string>();
  /** Lo que ocurre mientras el usuario contesta el UAC (cambios entre la lista y el borrado). */
  alElevarFirewall: (() => void) | null = null;
  /** Pedidos de quitar y de restaurar reglas que llegaron a elevarse. */
  readonly pedidosQuitarReglas: ReglaPorQuitar[][] = [];
  readonly pedidosRestaurarReglas: ReglaPorRestaurar[][] = [];
  /** `exportarReglasFirewall` devuelve null (no se pudo leer). */
  exportarFirewallFalla = false;
  /** Lo que devuelve `tailscale` (por defecto, no instalado). */
  tailscaleEstado: { ruta: string | null; sesion: boolean } = { ruta: null, sesion: false };
  /** Archivos que se pidió restringir al usuario. */
  readonly restringidos: string[] = [];
  readonly restringidasCarpetas: string[] = [];
  firefox: string[] = [];
  /** Perfiles (rutas de `firefox`) fuera de la carpeta de Firefox. */
  readonly firefoxFuera = new Set<string>();
  /** Perfiles de Firefox abiertos (`firefoxEnUso`). */
  readonly firefoxAbiertos = new Set<string>();
  /** Raíces del sistema en PEM ('' = no hay; `raicesSistema` lanza). */
  raices = '';
  /** Veces que se leyeron las raíces del sistema. */
  raicesLeidas = 0;
  documentos = '/documentos';
  /** Prefijos de `npm install -g` del usuario. */
  npmGlobal: string[] = [];
  /** Carpetas conocidas de Docker y Podman (`carpetasContenedores`). */
  contenedores: Record<'docker' | 'podman', string[]> = { docker: [], podman: [] };

  constructor(private readonly o: OpcionesPlataformaFalsa = {}) {}

  rutaHosts(): string {
    return this.o.rutaHosts ?? path.join(this.carpetaDatos(), 'hosts-falso');
  }

  async escribirComoAdmin(destino: string, contenido: string): Promise<ResultadoEscritura> {
    await mkdir(path.dirname(destino), { recursive: true });
    await writeFile(destino, contenido, 'utf8');
    return { ok: true };
  }

  /** Primer puerto sin privilegios (1 como Windows; las pruebas lo suben a 1024 para Linux/macOS). */
  minimoSinPrivilegios = 1;
  puertoMinimoSinPrivilegios(): number {
    return this.minimoSinPrivilegios;
  }

  async quienUsaPuerto(puerto: number): Promise<{ pid: number; nombre: string } | null> {
    return this.puertos.get(puerto) ?? null;
  }

  async duenosDePuertos(puertos: number[]): Promise<Map<number, { pid: number; nombre: string }>> {
    const res = new Map<number, { pid: number; nombre: string }>();
    for (const p of puertos) {
      const d = this.puertos.get(p);
      if (d) res.set(p, d);
    }
    return res;
  }

  async instalarCertificadoUsuario(): Promise<ResultadoEscritura> {
    return { ok: true };
  }

  async quitarCertificadoUsuario(huella: string): Promise<ResultadoEscritura> {
    this.certificados.delete(huella);
    return { ok: true };
  }

  async certificadoInstalado(huella: string): Promise<boolean> {
    return this.certificados.has(huella);
  }

  async procesoVivo(pid: number): Promise<{ vivo: boolean; ejecutable?: string }> {
    const e = this.procesos.get(pid);
    return e === undefined ? { vivo: false } : { vivo: true, ejecutable: e };
  }

  async rutaProceso(pid: number): Promise<string | null> {
    return this.procesos.has(pid) ? (this.rutasProceso.get(pid) ?? null) : null;
  }

  /**
   * Ruta, hora y permisos de cada PID (`inspeccionarProcesos`). Solo salen los que siguen en
   * `procesos`, como en Windows. Simula procesos: nunca mira los reales del equipo.
   */
  readonly infoProcesos = new Map<number, InfoProceso>();
  /** Lo que se pidió finalizar con permiso de administrador (nunca se eleva nada de verdad). */
  readonly finalizadosElevados: ObjetivoFinalizarElevado[] = [];
  /**
   * Respuesta simulada del UAC. Con 'finalizado' se comprueba, como el script elevado, que la ruta
   * y la hora exacta sigan siendo las del proceso; si no, devuelve 'cambio' sin tocar nada.
   */
  respuestaElevada: ResultadoFinalizarElevado = 'finalizado';

  async inspeccionarProcesos(pids: number[]): Promise<Map<number, InfoProceso>> {
    const res = new Map<number, InfoProceso>();
    for (const pid of pids) {
      const i = this.infoProcesos.get(pid);
      if (i && this.procesos.has(pid)) res.set(pid, { ...i });
    }
    return res;
  }

  async finalizarProcesoElevado(o: ObjetivoFinalizarElevado): Promise<ResultadoFinalizarElevado> {
    this.finalizadosElevados.push({ ...o });
    if (this.respuestaElevada !== 'finalizado') return this.respuestaElevada;
    const i = this.infoProcesos.get(o.pid);
    if (!i || !this.procesos.has(o.pid)) return 'inexistente';
    if (i.ruta?.toLowerCase() !== o.ruta.toLowerCase() || i.creadoExacto !== o.creadoExacto) {
      return 'cambio';
    }
    this.procesos.delete(o.pid);
    this.infoProcesos.delete(o.pid);
    return 'finalizado';
  }

  /** Si es true, `matarArbol` falla la prueba: liberar memoria nunca debe matar. */
  prohibirMatar = false;

  async matarArbol(pid: number): Promise<void> {
    if (this.prohibirMatar) throw new Error(`PROHIBIDO matar procesos (pid ${pid})`);
    this.matados.push(pid);
    this.procesos.delete(pid);
  }

  /** PID atados al ciclo de vida de la app (F8). */
  readonly atados: number[] = [];
  /** Para probar el fallo: `atarAlCicloDeVida` devuelve false. */
  atarFalla = false;

  /** Lo que el supervisor pidió comprobar en cada PID. */
  readonly atadosEsperado: Array<{ ruta: string; desdeMs: number } | undefined> = [];

  async atarAlCicloDeVida(
    pid: number,
    esperado?: { ruta: string; desdeMs: number },
  ): Promise<boolean> {
    if (this.atarFalla) return false;
    this.atadosEsperado.push(esperado);
    this.atados.push(pid);
    return true;
  }

  async abrirUrl(url: string): Promise<void> {
    this.urlsAbiertas.push(url);
  }

  ejecutable(nombre: 'nginx' | 'httpd' | 'php-cgi' | 'php' | 'cloudflared'): string {
    return this.nombreEjecutable(nombre);
  }

  async carpetaDocumentos(): Promise<string> {
    return this.documentos;
  }

  /** Lo que devuelve `carpetasNube` (la prueba pone aquí las suyas; nunca las reales). */
  carpetasNubeFalsas: CarpetaNubeDetectada[] = [];

  async carpetasNube(): Promise<CarpetaNubeDetectada[]> {
    return this.carpetasNubeFalsas.map((c) => ({ ...c }));
  }

  /** Rutas que la prueba marca como «solo en la nube». */
  soloNubeFalsos = new Set<string>();

  async detectorSoloNube(): Promise<(ruta: string) => boolean> {
    return (ruta) => this.soloNubeFalsos.has(ruta);
  }

  carpetaDatos(): string {
    return this.o.carpetaDatos ?? '/datos-falsos/WolfCoreDev';
  }

  /** Lo que devuelve `carpetasDelSistema` (la prueba pone aquí las suyas). */
  carpetasSistema: string[] = [];

  /** Lo que devuelve `carpetasPerfil` (la prueba pone aquí las suyas). */
  carpetasDePerfil: string[] = [];

  carpetasPerfil(): string[] {
    return [...this.carpetasDePerfil];
  }

  carpetaConfigApps(): string {
    return this.o.carpetaConfigApps ?? '/appdata-falso';
  }

  carpetasDelSistema(): string[] {
    return [...this.carpetasSistema];
  }

  carpetaInicio(): string {
    return this.o.carpetaInicio ?? '/inicio-falso';
  }

  idCatalogo(): IdCatalogo {
    return this.o.idCatalogo ?? 'win-x64';
  }

  nombreEjecutable(base: string): string {
    const sufijo = this.o.sufijoEjecutable ?? '.exe';
    return sufijo && base.toLowerCase().endsWith(sufijo) ? base : base + sufijo;
  }

  carpetasNpmGlobal(): string[] {
    return [...this.npmGlobal];
  }

  async carpetasContenedores(motor: 'docker' | 'podman'): Promise<string[]> {
    return [...this.contenedores[motor]];
  }

  async buscarEjecutable(nombre: string): Promise<string | null> {
    return this.ejecutables.get(nombre) ?? null;
  }

  /** PATH del sistema simulado (G2h): sin registro ni UAC. */
  pathSistemaValor = '';
  pathSistemaTipo = 'ExpandString';
  readonly pathSistemaEscrituras: { valor: string; esperado: string }[] = [];
  /** Si se pone, `escribir` devuelve esto sin cambiar nada (cancelado, denegado…). */
  pathSistemaResultado: ResultadoEscritura | null = null;
  /** Si es `false`, el valor no «cabe» en el comando elevado (prueba del límite de línea). */
  pathSistemaCabe = true;

  pathSistema(): AccesoPathSistema {
    return {
      valorCrudo: async () => ({ valor: this.pathSistemaValor, tipo: this.pathSistemaTipo }),
      cabe: () => this.pathSistemaCabe,
      escribir: async (valor, esperado, confirmado) => {
        if (confirmado !== true) return { ok: false, motivo: 'denegado' };
        if (this.pathSistemaResultado) return this.pathSistemaResultado;
        if (esperado !== this.pathSistemaValor) {
          return { ok: false, motivo: 'error', detalle: 'cambio-concurrente' };
        }
        this.pathSistemaEscrituras.push({ valor, esperado });
        this.pathSistemaValor = valor;
        return { ok: true };
      },
    };
  }

  pathUsuario(o: { respaldo?: string } = {}): AccesoPathUsuario {
    return {
      valorCrudo: async () => ({ valor: this.path.join(';'), tipo: 'ExpandString' }),
      leer: async () => [...this.path],
      escribir: async (entradas) => {
        if (o.respaldo) {
          await mkdir(path.dirname(o.respaldo), { recursive: true });
          await writeFile(o.respaldo, this.path.join(';'), { encoding: 'utf8', flag: 'wx' }).catch(
            (e: unknown) => {
              if ((e as { code?: string }).code !== 'EEXIST') throw e;
            },
          );
        }
        this.path = [...entradas];
      },
    };
  }

  async leerVariableUsuario(nombre: string): Promise<string | null> {
    return this.variables.get(nombre) ?? null;
  }

  async variableUsuario(nombre: string, valor: string | null): Promise<ResultadoEscritura> {
    if (valor === null) this.variables.delete(nombre);
    else this.variables.set(nombre, valor);
    return { ok: true };
  }

  async abrirTerminal(cwd: string, o: OpcionesAbrirTerminal = {}): Promise<void> {
    this.terminales.push({ cwd, ...o });
  }

  /** Terminales instaladas (cambiables en la prueba). */
  instaladas: TerminalDisponible[] = [...TERMINALES_FALSAS];

  async terminalesInstaladas(): Promise<TerminalDisponible[]> {
    return [...this.instaladas];
  }

  /** Editores instalados (cambiables en la prueba). */
  editores: EditorDisponible[] = [...EDITORES_FALSOS];

  async editoresInstalados(): Promise<EditorDisponible[]> {
    return [...this.editores];
  }

  /** Sin lanzador oculto: los procesos se lanzan con el `spawn` (falso) de la prueba. */
  lanzadorOculto(carpetaTmp?: string): LanzadorOculto | null {
    void carpetaTmp;
    return null;
  }

  async descendientes(pids: number[]): Promise<Map<number, number[]>> {
    return descendientesDeHijos(this.hijos, pids);
  }

  async rangosReservados(): Promise<RangoPuertos[]> {
    return [...this.rangos];
  }

  async serviciosSistema(nombres: string[]): Promise<ServicioSistema[]> {
    return nombres.map((nombre) => ({ nombre, estado: this.servicios.get(nombre) ?? 'no-existe' }));
  }

  async limpiarEntradaRustup(carpetaDatos: string): Promise<'ausente' | 'quitada' | 'ajena'> {
    if (this.entradaRustup === null) return 'ausente';
    if (!desinstalarEnCarpeta(this.entradaRustup, carpetaDatos)) return 'ajena';
    this.entradaRustup = null;
    return 'quitada';
  }

  async enlazadorMsvc(): Promise<boolean> {
    return this.enlazador;
  }

  async vcRedistInstalado(): Promise<boolean> {
    return this.vcRedist;
  }

  async entornoVirtualizado(): Promise<EntornoVirtualizado> {
    return this.virtualizado;
  }

  async perfilesFirefox(): Promise<PerfilFirefoxSistema[]> {
    return this.firefox.map((ruta) => ({ ruta, fuera: this.firefoxFuera.has(ruta) }));
  }

  async firefoxEnUso(perfil: string): Promise<boolean> {
    return this.firefoxAbiertos.has(perfil);
  }

  async raicesSistema(): Promise<string> {
    this.raicesLeidas++;
    if (!this.raices) throw new Error('Sin raíces del sistema (falsa)');
    return this.raices;
  }

  async detenerServicioSistema(nombre: string): Promise<ResultadoEscritura> {
    this.serviciosDetenidos.push(nombre);
    if (this.servicios.has(nombre)) this.servicios.set(nombre, 'detenido');
    return { ok: true };
  }

  async quitarSoloLecturaHosts(): Promise<ResultadoEscritura> {
    this.soloLecturaQuitado++;
    await chmod(this.rutaHosts(), 0o666);
    return { ok: true };
  }

  /** MSI que se habrían instalado elevados (ruta y huella); nada se instala de verdad. */
  readonly msiElevados: { ruta: string; sha256: string }[] = [];
  /** Lo que devuelve `instalarMsiElevado` (pruebas). */
  resultadoMsi: ResultadoEscritura = { ok: true };

  async instalarMsiElevado(ruta: string, sha256: string): Promise<ResultadoEscritura> {
    this.msiElevados.push({ ruta, sha256 });
    return this.resultadoMsi;
  }

  /** Túneles de WireGuard que se habrían activado/desactivado (pruebas); nada toca el sistema. */
  readonly wireguardActivados: string[] = [];
  readonly wireguardDesactivados: string[] = [];
  resultadoWireguard: ResultadoEscritura = { ok: true };
  estadoWireguard: 'activo' | 'inactivo' | 'ausente' = 'ausente';

  async wireguardActivar(conf: string): Promise<ResultadoEscritura> {
    this.wireguardActivados.push(conf);
    return this.resultadoWireguard;
  }
  async wireguardDesactivar(nombre: string): Promise<ResultadoEscritura> {
    this.wireguardDesactivados.push(nombre);
    return this.resultadoWireguard;
  }
  async wireguardEstado(): Promise<'activo' | 'inactivo' | 'ausente'> {
    return this.estadoWireguard;
  }

  readonly wireguardInstalados: { ruta: string; sha256: string; log: string }[] = [];
  firmaInstaladorWgValida = true;
  wireguardProgramaInstaladoVal = false;

  async wireguardInstalar(ruta: string, sha256: string, log: string): Promise<ResultadoEscritura> {
    this.wireguardInstalados.push({ ruta, sha256, log });
    return this.resultadoWireguard;
  }
  async wireguardVerificarFirmaInstalador(): Promise<boolean> {
    return this.firmaInstaladorWgValida;
  }
  async wireguardProgramaInstalado(): Promise<boolean> {
    return this.wireguardProgramaInstaladoVal;
  }

  async instalarVcRedist(): Promise<ResultadoEscritura> {
    this.vcRedistInstalaciones++;
    this.vcRedist = true;
    return { ok: true };
  }

  async antivirus(): Promise<EstadoAntivirus | null> {
    return this.antivirusEstado;
  }

  /** Pruebas: false simula una carpeta cuyo dueño es otro usuario. */
  duenoPropio = true;
  readonly duenosComprobados: string[] = [];
  async duenoEsUsuario(ruta: string): Promise<boolean> {
    this.duenosComprobados.push(ruta);
    return this.duenoPropio;
  }

  async restringirAlUsuario(ruta: string, o: { carpeta?: boolean } = {}): Promise<boolean> {
    this.restringidos.push(ruta);
    if (o.carpeta) this.restringidasCarpetas.push(ruta);
    return true;
  }

  async instalacionesAjenas(): Promise<InstalacionAjena[]> {
    return this.instalaciones.map((i) => ({ ...i }));
  }

  async perfilRedDe(ip: string): Promise<PerfilRed | null> {
    return this.perfiles.get(ip) ?? null;
  }

  /** Lo que devuelve libreOffice (por defecto, no instalado). */
  libreOfficeRuta: string | null = null;

  async libreOffice(): Promise<string | null> {
    return this.libreOfficeRuta;
  }

  /** Lo que devuelve capturaDisponible (por defecto, disponible sin permiso que pedir). */
  estadoCaptura: EstadoCaptura = { disponible: true, permiso: 'no_aplica' };

  async capturaDisponible(): Promise<EstadoCaptura> {
    return { ...this.estadoCaptura };
  }

  /** Procesos que ve `procesosDelUsuario` (D36); la prueba los pone y los cambia. */
  procesosUsuario: ProcesoUsuario[] = [];
  identidad: IdentidadUsuario = { usuario: 'S-1-5-21-yo', sesion: 1 };
  carpetasProtegidas: string[] = [
    String.raw`C:\Windows`,
    String.raw`C:\Program Files\Windows Defender`,
  ];
  /** Si es true, `procesosDelUsuario` falla (listado fallido). */
  fallaListado = false;
  /** Veces que se leyó la lista de procesos. */
  listados = 0;
  /** Conexiones TCP en curso que ve `conexionesActivas`; `fallaConexiones` simula no poder leerlas. */
  conexiones: ConexionActiva[] = [];
  fallaConexiones = false;
  async procesosDelUsuario(): Promise<ProcesoUsuario[]> {
    this.listados++;
    if (this.fallaListado) throw new ErrorWolf('memoria.no_disponible', 'listado fallido');
    return this.procesosUsuario.map((p) => ({ ...p }));
  }

  /** Consultas puntuales por PID (M2); `fallaConsultaPid` simula no poder consultar. */
  readonly consultasPid: number[] = [];
  fallaConsultaPid = false;

  async inicioDeProceso(pid: number): Promise<string | null> {
    this.consultasPid.push(pid);
    if (this.fallaConsultaPid) throw new ErrorWolf('memoria.no_disponible', 'consulta fallida');
    return this.procesosUsuario.find((x) => x.pid === pid)?.inicio ?? null;
  }

  /** En la falsa, un `inicio` numérico son milisegundos desde 1970; otro texto es «muy antiguo». */
  inicioAnteriorA(inicio: string, instanteMs: number): boolean {
    return /^\d+$/.test(inicio) ? Number(inicio) < instanteMs : true;
  }

  async conexionesActivas(): Promise<ConexionActiva[]> {
    if (this.fallaConexiones) throw new ErrorWolf('memoria.no_disponible', 'sin conexiones');
    return this.conexiones.map((c) => ({ ...c }));
  }

  async identidadActual(): Promise<IdentidadUsuario> {
    return { ...this.identidad };
  }

  // ---- Liberar memoria (D54b): nada toca el equipo real ----

  /** Lo que ve `memoriaDelSistema`; null = no se puede medir. */
  memoria: MemoriaSistema | null = {
    total: 16 * 1024 ** 3,
    disponible: 8 * 1024 ** 3,
    libre: 2 * 1024 ** 3,
    listaEspera: 6 * 1024 ** 3,
  };
  /** Qué parte del conjunto de trabajo queda tras vaciarlo (por defecto, el 10 %). */
  restoTrasVaciar = 0.1;
  /** Cada llamada a `vaciarWorkingSets`, con lo que recibió. */
  readonly vaciados: ObjetivoVaciado[][] = [];
  fallaVaciado = false;
  /** Lo que contesta `purgarListaEspera` y las veces que se pidió. */
  resultadoPurga: ResultadoPurga = { ok: true };
  /** Lo que contesta `estadoPantalla`; null = no se pudo leer. */
  pantalla: EstadoPantalla | null = 'libre';
  async estadoPantalla(): Promise<EstadoPantalla | null> {
    return this.pantalla;
  }
  purgas = 0;
  async memoriaDelSistema(): Promise<MemoriaSistema | null> {
    return this.memoria ? { ...this.memoria } : null;
  }

  /** Imita al script real: pid, dueño, sesión, inicio y servicio se comprueban antes de vaciar. */
  async vaciarWorkingSets(objetivos: ObjetivoVaciado[]): Promise<ResultadoVaciadoProceso[]> {
    this.vaciados.push(objetivos.map((o) => ({ ...o })));
    if (this.fallaVaciado) throw new ErrorWolf('memoria.no_disponible', 'vaciado fallido');
    return objetivos.map((o) => {
      const p = this.procesosUsuario.find((x) => x.pid === o.pid);
      if (
        !p ||
        p.usuario !== this.identidad.usuario ||
        p.sesion !== this.identidad.sesion ||
        p.servicio === true ||
        p.inicio !== o.inicio
      ) {
        return { pid: o.pid, estado: 'cambio', antes: 0, despues: 0 };
      }
      if (p.elevado === true) {
        return { pid: o.pid, estado: 'no-se-pudo', antes: p.memoria, despues: p.memoria };
      }
      const antes = p.memoria;
      const despues = Math.floor(antes * this.restoTrasVaciar);
      p.memoria = despues;
      if (this.memoria) this.memoria.disponible += antes - despues;
      return { pid: o.pid, estado: 'vaciado', antes, despues };
    });
  }

  async purgarListaEspera(): Promise<ResultadoPurga> {
    this.purgas++;
    if (this.resultadoPurga.ok && this.memoria) {
      this.memoria.libre = (this.memoria.libre ?? 0) + (this.memoria.listaEspera ?? 0);
      this.memoria.listaEspera = 0;
    }
    return this.resultadoPurga;
  }

  rutasProtegidas(): string[] {
    return [...this.carpetasProtegidas];
  }

  // ---- Limpieza de disco (D37): todo apunta a un árbol temporal que pone la prueba ----

  /** Lo que devuelve `rutasLimpieza` (la prueba lo llena con rutas de su carpeta temporal). */
  limpieza: RutasCategoriaLimpieza[] = [];
  /** Navegadores "abiertos"; null = no se puede saber (la lectura falla). */
  navegadoresAbiertosFalsos: NavegadorLimpieza[] | null = [];
  administrador = false;
  /** Papelera falsa: si es true, `aPapelera` registra y MUEVE el archivo a `papeleraDestino`. */
  papeleraDisponible = true;
  readonly enPapelera: string[] = [];
  /** Carpeta que recibe lo "enviado a la papelera" (si no, solo se registra y se deja donde está). */
  papeleraDestino: string | null = null;
  /** Bloque E: tamaño que devuelve `tamanoPapelera`; `null` simula "no se pudo consultar". */
  tamanoPapeleraFalso: { bytes: number; elementos: number } | null = { bytes: 0, elementos: 0 };
  /** Veces que se llamó a `vaciarPapelera` (las pruebas comprueban que NO se llama sin confirmar). */
  vaciarPapeleraLlamadas = 0;
  /** Si es false, `vaciarPapelera` devuelve false (simula un fallo al vaciar). */
  puedeVaciarPapelera = true;
  /** Bloque F: lo que devuelve `listarAppx` (apps instaladas del usuario). */
  appxInstaladas: AppxInstalada[] = [];
  /** Bloque F: PackageFullName de cada `desinstalarAppx` (las pruebas comprueban qué se quitó). */
  appxDesinstaladas: string[] = [];
  /** Si es false, `desinstalarAppx` devuelve false (simula un fallo al desinstalar). */
  puedeDesinstalarAppx = true;

  async rutasLimpieza(): Promise<RutasCategoriaLimpieza[]> {
    return this.limpieza.map((c) => ({ ...c, rutas: [...c.rutas] }));
  }

  /** Lo que devuelve wslDistribuciones (por defecto, WSL no disponible). */
  wslFalso: ResultadoWsl = { estado: 'no-disponible', ruta: null, distribuciones: [] };

  async wslDistribuciones(): Promise<ResultadoWsl> {
    return structuredClone(this.wslFalso);
  }

  /** Lo que devuelve wslDiagnostico (por defecto, sin WSL, con lo demás desconocido). */
  diagnosticoWslFalso: Omit<DiagnosticoWsl, 'lista'> = {
    motor: 'no',
    maquinaVirtual: 'desconocido',
    subsistema: 'desconocido',
    virtualizacion: 'desconocido',
    reinicioPendiente: 'desconocido',
  };
  /** Lo que devuelve wslDistribucionesEnLinea. */
  distrosEnLineaFalsas: DistroWslInstalable[] = [...CATALOGO_DISTROS_WSL];
  /** Cada petición de instalar WSL (la distribución o null). Nunca ejecuta nada. */
  readonly instalarWslPedidos: (string | null)[] = [];
  /** Resultado forzado de instalar WSL / cambiar a Pro (por defecto, bien; `uacCancelado` cancela). */
  resultadoInstalarWsl: ResultadoPasosElevados['resultado'] | null = null;
  cambiarAProLlamadas = 0;
  resultadoCambiarAPro: ResultadoPasosElevados['resultado'] | null = null;
  puntoRestauracionLlamadas = 0;
  resultadoPuntoRestauracion: ResultadoEscritura | null = null;
  ultimaDescripcionPunto: string | undefined = undefined;
  reinicioPedidos = 0;
  cancelarReinicioPedidos = 0;

  async wslDiagnostico(): Promise<DiagnosticoWsl> {
    return { lista: structuredClone(this.wslFalso), ...this.diagnosticoWslFalso };
  }

  /** Veces que se pidió abrir «Características de Windows» (nunca abre nada). */
  caracteristicasAbiertas = 0;

  async abrirCaracteristicasWindows(): Promise<boolean> {
    this.caracteristicasAbiertas++;
    return true;
  }

  async wslDistribucionesEnLinea(): Promise<DistroWslInstalable[]> {
    return [...this.distrosEnLineaFalsas];
  }

  private pasosFalsos(
    pasos: ReturnType<typeof pasosHomeAPro>,
    forzado: ResultadoEscritura | null,
  ): ResultadoPasosElevados {
    const resultado: ResultadoEscritura = this.uacCancelado
      ? { ok: false, motivo: 'cancelado' }
      : (forzado ?? { ok: true });
    return {
      resultado,
      pasos: registroDePasos(pasos, resultado.ok ? { tipo: 'ok' } : { tipo: 'nada' }),
    };
  }

  async instalarWsl(distro: string | null): Promise<ResultadoPasosElevados> {
    const pasos = pasosInstalarWsl(distro);
    this.instalarWslPedidos.push(distro);
    return this.pasosFalsos(pasos, this.resultadoInstalarWsl);
  }

  async cambiarEdicionAPro(): Promise<ResultadoPasosElevados> {
    this.cambiarAProLlamadas++;
    return this.pasosFalsos(pasosHomeAPro(), this.resultadoCambiarAPro);
  }

  proteccionFalsa: ProteccionSistema = { estado: 'activa', porDirectiva: false };
  proteccionAbierta = 0;
  resultadoAbrirProteccion = true;

  async proteccionSistema(): Promise<ProteccionSistema> {
    return { ...this.proteccionFalsa };
  }

  async abrirProteccionSistema(): Promise<boolean> {
    this.proteccionAbierta++;
    return this.resultadoAbrirProteccion;
  }

  async crearPuntoRestauracion(descripcion?: string): Promise<ResultadoEscritura> {
    this.puntoRestauracionLlamadas++;
    this.ultimaDescripcionPunto = descripcion;
    if (this.uacCancelado) return { ok: false, motivo: 'cancelado' };
    return this.resultadoPuntoRestauracion ?? { ok: true };
  }

  async programarReinicio(): Promise<ResultadoEscritura> {
    this.reinicioPedidos++;
    return { ok: true };
  }

  async cancelarReinicio(): Promise<ResultadoEscritura> {
    this.cancelarReinicioPedidos++;
    return { ok: true };
  }

  /** Lo que devuelve edicionWindows (por defecto, Pro). */
  edicionFalsa: EdicionWindows | null = { id: 'Professional', clase: 'pro' };

  async edicionWindows(): Promise<EdicionWindows | null> {
    return this.edicionFalsa ? { ...this.edicionFalsa } : null;
  }

  /** Windows Sandbox (G5c): por defecto, no disponible por edición Home (como el equipo real). */
  sandboxFalso: DisponibilidadSandbox = { disponible: false, motivo: 'edicion-home' };
  /** Los `.wsb` que se pidieron abrir (nunca se abre nada de verdad). */
  sandboxAbiertos: string[] = [];

  /** Carpetas vetadas del Sandbox (por defecto, ninguna). */
  vetadasSandbox: CarpetasVetadasSandbox = { usuario: [], sistema: [] };
  /** Generador de claves SSH del sistema (por defecto, no hay: la clave la crea la biblioteca). */
  generadorSshFalso: string | null = null;
  generadorClavesSsh(): string | null {
    return this.generadorSshFalso;
  }

  /** Ruta inventada de csc.exe («Crear scripts»); null por omisión. Nunca se ejecuta. */
  compiladorCsharpFalso: string | null = null;
  compiladorCsharp(): string | null {
    return this.compiladorCsharpFalso;
  }

  /** Antivirus inventado de «Revisar archivo»; por omisión, ninguno (nunca se ejecuta nada real). */
  escanerLocalFalso: EscanerLocal = {
    disponible: false,
    motor: 'clamav',
    instalar: ['sudo apt install clamav'],
  };
  /** Lo que «responde» el antivirus falso (null: no hay antivirus). */
  salidaEscanerFalsa: SalidaEscanerLocal | null = null;
  /** Archivos que se pidieron revisar al antivirus falso. */
  readonly escaneados: string[] = [];
  escanerLocal(): EscanerLocal {
    return this.escanerLocalFalso;
  }
  async escanearConAntivirus(archivo: string): Promise<SalidaEscanerLocal | null> {
    this.escaneados.push(archivo);
    return this.escanerLocalFalso.disponible ? this.salidaEscanerFalsa : null;
  }

  carpetasVetadasSandbox(): CarpetasVetadasSandbox {
    return { usuario: [...this.vetadasSandbox.usuario], sistema: [...this.vetadasSandbox.sistema] };
  }

  async windowsSandbox(): Promise<DisponibilidadSandbox> {
    return { ...this.sandboxFalso };
  }

  /** Veces que se pidió activar Windows Sandbox (nunca ejecuta DISM ni pide UAC). */
  activarSandboxLlamadas = 0;
  /** Resultado forzado de activar el Sandbox (por defecto, bien; `uacCancelado` cancela). */
  resultadoActivarSandbox: ResultadoPasosElevados['resultado'] | null = null;

  async activarWindowsSandbox(): Promise<ResultadoPasosElevados> {
    this.activarSandboxLlamadas++;
    const r = this.pasosFalsos(pasosActivarSandbox(), this.resultadoActivarSandbox);
    // Como en Windows: activada, pero el ejecutable llega al reiniciar.
    if (r.resultado.ok) {
      this.sandboxFalso = { disponible: false, motivo: 'reinicio-pendiente', activable: false };
    }
    return r;
  }

  async abrirWindowsSandbox(archivoWsb: string): Promise<void> {
    if (!this.sandboxFalso.disponible) {
      throw new ErrorWolf('sandbox.no_disponible', 'Windows Sandbox no está disponible.');
    }
    this.sandboxAbiertos.push(archivoWsb);
  }

  async navegadoresAbiertos(): Promise<NavegadorLimpieza[]> {
    if (this.navegadoresAbiertosFalsos === null) throw new Error('no se pudo leer');
    return [...this.navegadoresAbiertosFalsos];
  }

  async esAdministrador(): Promise<boolean> {
    return this.administrador;
  }

  /** Lo que devuelve `unidadesLocales` (la prueba pone aquí sus unidades). */
  unidades: UnidadDisco[] = [];

  async unidadesLocales(): Promise<UnidadDisco[]> {
    return this.unidades.map((u) => ({ ...u }));
  }

  /** Atributos que devuelve `atributosArchivo`, por ruta (sin entrada: no se pudieron leer). */
  atributos = new Map<string, AtributosArchivo>();

  async atributosArchivo(ruta: string): Promise<AtributosArchivo | null> {
    const a = this.atributos.get(ruta);
    return a ? { ...a } : null;
  }

  /** Lo que devuelve `infoEquipo` (la prueba pone aquí el equipo). */
  equipo: InfoEquipo = equipoDesconocido();

  async infoEquipo(): Promise<InfoEquipo> {
    return structuredClone(this.equipo);
  }

  /** Lo que devuelve `saludDiscos` (D57); `null`: la lectura falló. */
  discos: LecturaDiscos | null = null;
  /** Lo que devuelve `saludDiscosAdmin`; por omisión, lo mismo que `discos`. No abre ningún UAC. */
  discosAdmin: ResultadoLecturaAdmin | null = null;
  /** Veces que se pidió la lectura elevada (las pruebas comprueban que nunca fue automática). */
  lecturasAdminDiscos = 0;
  /** Lo que devuelve `eventosDisco`. */
  eventosDeDisco: EventoDisco[] | null = [];

  async saludDiscos(): Promise<LecturaDiscos | null> {
    return this.discos ? structuredClone(this.discos) : null;
  }

  async saludDiscosAdmin(): Promise<ResultadoLecturaAdmin> {
    this.lecturasAdminDiscos++;
    if (this.discosAdmin) return structuredClone(this.discosAdmin);
    return this.discos
      ? { ok: true, lectura: structuredClone(this.discos) }
      : { ok: false, motivo: 'error' };
  }

  /** Lo que devuelve `formatoUnidades`. */
  formatos: FormatoUnidad[] = [];

  async formatoUnidades(): Promise<FormatoUnidad[]> {
    return this.formatos.map((f) => ({ ...f }));
  }

  async eventosDisco(): Promise<EventoDisco[] | null> {
    return this.eventosDeDisco ? structuredClone(this.eventosDeDisco) : null;
  }

  async aPapelera(ruta: string): Promise<boolean> {
    if (!this.papeleraDisponible) return false;
    this.enPapelera.push(ruta);
    if (this.papeleraDestino !== null) {
      await mkdir(this.papeleraDestino, { recursive: true });
      await rename(
        ruta,
        path.join(this.papeleraDestino, `${this.enPapelera.length}-${path.basename(ruta)}`),
      );
    }
    return true;
  }

  registrarPapelera(): void {
    // La falsa no usa la de la app: `aPapelera` ya registra lo enviado.
  }

  async tamanoPapelera(): Promise<{ bytes: number; elementos: number } | null> {
    return this.tamanoPapeleraFalso === null ? null : { ...this.tamanoPapeleraFalso };
  }

  async vaciarPapelera(): Promise<boolean> {
    this.vaciarPapeleraLlamadas++;
    if (!this.puedeVaciarPapelera) return false;
    if (this.tamanoPapeleraFalso !== null) this.tamanoPapeleraFalso = { bytes: 0, elementos: 0 };
    return true;
  }

  async listarAppx(): Promise<AppxInstalada[]> {
    return this.appxInstaladas.map((a) => ({ ...a }));
  }

  async desinstalarAppx(nombreCompleto: string): Promise<boolean> {
    this.appxDesinstaladas.push(nombreCompleto);
    if (!this.puedeDesinstalarAppx) return false;
    this.appxInstaladas = this.appxInstaladas.filter((a) => a.nombreCompleto !== nombreCompleto);
    return true;
  }

  // ---- Servidores DNS (Bloque G): todo simulado, no toca la red del equipo ----

  /** Interfaces físicas que ve `listarDns`. */
  interfacesDnsFalsas: InterfazDns[] = [];
  /** Resultado forzado de `aplicarDns` (por defecto, bien; `uacCancelado` lo cancela). */
  resultadoDns: ResultadoEscritura | null = null;
  /** Cada lote que llegó a `aplicarDns` (para afirmar qué índices e IP se aplicaron). */
  readonly dnsAplicados: AplicacionDns[][] = [];

  async listarDns(): Promise<InterfazDns[]> {
    return this.interfacesDnsFalsas.map((i) => ({
      ...i,
      dnsIPv4: [...i.dnsIPv4],
      dnsIPv6: [...i.dnsIPv6],
    }));
  }

  async aplicarDns(items: readonly AplicacionDns[]): Promise<ResultadoEscritura> {
    this.dnsAplicados.push(items.map((it) => ({ indice: it.indice, ips: [...it.ips] })));
    if (this.uacCancelado) return { ok: false, motivo: 'cancelado' };
    if (this.resultadoDns) return this.resultadoDns;
    // Como el script real: cambia la interfaz por índice si sigue existiendo (si no, la salta).
    for (const it of items) {
      const i = this.interfacesDnsFalsas.find((f) => f.indice === it.indice);
      if (!i) continue;
      i.dnsIPv4 = it.ips.filter((p) => p.includes('.') && !p.includes(':'));
      i.dnsIPv6 = it.ips.filter((p) => p.includes(':'));
    }
    return { ok: true };
  }

  // ---- Mi red (D53): todo simulado, no toca ninguna red ni ningún recurso del equipo ----

  /** Lo que devuelve `carpetasCompartidas` (null: no se pudo leer). */
  carpetasCompartidasFalsas: CarpetaCompartida[] | null = [];
  /** Nombres que se «dejaron de compartir» con la elevación simulada. */
  readonly carpetasQuitadas: string[] = [];
  /** Nombre y ruta de cada petición de dejar de compartir (la elevada comprueba las dos). */
  readonly quitarPedidos: { nombre: string; ruta: string }[] = [];
  /** Veces que se pidió la elevación para dejar de compartir (también la cancelada). */
  dejarDeCompartirLlamadas = 0;
  /** Resultado forzado de `dejarDeCompartir` (por defecto se quita; `uacCancelado` lo cancela). */
  resultadoDejarDeCompartir: ResultadoEscritura | null = null;
  /** Lo que devuelve `adaptadoresRed` (null: no se pudo leer). */
  adaptadoresFalsos: AdaptadorRed[] | null = [];
  /** Lo que devuelve `vecinosRed` (null: no se pudo leer). */
  vecinosFalsos: VecinoRed[] | null = [];
  /** Lo que devuelve `conexionRed` (null: no se pudo leer). */
  conexionFalsa: InterfazConexion[] | null = [];
  /** Lecturas de adaptadores y de ARP (para comprobar que la lectura pasiva no escanea). */
  lecturasRed = 0;
  /** Cada ping pedido, con sus opciones. */
  readonly pingsPedidos: { ip: string; intentos: number }[] = [];
  /** Respuesta de cada IP al ping (ms); sin entrada: no responde. */
  readonly respuestasPing = new Map<string, number>();
  /** Espera simulada de cada ping (ms), cancelable: sirve para probar la cancelación. */
  retardoPingMs = 0;
  /** Pings en curso a la vez y el máximo visto. */
  pingsActivos = 0;
  maxPingsActivos = 0;
  /** Resultado de `recursosDeEquipo` por IP; sin entrada: no accesible. */
  readonly recursosFalsos = new Map<string, ResultadoRecursos>();
  /** IP a las que se les pidió ver sus carpetas compartidas. */
  readonly recursosPedidos: string[] = [];

  async carpetasCompartidas(): Promise<CarpetaCompartida[] | null> {
    return this.carpetasCompartidasFalsas?.map((c) => ({ ...c })) ?? null;
  }

  async dejarDeCompartir(nombre: string, ruta: string): Promise<ResultadoEscritura> {
    validarNombreRecurso(nombre);
    this.dejarDeCompartirLlamadas++;
    this.quitarPedidos.push({ nombre, ruta });
    if (this.uacCancelado) return { ok: false, motivo: 'cancelado' };
    if (this.resultadoDejarDeCompartir) return this.resultadoDejarDeCompartir;
    // Como el script elevado: si la carpeta ya no está en esa ruta, no se toca.
    const actual = this.carpetasCompartidasFalsas?.find((c) => c.nombre === nombre);
    if (actual && actual.ruta !== ruta) {
      return { ok: false, motivo: 'error', detalle: 'la carpeta compartida cambió' };
    }
    this.carpetasQuitadas.push(nombre);
    if (this.carpetasCompartidasFalsas) {
      this.carpetasCompartidasFalsas = this.carpetasCompartidasFalsas.filter(
        (c) => c.nombre !== nombre,
      );
    }
    return { ok: true };
  }

  async adaptadoresRed(): Promise<AdaptadorRed[] | null> {
    this.lecturasRed++;
    return this.adaptadoresFalsos?.map((a) => ({ ...a })) ?? null;
  }

  async vecinosRed(): Promise<VecinoRed[] | null> {
    this.lecturasRed++;
    return this.vecinosFalsos?.map((v) => ({ ...v })) ?? null;
  }

  async conexionRed(): Promise<InterfazConexion[] | null> {
    this.lecturasRed++;
    return this.conexionFalsa === null ? null : structuredClone(this.conexionFalsa);
  }

  async pingEquipo(ip: string, o: OpcionesPing): Promise<ResultadoPing> {
    argumentosPing(ip, o);
    this.pingsPedidos.push({ ip, intentos: o.intentos });
    this.pingsActivos++;
    this.maxPingsActivos = Math.max(this.maxPingsActivos, this.pingsActivos);
    try {
      if (this.retardoPingMs > 0) {
        await new Promise<void>((resolver) => {
          const t = setTimeout(fin, this.retardoPingMs);
          function fin(): void {
            clearTimeout(t);
            o.senal?.removeEventListener('abort', fin);
            resolver();
          }
          o.senal?.addEventListener('abort', fin, { once: true });
        });
      }
    } finally {
      this.pingsActivos--;
    }
    if (o.senal?.aborted)
      return { enviados: o.intentos, recibidos: 0, tiemposMs: [], cancelado: true };
    const ms = this.respuestasPing.get(ip);
    const tiempos = ms === undefined ? [] : Array<number>(o.intentos).fill(ms);
    return {
      enviados: o.intentos,
      recibidos: tiempos.length,
      tiemposMs: tiempos,
      cancelado: false,
    };
  }

  async recursosDeEquipo(ip: string): Promise<ResultadoRecursos> {
    validarIpPrivada(ip);
    this.recursosPedidos.push(ip);
    return this.recursosFalsos.get(ip) ?? { ok: false, motivo: 'inaccesible' };
  }

  async reglasEntradaPermitidas(): Promise<ReglasEntrada> {
    return { ok: this.reglasEntrada.ok, reglas: this.reglasEntrada.reglas.map((r) => ({ ...r })) };
  }

  private reglasFirewallCompletas(): ReglaExportada[] {
    const deLista = this.reglasEntrada.reglas.map((r): ReglaExportada => ({
      nombre: r.nombre,
      nombreVisible: r.nombreVisible,
      descripcion: '',
      habilitada: true,
      perfil: r.perfil,
      direccion: 'Inbound',
      accion: 'Allow',
      programa: r.programa,
      protocolo: r.protocolo ?? 'Any',
      puertoLocal: r.puertoLocal ? r.puertoLocal.split(',') : ['Any'],
      puertoRemoto: ['Any'],
      direccionLocal: ['Any'],
      direccionRemota: r.direccionRemota ? r.direccionRemota.split(',') : ['Any'],
      ...this.reglasFirewallDetalle.get(r.nombre),
    }));
    return [...deLista, ...this.reglasFirewallExtra.map((r) => ({ ...r }))];
  }

  /** Lecturas de `exportarReglasFirewall` hechas; con `exportarFallaTras`, las siguientes dan null. */
  exportaciones = 0;
  exportarFallaTras: number | null = null;

  async exportarReglasFirewall(nombres: string[]): Promise<ReglaExportada[] | null> {
    this.exportaciones++;
    if (this.exportarFirewallFalla) return null;
    if (this.exportarFallaTras !== null && this.exportaciones > this.exportarFallaTras) return null;
    const pedidas = new Set(nombres);
    return this.reglasFirewallCompletas().filter((r) => pedidas.has(r.nombre));
  }

  private rutaFirewall = (p: string): string =>
    p.replaceAll('\\', '/').replace(/\/+$/, '').toLowerCase();

  /** Como el script elevado: el programa, con uniones resueltas, sigue bajo la raíz. */
  private async bajoRaiz(programa: string, raiz: string): Promise<boolean> {
    const [p, r] = await Promise.all([resolverReal(programa), resolverReal(raiz)]);
    return p !== null && r !== null && this.rutaFirewall(p).startsWith(`${this.rutaFirewall(r)}/`);
  }

  /** Como `Test-ProgramaPropio` del script: `.exe` vigilado, bajo la raíz y, en pruebas, `pel-*` bajo TEMP. */
  private async programaPropio(
    programa: string,
    r: { raiz: string; tipo: 'propia' | 'prueba'; temporal: string },
  ): Promise<boolean> {
    if (!(await this.bajoRaiz(programa, r.raiz))) return false;
    const m = /([^/\\]+)\.exe$/i.exec(programa);
    if (!m || !(PROGRAMAS_VIGILADOS as readonly string[]).includes(m[1]!.toLowerCase())) {
      return false;
    }
    if (r.tipo === 'propia') return true;
    const [ra, t] = await Promise.all([resolverReal(r.raiz), resolverReal(r.temporal)]);
    if (ra === null || t === null) return false;
    const raiz = this.rutaFirewall(ra);
    if (!raiz.startsWith(`${this.rutaFirewall(t)}/`)) return false;
    const partes = raiz.split('/');
    const hoja = partes.at(-1) ?? '';
    return (
      /^(pel-int-|pel-etapa-|pel-vhost-real-)/.test(hoja) ||
      (partes.at(-2) === 'scratchpad' && hoja.startsWith('ngx'))
    );
  }

  /** Registro simulado (`HKLM\SOFTWARE\WolfCoreDev\Cortafuegos`): un valor por id con el JSON de la regla; su huella es la de ese texto. */
  readonly almacenProtegido = new Map<string, { texto: string; regla: ReglaExportada }>();
  /** Simula una clave del registro que no es de fiar (dueño o DACL distintos). */
  almacenInseguro = false;
  /** Reglas cuya copia protegida no se puede escribir (el script no las borra). */
  readonly firewallNoGuardables = new Set<string>();
  /** Pruebas: lo que devuelve `leerAlmacenFirewall` (null = no se pudo leer). */
  almacenIlegible = false;

  async quitarReglasFirewall(reglas: ReglaPorQuitar[]): Promise<ResultadoEscritura> {
    this.pedidosQuitarReglas.push(reglas.map((r) => ({ ...r })));
    if (this.uacCancelado) return { ok: false, motivo: 'cancelado' };
    this.alElevarFirewall?.();
    if (this.almacenInseguro) {
      return { ok: false, motivo: 'error', detalle: DETALLE_ALMACEN_INSEGURO };
    }
    // Igual que el script elevado: vuelve a mirar cada regla y salta la que ya no cuadra.
    for (const r of reglas) {
      const actual = this.reglasFirewallCompletas().find((x) => x.nombre === r.nombre);
      if (
        !actual ||
        actual.direccion.toLowerCase() !== 'inbound' ||
        actual.accion.toLowerCase() !== 'allow' ||
        this.rutaFirewall(actual.programa) !== this.rutaFirewall(r.programa) ||
        !(await this.programaPropio(actual.programa, r)) ||
        this.firewallNoGuardables.has(r.nombre) ||
        this.firewallNoBorrables.has(r.nombre)
      ) {
        continue;
      }
      // Primero la copia protegida, luego el borrado.
      this.almacenProtegido.set(r.id, { texto: JSON.stringify(actual), regla: { ...actual } });
      this.reglasEntrada = {
        ...this.reglasEntrada,
        reglas: this.reglasEntrada.reglas.filter((x) => x.nombre !== r.nombre),
      };
      this.reglasFirewallExtra = this.reglasFirewallExtra.filter((x) => x.nombre !== r.nombre);
    }
    return { ok: true };
  }

  async leerAlmacenFirewall(): Promise<RegistroProtegido[] | null> {
    if (this.almacenIlegible) return null;
    return [...this.almacenProtegido].map(([id, v]) => ({
      id,
      sha256: sha256Hex(v.texto),
      regla: { ...v.regla },
    }));
  }

  async restaurarReglasFirewall(reglas: ReglaPorRestaurar[]): Promise<ResultadoEscritura> {
    this.pedidosRestaurarReglas.push(reglas.map((r) => ({ ...r })));
    if (this.uacCancelado) return { ok: false, motivo: 'cancelado' };
    this.alElevarFirewall?.();
    if (this.almacenInseguro) {
      return { ok: false, motivo: 'error', detalle: DETALLE_ALMACEN_INSEGURO };
    }
    for (const r of reglas) {
      // Solo de la carpeta protegida, por id, y solo si la huella es la que se mostró.
      const guardada = this.almacenProtegido.get(r.id);
      if (!guardada || sha256Hex(guardada.texto) !== r.sha256) continue;
      const regla = guardada.regla;
      if (!reglaRestaurable(regla)) continue;
      if (this.reglasFirewallCompletas().some((x) => x.nombre === regla.nombre)) continue;
      if (!(await this.programaPropio(regla.programa, r))) continue;
      this.reglasEntrada = {
        ...this.reglasEntrada,
        reglas: [
          ...this.reglasEntrada.reglas,
          {
            nombre: regla.nombre,
            nombreVisible: regla.nombreVisible,
            perfil: regla.perfil,
            programa: regla.programa,
          },
        ],
      };
      this.reglasFirewallDetalle.set(regla.nombre, { ...regla });
      // Recreada: su copia protegida ya no hace falta.
      this.almacenProtegido.delete(r.id);
    }
    return { ok: true };
  }

  async tailscale(): Promise<{ ruta: string | null; sesion: boolean }> {
    return { ...this.tailscaleEstado };
  }

  comandoManual(c: ComandoManual): string {
    return `comando-manual:${JSON.stringify(c)}`;
  }
}

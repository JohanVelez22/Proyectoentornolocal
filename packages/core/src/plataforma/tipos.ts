import type {
  ReglaExportada,
  ReglaPorQuitar,
  ReglaPorRestaurar,
  RegistroProtegido,
} from './firewallCambiosWin';
import type { PerfilRed, ReglasEntrada } from './firewallWin';
import type { Readable } from 'node:stream';
import type { EdicionWindows } from './edicionWin';
import type { ProteccionSistema } from './proteccionSistemaWin';
import type { CarpetasVetadasSandbox, DisponibilidadSandbox } from './sandboxWin';
import type { ResultadoWsl } from './wslWin';
import type {
  InfoProceso,
  ObjetivoFinalizarElevado,
  ResultadoFinalizarElevado,
} from './inspeccionProcesosWin';
import type { DiagnosticoWsl, DistroWslInstalable } from './wslGuiadoWin';
import type { PasoElevado, ResultadoPasosElevados } from './pasosElevadosWin';
import type { OpHklm } from './registroHklmWin';
import type { EntornoVirtualizado } from './virtualizacionWin';
import type { LanzadorOculto } from './lanzarOculto';
import type { InfoEquipo } from '../equipo/tipos';
import type { InterfazConexion } from './conexionRed';
import type { EscanerLocal, SalidaEscanerLocal } from './escanerLocal';
import type {
  EventoDisco,
  FormatoUnidad,
  LecturaDiscos,
  ResultadoLecturaAdmin,
} from '../discos/tipos';
import type {
  AdaptadorRed,
  CarpetaCompartida,
  OpcionesPing,
  ResultadoPing,
  ResultadoRecursos,
  VecinoRed,
} from './redWin';

export type ResultadoEscritura =
  | { ok: true }
  | {
      ok: false;
      motivo: 'cancelado' | 'denegado' | 'error' | 'tiempo';
      detalle?: string;
      /** `true` cuando se negó por ser una carpeta de datos de prueba (`WOLFCORE_DATOS`). */
      aislado?: true;
    };

/** Opciones de una escritura elevada (UAC). */
export interface OpcionesEscrituraAdmin {
  /** Plazo para que el usuario conteste el UAC; al vencer se corta y no se escribe nada. */
  tiempoLimiteMs?: number;
  /**
   * SHA-256 (hex) del destino tal como se leyó al calcular `contenido` (`NINGUNO` si no existía):
   * si cambió mientras se esperaba el permiso, no se copia.
   */
  hashPrevio?: string;
  /**
   * Hora (Unix, ms) en que quien pide la escritura deja de esperarla. Si la escritura sigue en la
   * cola de elevaciones a esa hora, da `tiempo` sin abrir ningún UAC; si empieza antes, el plazo
   * del UAC se recorta para no pasarla.
   */
  vencimientoUnixMs?: number;
}

/** Sistema y arquitectura de los binarios del catálogo. */
export type IdCatalogo =
  'win-x64' | 'win-arm64' | 'linux-x64' | 'linux-arm64' | 'mac-x64' | 'mac-arm64';

/**
 * PATH del usuario (en Windows, HKCU\Environment\Path), como lista de entradas no vacías.
 * `escribir` guarda antes el valor anterior (el ORIGINAL, la primera vez) y comprueba lo escrito.
 */
export interface AccesoPathUsuario {
  leer(): Promise<string[]>;
  escribir(entradas: string[]): Promise<void>;
  /** Valor crudo y su tipo, si el sistema lo distingue (diagnóstico y pruebas). */
  valorCrudo?(): Promise<{ valor: string; tipo: string }>;
}

/**
 * PATH del SISTEMA (en Windows, HKLM\...\Session Manager\Environment\Path). Leer no pide
 * permisos; `escribir` exige elevación (UAC) y solo cambia el valor si sigue siendo `esperado`.
 */
export interface AccesoPathSistema {
  /** Valor tal cual (sin expandir los %VARIABLES%) y su tipo. Falla si no se puede leer. */
  valorCrudo(): Promise<{ valor: string; tipo: string }>;
  /**
   * Guarda `valor` conservando REG_EXPAND_SZ. `confirmado` debe ser exactamente `true`. Si el valor
   * actual ya no es `esperado` no escribe nada (`detalle: 'cambio-concurrente'`).
   */
  escribir(valor: string, esperado: string, confirmado: boolean): Promise<ResultadoEscritura>;
  /**
   * ¿Cabe `valor` en el comando elevado que lo guarda? (la línea de comandos de Windows tiene un
   * límite). Se consulta ANTES de respaldar y de pedir el permiso. Sin este método se da por bueno.
   */
  cabe?(valor: string, esperado: string): boolean;
}

/**
 * Terminales que WolfCore Dev sabe abrir. Windows: Windows Terminal, PowerShell 5, PowerShell 7
 * (pwsh), Símbolo del sistema y Git Bash. Linux y macOS: la terminal del sistema y algunas
 * conocidas (las usa la plataforma de esos sistemas desde la Etapa E).
 */
export const IDS_TERMINAL = [
  'windows-terminal',
  'powershell',
  'pwsh',
  'cmd',
  'git-bash',
  'wsl',
  'sistema',
  'gnome-terminal',
  'konsole',
  'iterm',
] as const;
export type IdTerminal = (typeof IDS_TERMINAL)[number];

/** Una terminal instalada en este equipo. */
export interface TerminalDisponible {
  id: IdTerminal;
  /** Nombre para mostrar (marca del programa; no se traduce). */
  nombre: string;
  ruta: string;
}

/** Editores de código que WolfCore Dev sabe detectar y abrir. */
export const IDS_EDITOR = [
  'vscode',
  'cursor',
  'windsurf',
  'phpstorm',
  'sublime',
  'zed',
  'notepadpp',
  // Derivados de VS Code (mismos argumentos); se añadieron al ver que sin ellos «Abrir en el editor»
  // no encontraba nada en equipos que solo tienen uno de estos (G1d).
  'antigravity',
  'vscodium',
  'kiro',
  'trae',
] as const;
export type IdEditor = (typeof IDS_EDITOR)[number];

/** Un editor instalado en este equipo. */
export interface EditorDisponible {
  id: IdEditor;
  /** Nombre para mostrar (marca del programa; no se traduce). */
  nombre: string;
  ruta: string;
}

export interface OpcionesAbrirTerminal {
  /** Variables que se agregan (o reemplazan) al entorno de la terminal; solo en ese proceso. */
  env?: Record<string, string | undefined>;
  /** Programa y argumentos a ejecutar en la terminal (sin shell intermedio cuando se puede). */
  comando?: string[];
  /** Terminal elegida; sin ella, la predeterminada del sistema (PowerShell en Windows). */
  terminal?: IdTerminal | null;
}

export interface RangoPuertos {
  desde: number;
  hasta: number;
}

export type EstadoServicioSistema = 'corriendo' | 'detenido' | 'otro' | 'no-existe';

export interface ServicioSistema {
  nombre: string;
  estado: EstadoServicioSistema;
}

/** Perfil de Firefox de `profiles.ini`. */
export interface PerfilFirefoxSistema {
  ruta: string;
  /** Ruta absoluta fuera de la carpeta de Firefox: no se toca sin una confirmación aparte. */
  fuera: boolean;
}

/** Estado del antivirus del sistema respecto de una carpeta (solo se lee; nunca se cambia). */
export interface EstadoAntivirus {
  /** ¿Está activa la protección en tiempo real? */
  activo: boolean;
  /** ¿La carpeta está excluida? null si no se pudo saber (p. ej. hace falta administrador). */
  excluida: boolean | null;
}

/**
 * Comandos que el usuario corre él mismo en una consola de administrador: el Doctor solo los
 * muestra (cambiar la red o la seguridad del equipo lo decide el usuario).
 */
export type ComandoManual =
  | { tipo: 'liberar-rangos' }
  | { tipo: 'exclusion-antivirus'; carpeta: string }
  | { tipo: 'quitar-solo-lectura-hosts' }
  | { tipo: 'detener-servicio'; nombre: string }
  | { tipo: 'instalar-vcredist' }
  | { tipo: 'instalar-build-tools' }
  /** Permitir la entrada TCP de un sitio compartido en la red local (solo redes privadas). */
  | {
      tipo: 'regla-firewall-lan';
      puerto: number;
      /** Ruta del programa que recibe la conexión (nginx.exe); sin ella, solo el puerto. */
      programa?: string;
    }
  /** Quitar reglas de entrada por su `Name` (las que lista el Doctor); nunca se ejecuta solo. */
  | { tipo: 'quitar-reglas-firewall'; nombres: string[] };

/**
 * Lo que la Etapa C agregó a la interfaz. Todo lo que depende del sistema operativo pasa por
 * aquí: fuera de `plataforma/` ningún módulo usa `process.platform`, `path.win32`, PowerShell,
 * `netsh` ni nombres `.exe` (lo comprueba una prueba guardián).
 */
export interface CapacidadesPlataforma {
  /** Carpeta de datos por defecto de WolfCore Dev. */
  carpetaDatos(): string;
  /** Carpeta personal del usuario (`~/.claude`, `~/.codex`, perfiles de Firefox…). */
  carpetaInicio(): string;
  /**
   * Carpeta donde los programas de escritorio guardan su configuración por usuario (en Windows,
   * `%APPDATA%`): `Claude\claude_desktop_config.json` de Claude Desktop. Solo consulta.
   */
  carpetaConfigApps(): string;
  /**
   * Carpetas del propio sistema operativo (en Windows: Windows, Program Files y ProgramData):
   * «Compartir» (D52) no las publica nunca. Solo consulta; sin las variables, las rutas habituales.
   */
  carpetasDelSistema(): string[];
  /**
   * Carpetas del perfil del usuario donde los programas guardan sus datos y claves (en Windows:
   * `%APPDATA%`, `%LOCALAPPDATA%` y `<inicio>AppData`): «Compartir» (D52) no publica ninguna ni lo
   * que hay dentro. Solo consulta.
   */
  carpetasPerfil(): string[];
  /**
   * Primer puerto que un programa del usuario puede abrir sin permisos especiales: 1 en Windows
   * y macOS. En Linux, el que diga el sistema (1024 de fábrica) salvo que se pueda abrir con
   * `habilitarPuertosBajos`. Sin este método se asume 1.
   */
  puertoMinimoSinPrivilegios?(): number;
  /**
   * Linux: deja abrir este puerto a los programas del usuario, una sola vez y con el permiso de
   * administrador del sistema. `true` si ya se podía o quedó permitido.
   */
  habilitarPuerto?(puerto: number): Promise<boolean>;
  /**
   * macOS solo deja abrir los puertos por debajo del 1024 sin permisos en todas las direcciones a
   * la vez: Nginx añade ahí un servidor que corta cualquier visita que no sea del propio equipo.
   */
  puertosBajosEnTodas?(): boolean;
  idCatalogo(): IdCatalogo;
  /** Nombre del archivo ejecutable (`php` → `php.exe` en Windows). */
  nombreEjecutable(base: string): string;
  /**
   * Prefijos de `npm install -g` del usuario (en Windows, la carpeta `npm` dentro de
   * `%APPDATA%`): donde buscar agentes instalados con su propio npm. Solo se leen.
   */
  carpetasNpmGlobal(): string[];
  /**
   * Carpetas donde el instalador oficial deja la CLI de Docker o Podman en este sistema (se
   * prueban antes que el PATH). En Windows, para Docker Desktop, primero la de
   * `HKLM\SOFTWARE\Docker Inc.\Docker\1.0` (AppPath). Solo lee; no ejecuta la CLI.
   */
  carpetasContenedores(motor: 'docker' | 'podman'): Promise<string[]>;
  /** Ruta de un ejecutable: primero el PATH, luego las carpetas `extras`; null si no está. */
  buscarEjecutable(nombre: string, extras?: string[]): Promise<string | null>;
  /** PATH del usuario; `respaldo` es el archivo donde se guarda el valor original. */
  pathUsuario(o?: { respaldo?: string }): AccesoPathUsuario;
  /**
   * Valor guardado de una variable persistente del usuario (en Windows, HKCU\Environment, sin
   * expandir), o null si no existe. Lanza si no se pudo leer.
   */
  leerVariableUsuario(nombre: string): Promise<string | null>;
  /** Fija (o borra con null) una variable de entorno persistente del usuario. */
  variableUsuario(nombre: string, valor: string | null): Promise<ResultadoEscritura>;
  /** Abre una terminal VISIBLE en `cwd` (la única ventana que se abre a pedido del usuario). */
  abrirTerminal(cwd: string, o?: OpcionesAbrirTerminal): Promise<void>;
  /** Terminales instaladas que `abrirTerminal` sabe abrir (sin ejecutar nada). */
  terminalesInstaladas(): Promise<TerminalDisponible[]>;
  /** Editores instalados (por PATH y rutas conocidas; solo mira archivos, no ejecuta nada). */
  editoresInstalados(): Promise<EditorDisponible[]>;
  /** Lanzador de servidores sin ventanas; null si este sistema no lo necesita o no lo tiene. */
  lanzadorOculto(carpetaTmp: string): LanzadorOculto | null;
  /** Descendientes (hijos, nietos…) de cada PID, en una sola consulta. */
  descendientes(pids: number[]): Promise<Map<number, number[]>>;
  /** Rangos de puertos reservados por el sistema (Hyper-V, WSL, Docker). */
  rangosReservados(protocolo: 'tcp'): Promise<RangoPuertos[]>;
  serviciosSistema(nombres: string[]): Promise<ServicioSistema[]>;
  /** ¿Está el redistribuible de Visual C++ 2015+ x64? (siempre true donde no aplica). */
  vcRedistInstalado(): Promise<boolean>;
  /**
   * ¿Corre este proceso dentro de una copia aislada de los datos (paquete MSIX)? Solo lee. Recibe
   * la carpeta de datos para buscar su copia aislada (siempre «no» donde no aplica).
   */
  entornoVirtualizado(carpetaDatos: string): Promise<EntornoVirtualizado>;
  /**
   * ¿Está el enlazador de C++ para x64 (Visual Studio Build Tools con las herramientas de C++)?
   * Rust con el toolchain MSVC lo necesita para enlazar (siempre true donde no aplica).
   */
  enlazadorMsvc(): Promise<boolean>;
  /**
   * rustup-init puede dejar una entrada de desinstalación en el registro del usuario. Si su
   * `UninstallString` apunta dentro de `carpetaDatos` se borra (`quitada`); si apunta a otro lado
   * (una instalación propia del usuario) no se toca (`ajena`); sin entrada, `ausente`.
   */
  limpiarEntradaRustup(carpetaDatos: string): Promise<'ausente' | 'quitada' | 'ajena'>;
  /** Perfiles de Firefox del usuario ([] si no hay Firefox); sin rutas de red ni con `..`. */
  perfilesFirefox(): Promise<PerfilFirefoxSistema[]>;
  /** ¿Firefox tiene abierto ese perfil? (su archivo de bloqueo está tomado). */
  firefoxEnUso(perfil: string): Promise<boolean>;
  /**
   * Raíces de confianza del sistema en PEM (para el bundle de Python cuando el proyecto no trae
   * `certifi`). Lanza si no se pudieron leer.
   */
  raicesSistema(): Promise<string>;
  /**
   * Detiene un servicio del sistema (p. ej. W3SVC de IIS) con elevación; nunca lo deshabilita. Si
   * otros servicios en marcha dependen de él, no detiene nada (error con el motivo).
   */
  detenerServicioSistema(nombre: string): Promise<ResultadoEscritura>;
  /** Quita el atributo de solo lectura del hosts del sistema, con elevación. */
  quitarSoloLecturaHosts(): Promise<ResultadoEscritura>;
  /** Instala el redistribuible de Visual C++ 2015+ x64 (el instalador pide su propio permiso). */
  instalarVcRedist(): Promise<ResultadoEscritura>;
  /**
   * Instala un MSI ya verificado con `msiexec` elevado (UN UAC); el script vuelve a comprobar su
   * SHA-256 con el archivo bloqueado. SOLO tras la confirmación de la persona.
   */
  instalarMsiElevado(ruta: string, sha256: string): Promise<ResultadoEscritura>;
  /**
   * Activa un túnel de WireGuard instalándolo como servicio (`wireguard.exe /installtunnelservice`),
   * ELEVADO (un UAC). Antes comprueba la firma Authenticode de «WireGuard LLC». SOLO tras la
   * confirmación de la persona.
   */
  wireguardActivar(conf: string): Promise<ResultadoEscritura>;
  /** Desactiva (quita) un túnel de WireGuard por su nombre, ELEVADO (un UAC). */
  wireguardDesactivar(nombre: string): Promise<ResultadoEscritura>;
  /** Estado del servicio del túnel (sin elevar): activo, inactivo o ausente. */
  wireguardEstado(nombre: string): Promise<'activo' | 'inactivo' | 'ausente'>;
  /**
   * Instala el MSI de WireGuard ya descargado, ELEVADO (un UAC). El script repite DENTRO las dos
   * barreras con el archivo bloqueado: firma de «WireGuard LLC» y SHA-256 contra el pin (literal del
   * núcleo). SOLO tras la confirmación de la persona. `log`: ruta del registro detallado de msiexec.
   */
  wireguardInstalar(ruta: string, sha256: string, log: string): Promise<ResultadoEscritura>;
  /** Filtro rápido SIN elevar: `true` si la firma Authenticode del MSI es de «WireGuard LLC». */
  wireguardVerificarFirmaInstalador(ruta: string): Promise<boolean>;
  /** `true` si el programa WireGuard ya está en Program Files (sin elevar). */
  wireguardProgramaInstalado(): Promise<boolean>;
  /** Estado del antivirus para `carpeta`; null si no hay o no se pudo leer. */
  antivirus(carpeta: string): Promise<EstadoAntivirus | null>;
  /** Texto del comando para la consola de administrador (no se ejecuta). */
  comandoManual(c: ComandoManual): string;
  /**
   * Deja el archivo legible solo por el usuario actual (en Windows, `icacls` sin herencia y con
   * control total para el usuario; en Unix basta el modo 600 al crearlo). false si no se pudo:
   * quien llama decide si sigue (la carpeta de datos ya es del usuario).
   */
  restringirAlUsuario(ruta: string, o?: { carpeta?: boolean }): Promise<boolean>;
  /**
   * ¿El dueño de la ruta es el usuario actual (por SID en Windows)? Una carpeta ajena puede ser
   * cambiada por su dueño aunque la ACL diga otra cosa. Sin poder comprobarlo, false.
   */
  duenoEsUsuario(ruta: string): Promise<boolean>;
  // Con `carpeta: true` el permiso se hereda a lo que se cree dentro (`(OI)(CI)` en Windows).
  /**
   * Instalaciones de Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay y EnvKit en sus rutas conocidas (solo comprueba que la carpeta
   * exista: no lee ni ejecuta nada). Para importar sus sitios y bases.
   */
  instalacionesAjenas(): Promise<InstalacionAjena[]>;
  /**
   * El CLI de Tailscale ya instalado en el equipo (WolfCore Dev nunca lo instala: es un servicio
   * del sistema) y si tiene sesión iniciada (`BackendState` en marcha). Solo lee: no cambia nada.
   */
  tailscale(): Promise<{ ruta: string | null; sesion: boolean }>;
  /**
   * Perfil de la red (privada, pública o de dominio) de la interfaz que tiene esa IP; null si no
   * se pudo leer. Solo lee.
   */
  perfilRedDe(ip: string): Promise<PerfilRed | null>;
  /** Reglas de entrada Allow para nginx, PHP, MySQL y PostgreSQL. Solo lee. */
  reglasEntradaPermitidas(): Promise<ReglasEntrada>;
  /**
   * Exporta las reglas con esos `Name` exactos (de cualquier dirección o acción) con todo lo
   * necesario para recrearlas; las que no existen no aparecen. null si no se pudo leer. Solo lee.
   */
  exportarReglasFirewall(nombres: string[]): Promise<ReglaExportada[] | null>;
  /**
   * D46: quita reglas por su `Name` exacto, con elevación (UAC). El script elevado vuelve a
   * comprobar cada una (entrada, Allow, mismo programa, bajo `raiz`), guarda su copia completa en
   * la carpeta protegida (solo escriben Administradores y SYSTEM) y salta las que no cuadran.
   * `ok: true` no dice cuáles se quitaron: se comprueba con `exportarReglasFirewall`.
   */
  quitarReglasFirewall(reglas: ReglaPorQuitar[]): Promise<ResultadoEscritura>;
  /**
   * Copias protegidas de las reglas quitadas (solo lectura; null si no se pudo leer). Es lo
   * único de lo que se puede recrear una regla: el JSON de `etc/` es solo para mostrar.
   */
  leerAlmacenFirewall(): Promise<RegistroProtegido[] | null>;
  /**
   * D46: recrea reglas desde la carpeta protegida, con elevación. El script elevado comprueba la
   * carpeta, que la huella de la copia sea la que se mostró y cada campo antes de crear nada.
   */
  restaurarReglasFirewall(reglas: ReglaPorRestaurar[]): Promise<ResultadoEscritura>;
  /**
   * Ruta de `soffice` si LibreOffice YA está instalado (WolfCore Dev nunca lo instala ni lo
   * descarga); null si no. Solo mira archivos: no ejecuta nada.
   */
  libreOffice(): Promise<string | null>;
  /**
   * ¿Puede la app capturar la pantalla en este sistema? `permiso` es el del sistema para grabar
   * la pantalla: `no_aplica` donde no existe (Windows), `concedido`, `denegado` o `pendiente`
   * (macOS aún no lo ha pedido). Solo consulta: nunca captura ni muestra diálogos.
   */
  capturaDisponible(): Promise<EstadoCaptura>;
  /**
   * Procesos del usuario y la sesión actuales (nunca los del sistema, de servicios ni de otros
   * usuarios si la plataforma puede distinguirlos). Solo LEE: es el insumo de liberar memoria
   * (D54b), que además vuelve a filtrar y a comprobar cada proceso antes de tocarlo.
   */
  procesosDelUsuario(): Promise<ProcesoUsuario[]>;
  /**
   * Consulta puntual de un PID: su hora de inicio (la misma forma que `ProcesoUsuario.inicio`) o
   * `null` si no existe. Falla si no se puede consultar: quien llama no afirma nada.
   */
  inicioDeProceso(pid: number): Promise<string | null>;
  /**
   * ¿La hora de inicio `inicio` (la forma de `ProcesoUsuario.inicio`) es anterior al instante
   * `instanteMs` (milisegundos desde 1970)? La forma de `inicio` es de cada plataforma, por eso la
   * comparación la resuelve ella. Si no se sabe interpretar, false: quien llama no afirma nada.
   */
  inicioAnteriorA(inicio: string, instanteMs: number): boolean;
  /**
   * Conexiones TCP establecidas ahora mismo (para no detener un servicio que alguien está usando).
   * Falla si no se pueden leer: quien llama debe tratar eso como "no se sabe" y no actuar.
   */
  conexionesActivas(): Promise<ConexionActiva[]>;
  /**
   * Memoria física del equipo ahora mismo (solo lee), o null si no se puede medir: quien llama
   * escribe «No disponible» y no inventa una cifra (D54b).
   */
  memoriaDelSistema(): Promise<MemoriaSistema | null>;
  /**
   * Vacía el conjunto de trabajo de cada proceso (`EmptyWorkingSet`; nunca termina ni cierra nada),
   * SIN elevar. Para cada PID comprueba, justo antes de actuar y dentro de la misma operación,
   * que sigue siendo del usuario y la sesión actuales, con la misma hora de inicio y que no es un
   * servicio: si no, lo salta (`cambio`). Devuelve un resultado por PID.
   */
  vaciarWorkingSets(objetivos: ObjetivoVaciado[]): Promise<ResultadoVaciadoProceso[]>;
  /**
   * Vacía la lista de espera de memoria y la caché de archivos del sistema. Pide permiso de
   * administrador (UAC) con la cola de elevaciones; no devuelve datos (quien llama mide después,
   * sin elevar). Solo la llama quien ya tiene la confirmación de la persona.
   */
  purgarListaEspera(): Promise<ResultadoPurga>;
  /**
   * ¿Hay un juego, una aplicación a pantalla completa o una presentación en marcha?
   * (`SHQueryUserNotificationState`, sin administrador.) null si no se pudo leer: quien llama no
   * avisa de lo que no sabe (D54b).
   */
  estadoPantalla(): Promise<EstadoPantalla | null>;
  /** Usuario (identificador estable) y sesión del proceso actual. */
  identidadActual(): Promise<IdentidadUsuario>;
  /**
   * Carpetas del sistema cuyos programas nunca se proponen para cerrar (la de Windows, la del
   * antivirus integrado…). Solo lee el entorno.
   */
  rutasProtegidas(): string[];
  /**
   * Rutas que la limpieza de disco (D37) puede tocar, por categoría. Es la ÚNICA lista de la que
   * sale lo que se borra: el núcleo no sale de ella. `carpetaDatos` es la activa (la de
   * `WOLFCORE_DATOS` o la de siempre) y de ella salen solo `wolfcore-descargas` y
   * `wolfcore-registros`. En las cachés de navegador solo vienen las carpetas `Cache`,
   * `Code Cache`, `GPUCache` y `cache2` que existen en cada perfil. Solo lee.
   */
  rutasLimpieza(carpetaDatos: string): Promise<RutasCategoriaLimpieza[]>;
  /**
   * Navegadores con algún proceso abierto del usuario. FALLA si no se puede saber: quien llama
   * trata un fallo como "todos abiertos" (nunca se limpia a ciegas).
   */
  navegadoresAbiertos(): Promise<NavegadorLimpieza[]>;
  /** WSL (F12): distribuciones por `wsl.exe --list --verbose`. Solo lee; no arranca nada. */
  wslDistribuciones(): Promise<ResultadoWsl>;
  /** WSL guiado (G3s): estado y requisitos sin administrador; lo que no se sabe, «desconocido». */
  wslDiagnostico(): Promise<DiagnosticoWsl>;
  /** PATH del sistema: leerlo no pide permisos; escribirlo, UAC y confirmación (G2h). */
  pathSistema(): AccesoPathSistema;
  /** Abre «Características de Windows» (`optionalfeatures.exe` de System32). Sin elevar; false si no se pudo. */
  abrirCaracteristicasWindows(): Promise<boolean>;
  /** Distribuciones que se ofrecen (lista cerrada, acotada por `wsl --list --online`). */
  wslDistribucionesEnLinea(): Promise<DistroWslInstalable[]>;
  /**
   * `wsl.exe --install` con elevación (UN UAC). SOLO la llama quien ya recibió la confirmación
   * firme de la persona. `distro` de la lista cerrada, o null para solo el motor. Nunca reinicia.
   */
  instalarWsl(distro: string | null): Promise<ResultadoPasosElevados>;
  /**
   * Cambia Windows Home a Pro con la clave genérica pública de actualización (no es una licencia;
   * queda sin activar), con elevación (UN UAC). SOLO tras la confirmación firme de la persona.
   */
  cambiarEdicionAPro(): Promise<ResultadoPasosElevados>;
  /**
   * Punto de restauración (`Checkpoint-Computer`) con elevación; falla si la protección está apagada.
   * `descripcion` es un literal fijo de un conjunto cerrado (nunca texto de la interfaz).
   */
  crearPuntoRestauracion(descripcion?: string): Promise<ResultadoEscritura>;
  /** Protección del sistema (puntos de restauración): solo lectura, sin administrador. */
  proteccionSistema(): Promise<ProteccionSistema>;
  /** Abre «Protección del sistema» (`SystemPropertiesProtection.exe` de System32). Sin elevar; false si no se pudo. */
  abrirProteccionSistema(): Promise<boolean>;
  /** `shutdown.exe /r /t 60` (reinicio en 60 s, cancelable). SOLO tras una confirmación separada. */
  programarReinicio(): Promise<ResultadoEscritura>;
  /** `shutdown.exe /a`: cancela el reinicio programado. */
  cancelarReinicio(): Promise<ResultadoEscritura>;
  /**
   * Edición de Windows (F12): solo lee `EditionID`; null si no se pudo leer o no es Windows.
   * Nunca escribe ni toca claves de licencia.
   */
  edicionWindows(): Promise<EdicionWindows | null>;
  /**
   * Windows Sandbox (G5c): ¿existe `System32\WindowsSandbox.exe`? Si no, por qué (edición Home,
   * característica sin activar, reinicio pendiente o virtualización apagada). Solo consulta.
   */
  windowsSandbox(): Promise<DisponibilidadSandbox>;
  /**
   * Activa la característica de Windows Sandbox (`dism.exe /Enable-Feature`, UN UAC, sin
   * reiniciar). SOLO la llama quien ya recibió la confirmación firme de la persona.
   */
  activarWindowsSandbox(): Promise<ResultadoPasosElevados>;
  /**
   * Abre un `.wsb` con `WindowsSandbox.exe` por ruta absoluta (bajo la carpeta de Windows), en una
   * ventana propia. Lanza `sandbox.no_disponible` si no existe.
   */
  abrirWindowsSandbox(archivoWsb: string): Promise<void>;
  /** Carpetas que Windows Sandbox nunca mapea (perfil del usuario, sus carpetas y las del sistema). */
  carpetasVetadasSandbox(): CarpetasVetadasSandbox;
  /**
   * Generador de claves SSH del sistema (P8): su ruta ABSOLUTA bajo la carpeta de Windows
   * (`System32\OpenSSH`), o null si no está instalado. Solo consulta; nunca se busca en el PATH.
   */
  generadorClavesSsh(): string | null;
  /**
   * Compilador de C# del .NET Framework 4 que trae Windows («Crear scripts»: convertir un .bat o
   * .ps1 en .exe): su ruta ABSOLUTA bajo la carpeta de Windows, o null si no está o fuera de
   * Windows. Solo consulta; nunca se busca en el PATH.
   */
  compiladorCsharp(): string | null;
  /**
   * Antivirus del equipo para «Revisar archivo»: Microsoft Defender en Windows y ClamAV
   * (`clamscan`) en Linux y macOS, con su ruta ABSOLUTA, o cómo instalarlo si no está. Solo
   * consulta; nunca se busca en el PATH.
   */
  escanerLocal(): EscanerLocal;
  /**
   * Pide al antivirus del equipo que revise UN archivo, sin reparar, mover ni borrar nada (sin
   * shell, sin elevar, con plazo; la señal lo corta). null si no hay antivirus que usar.
   */
  escanearConAntivirus(
    archivo: string,
    o?: { senal?: AbortSignal },
  ): Promise<SalidaEscanerLocal | null>;
  /** ¿Se ejecuta con permisos de administrador? Solo consulta; nunca pide elevación. */
  esAdministrador(): Promise<boolean>;
  /**
   * Unidades locales que se pueden analizar en «Uso del disco» (D51): discos fijos y extraíbles,
   * con su etiqueta y su espacio. Solo consulta; si no se puede saber, una lista vacía.
   */
  unidadesLocales(): Promise<UnidadDisco[]>;
  /**
   * Datos del equipo (D55): SO, CPU, RAM, GPU con su VRAM, discos y placa. Solo consulta, sin
   * administrador y sin números de serie ni identificadores. Nunca falla: lo que no se pueda leer
   * va como `null` (la lectura entera fallida, un equipo desconocido).
   */
  infoEquipo(): Promise<InfoEquipo>;
  /**
   * Salud de los discos (D57): estado, tipo, bus, tamaño y modelo de cada disco físico, sus
   * contadores de fiabilidad y la predicción de fallo SI se leen sin administrador, y las letras
   * de unidad. Solo consulta, sin números de serie ni identificadores únicos. `null` si no se pudo
   * leer nada (la lectura entera falló o este sistema aún no la tiene).
   */
  saludDiscos(): Promise<LecturaDiscos | null>;
  /**
   * La misma lectura con permisos de administrador (UAC), SOLO por la acción de la persona: nunca
   * en segundo plano. Solo LEE; devuelve el resultado por un archivo temporal propio.
   */
  saludDiscosAdmin(): Promise<ResultadoLecturaAdmin>;
  /** Eventos del disco de los últimos 30 días (registro System, solo lectura); `null` si falla. */
  eventosDisco(): Promise<EventoDisco[] | null>;
  /**
   * Formato de las unidades con letra: estilo de partición del disco (GPT/MBR/RAW) y sistema de
   * archivos y etiqueta del volumen. Solo consulta y sin administrador; si no se puede leer, `[]`.
   */
  formatoUnidades(): Promise<FormatoUnidad[]>;
  /**
   * Atributos de solo lectura y oculto de un archivo o carpeta (D55, «Info de archivo»). Solo
   * consulta; `null` si no se pudieron leer.
   */
  atributosArchivo(ruta: string): Promise<AtributosArchivo | null>;
  /**
   * Manda un archivo a la papelera del sistema. La papelera la pone la app (en Electron,
   * `shell.trashItem` desde main) con `registrarPapelera`. Devuelve false si no hay papelera o
   * no se pudo: en ese caso quien llama NO borra el archivo.
   */
  aPapelera(ruta: string): Promise<boolean>;
  /** La app inyecta aquí cómo se manda algo a la papelera. */
  registrarPapelera(enviar: (ruta: string) => Promise<void>): void;
  /**
   * Tamaño total (bytes) y nº de elementos de la Papelera de reciclaje de TODAS las unidades, por
   * `SHQueryRecycleBin` (la Shell lo suma; NUNCA se recorre `$Recycle.Bin`). `null` si no se pudo
   * consultar. Solo lee; no eleva.
   */
  tamanoPapelera(): Promise<{ bytes: number; elementos: number } | null>;
  /**
   * Vacía la Papelera de reciclaje de TODAS las unidades por `SHEmptyRecycleBin`
   * (`NOCONFIRMATION|NOPROGRESSUI|NOSOUND`), sin diálogo propio ni elevación. NO se puede deshacer.
   * Devuelve `false` si no se pudo. La confirmación del usuario se pide ANTES, en el proceso
   * principal.
   */
  vaciarPapelera(): Promise<boolean>;
  /**
   * Lista las apps de la Microsoft Store instaladas para el USUARIO ACTUAL (`Get-AppxPackage`, SIN
   * `-AllUsers`). Solo lee; no eleva. `[]` si no se pudo consultar (Bloque F).
   */
  listarAppx(): Promise<AppxInstalada[]>;
  /**
   * Desinstala una app del USUARIO ACTUAL por su `PackageFullName` exacto (`Remove-AppxPackage`, SIN
   * `-AllUsers`, sin DISM ni paquetes aprovisionados). No eleva. `false` si no se pudo. La
   * confirmación del usuario se pide ANTES, en el proceso principal. NO se puede deshacer (Bloque F).
   */
  desinstalarAppx(nombreCompleto: string): Promise<boolean>;
  /**
   * Interfaces de red FÍSICAS (`Get-NetAdapter -Physical`) con su estado (arriba), su GUID estable,
   * su índice y los servidores DNS configurados por familia (IPv4/IPv6). Solo lee; no eleva. `[]`
   * si no se pudo consultar. El filtro de interfaces usables (arriba, no VPN) lo hace el núcleo (Bloque G).
   */
  listarDns(): Promise<InterfazDns[]>;
  /**
   * Fija los servidores DNS de cada interfaz pedida (por índice), con elevación (UN solo UAC).
   * `ips` vacío restaura el automático (DHCP). SOLO la llama quien ya recibió la confirmación firme
   * de la persona. Los índices son enteros validados y las IP vienen de la lista CERRADA de
   * proveedores o del estado previo revalidado: nunca texto de la ventana. Trae un plazo: un UAC
   * contestado tarde no hace nada. Si el UAC se cancela o vence, lo dice (Bloque G).
   */
  aplicarDns(items: readonly AplicacionDns[]): Promise<ResultadoEscritura>;
  /**
   * Carpetas y recursos que ESTE equipo comparte en la red (D53, «Mi red»), con las
   * administrativas marcadas. Solo consulta; `null` si no se pudo leer.
   */
  carpetasCompartidas(): Promise<CarpetaCompartida[] | null>;
  /**
   * Deja de compartir una carpeta de este equipo, con elevación (UAC). SOLO la llama quien ya
   * recibió la confirmación firme de la persona. El script elevado vuelve a comprobar que sea una
   * carpeta normal (no administrativa), que siga en la misma ruta que vio la persona y trae un
   * plazo: un UAC contestado tarde no hace nada.
   * Nunca corre en segundo plano ni por su cuenta; si el UAC se cancela o vence, lo dice.
   */
  dejarDeCompartir(nombre: string, ruta: string): Promise<ResultadoEscritura>;
  /** Adaptadores IPv4 con su subred y el perfil de red (privada, pública, dominio). Solo consulta. */
  adaptadoresRed(): Promise<AdaptadorRed[] | null>;
  /** Tabla ARP del equipo (equipos privados vistos). Lectura pasiva: no genera tráfico. */
  vecinosRed(): Promise<VecinoRed[] | null>;
  /**
   * «Su conexión»: adaptadores activos con IP, puerta de enlace, DNS, DHCP y perfil. Solo lee, sin
   * administrador ni tráfico de red; null si no se pudo leer.
   */
  conexionRed(): Promise<InterfazConexion[] | null>;
  /**
   * Ping a UNA IPv4 privada (ICMP, 1 a 10 paquetes). Cancelable con la señal (mata el proceso).
   * Rechaza IP públicas o raras: el sistema nunca recibe otra cosa.
   */
  pingEquipo(ip: string, opciones: OpcionesPing): Promise<ResultadoPing>;
  /**
   * Carpetas compartidas de OTRO equipo (con `net view`): una consulta SMB del propio sistema, no
   * un escaneo. La IP debe ser privada.
   */
  recursosDeEquipo(ip: string, senal?: AbortSignal): Promise<ResultadoRecursos>;
}

/** Atributos de un archivo o carpeta que el sistema de archivos de Node no da en Windows. */
export interface AtributosArchivo {
  soloLectura: boolean;
  oculto: boolean;
}

export type CategoriaLimpieza =
  | 'temp'
  | 'cache-chrome'
  | 'cache-edge'
  | 'cache-brave'
  | 'cache-firefox'
  | 'wolfcore-descargas'
  | 'wolfcore-registros'
  | 'prefetch'
  // Vaciar la Papelera de reciclaje del sistema (SHEmptyRecycleBin). No recorre archivos ni los manda
  // a la papelera: la vacía entera. Apagada por defecto y NO se puede deshacer.
  | 'papelera';

export type NavegadorLimpieza = 'chrome' | 'edge' | 'brave' | 'firefox';

/**
 * Un paquete de la Microsoft Store instalado para el usuario actual, tal y como lo da
 * `Get-AppxPackage` (Bloque F). `esMarco`/`noQuitable`/`firmaSistema` son las barreras de seguridad:
 * un paquete con cualquiera de ellas NUNCA se ofrece ni se desinstala.
 */
export interface AppxInstalada {
  /** `Name`, p. ej. `Microsoft.Copilot`. */
  nombre: string;
  /** `PackageFullName` con versión y arquitectura: lo que recibe `Remove-AppxPackage`. */
  nombreCompleto: string;
  /** `PackageFamilyName`, p. ej. `Microsoft.Copilot_8wekyb3d8bbwe`. */
  familia: string;
  /** `IsFramework`: runtime compartido (VCLibs, .NET, UI.Xaml…). Nunca se ofrece. */
  esMarco: boolean;
  /** `NonRemovable`: el sistema lo marca como no desinstalable. Nunca se ofrece. */
  noQuitable: boolean;
  /** `SignatureKind === 'System'`: parte de Windows. Nunca se ofrece. */
  firmaSistema: boolean;
}

/**
 * Una interfaz de red física tal y como la lee `listarDns` (Bloque G). `guid` es el identificador
 * estable (el índice puede cambiar, por eso se revalida al aplicar). `dnsIPv4`/`dnsIPv6` vacíos
 * significan «automático (DHCP)» en esa familia.
 */
export interface InterfazDns {
  /** `InterfaceIndex`: cambia entre arranques; se revalida contra la enumeración en vivo al aplicar. */
  indice: number;
  /** `InterfaceGuid`: identificador estable con el que el renderer elige la interfaz. */
  guid: string;
  /** `InterfaceAlias`, p. ej. «Ethernet» o «Wi-Fi». */
  nombre: string;
  /** `InterfaceDescription` (modelo del adaptador); sirve para detectar VPN por nombre. */
  descripcion: string;
  /** `Status === 'Up'`: solo se ofrecen las que están activas. */
  arriba: boolean;
  /** Siempre `true`: `Get-NetAdapter -Physical` ya excluye las virtuales. */
  fisica: boolean;
  /** VPN/túnel detectado por nombre o descripción: nunca se ofrece. */
  tunel: boolean;
  /** Servidores DNS IPv4 configurados (vacío = automático/DHCP). */
  dnsIPv4: string[];
  /** Servidores DNS IPv6 configurados (vacío = automático/DHCP). */
  dnsIPv6: string[];
}

/** Una interfaz a la que aplicar DNS (Bloque G): con `ips` vacío se restaura el automático (DHCP). */
export interface AplicacionDns {
  /** `InterfaceIndex` validado como entero. */
  indice: number;
  /** Servidores a fijar (de la lista cerrada o del estado previo revalidado); vacío = DHCP. */
  ips: readonly string[];
}

export interface RutasCategoriaLimpieza {
  categoria: CategoriaLimpieza;
  rutas: string[];
  /** true si limpiarla exige ejecutar como administrador (Prefetch). */
  requiereAdmin: boolean;
  navegador?: NavegadorLimpieza;
  /**
   * La plataforma no se fía de la ruta (TEMP apunta a Documentos, a una raíz de unidad, a una
   * ruta UNC…): la categoría sale bloqueada y `rutas` viene vacía.
   */
  bloqueo?: 'temp-no-seguro';
  /**
   * Carpetas reales de las que tiene que colgar cada raíz (LocalAppData, Roaming, Windows, la de
   * datos). Si vienen, el núcleo exige que la ruta real de la raíz sea la del ancla más la ruta
   * relativa esperada y que ningún tramo desde el ancla sea un enlace o una unión.
   */
  anclas?: string[];
}

/** Un proceso del usuario tal como lo da `Plataforma.procesosDelUsuario()` (D36). */
export interface ProcesoUsuario {
  pid: number;
  nombre: string;
  /** Ruta completa del ejecutable; null si no se pudo leer (entonces se trata como protegido). */
  ruta: string | null;
  /** Hora de creación (texto opaco: se compara por igualdad); distingue un PID reutilizado. */
  inicio: string | null;
  /** Memoria de trabajo en bytes (conjunto de trabajo total: incluye lo compartido). */
  memoria: number;
  /**
   * Conjunto de trabajo PRIVADO en bytes (lo que no comparte con otros procesos y de verdad
   * quedaría libre al vaciarlo, D54b); null o ausente si no se pudo leer sin administrador.
   */
  memoriaPrivada?: number | null;
  /** ¿Tiene una ventana principal visible que se pueda cerrar? */
  ventana: boolean;
  sesion: number;
  /** Identificador del dueño (el SID en Windows). */
  usuario: string;
  /** true si es un servicio del sistema (la plataforma lo sabe; liberar memoria lo protege). */
  servicio?: boolean;
  /**
   * true si la plataforma no pudo abrir el proceso (típico de uno elevado, de mayor integridad):
   * no se puede ni inspeccionar ni cerrarle la ventana, así que se protege.
   */
  elevado?: boolean;
}

/**
 * Lo que dice Windows de la pantalla del usuario: `libre` (nada que avisar), `pantalla-completa`
 * (un juego o programa Direct3D a pantalla completa), `ocupado` (una aplicación a pantalla
 * completa) o `presentacion` (modo presentación).
 */
export type EstadoPantalla = 'libre' | 'pantalla-completa' | 'ocupado' | 'presentacion';

/**
 * Resultado de `purgarListaEspera`: como una escritura, más `sin-cache` (la lista de espera sí se
 * vació, pero Windows no vació la caché de archivos del sistema).
 */
export type ResultadoPurga =
  | { ok: true }
  | {
      ok: false;
      motivo: 'cancelado' | 'denegado' | 'error' | 'tiempo' | 'sin-cache';
      detalle?: string;
    };

/** Memoria física del equipo en bytes (D54b). `null` en un campo = no se pudo medir. */
export interface MemoriaSistema {
  total: number;
  /** Lo que Windows llama «disponible»: libre más la lista de espera. */
  disponible: number;
  /** Libre y a cero, sin contar la lista de espera. */
  libre: number | null;
  /** Lista de espera (caché reciclable de archivos y de conjuntos de trabajo recortados). */
  listaEspera: number | null;
}

/** Un proceso a vaciar: su PID y la hora de inicio que vio quien lo eligió (misma forma que `ProcesoUsuario.inicio`). */
export interface ObjetivoVaciado {
  pid: number;
  inicio: string;
}

export interface ResultadoVaciadoProceso {
  pid: number;
  /** `vaciado`; `cambio`: ya no es el mismo proceso o no es del usuario; `no-se-pudo`: sin derecho. */
  estado: 'vaciado' | 'cambio' | 'no-se-pudo';
  /** Conjunto de trabajo (bytes) antes y después. */
  antes: number;
  despues: number;
}

/** Una conexión TCP establecida (`netstat -ano`): puertos de cada extremo y PID que la tiene. */
export interface ConexionActiva {
  puertoLocal: number;
  puertoRemoto: number;
  pid: number;
}

export interface IdentidadUsuario {
  usuario: string;
  sesion: number;
}

/** Resultado de `Plataforma.capturaDisponible()` (D35). */
export interface EstadoCaptura {
  disponible: boolean;
  permiso: 'no_aplica' | 'concedido' | 'denegado' | 'pendiente';
}

/**
 * La interfaz que reciben los módulos. Las capacidades nuevas son opcionales para que las
 * implementaciones parciales anteriores sigan valiendo; `completarPlataforma` da una
 * `PlataformaCompleta`, que es lo que deben usar los módulos nuevos.
 */
/** Un programa de desarrollo local ajeno y la carpeta donde está instalado o configurado. */
export interface InstalacionAjena {
  programa: 'laragon' | 'xampp' | 'herd' | 'flyenv' | 'wampserver' | 'servbay' | 'envkit';
  raiz: string;
}

/** Una unidad local que «Uso del disco» puede analizar (en Windows, `C:\`). */
export interface UnidadDisco {
  ruta: string;
  etiqueta: string;
  tipo: 'fijo' | 'extraible';
  total: number | null;
  libre: number | null;
}

/** Optimizar Windows: tipos de registro que la herramienta sabe guardar y restaurar. */
export type TipoRegistro = 'REG_DWORD' | 'REG_SZ';
/** Valor leído del registro, o ausente. */
export type LecturaRegistro =
  { ausente: true } | { ausente?: false; tipo: TipoRegistro; dato: string };
/** Estado de inicio de un servicio (los cuatro válidos de Windows). */
export type InicioServicio = 'Automatico' | 'AutomaticoRetrasado' | 'Manual' | 'Deshabilitado';
/** Inicio leído de un servicio, o ausente (no instalado). */
export type LecturaServicio = InicioServicio | 'ausente';

/**
 * Optimizar Windows — gestor de programas de inicio (Bloque D). SOLO se toca `StartupApproved`
 * (nunca se borra el valor de `Run` ni el `.lnk` de la carpeta Inicio). Las ubicaciones HKLM y la
 * carpeta común llegan en una pieza posterior.
 */
export type UbicacionInicio = 'hkcu-run' | 'hkcu-run32' | 'hkcu-carpeta';
/** Por qué una entrada se muestra en solo-lectura o con aviso. */
export type AvisoInicio = 'seguridad' | 'oem';
/** Una entrada de inicio, tal como la ve el renderer. `id` es estable y se revalida al aplicar. */
export interface EntradaInicio {
  /** `${ubicacion}|${nombre}`: estable; el renderer lo envía y se resuelve contra la enumeración viva. */
  id: string;
  nombre: string;
  /** Comando/ruta, solo para mostrar (recortado). */
  comando: string;
  ubicacion: UbicacionInicio;
  habilitado: boolean;
  necesitaAdmin: boolean;
  /** Entrada de seguridad: NO se puede deshabilitar (solo-lectura). */
  critico: boolean;
  /** Aviso a mostrar (controlador OEM, etc.); `null` si no hay. */
  aviso: AvisoInicio | null;
}

export interface Plataforma extends Partial<CapacidadesPlataforma> {
  rutaHosts(): string;
  escribirComoAdmin(
    destino: string,
    contenido: string,
    o?: OpcionesEscrituraAdmin,
  ): Promise<ResultadoEscritura>;
  /**
   * Permiso único para los dominios locales (solo Windows): ¿está dado?, darlo (un solo UAC) y
   * quitarlo. Con él, `escribirComoAdmin` sobre el hosts del sistema no muestra ninguna ventana.
   */
  permisoHosts?(): Promise<boolean>;
  darPermisoHosts?(): Promise<ResultadoEscritura>;
  quitarPermisoHosts?(): Promise<ResultadoEscritura>;
  /** Corta las escrituras elevadas en curso (UAC abierto) al cerrar la app. */
  cancelarEscriturasAdmin?(): void;
  /** Borra los temporales de escrituras elevadas de ejecuciones anteriores. */
  limpiarTemporalesAdmin?(): Promise<void>;
  quienUsaPuerto(puerto: number): Promise<{ pid: number; nombre: string } | null>;
  /** Dueños de varios puertos en una sola consulta; los libres no aparecen en el mapa. */
  duenosDePuertos(puertos: number[]): Promise<Map<number, { pid: number; nombre: string }>>;
  /** Agrega el .crt al almacén de certificados raíz del USUARIO (Windows pide confirmación). */
  instalarCertificadoUsuario(rutaCrt: string): Promise<ResultadoEscritura>;
  quitarCertificadoUsuario(huella: string): Promise<ResultadoEscritura>;
  /** ¿Está en el almacén raíz del usuario el certificado con esa huella SHA-1? */
  certificadoInstalado(huella: string): Promise<boolean>;
  procesoVivo(pid: number): Promise<{ vivo: boolean; ejecutable?: string }>;
  /**
   * Hora de creación del proceso (texto opaco: se compara por igualdad), o null si no existe o no
   * se pudo leer. Distingue un PID reutilizado por otro proceso con el mismo ejecutable.
   */
  inicioProceso?(pid: number): Promise<string | null>;
  /**
   * Solo donde el nombre de un proceso no identifica a su programa (Linux y macOS): ¿estas dos
   * horas de creación son del mismo proceso? Si existe, el supervisor reconoce por ella los suyos.
   */
  mismoInicio?(a: string, b: string): boolean;
  /**
   * Ruta absoluta del ejecutable del proceso, o null si no existe o no se pudo leer. Sirve para
   * reconocer un proceso propio (dentro de la carpeta de datos) sin fiarse solo del nombre.
   */
  rutaProceso?(pid: number): Promise<string | null>;
  /**
   * Ruta, hora de creación y permisos (mismo usuario, elevado, otra cuenta) de los PIDs pedidos.
   * Solo consulta y sin administrador; los que no existen no salen. Lee la ruta también de un
   * proceso elevado del mismo usuario, que `rutaProceso` no ve (P6b).
   */
  inspeccionarProcesos?(pids: number[]): Promise<Map<number, InfoProceso>>;
  /**
   * Finaliza UN proceso con permiso de administrador (UAC que acepta el usuario). El proceso
   * elevado recibe solo el PID, la ruta y la hora de creación exacta, las vuelve a comprobar y no
   * hace nada si alguna no cuadra. Nunca por nombre de imagen ni con su árbol.
   */
  finalizarProcesoElevado?(o: ObjetivoFinalizarElevado): Promise<ResultadoFinalizarElevado>;
  matarArbol(pid: number): Promise<void>;
  /**
   * Hace que el proceso (y lo que lance después) muera con WolfCore Dev, también si la app se cae
   * (Job Object con KILL_ON_JOB_CLOSE en Windows). Devuelve false si no se pudo o no existe en
   * este sistema; nunca lanza. Solo para procesos propios, por PID.
   */
  atarAlCicloDeVida?(pid: number, esperado?: { ruta: string; desdeMs: number }): Promise<boolean>;
  /** Por qué no se pudo atar ese PID (para su log); null o ausente si no se sabe. */
  motivoSinAtar?(pid: number): string | null;
  abrirUrl(url: string): Promise<void>;
  ejecutable(nombre: 'nginx' | 'httpd' | 'php-cgi' | 'php' | 'cloudflared'): string;
  /** Carpeta "Documentos" del usuario (puede estar redirigida, p. ej. a OneDrive). */
  carpetaDocumentos(): Promise<string>;
  /**
   * Carpetas que sincronizan OneDrive, Google Drive y Dropbox, leídas de donde las anota cada
   * cliente (entorno, registro, su archivo de configuración). Solo lectura; solo las que existen.
   */
  carpetasNube?(): Promise<CarpetaNubeDetectada[]>;
  /**
   * Programas registrados como instalados en el sistema, cada uno con sus valores tal cual
   * (`DisplayName`, `DisplayVersion`…). Solo lectura. Vale lo ya leído si no pasa de `antiguedadMs`
   * (un minuto si no se dice).
   */
  programasInstalados?(antiguedadMs?: number): Promise<Record<string, string>[]>;
  /**
   * Salida de `reg query` de las sesiones guardadas de PuTTY (terminal remota). Solo lectura;
   * '' si no hay o no aplica en este sistema.
   */
  sesionesPutty?(): Promise<string>;
  /**
   * Detector de archivos «solo en la nube» (marcadores de OneDrive a petición): solo lee
   * atributos, nunca descarga. null si no se puede saber en este sistema.
   */
  detectorSoloNube?(): Promise<((ruta: string) => boolean) | null>;
  // --- Optimizar Windows (ronda 1.0.2) ---
  /** Lee un valor de HKCU (sin elevar). Ausente si no existe. */
  optLeerRegistro?(ruta: string, nombre: string): Promise<LecturaRegistro>;
  /** Escribe un valor de HKCU (sin elevar), conservando el tipo. */
  optEscribirRegistro?(
    ruta: string,
    nombre: string,
    tipo: TipoRegistro,
    dato: string,
  ): Promise<ResultadoEscritura>;
  /** Borra un valor de HKCU (sin elevar). */
  optBorrarRegistro?(ruta: string, nombre: string): Promise<ResultadoEscritura>;
  /** Inicio actual de los servicios dados (solo lectura, sin elevar). */
  optLeerServicios?(nombres: readonly string[]): Promise<Record<string, LecturaServicio>>;
  /** Plan de energía activo y GUIDs disponibles (`powercfg`, solo lectura). */
  optPlanesEnergia?(): Promise<{ activo: string; guids: string[] }>;
  /** `true` si el disco donde reside Windows es SSD o NVMe. Conservador: ante la duda, `false`. */
  optDiscoSistemaSsd?(): Promise<boolean>;
  /** Estado de un comando de sistema (p. ej. último acceso NTFS), SIN elevar. `null` si no se lee. */
  optEstadoComando?(comando: string): Promise<string | null>;
  /** Lee un valor de DIRECTIVA de HKLM (SIN elevar, vista de 64 bits). Ausente si no está o no se lee. */
  optLeerRegistroHklm?(clave: string, nombre: string): Promise<LecturaRegistro>;
  /** Corre el trabajo elevado del optimizador (pasos exe + escrituras HKLM) con UN solo UAC. */
  optAplicarElevado?(plan: { pasos: PasoElevado[]; regops: OpHklm[] }): Promise<ResultadoEscritura>;
  /** Reinicia el Explorador para que los cambios de HKCU se vean (nunca automático). */
  reiniciarExplorador?(): Promise<ResultadoEscritura>;
  /** Gestor de inicio (Bloque D, HKCU): enumera las entradas cruzándolas con StartupApproved. */
  optListarInicio?(): Promise<EntradaInicio[]>;
  /** Lee el binario de StartupApproved de una entrada, o `null`. */
  optLeerEstadoInicio?(ubicacion: UbicacionInicio, nombre: string): Promise<string | null>;
  /** Fija el binario de StartupApproved (habilitar/deshabilitar/restaurar). SOLO StartupApproved. */
  optFijarEstadoInicio?(
    ubicacion: UbicacionInicio,
    nombre: string,
    hex: string,
  ): Promise<ResultadoEscritura>;
  /** Borra el valor de StartupApproved (equivale a «habilitado»). Nunca toca Run ni el `.lnk`. */
  optBorrarEstadoInicio?(ubicacion: UbicacionInicio, nombre: string): Promise<ResultadoEscritura>;
}

/** Carpeta sincronizada que se detectó (copias de seguridad, G3d). */
export interface CarpetaNubeDetectada {
  servicio: 'onedrive' | 'google-drive' | 'dropbox';
  ruta: string;
}

export type PlataformaCompleta = Plataforma & CapacidadesPlataforma;

/** Nombre que lleva el dueño de un puerto cuyo proceso ya no existe (o no se puede leer). */
export const PROCESO_DESCONOCIDO = 'desconocido';

export type Ejecutor = (
  cmd: string,
  args: string[],
  opts?: {
    timeoutMs?: number;
    cwd?: string;
    /** Variables extra (p. ej. PGPASSWORD) solo para esta llamada; nunca se persisten. */
    env?: Record<string, string>;
    /** Texto que se escribe en la entrada estándar del proceso. */
    entrada?: string;
    /** Prefijos de variables heredadas que NO se pasan al proceso (se quitan antes de `env`). */
    quitarEntorno?: readonly string[];
    /** Al abortarse, se mata el proceso (p. ej. la PowerShell que espera un UAC al cerrar). */
    senal?: AbortSignal;
  },
) => Promise<{ codigo: number; stdout: string; stderr: string }>;

export interface OpcionesLanzar {
  cwd?: string;
  /** Variables extra (p. ej. PGPASSWORD) solo para este proceso; nunca se persisten. */
  env?: Record<string, string>;
  /** Prefijos de variables heredadas que NO se pasan al proceso (se quitan antes de `env`). */
  quitarEntorno?: readonly string[];
  /** Flujo que se copia a la entrada estándar respetando la contrapresión (archivos grandes). */
  entrada?: Readable;
  /** Cada línea de salida, a medida que llega (sin el salto). */
  alLinea?: (linea: string, flujo: 'stdout' | 'stderr') => void;
  /**
   * Corta también en `\r` (progreso que reescribe la línea, como el de git): cada tramo llega en
   * vivo y se omiten los tramos vacíos. Por defecto solo se corta en `\n`.
   */
  cortarEnRetorno?: boolean;
  /**
   * Al abortarse mata el proceso y su árbol de hijos (taskkill /T en Windows). Si ya estaba
   * abortada, no se lanza nada y la promesa se rechaza con "Cancelado".
   */
  senal?: AbortSignal;
  /**
   * En sistemas POSIX lanza el proceso como líder de su propio grupo y, al abortar, mata el grupo
   * entero (`kill(-pid)`): nada de lo que lanzó sobrevive. Solo para quien lo pide (las tareas
   * programadas): un proceso desprendido no muere si la app se cierra sin abortar. En Windows no
   * cambia nada (`taskkill /T` ya mata el árbol del PID).
   */
  matarGrupo?: boolean;
  /**
   * Plazo (ms) para que el lanzamiento termine una vez que el proceso salió o se abortó. Si un
   * nieto sigue con la salida heredada abierta, `close` no llega nunca: pasado el plazo se destruyen
   * stdout y stderr y se resuelve con el código que haya (1 si se abortó). Sin él, como siempre.
   */
  graciaMs?: number;
}

/** Como `Ejecutor`, pero en streaming: no junta la salida en memoria. */
export type Lanzador = (
  cmd: string,
  args: string[],
  opts?: OpcionesLanzar,
) => Promise<{ codigo: number }>;

/** Uso de un proceso tal como lo da el sistema (CPU sin normalizar: 100 = un núcleo lógico). */
export interface UsoProceso {
  pid: number;
  cpu: number;
  ramBytes: number;
  uptimeS: number;
}

/** Lo que se lee del sistema en una sola consulta por muestra (métricas). */
export interface MuestraPlataforma {
  procesos: UsoProceso[];
  /** Bytes acumulados recibidos y enviados por todos los adaptadores; null si no se pudo leer. */
  red: { rx: number; tx: number } | null;
  /**
   * Contadores acumulados de cada unidad con letra (D2b); null o ausente si el sistema no los da
   * (fuera de Windows, o si la consulta falló). Las velocidades salen de la diferencia entre dos
   * muestras con el reloj del propio contador.
   */
  discos?: ContadorDisco[] | null;
  /**
   * Procesador (ronda usuario): velocidad actual en MHz (como la del Administrador de tareas:
   * frecuencia base × % de rendimiento) y, si se pidieron, núcleos físicos e hilos. Ausente o null
   * lo que el sistema no da.
   */
  procesador?: { mhz: number | null; nucleos: number | null; hilos: number | null } | null;
}

/** Contadores en bruto de una unidad (como los del Administrador de tareas). */
export interface ContadorDisco {
  /** «C:», «D:»… */
  unidad: string;
  /** Bytes leídos y escritos desde el arranque. */
  leidos: number;
  escritos: number;
  /** Tiempo inactivo acumulado, en unidades de 100 ns. */
  inactivo: number;
  /** Reloj del contador (`tiempo / frecuencia` = segundos). */
  tiempo: number;
  frecuencia: number;
}

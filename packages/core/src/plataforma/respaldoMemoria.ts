import { networkInterfaces } from 'node:os';
import { equipoDesconocido } from '../equipo/tipos';
import { conexionDesdeInterfaces } from './conexionRed';
import { ErrorWolf } from '../errores';
import type { CapacidadesPlataforma } from './tipos';

/**
 * Respaldo neutro de las capacidades de liberar memoria (D54b) para sistemas que aún no las
 * tienen (todo lo que no sea Windows): no hay procesos que listar, no se vacía nada y la
 * identidad no se puede dar, con un error del catálogo (nunca un `Error` crudo).
 */
const noDisponible = (): ErrorWolf =>
  new ErrorWolf('memoria.no_disponible', 'Liberar memoria no está disponible aquí.');

export const RESPALDO_MEMORIA_NEUTRO: Pick<
  CapacidadesPlataforma,
  | 'procesosDelUsuario'
  | 'inicioDeProceso'
  | 'inicioAnteriorA'
  | 'identidadActual'
  | 'rutasProtegidas'
  | 'conexionesActivas'
  | 'memoriaDelSistema'
  | 'vaciarWorkingSets'
  | 'purgarListaEspera'
  | 'estadoPantalla'
  | 'rutasLimpieza'
  | 'navegadoresAbiertos'
  | 'edicionWindows'
  | 'windowsSandbox'
  | 'activarWindowsSandbox'
  | 'abrirWindowsSandbox'
  | 'carpetasVetadasSandbox'
  | 'generadorClavesSsh'
  | 'compiladorCsharp'
  | 'escanerLocal'
  | 'escanearConAntivirus'
  | 'wslDistribuciones'
  | 'wslDiagnostico'
  | 'abrirCaracteristicasWindows'
  | 'wslDistribucionesEnLinea'
  | 'instalarWsl'
  | 'cambiarEdicionAPro'
  | 'crearPuntoRestauracion'
  | 'proteccionSistema'
  | 'abrirProteccionSistema'
  | 'programarReinicio'
  | 'cancelarReinicio'
  | 'esAdministrador'
  | 'unidadesLocales'
  | 'infoEquipo'
  | 'saludDiscos'
  | 'saludDiscosAdmin'
  | 'eventosDisco'
  | 'formatoUnidades'
  | 'aPapelera'
  | 'registrarPapelera'
  | 'carpetasCompartidas'
  | 'dejarDeCompartir'
  | 'adaptadoresRed'
  | 'vecinosRed'
  | 'conexionRed'
  | 'pingEquipo'
  | 'recursosDeEquipo'
> = {
  procesosDelUsuario: async () => [],
  inicioDeProceso: async () => {
    throw noDisponible();
  },
  inicioAnteriorA: () => false,
  identidadActual: async () => {
    throw noDisponible();
  },
  rutasProtegidas: () => [],
  // Sin poder leer las conexiones no se sabe si algo está en uso: quien llama no actúa.
  conexionesActivas: async () => {
    throw noDisponible();
  },
  // Liberar memoria (D54b): fuera de Windows aún no hay lectura ni vaciado (Etapa E).
  memoriaDelSistema: async () => null,
  vaciarWorkingSets: async () => [],
  purgarListaEspera: async () => ({
    ok: false,
    motivo: 'error',
    detalle: 'no disponible en este sistema',
  }),
  estadoPantalla: async () => null,
  // Limpieza de disco (D37): fuera de Windows aún no hay rutas conocidas, así que no hay nada.
  rutasLimpieza: async () => [],
  navegadoresAbiertos: async () => [],
  edicionWindows: async () => null,
  // Windows Sandbox (G5c) solo existe en Windows.
  windowsSandbox: async () => ({ disponible: false, motivo: 'no-windows' }),
  activarWindowsSandbox: async () => ({
    resultado: {
      ok: false,
      motivo: 'error',
      detalle: 'Windows Sandbox solo existe en Windows',
    },
    pasos: [],
  }),
  carpetasVetadasSandbox: () => ({ usuario: [], sistema: [] }),
  generadorClavesSsh: () => null,
  // El .exe de «Crear scripts» se compila con el csc que solo trae Windows.
  compiladorCsharp: () => null,
  // «Revisar archivo»: sin antivirus conocido aquí; la herramienta sigue con la huella y VirusTotal.
  escanerLocal: () => ({ disponible: false, motor: 'clamav', instalar: [] }),
  escanearConAntivirus: async () => null,
  abrirWindowsSandbox: async () => {
    throw new ErrorWolf('sandbox.no_disponible', 'Windows Sandbox no está disponible aquí.');
  },
  wslDistribuciones: async () => ({ estado: 'no-disponible', ruta: null, distribuciones: [] }),
  // WSL guiado y Home a Pro (G3s): solo existen en Windows; fuera de él no hay nada que leer ni cambiar.
  wslDiagnostico: async () => ({
    lista: { estado: 'no-disponible', ruta: null, distribuciones: [] },
    motor: 'no',
    maquinaVirtual: 'desconocido',
    subsistema: 'desconocido',
    virtualizacion: 'desconocido',
    reinicioPendiente: 'desconocido',
  }),
  wslDistribucionesEnLinea: async () => [],
  abrirCaracteristicasWindows: async () => false,
  instalarWsl: async () => ({
    resultado: {
      ok: false,
      motivo: 'error',
      detalle: 'WSL guiado no está disponible en este sistema',
    },
    pasos: [],
  }),
  cambiarEdicionAPro: async () => ({
    resultado: {
      ok: false,
      motivo: 'error',
      detalle: 'El cambio de edición no está disponible en este sistema',
    },
    pasos: [],
  }),
  proteccionSistema: async () => ({ estado: 'desconocida', porDirectiva: false }),
  abrirProteccionSistema: async () => false,
  crearPuntoRestauracion: async () => ({
    ok: false,
    motivo: 'error',
    detalle: 'Los puntos de restauración no están disponibles en este sistema',
  }),
  programarReinicio: async () => ({
    ok: false,
    motivo: 'error',
    detalle: 'No disponible en este sistema',
  }),
  cancelarReinicio: async () => ({
    ok: false,
    motivo: 'error',
    detalle: 'No disponible en este sistema',
  }),
  esAdministrador: async () => false,
  unidadesLocales: async () => [],
  infoEquipo: async () => equipoDesconocido(),
  // Salud de los discos (D57): fuera de Windows aún no hay lectura (Etapa E).
  saludDiscos: async () => null,
  saludDiscosAdmin: async () => ({
    ok: false,
    motivo: 'error',
    detalle: 'La salud de los discos no está disponible en este sistema',
  }),
  eventosDisco: async () => null,
  formatoUnidades: async () => [],
  aPapelera: async () => false,
  registrarPapelera: () => undefined,
  // «Mi red» (D53): fuera de Windows aún no hay lectura de la red ni se cambia nada.
  carpetasCompartidas: async () => null,
  dejarDeCompartir: async () => ({
    ok: false,
    motivo: 'error',
    detalle: 'Mi red no está disponible en este sistema',
  }),
  adaptadoresRed: async () => null,
  vecinosRed: async () => null,
  // «Su conexión» fuera de Windows: lo que da Node (IP y MAC; sin puerta de enlace, DNS ni perfil).
  conexionRed: async () => {
    try {
      return conexionDesdeInterfaces(networkInterfaces());
    } catch {
      return null;
    }
  },
  pingEquipo: async (_ip, o) => ({
    enviados: o.intentos,
    recibidos: 0,
    tiemposMs: [],
    cancelado: false,
  }),
  recursosDeEquipo: async () => ({ ok: false, motivo: 'error' }),
};

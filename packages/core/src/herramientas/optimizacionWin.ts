/**
 * Optimizar Windows (ronda 1.0.2). Una lista CERRADA y versionada de ajustes REVERSIBLES, cada uno
 * explicado, con su estado previo guardado antes de tocar nada y un «Deshacer» que restaura ESE
 * estado. Inspiración de ideas en hellzerg/optimizer (GPL-3.0); NO se copia su código ni sus listas,
 * y se descartan los ajustes que debilitan la seguridad.
 *
 * PROHIBIDO (y nada de esta lista lo toca): Defender, Firewall, UAC, Windows Update, SmartScreen,
 * Core Isolation/VBS, BitLocker, telemetría que afecte a actualizaciones de seguridad, editar
 * `hosts`, quitar componentes del sistema.
 *
 * Cuatro barreras de seguridad (pedidas por la revisión):
 *  1. El archivo de estado guardado es DATO, no instrucciones. La clave, el valor, el servicio y el
 *     tipo salen SIEMPRE de esta lista cerrada por ID; del archivo se acepta solo el valor PREVIO,
 *     validado por ID (DWORD/SZ dentro de su conjunto, inicio de servicio dentro de los cuatro
 *     válidos, GUID de plan con formato estricto y presente en `powercfg /list`). Lo que se salga
 *     de rango se ignora y se informa.
 *  2. Se conserva el TIPO del registro (p. ej. MinAnimate es REG_SZ, no REG_DWORD): se guarda tipo y
 *     valor y se restauran ambos.
 *  3. Energía: en equipos con «Modern Standby» el plan «Alto rendimiento» no existe; se detecta con
 *     `powercfg /list` y se muestra «no disponible» en vez de fallar. Nunca forma parte del mínimo.
 *  4. Los cambios de HKCU piden reiniciar el Explorador o cerrar sesión para verse; se ofrece
 *     «Reiniciar Explorador» como botón aparte, nunca automático.
 *
 * El script elevado (servicios y energía, un solo UAC) se arma SOLO desde esta lista por ID, con el
 * marco `pasosElevadosWin` (programas de una lista cerrada de System32, argumentos validados). El
 * renderer manda IDs, nunca texto libre ni rutas. HKCU no eleva.
 */
import { ErrorWolf } from '../errores';
import {
  EXE_ENERGIA,
  EXE_FSUTIL,
  EXE_SERVICIOS,
  type PasoElevado,
} from '../plataforma/pasosElevadosWin';
import { opHklmValida, opRestaurarHklm, type OpHklm } from '../plataforma/registroHklmWin';
import type {
  InicioServicio,
  LecturaRegistro,
  LecturaServicio,
  ResultadoEscritura,
  TipoRegistro,
} from '../plataforma/tipos';

export type { InicioServicio, LecturaRegistro, LecturaServicio, TipoRegistro };

/** Los cuatro inicios de servicio válidos (para validar el valor guardado). */
export const INICIOS_SERVICIO: readonly InicioServicio[] = [
  'Automatico',
  'AutomaticoRetrasado',
  'Manual',
  'Deshabilitado',
];

/** GUID de plan de energía con formato estricto (segunda barrera además de `powercfg /list`). */
export const GUID_PLAN =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

/** Un valor concreto del registro que un ajuste cambia (clave + nombre + tipo + objetivo). */
export interface ValorRegistro {
  /** Clave completa, p. ej. `HKCU\Software\Microsoft\...`. */
  ruta: string;
  /** Nombre del valor. */
  nombre: string;
  /** Tipo del valor (se conserva al restaurar: segunda barrera). */
  tipo: TipoRegistro;
  /** Dato objetivo (DWORD en decimal, o cadena). */
  objetivo: string;
  /** Conjunto permitido para el dato (objetivo y valor GUARDADO): valida la primera barrera. */
  permitidos: readonly string[];
}

/** Un ajuste de la lista cerrada. */
export type Ajuste =
  | {
      id: string;
      categoria: 'privacidad' | 'visual' | 'rendimiento' | 'comodidad';
      clase: 'registro';
      necesitaAdmin: false;
      /** `true` si entra también en el alcance «mínimo». */
      minimo: boolean;
      valores: readonly ValorRegistro[];
    }
  | {
      id: string;
      categoria: 'servicios';
      clase: 'servicio';
      necesitaAdmin: true;
      minimo: false;
      /** Servicios que el ajuste lleva a `objetivo`. */
      servicios: readonly string[];
      objetivo: InicioServicio;
      /** Solo tiene sentido si el disco de sistema es SSD (p. ej. SysMain). Si no, «no disponible». */
      requiereSsd?: true;
    }
  | {
      id: string;
      categoria: 'energia';
      clase: 'energia';
      necesitaAdmin: true;
      minimo: false;
      /** Plan a activar (GUID oficial de Windows). */
      planGuid: string;
    }
  | {
      id: string;
      categoria: 'rendimiento';
      clase: 'comando';
      necesitaAdmin: true;
      minimo: false;
      /** Comando cerrado de sistema (eleva). Cada uno sabe leer su estado y construir su paso. */
      comando: 'ntfs-ultimo-acceso';
      /** Valor objetivo (p. ej. '1' para desactivar el último acceso). */
      objetivo: string;
      /** Valores válidos: se exige al restaurar el previo (segunda barrera). */
      permitidos: readonly string[];
    }
  | {
      id: string;
      categoria: 'rendimiento';
      clase: 'hibernacion';
      necesitaAdmin: true;
      minimo: false;
      /**
       * Apaga la hibernación con `powercfg /hibernate off` (NO escribe el registro). Lee sin elevar
       * HibernateEnabled (solo-lectura) y HiberbootEnabled (arranque rápido) para decidir y para
       * deshacer: al re-encender, restaura el HiberbootEnabled previo (que `powercfg` podría cambiar).
       */
    }
  | {
      id: string;
      categoria: 'privacidad' | 'rendimiento' | 'comodidad';
      clase: 'hklm';
      necesitaAdmin: true;
      minimo: false;
      /**
       * Valores de DIRECTIVA en HKLM (eleva). Cada `ruta` es una clave `HKLM\…` de la allowlist de
       * `registroHklmWin`; el escritor .NET la revalida (segunda barrera). Lectura del previo SIN
       * elevar. Reutiliza `ValorRegistro` (misma forma: clave, nombre, tipo, objetivo, permitidos).
       */
      valores: readonly ValorRegistro[];
    };

/** Nombre de servicio válido (letras, números y los pocos signos que usan los servicios de Windows). */
const NOMBRE_SERVICIO = /^[A-Za-z0-9._-]{1,64}$/;

/**
 * LISTA CERRADA v1 (alcance conservador). `minimo:true` = también en el alcance mínimo.
 * Todo HKCU no eleva; servicios y energía elevan (un solo UAC).
 */
export const AJUSTES_OPTIMIZACION: readonly Ajuste[] = [
  // --- Privacidad (HKCU, sin admin) ---
  {
    id: 'priv-advertising-id',
    categoria: 'privacidad',
    clase: 'registro',
    necesitaAdmin: false,
    minimo: true,
    valores: [
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo',
        nombre: 'Enabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
    ],
  },
  {
    id: 'priv-tailored',
    categoria: 'privacidad',
    clase: 'registro',
    necesitaAdmin: false,
    minimo: true,
    valores: [
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Privacy',
        nombre: 'TailoredExperiencesWithDiagnosticDataEnabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
    ],
  },
  {
    id: 'priv-start-track',
    categoria: 'privacidad',
    clase: 'registro',
    necesitaAdmin: false,
    minimo: true,
    valores: [
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced',
        nombre: 'Start_TrackProgs',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
    ],
  },
  {
    id: 'priv-contenido-sugerido',
    categoria: 'privacidad',
    clase: 'registro',
    necesitaAdmin: false,
    minimo: true,
    valores: [
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager',
        nombre: 'SubscribedContent-338388Enabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager',
        nombre: 'SystemPaneSuggestionsEnabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager',
        nombre: 'SilentInstalledAppsEnabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
    ],
  },
  // --- Rendimiento visual (HKCU, sin admin) ---
  {
    id: 'ui-transparencia',
    categoria: 'visual',
    clase: 'registro',
    necesitaAdmin: false,
    minimo: true,
    valores: [
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize',
        nombre: 'EnableTransparency',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
    ],
  },
  {
    id: 'ui-animaciones',
    categoria: 'visual',
    clase: 'registro',
    necesitaAdmin: false,
    minimo: true,
    valores: [
      {
        // OJO: MinAnimate es REG_SZ ("0"/"1"), no REG_DWORD (segunda barrera).
        ruta: 'HKCU\\Control Panel\\Desktop\\WindowMetrics',
        nombre: 'MinAnimate',
        tipo: 'REG_SZ',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced',
        nombre: 'TaskbarAnimations',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
    ],
  },
  // --- Privacidad añadida en 1.0.2 (HKCU, sin admin). Todo destildado y fuera del mínimo. ---
  {
    id: 'priv-background-apps',
    categoria: 'privacidad',
    clase: 'registro',
    necesitaAdmin: false,
    minimo: false,
    valores: [
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\BackgroundAccessApplications',
        nombre: 'GlobalUserDisabled',
        tipo: 'REG_DWORD',
        objetivo: '1',
        permitidos: ['0', '1'],
      },
    ],
  },
  {
    id: 'priv-lockscreen-ads',
    categoria: 'privacidad',
    clase: 'registro',
    necesitaAdmin: false,
    minimo: false,
    valores: [
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager',
        nombre: 'RotatingLockScreenOverlayEnabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager',
        nombre: 'SubscribedContent-338387Enabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
    ],
  },
  // --- Rendimiento (HKCU, sin admin) ---
  {
    id: 'rend-gamedvr',
    categoria: 'rendimiento',
    clase: 'registro',
    necesitaAdmin: false,
    minimo: false,
    valores: [
      {
        ruta: 'HKCU\\System\\GameConfigStore',
        nombre: 'GameDVR_Enabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR',
        nombre: 'AppCaptureEnabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
    ],
  },
  // --- Comodidad (HKCU, sin admin) ---
  {
    id: 'com-extensiones',
    categoria: 'comodidad',
    clase: 'registro',
    necesitaAdmin: false,
    minimo: false,
    valores: [
      {
        ruta: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced',
        nombre: 'HideFileExt',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
    ],
  },
  // --- Servicios prescindibles (ELEVA; a Manual, nunca Deshabilitado) ---
  {
    id: 'svc-xbox',
    categoria: 'servicios',
    clase: 'servicio',
    necesitaAdmin: true,
    minimo: false,
    servicios: ['XblAuthManager', 'XblGameSave', 'XboxGipSvc', 'XboxNetApiSvc'],
    objetivo: 'Manual',
  },
  {
    id: 'svc-mapas',
    categoria: 'servicios',
    clase: 'servicio',
    necesitaAdmin: true,
    minimo: false,
    servicios: ['MapsBroker'],
    objetivo: 'Manual',
  },
  // --- Servicios prescindibles añadidos en 1.0.2 (ELEVA; a Manual, nunca Deshabilitado) ---
  {
    id: 'svc-telemetria',
    categoria: 'servicios',
    clase: 'servicio',
    necesitaAdmin: true,
    minimo: false,
    servicios: ['DiagTrack'],
    objetivo: 'Manual',
  },
  {
    id: 'svc-fax',
    categoria: 'servicios',
    clase: 'servicio',
    necesitaAdmin: true,
    minimo: false,
    servicios: ['Fax'],
    objetivo: 'Manual',
  },
  {
    id: 'svc-sysmain',
    categoria: 'servicios',
    clase: 'servicio',
    necesitaAdmin: true,
    minimo: false,
    servicios: ['SysMain'],
    objetivo: 'Manual',
    requiereSsd: true,
  },
  // --- Energía (ELEVA; se ofrece, no se fuerza; nunca en mínimo) ---
  {
    id: 'energia-alto-rendimiento',
    categoria: 'energia',
    clase: 'energia',
    necesitaAdmin: true,
    minimo: false,
    planGuid: '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c',
  },
  // --- Comandos de sistema añadidos en 1.0.2 (ELEVA; guardan el valor previo) ---
  {
    id: 'rend-ultimo-acceso',
    categoria: 'rendimiento',
    clase: 'comando',
    necesitaAdmin: true,
    minimo: false,
    comando: 'ntfs-ultimo-acceso',
    objetivo: '1',
    permitidos: ['0', '1', '2', '3'],
  },
  // --- Directivas de HKLM añadidas en 1.0.2 (ELEVA; escritor .NET con allowlist). Destildadas. ---
  {
    id: 'hklm-telemetria',
    categoria: 'privacidad',
    clase: 'hklm',
    necesitaAdmin: true,
    minimo: false,
    valores: [
      {
        ruta: 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection',
        nombre: 'AllowTelemetry',
        tipo: 'REG_DWORD',
        // Requerido (básico). NUNCA 0: ese nivel solo es para Enterprise y afecta a la entrega de
        // actualizaciones; por eso el objetivo es 1 y 0 queda solo como valor previo a restaurar.
        objetivo: '1',
        permitidos: ['0', '1', '2', '3'],
      },
    ],
  },
  {
    id: 'hklm-copilot',
    categoria: 'comodidad',
    clase: 'hklm',
    necesitaAdmin: true,
    minimo: false,
    valores: [
      {
        ruta: 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WindowsCopilot',
        nombre: 'TurnOffWindowsCopilot',
        tipo: 'REG_DWORD',
        objetivo: '1',
        permitidos: ['0', '1'],
      },
    ],
  },
  {
    id: 'hklm-recall',
    categoria: 'privacidad',
    clase: 'hklm',
    necesitaAdmin: true,
    minimo: false,
    valores: [
      {
        // Desactiva el análisis de datos de IA (Recall). No quita el componente: solo la directiva.
        ruta: 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WindowsAI',
        nombre: 'DisableAIDataAnalysis',
        tipo: 'REG_DWORD',
        objetivo: '1',
        permitidos: ['0', '1'],
      },
    ],
  },
  {
    id: 'priv-busqueda-web',
    categoria: 'privacidad',
    clase: 'registro',
    necesitaAdmin: false,
    minimo: false,
    valores: [
      {
        // Ubicación documentada de la directiva (HKCU, sin elevar): Explorer, no «Windows Search».
        ruta: 'HKCU\\SOFTWARE\\Policies\\Microsoft\\Windows\\Explorer',
        nombre: 'DisableSearchBoxSuggestions',
        tipo: 'REG_DWORD',
        objetivo: '1',
        permitidos: ['0', '1'],
      },
    ],
  },
  {
    id: 'hklm-widgets',
    categoria: 'comodidad',
    clase: 'hklm',
    necesitaAdmin: true,
    minimo: false,
    valores: [
      {
        ruta: 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Dsh',
        nombre: 'AllowNewsAndInterests',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
    ],
  },
  {
    id: 'hklm-edge-telemetria',
    categoria: 'privacidad',
    clase: 'hklm',
    necesitaAdmin: true,
    minimo: false,
    valores: [
      {
        ruta: 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Edge',
        nombre: 'MetricsReportingEnabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
      {
        ruta: 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Edge',
        nombre: 'PersonalizationReportingEnabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
      {
        ruta: 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Edge',
        nombre: 'ShowRecommendationsEnabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
    ],
  },
  {
    id: 'rend-arranque-rapido',
    categoria: 'rendimiento',
    clase: 'hklm',
    necesitaAdmin: true,
    minimo: false,
    valores: [
      {
        // Solo el arranque rápido, sin tocar la hibernación. Entrada EXACTA de la allowlist
        // (= CLAVE_HIBERBOOT / NOMBRE_HIBERBOOT; literal aquí porque el array precede a las constantes).
        ruta: 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Power',
        nombre: 'HiberbootEnabled',
        tipo: 'REG_DWORD',
        objetivo: '0',
        permitidos: ['0', '1'],
      },
    ],
  },
  {
    id: 'rend-hibernacion',
    categoria: 'rendimiento',
    clase: 'hibernacion',
    necesitaAdmin: true,
    minimo: false,
  },
];

/** Busca un ajuste por ID en la lista cerrada; lanza si no existe (nunca viene del renderer libre). */
export function ajustePorId(id: string): Ajuste {
  const a = AJUSTES_OPTIMIZACION.find((x) => x.id === id);
  if (!a) throw new ErrorWolf('optimizar.ajuste_desconocido', `Ajuste no reconocido: ${id}`);
  return a;
}

/**
 * Como `ajustePorId` pero devuelve `undefined` si el ID no está en la lista cerrada, sin lanzar. Para
 * recorrer un estado guardado (DATO): un ID viejo o manipulado va a «ignorados» y se sigue con el
 * resto, en vez de abortar la operación entera.
 */
export function ajustePorIdOpcional(id: string): Ajuste | undefined {
  return AJUSTES_OPTIMIZACION.find((x) => x.id === id);
}

/**
 * Valida un valor de registro GUARDADO contra la definición de la lista (primera barrera). Devuelve
 * el valor si es aceptable para restaurar, o `null` si se sale de rango (se ignora y se informa).
 */
export function validarRegistroGuardado(
  def: ValorRegistro,
  guardado: LecturaRegistro,
): LecturaRegistro | null {
  if (guardado.ausente) return { ausente: true };
  if (guardado.tipo !== def.tipo) return null; // el tipo debe coincidir (segunda barrera)
  if (def.tipo === 'REG_DWORD' && !/^\d{1,10}$/.test(guardado.dato)) return null;
  if (!def.permitidos.includes(guardado.dato)) return null; // dentro del conjunto permitido
  return { tipo: guardado.tipo, dato: guardado.dato };
}

/** Valida un inicio de servicio GUARDADO (primera barrera). `null` si no es uno de los cuatro. */
export function validarInicioGuardado(x: unknown): InicioServicio | null {
  return typeof x === 'string' && (INICIOS_SERVICIO as readonly string[]).includes(x)
    ? (x as InicioServicio)
    : null;
}

/** Mapea el inicio de servicio al valor de `sc.exe config ... start=`. */
export function inicioASc(inicio: InicioServicio): string {
  switch (inicio) {
    case 'Automatico':
      return 'auto';
    case 'AutomaticoRetrasado':
      return 'delayed-auto';
    case 'Manual':
      return 'demand';
    case 'Deshabilitado':
      return 'disabled';
  }
}

/** Paso elevado que lleva un servicio a un inicio (desde la lista; `sc.exe` ya está en la lista cerrada). */
function pasoServicio(servicio: string, inicio: InicioServicio): PasoElevado {
  if (!NOMBRE_SERVICIO.test(servicio)) {
    throw new ErrorWolf('optimizar.ajuste_desconocido', `Servicio no válido: ${servicio}`);
  }
  return { archivo: EXE_SERVICIOS, args: ['config', servicio, 'start=', inicioASc(inicio)] };
}

/** Paso elevado que activa un plan de energía por GUID (formato estricto). */
function pasoEnergia(guid: string): PasoElevado {
  if (!GUID_PLAN.test(guid)) {
    throw new ErrorWolf('optimizar.ajuste_desconocido', `GUID de plan no válido: ${guid}`);
  }
  return { archivo: EXE_ENERGIA, args: ['/setactive', guid] };
}

/** Paso elevado de un comando de sistema. Hoy solo el marcado de último acceso NTFS (fsutil). */
function pasoComando(comando: 'ntfs-ultimo-acceso', valor: string): PasoElevado {
  // comando === 'ntfs-ultimo-acceso'
  return { archivo: EXE_FSUTIL, args: ['behavior', 'set', 'disablelastaccess', valor] };
}

/** Estado de la hibernación (solo lectura; `powercfg` lo cambia, no se escribe en el registro). */
const CLAVE_HIBERNATE = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Power';
const NOMBRE_HIBERNATE = 'HibernateEnabled';
/** Arranque rápido (entrada EXACTA de escritura en la allowlist). */
const CLAVE_HIBERBOOT = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Power';
const NOMBRE_HIBERBOOT = 'HiberbootEnabled';

/** Paso elevado para apagar o encender la hibernación (`powercfg /hibernate off|on`). */
function pasoHibernar(encender: boolean): PasoElevado {
  return { archivo: EXE_ENERGIA, args: ['/hibernate', encender ? 'on' : 'off'] };
}

/** `true` si una lectura es exactamente el DWORD dado (p. ej. HibernateEnabled = '1'). */
function esDwordIgual(l: LecturaRegistro, dato: string): boolean {
  return l.ausente !== true && l.tipo === 'REG_DWORD' && l.dato === dato;
}

/** Lo que se guarda por ajuste para poder deshacer (DATO; se revalida al restaurar). */
export type EstadoAjuste =
  | { clase: 'registro'; valores: { ruta: string; nombre: string; previo: LecturaRegistro }[] }
  | { clase: 'servicio'; servicios: { servicio: string; previo: LecturaServicio }[] }
  | { clase: 'energia'; guidPrevio: string }
  | { clase: 'comando'; comando: string; previo: string }
  | { clase: 'hibernacion'; hibernatePrevio: LecturaRegistro; hiberbootPrevio: LecturaRegistro }
  | { clase: 'hklm'; valores: { ruta: string; nombre: string; previo: LecturaRegistro }[] };

/**
 * Trabajo elevado de un lote: pasos exe (servicios/energía/comandos) y escrituras de registro HKLM,
 * en UN solo script (una sola UAC). Lo arma `pasosAplicar`/`pasosDeshacer` y lo corre `aplicarElevado`.
 */
export interface PlanElevado {
  pasos: PasoElevado[];
  regops: OpHklm[];
}

/** Operación «fijar» de HKLM desde un valor de la lista (el escritor .NET la revalida). */
function opHklmFijar(v: ValorRegistro): OpHklm {
  return { accion: 'fijar', clave: v.ruta, nombre: v.nombre, tipo: v.tipo, dato: v.objetivo };
}

/** Archivo de estado (DATO). `version` para poder evolucionarlo sin romper. */
export interface EstadoOptimizacion {
  version: 1;
  fecha: string;
  ajustes: Record<string, EstadoAjuste>;
}

/**
 * Construye los pasos elevados (servicios y energía) para APLICAR los ajustes dados. Solo ajustes
 * que necesitan admin; HKCU se aplica aparte sin elevar. `planesDisponibles`: GUIDs de
 * `powercfg /list` (energía se omite si su plan no está, barrera 3).
 */
export function pasosAplicar(
  ids: readonly string[],
  planesDisponibles: readonly string[],
): PlanElevado {
  const pasos: PasoElevado[] = [];
  const regops: OpHklm[] = [];
  for (const id of ids) {
    const a = ajustePorId(id);
    if (a.clase === 'servicio') {
      for (const s of a.servicios) pasos.push(pasoServicio(s, a.objetivo));
    } else if (a.clase === 'energia') {
      if (planesDisponibles.includes(a.planGuid.toLowerCase())) pasos.push(pasoEnergia(a.planGuid));
    } else if (a.clase === 'comando') {
      pasos.push(pasoComando(a.comando, a.objetivo));
    } else if (a.clase === 'hibernacion') {
      // Apagar la hibernación: solo powercfg (Windows ya desactiva el arranque rápido al no haber
      // hiberfil). El previo de HiberbootEnabled se guarda para restaurarlo al deshacer.
      pasos.push(pasoHibernar(false));
    } else if (a.clase === 'hklm') {
      for (const v of a.valores) regops.push(opHklmFijar(v));
    }
  }
  return { pasos, regops };
}

/**
 * Construye los pasos elevados para DESHACER, usando SOLO el valor previo del estado, validado por
 * ID (primera barrera). Un previo fuera de rango se ignora (se informa aparte). La clave/servicio y
 * el tipo salen de la lista, nunca del archivo.
 */
export function pasosDeshacer(
  estado: EstadoOptimizacion,
  planesDisponibles: readonly string[],
): { pasos: PasoElevado[]; regops: OpHklm[]; ignorados: string[] } {
  const pasos: PasoElevado[] = [];
  const regops: OpHklm[] = [];
  const ignorados: string[] = [];
  for (const [id, guardado] of Object.entries(estado.ajustes)) {
    const a = ajustePorIdOpcional(id);
    if (!a) {
      // ID desconocido en el estado guardado (JSON viejo/manipulado): se informa y se sigue.
      ignorados.push(id);
      continue;
    }
    if (a.clase === 'hklm' && guardado.clase === 'hklm') {
      // El previo es DATO: se revalida por ID (tipo + conjunto permitido). Se restaura al previo o
      // se borra si no existía; una entrada inválida se ignora y se informa (no-op parcial).
      for (const { ruta, nombre, previo } of guardado.valores) {
        const def = a.valores.find((v) => v.ruta === ruta && v.nombre === nombre);
        if (!def) {
          ignorados.push(`${id}:${nombre}`);
          continue;
        }
        const val = validarRegistroGuardado(def, previo);
        if (!val) {
          ignorados.push(`${id}:${nombre}`);
          continue;
        }
        const op = opRestaurarHklm(ruta, nombre, val);
        if (opHklmValida(op)) regops.push(op);
        else ignorados.push(`${id}:${nombre}`);
      }
    } else if (a.clase === 'servicio' && guardado.clase === 'servicio') {
      for (const { servicio, previo } of guardado.servicios) {
        if (!a.servicios.includes(servicio)) {
          ignorados.push(`${id}:${servicio}`);
          continue;
        }
        const inicio = validarInicioGuardado(previo);
        if (!inicio) {
          // 'ausente' u otro: no se puede recrear un servicio; se informa y se deja.
          ignorados.push(`${id}:${servicio}`);
          continue;
        }
        pasos.push(pasoServicio(servicio, inicio));
      }
    } else if (a.clase === 'energia' && guardado.clase === 'energia') {
      const guid = guardado.guidPrevio;
      if (GUID_PLAN.test(guid) && planesDisponibles.includes(guid.toLowerCase())) {
        pasos.push(pasoEnergia(guid));
      } else {
        ignorados.push(id);
      }
    } else if (a.clase === 'comando' && guardado.clase === 'comando') {
      // El previo es DATO: se restaura solo si es uno de los valores válidos del ajuste.
      if (a.permitidos.includes(guardado.previo)) {
        pasos.push(pasoComando(a.comando, guardado.previo));
      } else {
        ignorados.push(id);
      }
    } else if (a.clase === 'hibernacion' && guardado.clase === 'hibernacion') {
      // Re-encender la hibernación SOLO si el previo era exactamente DWORD '1' (dato revalidado).
      const hib = guardado.hibernatePrevio;
      if (esDwordIgual(hib, '1')) {
        pasos.push(pasoHibernar(true));
      } else if (!esDwordIgual(hib, '0')) {
        ignorados.push(`${id}:${NOMBRE_HIBERNATE}`); // ni 0 ni 1: manipulado, no se toca
      }
      // Restaura el arranque rápido a su previo (0/1 o ausente→borrar): `powercfg on` lo pone a 1 por
      // defecto, así que si el usuario lo tenía en 0 hay que devolverlo. Va DESPUÉS del paso (el script
      // corre los exe y luego las escrituras HKLM). Un previo fuera de rango se ignora y se informa.
      const hb = guardado.hiberbootPrevio;
      const valido = hb.ausente === true || esDwordIgual(hb, '0') || esDwordIgual(hb, '1');
      if (valido) {
        const op = opRestaurarHklm(CLAVE_HIBERBOOT, NOMBRE_HIBERBOOT, hb);
        if (opHklmValida(op)) regops.push(op);
        else ignorados.push(`${id}:${NOMBRE_HIBERBOOT}`);
      } else {
        ignorados.push(`${id}:${NOMBRE_HIBERBOOT}`);
      }
    }
  }
  // Deduplica por (clave, nombre): si varios ajustes tocan el mismo valor (p. ej. HiberbootEnabled en
  // «arranque rápido» y en «hibernación»), se emite UNA sola «fijar»/«borrar», la del ajuste MÁS
  // ANTIGUO. El estado se guarda con los más antiguos primero, así que basta quedarse con el primero.
  const vistos = new Set<string>();
  const regopsUnicas = regops.filter((op) => {
    const k = `${op.clave}|${op.nombre}`;
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
  return { pasos, regops: regopsUnicas, ignorados };
}

/** Resultado renderer-safe de una operación del optimizador. */
export interface ResultadoOptimizacion {
  ok: boolean;
  /** IDs aplicados/deshechos de verdad. */
  hechos: string[];
  /** IDs omitidos por «ya aplicado» o «no disponible». */
  omitidos: string[];
  /** Entradas ignoradas por valor previo fuera de rango (informe, nunca error silencioso). */
  ignorados: string[];
  /** `true` si cambió algún valor de HKCU (pedir «Reiniciar Explorador»). */
  requiereReinicioExplorador: boolean;
  motivo?: 'cancelado' | 'denegado' | 'error' | 'punto';
  /**
   * Solo con `motivo === 'punto'`: por qué no se creó el punto de restauración, para que la interfaz
   * ofrezca «Aplicar sin punto» / «Cancelar» (o «aplicar usándolo» si ya hay uno reciente). No se
   * aplicó NADA todavía.
   */
  punto?: 'reciente' | 'proteccion-apagada' | 'fallo';
  detalle?: string;
  /** `true` si se bloqueó por ser una carpeta de datos de prueba (`WOLFCORE_DATOS`). */
  aislado?: true;
}

/** Fila de la vista previa para la interfaz. */
export interface FilaVistaPrevia {
  id: string;
  categoria: Ajuste['categoria'];
  necesitaAdmin: boolean;
  minimo: boolean;
  /** El estado actual ya coincide con el objetivo. */
  yaAplicado: boolean;
  /** Solo energía: el plan no existe en este equipo (Modern Standby). */
  noDisponible?: boolean;
}

/** Dependencias inyectables del servicio (las pruebas pasan dobles; nunca tocan el sistema real). */
export interface DepsOptimizacion {
  leerRegistro(ruta: string, nombre: string): Promise<LecturaRegistro>;
  escribirRegistro(
    ruta: string,
    nombre: string,
    tipo: TipoRegistro,
    dato: string,
  ): Promise<ResultadoEscritura>;
  borrarRegistro(ruta: string, nombre: string): Promise<ResultadoEscritura>;
  leerServicios(nombres: readonly string[]): Promise<Record<string, LecturaServicio>>;
  planesEnergia(): Promise<{ activo: string; guids: string[] }>;
  /** `true` si el disco donde está Windows es SSD (o NVMe). Conservador: ante la duda, `false`. */
  discoSistemaSsd(): Promise<boolean>;
  /** Estado actual de un comando de sistema (lectura SIN elevar). `null` si no se pudo leer. */
  leerComando(comando: string): Promise<string | null>;
  /** Lee un valor de DIRECTIVA de HKLM (SIN elevar, vista de 64 bits). `ausente` si no está o no se lee. */
  leerRegistroHklm(clave: string, nombre: string): Promise<LecturaRegistro>;
  /** Corre el trabajo elevado del lote (pasos exe + escrituras HKLM) con UN solo UAC. */
  aplicarElevado(plan: PlanElevado): Promise<ResultadoEscritura>;
  reiniciarExplorador(): Promise<ResultadoEscritura>;
  /**
   * Crea un punto de restauración (elevación propia: OTRO UAC antes del de los cambios). Reutiliza la
   * maquinaria ya revisada de edición Pro. `ok` → se creó; `motivo: 'cancelado'` → la persona cerró el
   * UAC; `detalle: 'punto-reciente'` → Windows no creó uno nuevo porque ya hay uno de las últimas 24 h;
   * `detalle: 'proteccion-sistema'` → la Protección del sistema está apagada.
   */
  crearPunto(): Promise<ResultadoEscritura>;
  guardarEstado(estado: EstadoOptimizacion): Promise<void>;
  cargarEstadoReciente(): Promise<EstadoOptimizacion | null>;
  /** Borra el estado guardado (tras deshacer todo). Idempotente: no falla si no existe. */
  borrarEstado(): Promise<void>;
  ahora(): number;
}

/** Datos que ve el confirmador nativo antes del UAC (fail-closed sin confirmador). */
export interface DatosConfirmarOptimizar {
  ids: string[];
  adminIds: string[];
  /** Qué se confirma, para que el diálogo nativo cambie el texto (aplicar o deshacer). */
  accion: 'aplicar' | 'deshacer';
  /** Solo en «aplicar»: si además se creará un punto de restauración (un UAC previo aparte). */
  crearPunto: boolean;
  /**
   * `true` si el lote incluye alguna DIRECTIVA HKLM. El diálogo nativo avisa entonces de que
   * Configuración (y Edge) mostrarán «administrado por su organización», que «Deshacer» retira.
   */
  tocaHklm: boolean;
}

/** `true` si alguno de los ids es una directiva HKLM (clase `hklm`). Tolera ids no reconocidos. */
function incluyeDirectivaHklm(ids: string[]): boolean {
  return ids.some((id) => ajustePorIdOpcional(id)?.clase === 'hklm');
}

type Confirmador = (datos: DatosConfirmarOptimizar) => Promise<boolean>;

/**
 * Orquesta vista previa, aplicar, deshacer y reiniciar el Explorador. Guarda el estado previo antes
 * de tocar nada; «Deshacer» restaura ESE estado (revalidado). Nunca aplica nada sin la confirmación
 * nativa (fail-closed). HKCU no eleva; servicios y energía van en un solo UAC.
 */
export class ServicioOptimizacion {
  private confirmador: Confirmador | null = null;

  constructor(private readonly d: DepsOptimizacion) {}

  fijarConfirmador(fn: Confirmador): void {
    this.confirmador = fn;
  }

  /** Lee el estado actual de todos los ajustes y dice cuáles ya están aplicados o no disponibles. */
  async vistaPrevia(): Promise<FilaVistaPrevia[]> {
    const energia = await this.d.planesEnergia();
    const disponibles = energia.guids.map((g) => g.toLowerCase());
    // SSD se consulta como mucho una vez, y solo si algún servicio lo pide.
    let ssd: boolean | null = null;
    const esSsd = async (): Promise<boolean> => {
      if (ssd === null) ssd = await this.d.discoSistemaSsd();
      return ssd;
    };
    const filas: FilaVistaPrevia[] = [];
    for (const a of AJUSTES_OPTIMIZACION) {
      if (a.clase === 'registro') {
        let ya = true;
        for (const v of a.valores) {
          const act = await this.d.leerRegistro(v.ruta, v.nombre);
          if (act.ausente || act.tipo !== v.tipo || act.dato !== v.objetivo) ya = false;
        }
        filas.push({
          id: a.id,
          categoria: a.categoria,
          necesitaAdmin: false,
          minimo: a.minimo,
          yaAplicado: ya,
        });
      } else if (a.clase === 'servicio') {
        const noDisponible = a.requiereSsd ? !(await esSsd()) : false;
        const act = await this.d.leerServicios(a.servicios);
        const ya = a.servicios.every((s) => act[s] === 'ausente' || act[s] === a.objetivo);
        filas.push({
          id: a.id,
          categoria: a.categoria,
          necesitaAdmin: true,
          minimo: false,
          yaAplicado: !noDisponible && ya,
          noDisponible,
        });
      } else if (a.clase === 'energia') {
        const noDisponible = !disponibles.includes(a.planGuid.toLowerCase());
        filas.push({
          id: a.id,
          categoria: a.categoria,
          necesitaAdmin: true,
          minimo: false,
          yaAplicado: !noDisponible && energia.activo.toLowerCase() === a.planGuid.toLowerCase(),
          noDisponible,
        });
      } else if (a.clase === 'comando') {
        // comando de sistema: si no se puede leer el estado, no se ofrece (no habría forma de deshacer).
        const actual = await this.d.leerComando(a.comando);
        filas.push({
          id: a.id,
          categoria: a.categoria,
          necesitaAdmin: true,
          minimo: false,
          yaAplicado: actual === a.objetivo,
          noDisponible: actual === null,
        });
      } else if (a.clase === 'hibernacion') {
        // Hibernación: se lee sin elevar. Si no se puede leer HibernateEnabled, no se ofrece (no se
        // podría deshacer); si ya está en 0, ya aplicado.
        const hib = await this.d.leerRegistroHklm(CLAVE_HIBERNATE, NOMBRE_HIBERNATE);
        filas.push({
          id: a.id,
          categoria: a.categoria,
          necesitaAdmin: true,
          minimo: false,
          yaAplicado: esDwordIgual(hib, '0'),
          noDisponible: hib.ausente === true,
        });
      } else {
        // directiva HKLM: ya aplicado solo si TODOS sus valores coinciden con el objetivo (si falta
        // alguno, se ofrece; así un lote a medias no se marca entero como «ya aplicado»).
        let ya = true;
        for (const v of a.valores) {
          const act = await this.d.leerRegistroHklm(v.ruta, v.nombre);
          if (act.ausente || act.tipo !== v.tipo || act.dato !== v.objetivo) ya = false;
        }
        filas.push({
          id: a.id,
          categoria: a.categoria,
          necesitaAdmin: true,
          minimo: false,
          yaAplicado: ya,
        });
      }
    }
    return filas;
  }

  /** Aplica los ajustes elegidos (por ID). Guarda el estado previo y pide confirmación nativa. */
  async aplicar(
    ids: readonly string[],
    opciones: { crearPunto?: boolean } = {},
  ): Promise<ResultadoOptimizacion> {
    const vacio = (motivo: ResultadoOptimizacion['motivo']): ResultadoOptimizacion => ({
      ok: false,
      hechos: [],
      omitidos: [],
      ignorados: [],
      requiereReinicioExplorador: false,
      motivo,
    });
    const unicos = [...new Set(ids)];
    const ajustes = unicos.map(ajustePorId); // lanza si alguno no está en la lista
    const energia = await this.d.planesEnergia();
    const disponibles = energia.guids.map((g) => g.toLowerCase());
    // SSD se consulta como mucho una vez, y solo si algún servicio elegido lo pide.
    let ssd: boolean | null = null;
    const esSsd = async (): Promise<boolean> => {
      if (ssd === null) ssd = await this.d.discoSistemaSsd();
      return ssd;
    };

    // Decide qué cambiar de verdad (omite «ya aplicado» y energía «no disponible») y guarda el previo.
    const estado: EstadoOptimizacion = {
      version: 1,
      fecha: new Date(this.d.ahora()).toISOString(),
      ajustes: {},
    };
    const cambiar: string[] = [];
    const omitidos: string[] = [];
    let tocaHkcu = false;
    for (const a of ajustes) {
      if (a.clase === 'registro') {
        const valores: { ruta: string; nombre: string; previo: LecturaRegistro }[] = [];
        let ya = true;
        for (const v of a.valores) {
          const act = await this.d.leerRegistro(v.ruta, v.nombre);
          valores.push({ ruta: v.ruta, nombre: v.nombre, previo: act });
          if (act.ausente || act.tipo !== v.tipo || act.dato !== v.objetivo) ya = false;
        }
        if (ya) {
          omitidos.push(a.id);
          continue;
        }
        estado.ajustes[a.id] = { clase: 'registro', valores };
        cambiar.push(a.id);
        tocaHkcu = true;
      } else if (a.clase === 'servicio') {
        if (a.requiereSsd && !(await esSsd())) {
          omitidos.push(a.id);
          continue;
        }
        const act = await this.d.leerServicios(a.servicios);
        const ya = a.servicios.every((s) => act[s] === 'ausente' || act[s] === a.objetivo);
        if (ya) {
          omitidos.push(a.id);
          continue;
        }
        estado.ajustes[a.id] = {
          clase: 'servicio',
          servicios: a.servicios.map((s) => ({ servicio: s, previo: act[s] ?? 'ausente' })),
        };
        cambiar.push(a.id);
      } else if (a.clase === 'energia') {
        if (!disponibles.includes(a.planGuid.toLowerCase())) {
          omitidos.push(a.id);
          continue;
        }
        if (energia.activo.toLowerCase() === a.planGuid.toLowerCase()) {
          omitidos.push(a.id);
          continue;
        }
        estado.ajustes[a.id] = { clase: 'energia', guidPrevio: energia.activo };
        cambiar.push(a.id);
      } else if (a.clase === 'comando') {
        // comando de sistema: sin poder leer el previo no se aplica (no habría cómo deshacer).
        const actual = await this.d.leerComando(a.comando);
        if (actual === null || actual === a.objetivo) {
          omitidos.push(a.id);
          continue;
        }
        estado.ajustes[a.id] = { clase: 'comando', comando: a.comando, previo: actual };
        cambiar.push(a.id);
      } else if (a.clase === 'hibernacion') {
        // Hibernación: lee AMBOS sin elevar (HibernateEnabled solo-lectura + HiberbootEnabled). Sin
        // poder leer HibernateEnabled no se aplica (no habría cómo deshacer); si ya está en 0, se omite.
        const hib = await this.d.leerRegistroHklm(CLAVE_HIBERNATE, NOMBRE_HIBERNATE);
        if (hib.ausente === true || esDwordIgual(hib, '0')) {
          omitidos.push(a.id);
          continue;
        }
        const hiberboot = await this.d.leerRegistroHklm(CLAVE_HIBERBOOT, NOMBRE_HIBERBOOT);
        estado.ajustes[a.id] = {
          clase: 'hibernacion',
          hibernatePrevio: hib,
          hiberbootPrevio: hiberboot,
        };
        cambiar.push(a.id);
      } else {
        // directiva HKLM: guarda el previo de cada valor (lectura SIN elevar) y aplica si alguno no
        // coincide ya con el objetivo. La escritura va en el lote elevado (regops), no aquí.
        const valores: { ruta: string; nombre: string; previo: LecturaRegistro }[] = [];
        let ya = true;
        for (const v of a.valores) {
          const act = await this.d.leerRegistroHklm(v.ruta, v.nombre);
          valores.push({ ruta: v.ruta, nombre: v.nombre, previo: act });
          if (act.ausente || act.tipo !== v.tipo || act.dato !== v.objetivo) ya = false;
        }
        if (ya) {
          omitidos.push(a.id);
          continue;
        }
        estado.ajustes[a.id] = { clase: 'hklm', valores };
        cambiar.push(a.id);
      }
    }

    if (cambiar.length === 0) {
      return { ok: true, hechos: [], omitidos, ignorados: [], requiereReinicioExplorador: false };
    }

    // Sin confirmador, FALLA CERRADO.
    if (!this.confirmador) return vacio('denegado');
    const adminIds = cambiar.filter((id) => ajustePorId(id).necesitaAdmin);
    const crearPunto = opciones.crearPunto === true;
    const ok = await this.confirmador({
      ids: cambiar,
      adminIds,
      accion: 'aplicar',
      crearPunto,
      tocaHklm: incluyeDirectivaHklm(cambiar),
    });
    if (!ok) return vacio('cancelado');

    // Punto de restauración ANTES de tocar nada (su propio UAC). Si no se crea, no se aplica nada:
    // la interfaz decide entre «Aplicar sin punto» (vuelve a llamar con crearPunto:false) o «Cancelar».
    if (crearPunto) {
      const p = await this.d.crearPunto();
      if (!p.ok) {
        if (p.motivo === 'cancelado') return vacio('cancelado');
        // Carpeta de datos de prueba: el punto está bloqueado por aislamiento, no «falló».
        if (p.aislado) return { ...vacio('error'), aislado: true, detalle: p.detalle };
        const punto =
          p.detalle === 'punto-reciente'
            ? 'reciente'
            : p.detalle === 'proteccion-sistema'
              ? 'proteccion-apagada'
              : 'fallo';
        return { ...vacio('punto'), punto };
      }
    }

    // FUSIÓN con el estado anterior: un ID ya guardado conserva su previo ORIGINAL (nunca se pisa con
    // el valor «ya modificado» de un lote posterior); los IDs nuevos se añaden. Los más antiguos van
    // primero, para que al deshacer un valor compartido se restaure el previo del ajuste más antiguo.
    const anterior = await this.d.cargarEstadoReciente();
    const fusion: EstadoOptimizacion = { version: 1, fecha: estado.fecha, ajustes: {} };
    if (anterior) {
      for (const [idPrevio, g] of Object.entries(anterior.ajustes)) fusion.ajustes[idPrevio] = g;
    }
    for (const [idNuevo, g] of Object.entries(estado.ajustes)) {
      if (!Object.hasOwn(fusion.ajustes, idNuevo)) fusion.ajustes[idNuevo] = g; // `in` recorre el prototipo
    }
    await this.d.guardarEstado(fusion);

    // HKCU (sin elevar).
    for (const id of cambiar) {
      const a = ajustePorId(id);
      if (a.clase !== 'registro') continue;
      for (const v of a.valores) {
        const r = await this.d.escribirRegistro(v.ruta, v.nombre, v.tipo, v.objetivo);
        if (!r.ok) {
          return {
            ok: false,
            hechos: [],
            omitidos,
            ignorados: [],
            requiereReinicioExplorador: tocaHkcu,
            motivo: 'error',
            detalle: r.detalle,
            aislado: r.aislado,
          };
        }
      }
    }

    // Servicios, energía, comandos y directivas HKLM: un solo UAC (pasos exe + escrituras HKLM).
    const plan = pasosAplicar(adminIds, disponibles);
    if (plan.pasos.length > 0 || plan.regops.length > 0) {
      const r = await this.d.aplicarElevado(plan);
      if (!r.ok) {
        return {
          ok: false,
          hechos: cambiar.filter((id) => !ajustePorId(id).necesitaAdmin),
          omitidos,
          ignorados: [],
          requiereReinicioExplorador: tocaHkcu,
          motivo: r.motivo === 'cancelado' ? 'cancelado' : 'error',
          detalle: r.detalle,
          aislado: r.aislado,
        };
      }
    }

    return {
      ok: true,
      hechos: cambiar,
      omitidos,
      ignorados: [],
      requiereReinicioExplorador: tocaHkcu,
    };
  }

  /** Deshace el último estado guardado: restaura el valor previo (revalidado por ID). */
  /**
   * IDs de los ajustes del último estado guardado (lo que «Deshacer» restauraría), para que la
   * interfaz pueda listarlos y pedir confirmación. Solo IDs de la lista cerrada; ningún dato.
   */
  async idsGuardados(): Promise<string[]> {
    const estado = await this.d.cargarEstadoReciente();
    return estado ? Object.keys(estado.ajustes) : [];
  }

  async deshacer(): Promise<ResultadoOptimizacion> {
    const estado = await this.d.cargarEstadoReciente();
    if (!estado) {
      return {
        ok: true,
        hechos: [],
        omitidos: [],
        ignorados: [],
        requiereReinicioExplorador: false,
      };
    }

    // Confirmación nativa, en paridad con «Aplicar»: sin confirmador, FALLA CERRADO. «Deshacer» no
    // crea punto (restaura el estado guardado), así que crearPunto va en false.
    const paraConfirmar = Object.keys(estado.ajustes).filter((id) => ajustePorIdOpcional(id));
    const cerrado = (motivo: ResultadoOptimizacion['motivo']): ResultadoOptimizacion => ({
      ok: false,
      hechos: [],
      omitidos: [],
      ignorados: [],
      requiereReinicioExplorador: false,
      motivo,
    });
    if (!this.confirmador) return cerrado('denegado');
    const adminDeshacer = paraConfirmar.filter((id) => !!ajustePorIdOpcional(id)?.necesitaAdmin);
    const okDeshacer = await this.confirmador({
      ids: paraConfirmar,
      adminIds: adminDeshacer,
      accion: 'deshacer',
      crearPunto: false,
      tocaHklm: incluyeDirectivaHklm(paraConfirmar),
    });
    if (!okDeshacer) return cerrado('cancelado');

    const energia = await this.d.planesEnergia();
    const disponibles = energia.guids.map((g) => g.toLowerCase());
    const ignorados: string[] = [];
    const hechos: string[] = [];
    let tocaHkcu = false;

    // Tras deshacer, quita del estado los IDs restaurados (borra el archivo si queda vacío) y conserva
    // solo lo que NO se pudo restaurar, para que un deshacer parcial se pueda reintentar.
    const persistirRestante = async (restaurados: string[]): Promise<void> => {
      const resto: EstadoOptimizacion['ajustes'] = {};
      for (const [id, g] of Object.entries(estado.ajustes)) {
        if (!restaurados.includes(id)) resto[id] = g;
      }
      if (Object.keys(resto).length === 0) await this.d.borrarEstado();
      else await this.d.guardarEstado({ version: 1, fecha: estado.fecha, ajustes: resto });
    };

    // HKCU (sin elevar): restaura tipo + valor, o borra si no existía.
    for (const [id, guardado] of Object.entries(estado.ajustes)) {
      const a = ajustePorIdOpcional(id);
      if (!a) {
        // ID desconocido (JSON viejo/manipulado): se informa y se sigue, nunca aborta el deshacer.
        ignorados.push(id);
        continue;
      }
      if (a.clase !== 'registro' || guardado.clase !== 'registro') continue;
      let algo = false;
      for (const { ruta, nombre, previo } of guardado.valores) {
        const def = a.valores.find((v) => v.ruta === ruta && v.nombre === nombre);
        if (!def) {
          ignorados.push(`${id}:${nombre}`);
          continue;
        }
        const val = validarRegistroGuardado(def, previo);
        if (!val) {
          ignorados.push(`${id}:${nombre}`);
          continue;
        }
        const r = val.ausente
          ? await this.d.borrarRegistro(ruta, nombre)
          : await this.d.escribirRegistro(ruta, nombre, val.tipo, val.dato);
        if (!r.ok) {
          await persistirRestante(hechos);
          return {
            ok: false,
            hechos,
            omitidos: [],
            ignorados,
            requiereReinicioExplorador: tocaHkcu,
            motivo: 'error',
            detalle: r.detalle,
            aislado: r.aislado,
          };
        }
        algo = true;
        tocaHkcu = true;
      }
      if (algo) hechos.push(id);
    }

    // Servicios, energía, comandos y directivas HKLM (un solo UAC), con el previo validado.
    const { pasos, regops, ignorados: ign2 } = pasosDeshacer(estado, disponibles);
    ignorados.push(...ign2);
    if (pasos.length > 0 || regops.length > 0) {
      const r = await this.d.aplicarElevado({ pasos, regops });
      if (!r.ok) {
        await persistirRestante(hechos);
        return {
          ok: false,
          hechos,
          omitidos: [],
          ignorados,
          requiereReinicioExplorador: tocaHkcu,
          motivo: r.motivo === 'cancelado' ? 'cancelado' : 'error',
          detalle: r.detalle,
          aislado: r.aislado,
        };
      }
      for (const [id, g] of Object.entries(estado.ajustes)) {
        const a = ajustePorIdOpcional(id);
        if (a && g.clase !== 'registro' && !ignorados.includes(id)) hechos.push(id);
      }
    }

    await persistirRestante(hechos);
    return { ok: true, hechos, omitidos: [], ignorados, requiereReinicioExplorador: tocaHkcu };
  }

  /** Reinicia el Explorador (para que los cambios de HKCU se vean). Nunca automático. */
  reiniciarExplorador(): Promise<ResultadoEscritura> {
    return this.d.reiniciarExplorador();
  }
}

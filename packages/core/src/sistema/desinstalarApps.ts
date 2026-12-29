import { ErrorWolf } from '../errores';
import type { AppxInstalada, PlataformaCompleta } from '../plataforma/tipos';

/**
 * Desinstalar aplicaciones de la Microsoft Store (Bloque F de «Optimizar Windows»).
 *
 * SEGURIDAD (invariantes):
 *  - LISTA CERRADA: solo se ofrecen las apps de `APPS_DESINSTALABLES`, por `Name` EXACTO. Nunca
 *    comodines ni nombres que lleguen del renderer o del sistema.
 *  - EXCLUSIONES: `esAppExcluida` deja SIEMPRE fuera lo que no debe tocarse (tienda, winget,
 *    terminal, Edge/WebView2, marcos VCLibs/.NET/UI.Xaml/WindowsAppRuntime, componentes del shell…),
 *    y `appSeguraDeQuitar` descarta además marcos, no-quitables y paquetes firmados por el sistema.
 *    Doble barrera: se aplica tanto al LISTAR como al DESINSTALAR.
 *  - USUARIO ACTUAL: solo `Remove-AppxPackage` por `PackageFullName` (en `win.ts`), nunca
 *    `-AllUsers`, DISM ni paquetes aprovisionados; sin elevación.
 *  - FAIL-CLOSED: sin confirmador nativo, o si dice que no, no se desinstala nada. En el entorno
 *    aislado solo se LISTA.
 *  - Los NOMBRES visibles y el aviso salen de los textos (main para el diálogo, i18n para la
 *    interfaz) por id; el renderer solo manda ids.
 */

/** Forma de una entrada de la lista cerrada. */
export interface AppDesinstalableDef {
  /** Id estable (enum) que viaja por IPC. */
  readonly id: string;
  /**
   * Nombre canónico de la app en Microsoft Store (marca, igual en todos los idiomas), para que el
   * usuario lo reconozca tal y como aparece en la Store. Es un literal fijo de la lista cerrada,
   * nunca viene del renderer ni del sistema.
   */
  readonly nombre: string;
  /** `Name` EXACTO de `Get-AppxPackage` que cubre este id (varios si cambió por edición). */
  readonly nombres: readonly string[];
  /**
   * Store id para reinstalar, LITERAL fijo verificado contra apps.microsoft.com (URL en comentario).
   * `null` si no se pudo verificar: entonces no hay enlace, solo «búsquela en Microsoft Store».
   */
  readonly productId: string | null;
}

/**
 * Lista CERRADA de apps que se pueden ofrecer para desinstalar. Cada `productId` está verificado
 * contra la página oficial apps.microsoft.com (URL de origen en el comentario); si no se pudo
 * verificar, va `null` (sin enlace). Nunca de memoria.
 */
export const APPS_DESINSTALABLES = [
  {
    id: 'copilot',
    nombre: 'Microsoft Copilot',
    nombres: ['Microsoft.Copilot'],
    productId: 'xp9cxngppj97xx',
  },
  // Fuente: https://apps.microsoft.com/detail/xp9cxngppj97xx
  {
    id: 'clipchamp',
    nombre: 'Clipchamp',
    nombres: ['Clipchamp.Clipchamp'],
    productId: '9p1j8s7ccwwt',
  },
  // Fuente: https://apps.microsoft.com/detail/9p1j8s7ccwwt
  {
    id: 'todo',
    nombre: 'Microsoft To Do',
    nombres: ['Microsoft.Todos'],
    productId: '9nblggh5r558',
  },
  // Fuente: https://apps.microsoft.com/detail/9nblggh5r558
  {
    id: 'solitaire',
    nombre: 'Microsoft Solitaire Collection',
    nombres: ['Microsoft.MicrosoftSolitaireCollection'],
    productId: '9wzdncrfhwd2',
  },
  // Fuente: https://apps.microsoft.com/detail/9wzdncrfhwd2
  // Sin productId verificado todavía → sin enlace (solo «búsquela en Microsoft Store»).
  { id: 'bingNews', nombre: 'Microsoft News', nombres: ['Microsoft.BingNews'], productId: null },
  { id: 'bingWeather', nombre: 'MSN Weather', nombres: ['Microsoft.BingWeather'], productId: null },
  {
    id: 'bingSearch',
    nombre: 'Microsoft Bing',
    nombres: ['Microsoft.BingSearch'],
    productId: null,
  },
  { id: 'getHelp', nombre: 'Get Help', nombres: ['Microsoft.GetHelp'], productId: null },
  { id: 'getStarted', nombre: 'Tips', nombres: ['Microsoft.Getstarted'], productId: null },
  { id: 'people', nombre: 'People', nombres: ['Microsoft.People'], productId: null },
  {
    id: 'feedbackHub',
    nombre: 'Feedback Hub',
    nombres: ['Microsoft.WindowsFeedbackHub'],
    productId: null,
  },
  { id: 'grooveMusic', nombre: 'Groove Music', nombres: ['Microsoft.ZuneMusic'], productId: null },
  { id: 'peliculasTv', nombre: 'Movies & TV', nombres: ['Microsoft.ZuneVideo'], productId: null },
  { id: 'teams', nombre: 'Microsoft Teams', nombres: ['MSTeams'], productId: null },
  {
    id: 'powerAutomate',
    nombre: 'Power Automate',
    nombres: ['Microsoft.PowerAutomateDesktop'],
    productId: null,
  },
  {
    id: 'phoneLink',
    nombre: 'Phone Link',
    nombres: ['Microsoft.YourPhone', 'Microsoft.CrossDevice'],
    productId: null,
  },
  {
    id: 'outlook',
    nombre: 'Outlook (new)',
    nombres: ['Microsoft.OutlookForWindows'],
    productId: null,
  },
] as const satisfies readonly AppDesinstalableDef[];

/** Id de una app de la lista cerrada. */
export type AppDesinstalableId = (typeof APPS_DESINSTALABLES)[number]['id'];

/** Regex del store id (confirmado por QA): minúsculas, `9…` de 12 o `xp…` de 14. Sin `/i`. */
export const PRODUCT_ID_RE = /^(9[a-z0-9]{11}|xp[a-z0-9]{12})$/;

/** Devuelve el store id si es un literal válido; `null` en cualquier otro caso (entonces, sin enlace). */
export function productIdValido(productId: string | null): string | null {
  return productId !== null && PRODUCT_ID_RE.test(productId) ? productId : null;
}

/** Store id de una app por su id (ya validado), o `null` si no hay o no es válido. */
export function productIdTienda(id: string): string | null {
  const app = APPS_DESINSTALABLES.find((a) => a.id === id);
  return app === undefined ? null : productIdValido(app.productId);
}

/**
 * Nombres EXACTOS y prefijos de paquete que NUNCA se desinstalan, pase lo que pase (red de
 * seguridad por encima de la lista cerrada). Incluye tienda, winget, terminal, Edge/WebView2,
 * componentes del shell y los marcos compartidos.
 */
const EXCLUIDAS_EXACTAS: ReadonlySet<string> = new Set([
  'Microsoft.WindowsStore',
  'Microsoft.DesktopAppInstaller',
  'Microsoft.WindowsTerminal',
  'Microsoft.SecHealthUI',
  'Microsoft.Windows.ShellExperienceHost',
  'Microsoft.Windows.StartMenuExperienceHost',
  'Microsoft.AAD.BrokerPlugin',
  'Microsoft.Windows.Photos',
  'Microsoft.WindowsCalculator',
  'Microsoft.WindowsNotepad',
  'Microsoft.Paint',
  'Microsoft.ScreenSketch',
  'Microsoft.MicrosoftEdge',
  'Microsoft.MicrosoftEdge.Stable',
  'Microsoft.Win32WebViewHost',
]);
const EXCLUIDAS_PREFIJOS: readonly string[] = [
  'Microsoft.VCLibs.',
  'Microsoft.NET.',
  'Microsoft.UI.Xaml.',
  'Microsoft.WindowsAppRuntime.',
  'Microsoft.Services.Store.Engagement',
];

/** `true` si ese `Name` de paquete nunca debe desinstalarse (red de seguridad). */
export function esAppExcluida(nombre: string): boolean {
  return EXCLUIDAS_EXACTAS.has(nombre) || EXCLUIDAS_PREFIJOS.some((p) => nombre.startsWith(p));
}

/**
 * Un paquete solo es candidato si NO está excluido, NO es marco, NO es no-quitable y NO lo firma el
 * sistema. Es la barrera que se aplica SIEMPRE, tanto al listar como al desinstalar.
 */
export function appSeguraDeQuitar(p: AppxInstalada): boolean {
  return !esAppExcluida(p.nombre) && !p.esMarco && !p.noQuitable && !p.firmaSistema;
}

/** Una app de la lista cerrada que está instalada y pasó las barreras de seguridad. */
export interface AppInstaladaResuelta {
  id: string;
  /** Nombre canónico de la app (de la lista cerrada). */
  nombre: string;
  /** `PackageFullName` para `Remove-AppxPackage`. */
  nombreCompleto: string;
  /** Store id ya validado, o `null` (sin enlace). */
  productId: string | null;
}

/**
 * Cruza la lista cerrada con las apps instaladas y devuelve, por id, la que está presente y es
 * SEGURA de quitar. Pura y con la lista como parámetro: así las pruebas pueden comprobar que una app
 * excluida metida «por error» en la lista jamás se resuelve.
 */
export function resolverInstaladas(
  lista: readonly AppDesinstalableDef[],
  instaladas: readonly AppxInstalada[],
): AppInstaladaResuelta[] {
  const res: AppInstaladaResuelta[] = [];
  for (const def of lista) {
    const inst = instaladas.find((p) => def.nombres.includes(p.nombre) && appSeguraDeQuitar(p));
    if (inst === undefined) continue;
    res.push({
      id: def.id,
      nombre: def.nombre,
      nombreCompleto: inst.nombreCompleto,
      productId: productIdValido(def.productId),
    });
  }
  return res;
}

/** Lo que `listar()` entrega a la interfaz: id, nombre canónico y enlace de reinstalación. */
export interface AppOfrecida {
  id: AppDesinstalableId;
  /** Nombre canónico de la app en Microsoft Store (de la lista cerrada, nunca del renderer). */
  nombre: string;
  /** Store id para reinstalar, o `null` (sin enlace). */
  productId: string | null;
}

/** Lo que recibe el confirmador nativo antes de desinstalar (solo ids; el nombre lo pone main). */
export interface DatosConfirmarDesinstalar {
  apps: { id: AppDesinstalableId }[];
}

/**
 * Pide el «sí» del usuario con un diálogo nativo (lo pone el proceso principal). `true` para
 * permitir. Sin confirmador, o si devuelve `false`, no se desinstala nada (fail-closed).
 */
export type ConfirmadorDesinstalar = (datos: DatosConfirmarDesinstalar) => Promise<boolean>;

export interface ResultadoDesinstalar {
  /** Apps desinstaladas de verdad. */
  quitadas: AppDesinstalableId[];
  /** Apps que se intentaron pero fallaron. */
  fallidas: AppDesinstalableId[];
  /** `true` si no se hizo nada por estar en el entorno aislado (solo se habría listado). */
  aislado: boolean;
  /** `true` si no se hizo nada por falta de confirmación nativa (fail-closed). */
  denegado: boolean;
}

export interface DepsDesinstalarApps {
  plataforma: Pick<PlataformaCompleta, 'listarAppx' | 'desinstalarAppx'>;
  /** `true` en el entorno aislado: solo se listan las apps, nunca se desinstala nada. */
  aislado?: () => boolean;
}

export class DesinstalarApps {
  /** Confirmador nativo (lo fija el proceso principal). Sin él, `desinstalar` no quita nada. */
  private confirmador: ConfirmadorDesinstalar | null = null;

  constructor(private readonly d: DepsDesinstalarApps) {}

  /** El proceso principal registra aquí el diálogo nativo que pide el «sí» antes de desinstalar. */
  fijarConfirmador(fn: ConfirmadorDesinstalar): void {
    this.confirmador = fn;
  }

  private aislado(): boolean {
    return this.d.aislado?.() ?? false;
  }

  /** Apps de la lista cerrada instaladas y seguras de quitar, cada una con su enlace de tienda (o null). */
  async listar(): Promise<AppOfrecida[]> {
    const instaladas = await this.d.plataforma.listarAppx();
    return resolverInstaladas(APPS_DESINSTALABLES, instaladas).map((r) => ({
      id: r.id as AppDesinstalableId,
      nombre: r.nombre,
      productId: r.productId,
    }));
  }

  /**
   * Desinstala las apps pedidas (por id), tras el «sí» nativo. Exige `confirmado === true`. Re-enumera
   * en vivo y vuelve a aplicar las barreras de seguridad: lo que no esté instalado o no sea seguro se
   * salta. En el entorno aislado no quita nada.
   */
  async desinstalar(ids: readonly string[], confirmado: true): Promise<ResultadoDesinstalar> {
    if ((confirmado as unknown) !== true) {
      throw new ErrorWolf('apps.sin_confirmar', 'Falta la confirmación de la desinstalación.');
    }
    const pedidas = this.validar(ids);
    if (pedidas.length === 0) {
      throw new ErrorWolf('apps.id_invalido', 'No hay ninguna app elegida.');
    }
    const vacio = (extra: Partial<ResultadoDesinstalar>): ResultadoDesinstalar => ({
      quitadas: [],
      fallidas: [],
      aislado: false,
      denegado: false,
      ...extra,
    });
    if (this.aislado()) return vacio({ aislado: true });

    // Re-enumerar en vivo y resolver id → PackageFullName aplicando SIEMPRE las barreras.
    const instaladas = await this.d.plataforma.listarAppx();
    const pedidasSet = new Set<string>(pedidas);
    const porQuitar = resolverInstaladas(APPS_DESINSTALABLES, instaladas).filter((r) =>
      pedidasSet.has(r.id),
    );
    if (porQuitar.length === 0) return vacio({});

    const datos: DatosConfirmarDesinstalar = {
      apps: porQuitar.map((r) => ({ id: r.id as AppDesinstalableId })),
    };
    if (this.confirmador === null || !(await this.confirmador(datos))) {
      return vacio({ denegado: true });
    }

    const quitadas: AppDesinstalableId[] = [];
    const fallidas: AppDesinstalableId[] = [];
    for (const r of porQuitar) {
      if (await this.d.plataforma.desinstalarAppx(r.nombreCompleto)) {
        quitadas.push(r.id as AppDesinstalableId);
      } else {
        fallidas.push(r.id as AppDesinstalableId);
      }
    }
    return { quitadas, fallidas, aislado: false, denegado: false };
  }

  /** Valida y deduplica los ids contra la lista cerrada; lanza si alguno no existe (lista cerrada). */
  private validar(ids: readonly string[]): AppDesinstalableId[] {
    const validas = new Set<string>(APPS_DESINSTALABLES.map((a) => a.id));
    const res: AppDesinstalableId[] = [];
    const vistos = new Set<string>();
    for (const id of ids) {
      if (typeof id !== 'string' || !validas.has(id)) {
        throw new ErrorWolf('apps.id_invalido', `App desconocida: ${String(id)}.`);
      }
      if (!vistos.has(id)) {
        vistos.add(id);
        res.push(id as AppDesinstalableId);
      }
    }
    return res;
  }
}

import { defineStore } from 'pinia';
import { computed, ref, shallowRef } from 'vue';
import type {
  EstadoServicio,
  HerramientaInstalada,
  LenguajeSistema,
  IdServicioDatos,
  PendienteArranque,
  ProgresoInstalacion,
  VersionDisponible,
} from '../../shared/api';
import { api } from '../api';

/** Todo lo que la interfaz sabe instalar (Composer y Adminer tienen su propia tarjeta). */
export type ServicioInstalable = Exclude<VersionDisponible['servicio'], 'pgvector-src'>;

/** Los que se instalan eligiendo una versión del catálogo (sección "Instalar"). */
export const INSTALABLES_CATALOGO = [
  'nginx',
  'apache',
  'php',
  'cloudflared',
  'ngrok',
  'mysql',
  'mariadb',
  'postgresql',
  'redis',
  'mongodb',
  'mongosh',
  'mailpit',
  'smtp4dev',
  'inbucket',
  'papercut',
  'ollama',
  'meilisearch',
] as const satisfies readonly ServicioInstalable[];
export type InstalableCatalogo = (typeof INSTALABLES_CATALOGO)[number];

/** Progreso que no es de esta pantalla (las Build Tools de pgvector van en Bases de datos). */
/** Espera tras un cambio de estado antes de volver a pedir lo que falta por arrancar. */
export const RETARDO_PENDIENTES_MS = 300;

const PROGRESO_AJENO = new Set(['buildtools']);

/** Servicios propios con puerto configurable, datos y arranque automático. */
export const IDS_DATOS: readonly IdServicioDatos[] = [
  'mysql',
  'mariadb',
  'postgresql',
  'redis',
  'mongodb',
  'mailpit',
  'smtp4dev',
  'inbucket',
  'papercut',
  'ollama',
  'meilisearch',
];

/** Captadores de correo locales (D21): se agrupan en Correo y nunca corren dos a la vez. */
export const CAPTADORES_CORREO: ReadonlySet<string> = new Set([
  'mailpit',
  'smtp4dev',
  'inbucket',
  'papercut',
]);

export function esServicioDatos(id: string): id is IdServicioDatos {
  return (IDS_DATOS as readonly string[]).includes(id);
}

/** Grupos de la pantalla Servicios, en el orden en que se muestran. */
export const CATEGORIAS = ['web', 'php', 'bd', 'correo', 'ia', 'herramientas'] as const;
export type CategoriaUi = (typeof CATEGORIAS)[number];

export function categoriaDe(s: Pick<EstadoServicio, 'id' | 'categoria'>): CategoriaUi {
  if (CAPTADORES_CORREO.has(s.id)) return 'correo';
  switch (s.categoria) {
    case 'web':
    case 'php':
    case 'bd':
    case 'ia':
      return s.categoria;
    case 'herramienta':
      return 'herramientas';
    default:
      return s.id === 'nginx' ? 'web' : s.id.startsWith('php-') ? 'php' : 'herramientas';
  }
}

/**
 * Puerto alternativo que propone el núcleo cuando el puerto está ocupado por otro programa
 * ("El puerto 3306 lo usa mysqld.exe (PID 42). Use el puerto 3308.").
 */
export function puertoAlternativo(mensaje: string | undefined): number | null {
  const m = mensaje?.match(/Use el puerto (\d{2,5})\./);
  if (!m) return null;
  const p = Number(m[1]);
  return p >= 1024 && p <= 65535 ? p : null;
}

const claveProgreso = (p: Pick<ProgresoInstalacion, 'servicio' | 'version'>): string =>
  `${p.servicio}@${p.version}`;

/** nginx primero, luego PHP de la rama más nueva a la más vieja y el resto por nombre. */
function orden(a: EstadoServicio, b: EstadoServicio): number {
  const peso = (s: EstadoServicio): number =>
    s.id === 'nginx' ? 0 : s.id.startsWith('php-') ? 1 : 2;
  const d = peso(a) - peso(b);
  if (d !== 0) return d;
  return peso(a) === 1
    ? b.id.localeCompare(a.id, 'es', { numeric: true })
    : a.nombre.localeCompare(b.nombre, 'es');
}

export interface GrupoServicios {
  categoria: CategoriaUi;
  servicios: EstadoServicio[];
}

export const useServicios = defineStore('servicios', () => {
  const porId = ref<Record<string, EstadoServicio>>({});
  const progreso = ref<Record<string, ProgresoInstalacion>>({});
  const instalados = ref<Record<string, string[]>>({});
  const cargado = ref(false);
  /**
   * Lenguajes y herramientas que no se encienden (Node.js, Python, Go, Composer…), con lo
   * instalado y la versión activa. Null hasta la primera lectura; lo calcula el núcleo.
   */
  const herramientas = shallowRef<HerramientaInstalada[] | null>(null);
  /** La última lectura falló: Servicios lo dice y ofrece reintentar. */
  const errorHerramientas = ref(false);
  let lecturaHerramientas: Promise<void> | null = null;
  /**
   * Lenguajes instalados en el equipo fuera de WolfCore Dev (los detecta el núcleo, solo lectura).
   * Null hasta la primera respuesta; si la detección falla queda vacío: no es un error que
   * resolver, solo no se muestra nada «del sistema».
   */
  const lenguajesSistema = shallowRef<LenguajeSistema[] | null>(null);
  let lecturaSistema: Promise<void> | null = null;
  /** Preferencias leídas de la configuración (null hasta cargarlas). */
  /**
   * «Encender al iniciar» por servicio: los de datos (`mysql`), Nginx, Apache y cada rama de PHP
   * (`php-8.4`). Los puertos web de Nginx se leen aparte (el estado trae solo el HTTP).
   */
  const autoIniciar = ref<Record<string, boolean> | null>(null);
  const puertoHttps = ref<number | null>(null);
  const redLocalFtp = ref<boolean | null>(null);
  let bajas: (() => void)[] = [];

  const lista = computed(() => Object.values(porId.value).sort(orden));

  /** Solo los grupos con servicios, en el orden de `CATEGORIAS`. */
  /**
   * Nginx aparece siempre en los estados del núcleo, aunque no esté instalado: en ese caso (y si
   * no está en marcha por fuera) se oculta. El resto solo llega si está instalado (o es externo).
   */
  const nginxSinInstalar = computed(() => instalados.value['nginx']?.length === 0);
  // Los procesos de proyecto (categoría 'proyecto') llegan por el mismo evento, pero se muestran
  // en su proyecto y en Inicio, no en la pantalla Servicios.
  const esNginxFantasma = (s: EstadoServicio): boolean =>
    s.id === 'nginx' && nginxSinInstalar.value && s.estado === 'apagado';
  const visibles = computed(() =>
    lista.value.filter((s) => s.categoria !== 'proyecto' && !esNginxFantasma(s)),
  );
  /**
   * Lo que se vigila para la pastilla y las alertas del panel: los servicios visibles MÁS los
   * procesos de proyecto (un proceso en error o con su puerto ocupado sí hay que avisarlo), sin
   * el Nginx sin instalar, que no es nada y daría un aviso falso.
   */
  const vigilados = computed(() => lista.value.filter((s) => !esNginxFantasma(s)));
  /** Ya se sabe si Nginx está instalado (hasta entonces Servicios enseña esqueletos). */
  const instaladosListos = computed(() => instalados.value['nginx'] !== undefined);
  /** Motores que corren fuera de WolfCore Dev (se detectan solos; van en su propia franja). */
  const externos = computed(() => visibles.value.filter((s) => s.estado === 'externo'));
  /**
   * Lo que «Iniciar todo» encendería ahora. El criterio es el del núcleo (PHP de las ramas en uso,
   * Nginx, bases con autoIniciar, predeterminadas o usadas por proyectos y procesos de proyecto),
   * pedido por IPC (D54d): así el contador es lo que de verdad arranca. Se refresca, con un breve
   * retardo, cuando cambia el estado de algún servicio.
   */
  const porArrancar = shallowRef<PendienteArranque[]>([]);
  let consultaPendientes: Promise<void> | null = null;
  let temporizadorPendientes: ReturnType<typeof setTimeout> | null = null;

  function cargarPendientes(): Promise<void> {
    if (consultaPendientes) return consultaPendientes;
    consultaPendientes = (async () => {
      try {
        porArrancar.value = await api().servicios.porArrancar();
      } catch {
        // Sin respuesta se conserva la última lista; el siguiente cambio de estado reintenta.
      } finally {
        consultaPendientes = null;
      }
    })();
    return consultaPendientes;
  }

  function programarPendientes(): void {
    if (temporizadorPendientes) clearTimeout(temporizadorPendientes);
    temporizadorPendientes = setTimeout(() => {
      temporizadorPendientes = null;
      void cargarPendientes();
    }, RETARDO_PENDIENTES_MS);
  }
  /**
   * Fuente única de "qué hay y cómo está" para Servicios, Inicio y la pastilla de la cabecera:
   * todos cuentan sobre `visibles`, nunca sobre `lista` (que trae Nginx sin instalar y los procesos
   * de proyecto).
   */
  /**
   * Los que WolfCore puede encender: no cuentan los externos ni el FTP integrado (que arranca con
   * sus proyectos), salvo que ya esté encendido, para que «encendidos de N» nunca pase de N.
   */
  const propios = computed(() =>
    visibles.value.filter(
      (s) => s.estado !== 'externo' && (s.id !== 'ftp' || s.estado === 'encendido'),
    ),
  );
  const resumen = computed(() => ({
    total: visibles.value.length,
    propios: propios.value.length,
    encendidos: visibles.value.filter((s) => s.estado === 'encendido').length,
    conError: visibles.value.filter((s) => s.estado === 'error').length,
    /** Con error entre los vigilados (incluye procesos de proyecto): lo que pinta la pastilla. */
    conErrorVigilados: vigilados.value.filter((s) => s.estado === 'error').length,
    externos: externos.value.length,
    porArrancar: porArrancar.value.length,
  }));
  const encendidos = computed(() => resumen.value.encendidos);
  /** Ningún servicio propio instalado (los externos y el FTP integrado no cuentan). */
  const nadaInstalado = computed(
    () =>
      nginxSinInstalar.value &&
      !visibles.value.some((s) => s.estado !== 'externo' && s.id !== 'ftp'),
  );

  const grupos = computed<GrupoServicios[]>(() =>
    CATEGORIAS.map((categoria) => ({
      categoria,
      servicios: visibles.value.filter(
        (s) => s.estado !== 'externo' && categoriaDe(s) === categoria,
      ),
    })).filter((g) => g.servicios.length > 0),
  );

  function aplicar(estado: EstadoServicio): void {
    porId.value[estado.id] = estado;
    programarPendientes();
  }

  /** Vuelve a pedir el estado de todos (tras cambiar un puerto, que no siempre emite evento). */
  async function recargarEstados(): Promise<void> {
    for (const e of await api().servicios.estados()) porId.value[e.id] = e;
    await cargarPreferencias();
  }

  /** Carga inicial: lo que ya llegó por evento es más nuevo y no se pisa. */
  function hidratar(estados: EstadoServicio[]): void {
    for (const s of estados) if (!porId.value[s.id]) porId.value[s.id] = s;
    cargado.value = true;
    void cargarPendientes();
  }

  function marcarCargado(): void {
    cargado.value = true;
  }

  function aplicarProgreso(p: ProgresoInstalacion): void {
    if (PROGRESO_AJENO.has(p.servicio)) return;
    progreso.value[claveProgreso(p)] = p;
    if (p.fase === 'listo') {
      void cargarInstalados(p.servicio).catch(() => undefined);
      void cargarHerramientas();
    }
  }

  function progresoDe(servicio: string): ProgresoInstalacion[] {
    return Object.values(progreso.value).filter((p) => p.servicio === servicio);
  }

  function olvidarProgreso(p: Pick<ProgresoInstalacion, 'servicio' | 'version'>): void {
    const copia = { ...progreso.value };
    delete copia[claveProgreso(p)];
    progreso.value = copia;
  }

  async function cargarInstalados(servicio: string): Promise<string[]> {
    const v = await api().instalador.instalados(servicio);
    instalados.value[servicio] = v;
    return v;
  }

  /**
   * Vuelve a leer los lenguajes y herramientas instalados. No lanza: un fallo queda en
   * `errorHerramientas` y se conserva la última lista buena.
   */
  function cargarHerramientas(): Promise<void> {
    if (lecturaHerramientas) return lecturaHerramientas;
    lecturaHerramientas = (async () => {
      try {
        herramientas.value = await api().catalogo.herramientas();
        errorHerramientas.value = false;
      } catch {
        errorHerramientas.value = true;
      } finally {
        lecturaHerramientas = null;
      }
    })();
    return lecturaHerramientas;
  }

  /** Lee (con la caché del núcleo) qué lenguajes hay instalados en el sistema. No lanza. */
  function cargarLenguajesSistema(refrescar = false): Promise<void> {
    if (lecturaSistema) return lecturaSistema;
    lecturaSistema = (async () => {
      try {
        lenguajesSistema.value = await api().catalogo.lenguajesSistema(refrescar);
      } catch {
        lenguajesSistema.value ??= [];
      } finally {
        lecturaSistema = null;
      }
    })();
    return lecturaSistema;
  }

  /** Lee de la configuración el arranque automático de cada servicio y la red local del FTP. */
  async function cargarPreferencias(): Promise<void> {
    const c = await api().config.leer();
    autoIniciar.value = {
      ...Object.fromEntries(IDS_DATOS.map((id) => [id, c.servicios.datos[id].autoIniciar])),
      nginx: c.servicios.nginx.autoIniciar,
      apache: c.servicios.apache.autoIniciar,
      ...Object.fromEntries(c.servicios.php.autoIniciar.map((r) => [`php-${r}`, true])),
    };
    puertoHttps.value = c.https.puerto;
    redLocalFtp.value = c.ftp.redLocal;
  }

  /** Cambio optimista: si el núcleo lo rechaza se vuelve al valor anterior y se relanza. */
  async function cambiarAutoIniciar(id: string, valor: boolean): Promise<void> {
    const antes = autoIniciar.value?.[id] ?? false;
    autoIniciar.value = { ...autoIniciar.value, [id]: valor };
    try {
      await api().servicios.autoIniciar(id, valor);
    } catch (e) {
      autoIniciar.value = { ...autoIniciar.value, [id]: antes };
      throw e;
    }
  }

  async function cambiarRedLocal(valor: boolean): Promise<void> {
    const antes = redLocalFtp.value;
    redLocalFtp.value = valor;
    try {
      await api().ftp.redLocal(valor);
    } catch (e) {
      redLocalFtp.value = antes;
      throw e;
    }
  }

  /** Se suscribe a los eventos una sola vez; nunca se pide refresco manual. */
  function iniciar(): void {
    if (bajas.length) return;
    bajas = [
      api().on('servicio:estado', aplicar),
      api().on('instalacion:progreso', aplicarProgreso),
    ];
  }

  function detener(): void {
    if (temporizadorPendientes) clearTimeout(temporizadorPendientes);
    temporizadorPendientes = null;
    bajas.forEach((b) => b());
    bajas = [];
  }

  return {
    porId,
    progreso,
    instalados,
    cargado,
    autoIniciar,
    puertoHttps,
    redLocalFtp,
    lista,
    visibles,
    vigilados,
    externos,
    instaladosListos,
    porArrancar,
    cargarPendientes,
    resumen,
    nadaInstalado,
    grupos,
    encendidos,
    aplicar,
    hidratar,
    marcarCargado,
    aplicarProgreso,
    progresoDe,
    olvidarProgreso,
    cargarInstalados,
    herramientas,
    errorHerramientas,
    cargarHerramientas,
    lenguajesSistema,
    cargarLenguajesSistema,
    cargarPreferencias,
    recargarEstados,
    cambiarAutoIniciar,
    cambiarRedLocal,
    iniciar,
    detener,
  };
});

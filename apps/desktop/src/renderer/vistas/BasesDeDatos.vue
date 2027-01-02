<script setup lang="ts">
import {
  Add,
  ArrowUndo,
  Camera,
  CloudDownload,
  EllipsisHorizontal,
  Enter,
  FolderOpenOutline,
  GitNetworkOutline,
  GridOutline,
  KeyOutline,
  Layers,
  List,
  OpenOutline,
  Power,
  Refresh,
  Reader,
  Speedometer,
  Sparkles,
  TrashOutline,
  Warning,
} from '@vicons/ionicons5';
import {
  NButton,
  NForm,
  NFormItem,
  NIcon,
  NInput,
  NModal,
  NSkeleton,
  NSpin,
  NTab,
  NTabs,
  NTag,
  NTooltip,
  useDialog,
  useMessage,
  useNotification,
} from 'naive-ui';
import { computed, h, onMounted, ref, watch, type Component } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type {
  DisponibilidadAdminer,
  DisponibilidadPhpMyAdmin,
  MotorBd,
  MotorSql,
  ObjetivoSqlIpc,
  RefTabla,
} from '../../shared/api';
import { api } from '../api';
import { useAbrirBd } from '../composables/useAbrirBd';
import { PUERTO_PHPMYADMIN } from '../../shared/api';
import ErrorConAyuda from '../componentes/comun/ErrorConAyuda.vue';
import DialogoConexion from '../componentes/DialogoConexion.vue';
import SeccionPlegable from '../componentes/SeccionPlegable.vue';
import DialogoConsultasLentas from '../componentes/DialogoConsultasLentas.vue';
import DialogoRegistroSql from '../componentes/DialogoRegistroSql.vue';
import DialogoDiagrama from '../componentes/DialogoDiagrama.vue';
import DialogoEsquema from '../componentes/DialogoEsquema.vue';
import DialogoExplorador from '../componentes/DialogoExplorador.vue';
import DialogoPgAdmin from '../componentes/DialogoPgAdmin.vue';
import TarjetaDatos from '../componentes/TarjetaDatos.vue';
import DialogoImportar from '../componentes/DialogoImportar.vue';
import DialogoNuevaBase from '../componentes/DialogoNuevaBase.vue';
import EstadoVacio from '../componentes/EstadoVacio.vue';
import MenuDesplegable from '../componentes/MenuDesplegable.vue';
import DialogoRespaldar from '../componentes/DialogoRespaldar.vue';
import DialogoRestaurar from '../componentes/DialogoRestaurar.vue';
import PanelInstantaneas from '../componentes/PanelInstantaneas.vue';
import EstadoPunto from '../componentes/EstadoPunto.vue';
import LogoTecnologia from '../componentes/LogoTecnologia.vue';
import PanelProgreso from '../componentes/PanelProgreso.vue';
import ResultadoOperacion from '../componentes/ResultadoOperacion.vue';
import SeccionPgvector from '../componentes/SeccionPgvector.vue';
import SelectorInstancia from '../componentes/SelectorInstancia.vue';
import { useAccion } from '../composables/useAccion';
import { useFoco } from '../composables/useFoco';
import { localeIntl, textos } from '../i18n';
import { claveMotivo } from '../utilidades/vectorBases';
import { estadoGestor, type AccionGestor } from '../utilidades/estadosTarjeta';
import { LIMITE_LINEAS, useBd } from '../stores/bd';
import { useServicios } from '../stores/servicios';
import { useRelacionBases } from '../stores/relacionBases';
import { useSitios } from '../stores/sitios';
import {
  destinoServicio,
  destinoSitio,
  FOCO_INSTALAR_BD,
  focoBase,
  motorDeFocoBase,
  rutaConFoco,
} from '../utilidades/foco';
import {
  confirmacionValida,
  esMotorSql,
  formatearTamano,
  MOTORES,
  USUARIO_ADMIN,
} from '../utilidades/bd';
import EnlaceManual from '../componentes/EnlaceManual.vue';

const t = textos.bd;
const router = useRouter();
const route = useRoute();
const servicios = useServicios();
const bd = useBd();
const { ejecutar, ocupado } = useAccion();
const abrirBd = useAbrirBd();
const dialog = useDialog();
const message = useMessage();
const notification = useNotification();

// ---- Motores y pestañas ----
const instaladosListos = ref(false);
const adminer = ref<DisponibilidadAdminer | null>(null);

/** Pestaña por motor propio instalado (un servidor externo, como el de FlyEnv, no cuenta). */
const motores = computed<MotorBd[]>(() =>
  MOTORES.filter((m) => {
    const propio = servicios.porId[m];
    return (servicios.instalados[m]?.length ?? 0) > 0 || (!!propio && propio.estado !== 'externo');
  }),
);
const activo = ref<MotorBd | null>(null);
/** Motor que pide `?foco=base:<motor>:<nombre>`: se elige su pestaña antes de buscar la fila. */
const motorPedido = ref<MotorBd | null>(null);
watch(
  motores,
  (lista) => {
    const pedido = motorPedido.value;
    if (pedido && lista.includes(pedido)) {
      activo.value = pedido;
      motorPedido.value = null;
      return;
    }
    if (!activo.value || !lista.includes(activo.value)) activo.value = lista[0] ?? null;
  },
  { immediate: true },
);

// Debe ir antes de `useFoco()`: lee el motor del foco antes de que la ruta lo quite.
watch(
  () => route.query['foco'],
  (f) => {
    const m = motorDeFocoBase(f);
    if (!m || !(MOTORES as readonly string[]).includes(m)) return;
    if (motores.value.includes(m as MotorBd)) activo.value = m as MotorBd;
    else motorPedido.value = m as MotorBd;
  },
  { immediate: true },
);
useFoco();

const nombre = (m: MotorBd): string => t.motores[m] ?? m;
const estadoDe = (m: MotorBd) => servicios.porId[m];
const servicio = computed(() => (activo.value ? estadoDe(activo.value) : undefined));
/** Instancia elegida en el selector (null sin instancias configuradas: la única). */
const instanciaActiva = computed(() => {
  const m = activo.value;
  if (!m) return null;
  const objetivo = bd.objetivo(m);
  const lista = servicio.value?.instancias ?? [];
  return lista.find((i) => i.id === objetivo) ?? lista.find((i) => i.predeterminada) ?? null;
});
const encendido = computed(() =>
  instanciaActiva.value
    ? instanciaActiva.value.estado === 'encendido'
    : servicio.value?.estado === 'encendido',
);
/** Datadir local del servidor activo para «Abrir carpeta de datos…»; null si no hay (no se ofrece). */
const carpetaDatosRuta = ref<string | null>(null);
async function cargarCarpetaDatos(): Promise<void> {
  const m = activo.value;
  carpetaDatosRuta.value = m
    ? await api()
        .bd.carpetaDatos(bd.objetivo(m))
        .catch(() => null)
    : null;
}
watch([activo, () => instanciaActiva.value?.id, encendido], () => void cargarCarpetaDatos(), {
  immediate: true,
});
const motorSql = computed<MotorSql | null>(() =>
  activo.value && esMotorSql(activo.value) ? activo.value : null,
);
const bases = computed(() => (activo.value ? (bd.bases[activo.value] ?? null) : null));
const cargandoBases = computed(() => !!(activo.value && bd.cargando[activo.value]));
const errorBases = computed(() => (activo.value ? bd.errorCarga[activo.value] : undefined));
/** Una operación larga en marcha (o la compilación de pgvector, que detiene PostgreSQL). */
const ocupadaBd = computed(
  () => bd.enCurso || (activo.value === 'postgresql' && bd.tareaPgvector === 'compilar'),
);

function cargarBases(): void {
  if (activo.value && encendido.value) void bd.cargarBases(activo.value);
}

// ---- Proyecto que usa cada base (P10): leído del .env o wp-config.php de cada proyecto ----
const relacion = useRelacionBases();
const sitios = useSitios();
const tb = computed(() => textos.p10.base);
/** Proyectos (id y nombre) que usan la base `nombre` de la instancia que se está viendo. */
function proyectosDeBase(nombre: string): { id: string; nombre: string }[] {
  const m = activo.value;
  if (!m) return [];
  const instancia = instanciaActiva.value?.id ?? m;
  return relacion
    .proyectosDe(instancia, m, nombre)
    .map((id) => ({ id, nombre: sitios.porId(id)?.nombre ?? id }));
}
// Se relee al cambiar de pestaña o al recargar la lista (una base nueva puede ser de un proyecto).
watch(bases, () => {
  if (bases.value) void relacion.cargar();
});

// Se vuelve a leer la lista al cambiar de pestaña o cuando el motor termina de encender.
watch([activo, encendido, () => (activo.value ? bd.instancias[activo.value] : null)], cargarBases, {
  immediate: true,
});

onMounted(() => {
  void Promise.all(MOTORES.map((m) => servicios.cargarInstalados(m).catch(() => undefined))).then(
    () => (instaladosListos.value = true),
  );
  void servicios.cargarInstalados('php').catch(() => undefined);
  void servicios.cargarInstalados('adminer').catch(() => undefined);
  void api()
    .adminer.disponibilidad()
    .then((d) => (adminer.value = d))
    .catch(() => undefined);
});

function encender(): void {
  const m = activo.value;
  if (!m) return;
  const id = instanciaActiva.value?.id ?? m;
  void ejecutar('encender', () => api().servicios.iniciar(id));
}

// ---- Diálogos ----
const dlgNueva = ref(false);
const dlgRestaurar = ref(false);
const dlgImportar = ref(false);
const dlgRespaldar = ref(false);
const dlgConexion = ref(false);
const dlgInstantaneas = ref(false);
const dlgLentas = ref(false);
const dlgRegistro = ref(false);
const dlgEsquema = ref(false);
const dlgExplorador = ref(false);
const dlgDiagrama = ref(false);
// pgAdmin (feature A, 1.0.1): solo PostgreSQL. El estado decide el botón; abrir no usa diálogo.
const dlgPgAdmin = ref(false);
const modoPgAdmin = ref<'reparar' | 'contenedor' | 'hint'>('hint');
const pgAdmin = ref<{
  estado: 'listo' | 'reparar' | 'sistema' | 'no_disponible';
  version: string | null;
} | null>(null);
// pgAdmin en contenedor (Linux/macOS, 1.0.1): se ofrece cuando no está el del sistema pero hay motor.
const pgAdminCont = ref<{
  motor: 'docker' | 'podman' | null;
  corriendo: boolean;
  url: string | null;
  version: string;
} | null>(null);
/** ¿Se abre pgAdmin por contenedor? Solo si el del sistema no está y hay Docker o Podman. */
const pgAdminPorContenedor = (): boolean =>
  pgAdmin.value?.estado === 'no_disponible' && !!pgAdminCont.value?.motor;
async function cargarPgAdmin(): Promise<void> {
  if (activo.value !== 'postgresql') {
    pgAdmin.value = null;
    pgAdminCont.value = null;
    return;
  }
  const [sis, cont] = await Promise.all([
    api()
      .bd.pgAdminEstado('postgresql')
      .catch(() => null),
    api()
      .bd.pgAdminContenedorEstado()
      .catch(() => null),
  ]);
  pgAdmin.value = sis;
  pgAdminCont.value = cont;
}
function accionPgAdmin(): void {
  const e = pgAdmin.value?.estado;
  if (e === 'listo' || e === 'sistema') {
    void ejecutar('pgadmin', () => api().bd.pgAdminAbrir('postgresql')).then((r) => {
      if (r && !r.configuradas) message.warning(td.value.clientesManual);
    });
  } else {
    modoPgAdmin.value =
      e === 'reparar' ? 'reparar' : pgAdminPorContenedor() ? 'contenedor' : 'hint';
    dlgPgAdmin.value = true;
  }
}
watch(activo, () => void cargarPgAdmin(), { immediate: true });
const baseFija = ref<string | null>(null);
const baseElegida = ref('');

// ---- Bloque «Herramientas para ver sus datos» (1.0.1) ----
// El Explorador integrado, phpMyAdmin, Adminer, pgAdmin y DBeaver, todas con el mismo aspecto y los
// mismos estados (Instalar / Abrir / Reparar). Cada tarjeta se muestra solo con los motores a los
// que sirve y el motor activo. «Abrir» abre la base elegida donde la herramienta lo permite sin
// filtrar la contraseña; pgAdmin y DBeaver abren su aplicación.
const td = computed(() => textos.r25.datos);
const phpmyadmin = ref<DisponibilidadPhpMyAdmin | null>(null);
const dbeaver = ref<{
  estado: 'listo' | 'instalar' | 'reparar' | 'sistema' | 'sin_java' | 'no_disponible';
  version: string | null;
} | null>(null);

async function recargarHerramientasDatos(): Promise<void> {
  void servicios.cargarInstalados('adminer').catch(() => undefined);
  void servicios.cargarInstalados('phpmyadmin').catch(() => undefined);
  const [a, p, d] = await Promise.all([
    api()
      .adminer.disponibilidad()
      .catch(() => adminer.value),
    api()
      .phpmyadmin.disponibilidad()
      .catch(() => phpmyadmin.value),
    api()
      .dbeaver.estado()
      .catch(() => null),
  ]);
  adminer.value = a;
  phpmyadmin.value = p;
  dbeaver.value = d;
}
onMounted(() => void recargarHerramientasDatos());

/** Base sobre la que actúa «Abrir» de las herramientas web: la elegida o la primera de la lista. */
function baseActual(): string {
  return baseElegida.value || bases.value?.[0]?.nombre || '';
}

interface TarjetaDatosModelo {
  id: string;
  logo: string;
  nombre: string;
  descripcion: string;
  motores: string;
  accionTipo: 'abrir' | 'instalar' | 'reparar' | 'bloqueado' | 'sitio' | 'ninguna';
  accionEtiqueta: string;
  accionOcupadoEtiqueta?: string;
  aviso: string | null;
  servicio?: string;
  ocupado: boolean;
  version: string | null;
}

const nombresMotores = (ms: MotorBd[]): string => ms.map((m) => nombre(m)).join(' · ');

const tarjetasDatos = computed<TarjetaDatosModelo[]>(() => {
  const m = activo.value;
  if (!m) return [];
  const t25 = td.value;
  const sql = esMotorSql(m);
  const lista: TarjetaDatosModelo[] = [];

  // Explorador integrado: solo motores SQL; siempre listo (no se instala nada).
  if (sql) {
    lista.push({
      id: 'explorador',
      logo: 'explorador',
      nombre: t25.explorador,
      descripcion: t25.descExplorador,
      motores: nombresMotores(['mysql', 'mariadb', 'postgresql']),
      accionTipo: bases.value?.length ? 'abrir' : 'ninguna',
      accionEtiqueta: t25.verDatos,
      aviso: null,
      ocupado: false,
      version: null,
    });
  }

  // phpMyAdmin: MySQL y MariaDB.
  if (m === 'mysql' || m === 'mariadb') {
    const d = phpmyadmin.value;
    const ocup = ocupado('instalar-phpmyadmin');
    lista.push({
      id: 'phpmyadmin',
      logo: 'phpmyadmin',
      nombre: 'phpMyAdmin',
      descripcion: t25.descPhpmyadmin,
      motores: nombresMotores(['mysql', 'mariadb']),
      accionTipo: !d
        ? 'ninguna'
        : d.disponible
          ? 'abrir'
          : d.causa === 'sin_instalar'
            ? 'instalar'
            : 'bloqueado',
      accionEtiqueta:
        d && !d.disponible && d.causa === 'sin_instalar'
          ? t25.instalar
          : d && !d.disponible
            ? t25.encenderPhp
            : t25.abrir,
      aviso: d && !d.disponible && d.causa !== 'sin_instalar' ? t25.necesitaPhp : null,
      servicio: 'phpmyadmin',
      ocupado: ocup,
      version: null,
    });
  }

  // Adminer: MySQL, MariaDB y PostgreSQL.
  if (sql) {
    const d = adminer.value;
    const instalado = (servicios.instalados['adminer']?.length ?? 0) > 0;
    const ocup = ocupado('instalar-adminer');
    lista.push({
      id: 'adminer',
      logo: 'adminer',
      nombre: 'Adminer',
      descripcion: t25.descAdminer,
      motores: nombresMotores(['mysql', 'mariadb', 'postgresql']),
      accionTipo: !instalado ? 'instalar' : d?.disponible ? 'abrir' : 'bloqueado',
      accionEtiqueta: !instalado ? t25.instalar : d?.disponible ? t25.abrir : t25.encenderPhp,
      aviso: instalado && !d?.disponible ? t25.necesitaPhp : null,
      servicio: 'adminer',
      ocupado: ocup,
      version: null,
    });
  }

  // pgAdmin: solo PostgreSQL.
  if (m === 'postgresql') {
    const e = pgAdmin.value;
    lista.push({
      id: 'pgadmin',
      logo: 'postgresql',
      nombre: 'pgAdmin',
      descripcion: t25.descPgadmin,
      motores: nombresMotores(['postgresql']),
      accionTipo:
        e?.estado === 'listo' || e?.estado === 'sistema'
          ? 'abrir'
          : e?.estado === 'reparar'
            ? 'reparar'
            : e?.estado === 'no_disponible'
              ? pgAdminPorContenedor()
                ? 'abrir'
                : 'sitio'
              : 'ninguna',
      accionEtiqueta:
        e?.estado === 'reparar'
          ? t25.reparar
          : e?.estado === 'no_disponible'
            ? pgAdminPorContenedor()
              ? textos.r24.pgadmin.contAbrir
              : textos.r24.pgadmin.irSitio
            : t25.abrir,
      accionOcupadoEtiqueta: t25.abriendoPgadmin,
      aviso:
        e?.estado === 'no_disponible'
          ? pgAdminPorContenedor()
            ? t25.porContenedor
            : t25.noSistema
          : null,
      ocupado: ocupado('pgadmin'),
      version: e?.version ?? null,
    });
  }

  // DBeaver: todos los motores.
  {
    const e = dbeaver.value;
    const ocup = ocupado('dbeaver-instalar');
    lista.push({
      id: 'dbeaver',
      logo: 'dbeaver',
      nombre: 'DBeaver',
      descripcion: t25.descDbeaver,
      motores: nombresMotores(['mysql', 'mariadb', 'postgresql']),
      accionTipo: !e
        ? 'ninguna'
        : e.estado === 'listo' || e.estado === 'sistema'
          ? 'abrir'
          : e.estado === 'instalar'
            ? 'instalar'
            : e.estado === 'reparar'
              ? 'reparar'
              : 'sitio',
      accionEtiqueta: !e
        ? ''
        : e.estado === 'instalar'
          ? t25.instalar
          : e.estado === 'reparar'
            ? t25.reparar
            : e.estado === 'no_disponible' || e.estado === 'sin_java'
              ? t25.irDbeaver
              : t25.abrir,
      aviso:
        e?.estado === 'sin_java'
          ? t25.sinJava
          : e?.estado === 'no_disponible'
            ? t25.noSistema
            : null,
      servicio: 'dbeaver',
      ocupado: ocup,
      version: e?.version ?? null,
    });
  }

  return lista;
});

function accionTarjeta(id: string): void {
  if (id === 'explorador') {
    abrirExplorador(baseActual());
  } else if (id === 'phpmyadmin') {
    const d = phpmyadmin.value;
    if (!d) return;
    if (d.disponible) abrirPhpMyAdmin();
    else if (d.causa === 'sin_instalar') instalarHerramientaWeb('phpmyadmin');
    else void encenderPhpMasNuevo();
  } else if (id === 'adminer') {
    const instalado = (servicios.instalados['adminer']?.length ?? 0) > 0;
    if (!instalado) instalarHerramientaWeb('adminer');
    else if (adminer.value?.disponible) abrirAdminer(baseActual());
    else void encenderPhpMasNuevo();
  } else if (id === 'pgadmin') {
    accionPgAdmin();
  } else if (id === 'dbeaver') {
    const e = dbeaver.value;
    if (!e) return;
    if (e.estado === 'listo' || e.estado === 'sistema') {
      void ejecutar('dbeaver-abrir', () => api().dbeaver.abrir()).then((r) => {
        if (!r) return;
        if (r.conexiones === null) message.warning(td.value.clientesManual);
        else if (r.conexiones === 0) message.info(td.value.dbeaverSinBases);
        else message.success(td.value.dbeaverListo);
      });
    } else if (e.estado === 'instalar' || e.estado === 'reparar') {
      void ejecutar('dbeaver-instalar', () => api().dbeaver.instalar()).then(
        () => void recargarHerramientasDatos(),
      );
    } else {
      void api().sistema.abrirUrl('https://dbeaver.io/download/');
    }
  }
}

function instalarHerramientaWeb(h: 'adminer' | 'phpmyadmin'): void {
  void ejecutar(`instalar-${h}`, () =>
    h === 'adminer' ? api().adminer.instalar() : api().phpmyadmin.instalar(),
  ).then(() => void recargarHerramientasDatos());
}

/**
 * Abre phpMyAdmin. Si la base elegida es la de un proyecto, entra ya autenticada por el mismo
 * camino que la tarjeta del proyecto (token de un solo uso; la contraseña no pasa por la URL). Si
 * no hay proyecto, abre phpMyAdmin en 127.0.0.1 y la persona entra con sus datos.
 */
function abrirPhpMyAdmin(): void {
  const base = baseActual();
  const proyecto = base ? proyectosDeBase(base)[0] : undefined;
  if (proyecto) {
    void ejecutar('phpmyadmin', () => abrirBd.abrir(proyecto.id, 'phpmyadmin'));
  } else {
    void api().sistema.abrirUrl(`http://127.0.0.1:${PUERTO_PHPMYADMIN}/`);
  }
}

/** Enciende el PHP más nuevo instalado (para phpMyAdmin/Adminer sin PHP) y recarga el estado. */
async function encenderPhpMasNuevo(): Promise<void> {
  const php = servicios.lista
    .filter((x) => x.id.startsWith('php-') && x.estado !== 'encendido')
    .sort((x, y) => y.id.localeCompare(x.id, undefined, { numeric: true }))[0];
  if (!php) {
    irAServicios();
    return;
  }
  await ejecutar('encender-php', () => api().servicios.iniciar(php.id));
  await recargarHerramientasDatos();
}

watch(activo, () => void recargarHerramientasDatos());

function abrirRestaurar(base: string | null): void {
  if (!motorSql.value || ocupadaBd.value) return;
  baseFija.value = base;
  dlgRestaurar.value = true;
}
function abrirRespaldar(base: string): void {
  if (ocupadaBd.value) return;
  baseElegida.value = base;
  dlgRespaldar.value = true;
}
/** Bases que ya no existen pero conservan instantáneas (para poder volver a crearlas). */
const basesConInstantaneas = ref<string[]>([]);
async function cargarInstantaneasHuerfanas(): Promise<void> {
  const m = motorSql.value;
  const lista = bases.value;
  if (!m || !lista || !encendido.value) {
    basesConInstantaneas.value = [];
    return;
  }
  try {
    const todas = await api().instantaneas.listaInstancia(bd.objetivo(m) as ObjetivoSqlIpc);
    const vivas = new Set(lista.map((b) => b.nombre));
    basesConInstantaneas.value = [...new Set(todas.map((i) => i.base))].filter(
      (n) => !vivas.has(n),
    );
  } catch {
    basesConInstantaneas.value = [];
  }
}
watch(bases, () => void cargarInstantaneasHuerfanas());

function abrirInstantaneas(base: string): void {
  if (ocupadaBd.value) return;
  baseElegida.value = base;
  dlgInstantaneas.value = true;
}
/** Tabla con la que se abre el visor de esquema («Ver en Esquema» del diagrama). */
const tablaEsquema = ref<RefTabla | null>(null);
function abrirEsquema(base: string, tabla: RefTabla | null = null): void {
  baseElegida.value = base;
  tablaEsquema.value = tabla;
  dlgEsquema.value = true;
}
function abrirExplorador(base: string): void {
  baseElegida.value = base;
  dlgExplorador.value = true;
}
/** El esquema se abrió desde el diagrama: ofrece volver a él y el diagrama se reanuda tal cual. */
const esquemaDesdeDiagrama = ref(false);
const reanudarDiagrama = ref(false);
function verEnEsquema(r: RefTabla): void {
  dlgDiagrama.value = false;
  esquemaDesdeDiagrama.value = true;
  abrirEsquema(baseElegida.value, r);
}
function volverAlDiagrama(): void {
  reanudarDiagrama.value = true;
  esquemaDesdeDiagrama.value = false;
  dlgEsquema.value = false;
  dlgDiagrama.value = true;
}
function abrirDiagrama(base: string): void {
  baseElegida.value = base;
  reanudarDiagrama.value = false;
  dlgDiagrama.value = true;
}
// Cerrar el esquema de cualquier otra forma deja de ofrecer el regreso.
watch(dlgEsquema, (abierto) => {
  if (!abierto) esquemaDesdeDiagrama.value = false;
});
function abrirConexion(base: string): void {
  baseElegida.value = base;
  dlgConexion.value = true;
}

/** Menú «…» de cada base: lo que no cabe a la vista, con su icono y su nombre. */
function opcionesFila(): Record<string, unknown>[] {
  const icono = (c: Component) => () => h(NIcon, null, { default: () => h(c) });
  const ocupada = ocupadaBd.value;
  return [
    ...(motorSql.value
      ? [
          {
            key: 'restaurar',
            label: t.acciones.restaurarAqui,
            icon: icono(ArrowUndo),
            disabled: ocupada,
          },
          {
            key: 'instantaneas',
            label: textos.instantaneas.abrir,
            icon: icono(Camera),
            disabled: ocupada,
          },
          { key: 'explorar', label: textos.r25.datos.verDatos, icon: icono(GridOutline) },
          { key: 'esquema', label: textos.esquemaBd.boton, icon: icono(List) },
          { key: 'diagrama', label: textos.diagramaBd.boton, icon: icono(GitNetworkOutline) },
        ]
      : []),
    { key: 'conexion', label: t.acciones.conexion, icon: icono(KeyOutline) },
    ...(activo.value === 'postgresql'
      ? [
          {
            key: 'vector',
            label: vectorListo.value ? t.acciones.vector : t.vectorSinInstalar,
            icon: icono(Sparkles),
            disabled: !vectorListo.value || ocupada,
          },
        ]
      : []),
    // La carpeta de datos del servidor (datadir): solo si hay una carpeta local conocida.
    ...(carpetaDatosRuta.value
      ? [{ key: 'carpetaDatos', label: t.acciones.carpetaServidor, icon: icono(FolderOpenOutline) }]
      : []),
    { key: 'separador', type: 'divider' },
    {
      key: 'borrar',
      label: t.acciones.borrar,
      icon: icono(TrashOutline),
      disabled: ocupada,
      props: { style: 'color: var(--texto-error)' },
    },
  ];
}

function accionFila(clave: string, base: string): void {
  if (clave === 'restaurar') abrirRestaurar(base);
  else if (clave === 'instantaneas') abrirInstantaneas(base);
  else if (clave === 'explorar') abrirExplorador(base);
  else if (clave === 'esquema') abrirEsquema(base);
  else if (clave === 'diagrama') abrirDiagrama(base);
  else if (clave === 'conexion') abrirConexion(base);
  else if (clave === 'vector') void activarVector(base);
  else if (clave === 'carpetaDatos') abrirCarpetaDatos();
  else if (clave === 'borrar') pedirBorrar(base);
}

/**
 * Abre el datadir del servidor en el explorador, con un aviso corto antes (son archivos internos).
 * El proceso principal resuelve la ruta a partir del motor y la abre; aquí no se envía ninguna ruta.
 */
function abrirCarpetaDatos(): void {
  const m = activo.value;
  if (!m || !carpetaDatosRuta.value) return;
  dialog.warning({
    title: t.carpetaDatos.titulo,
    content: t.carpetaDatos.texto,
    positiveText: t.carpetaDatos.boton,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => {
      void api().bd.abrirCarpetaDatos(bd.objetivo(m));
    },
  });
}

/** La operación se ve en su diálogo; si se cerró o se cambió de pantalla, aquí. */
const operacionSuelta = computed(
  () => !!bd.operacion && !dlgRestaurar.value && !dlgImportar.value && !dlgRespaldar.value,
);
const textoCorriendo = computed(() => {
  const o = bd.operacion;
  return o ? (t.progreso.corriendo[o.tipo]?.(o.base) ?? '') : '';
});

// ---- Acciones de fila ----
const adminerListo = computed(() => adminer.value?.disponible === true);

/**
 * Con qué se abren las bases y qué falta (utilidades/estadosTarjeta, P2): en vez de un «Abrir» gris
 * en cada fila, una sola franja dice qué pasa y ofrece lo que lo desbloquea (Instalar PHP, Instalar
 * Adminer, Encender PHP o el motor). Con todo listo, cada fila lleva su «Abrir».
 */
const vistaGestor = computed(() =>
  estadoGestor({
    motorCompatible: !!motorSql.value,
    phpInstalado: (servicios.instalados['php']?.length ?? 1) > 0,
    gestorInstalado: (servicios.instalados['adminer']?.length ?? 1) > 0,
    phpEncendido: adminerListo.value,
    motorEncendido: encendido.value,
  }),
);
const tg = textos.p2.gestor;
const textoGestor = computed(() => {
  const e = vistaGestor.value.estado;
  if (e === 'sinGestor') return tg.sinGestor;
  if (e === 'faltaPhp' || e === 'noInstalado' || e === 'phpApagado') return tg.motivos[e];
  return tg.compatibles;
});
const etiquetaGestor = (a: AccionGestor): string =>
  a === 'instalarPhp'
    ? tg.instalarPhp
    : a === 'instalarGestor'
      ? tg.instalarAdminer
      : a === 'encenderPhp'
        ? tg.encenderPhp
        : a === 'encenderMotor'
          ? tg.encenderMotor(servicio.value?.nombre ?? '')
          : textos.acciones.abrir;
async function desbloquearGestor(a: AccionGestor): Promise<void> {
  if (a === 'instalarPhp') {
    await router.push({ name: 'servicios.versiones', params: { servicio: 'php' } });
  } else if (a === 'instalarGestor') {
    await router.push({ name: 'servicios', query: { foco: 'herramienta:adminer' } });
  } else if (a === 'encenderMotor') {
    encender();
  } else if (a === 'encenderPhp') {
    // El PHP más nuevo instalado: el mismo que usaría Adminer.
    const php = servicios.lista
      .filter((x) => x.id.startsWith('php-') && x.estado !== 'encendido')
      .sort((x, y) => y.id.localeCompare(x.id, undefined, { numeric: true }))[0];
    if (!php) return;
    await ejecutar('encender-php', () => api().servicios.iniciar(php.id));
    adminer.value = await api()
      .adminer.disponibilidad()
      .catch(() => adminer.value);
  }
}

function abrirAdminer(base: string): void {
  const m = motorSql.value;
  if (!m) return;
  void ejecutar('adminer', async () => {
    const url = await api().adminer.url(m, USUARIO_ADMIN[m]);
    if (!url) return;
    const u = new URL(url);
    u.searchParams.set('db', base);
    await api().sistema.abrirUrl(u.toString());
  });
}

const vectorListo = computed(() => bd.pgvector?.instalado === true);
/** «Activar vector» de una fila: mismo camino que varias bases; una de datos reales pide su aviso. */
async function activarVector(base: string): Promise<void> {
  const r = await ejecutar(`vector:${base}`, () => api().pgvector.activar(base), {
    tituloError: textos.bd.pgvector.variasTitulo,
  });
  if (!r) return;
  if (r.estado === 'activada') message.success(t.vectorActivado(base));
  else if (r.estado === 'ya-estaba') message.info(textos.bd.pgvector.estados.yaEstaba);
  else if (r.estado === 'error') {
    notification.error({
      title: textos.bd.pgvector.variasTitulo,
      content: textos.bd.pgvector.motivos[claveMotivo(r.motivo)],
      duration: 8000,
    });
  } else if (r.estado === 'requiere-aviso') {
    dialog.warning({
      title: textos.bd.pgvector.datosReales,
      content: `${textos.bd.pgvector.realesTexto(1)} (${base})`,
      positiveText: textos.bd.pgvector.realesBoton,
      negativeText: textos.acciones.cancelar,
      onPositiveClick: () => {
        void ejecutar(
          `vector:${base}`,
          () =>
            api().pgvector.activarEnBases(bd.objetivo('postgresql'), {
              bases: [base],
              confirmado: true,
              datosRealesConfirmadas: [base],
            }),
          { exito: t.vectorActivado(base) },
        );
      },
    });
  }
}

// ---- Borrar ----
const dlgBorrar = ref(false);
const aBorrar = ref('');
const escritoBorrar = ref('');
function pedirBorrar(base: string): void {
  aBorrar.value = base;
  escritoBorrar.value = '';
  dlgBorrar.value = true;
}
async function borrar(): Promise<void> {
  const m = activo.value;
  const b = aBorrar.value;
  if (!m || !confirmacionValida(b, escritoBorrar.value)) return;
  const ok = await ejecutar(
    'borrar',
    async () => {
      await api().bd.borrar(bd.objetivo(m), b, escritoBorrar.value);
      return true;
    },
    { exito: t.dialogoBorrar.hecho(b) },
  );
  if (!ok) return;
  dlgBorrar.value = false;
  void bd.cargarBases(m);
}

function irAServicios(): void {
  // Con un motor elegido, cae sobre su tarjeta (el servicio apagado que hay que encender); sin
  // ninguno, sobre «Instalar › Bases de datos» (QA final, I7), no en lo alto de Servicios.
  void router.push(
    activo.value ? destinoServicio(activo.value) : rutaConFoco('servicios', FOCO_INSTALAR_BD),
  );
}
/**
 * Motores de otro programa detectados (MySQL en 3306, PostgreSQL en 5432): sin motor propio se
 * explica que existen pero WolfCore Dev no los administra (QA final, I7).
 */
const NOMBRE_EXTERNO: Record<string, string> = { mysql: 'MySQL', postgresql: 'PostgreSQL' };
const externosBd = computed(() => servicios.externos.map((s) => NOMBRE_EXTERNO[s.id] ?? s.nombre));
const textoSinMotor = computed(() =>
  externosBd.value.length
    ? textos.estadosVacios.basesSinMotor.externos(
        new Intl.ListFormat(localeIntl.value, { type: 'conjunction' }).format(externosBd.value),
      )
    : textos.estadosVacios.basesSinMotor.texto,
);
</script>

<template>
  <div class="bd">
    <div class="wc-cabecera-vista">
      <p class="wc-descripcion-vista">{{ t.descripcion }} <EnlaceManual /></p>
    </div>

    <!-- Sin ningún motor propio instalado -->
    <EstadoVacio
      v-if="instaladosListos && servicios.cargado && !motores.length"
      marco
      :icono="Layers"
      :titulo="textos.estadosVacios.basesSinMotor.titulo"
      :texto="textoSinMotor"
    >
      <NButton size="small" type="primary" @click="irAServicios">
        {{ textos.estadosVacios.basesSinMotor.accion }}
      </NButton>
    </EstadoVacio>

    <div v-else-if="!activo" aria-busy="true">
      <NSkeleton text :width="280" />
      <NSkeleton :height="180" :sharp="false" class="esqueleto" />
    </div>

    <div v-else class="wc-apartado-motor" :data-marca="activo">
      <div class="cabeza">
        <NTabs
          v-model:value="activo"
          type="segment"
          size="small"
          class="pestanas"
          :aria-label="textos.nav.basesDeDatos"
        >
          <NTab v-for="m in motores" :key="m" :name="m">
            <span class="pestana">
              <LogoTecnologia :id="m" />
              {{ nombre(m) }}
              <EstadoPunto v-if="estadoDe(m)" :estado="estadoDe(m)!.estado" solo-punto />
            </span>
          </NTab>
        </NTabs>

        <SelectorInstancia
          v-if="servicio?.instancias?.length"
          :motor="activo"
          :nombre="nombre(activo)"
          :instancias="servicio.instancias"
        />
        <div class="principales">
          <NButton
            size="small"
            type="primary"
            ghost
            :disabled="!encendido || ocupadaBd"
            @click="dlgNueva = true"
          >
            <template #icon
              ><NIcon><Add /></NIcon
            ></template>
            {{ t.nueva }}
          </NButton>
          <NTooltip :disabled="!!motorSql && encendido && !ocupadaBd">
            <template #trigger>
              <span>
                <NButton
                  size="small"
                  type="warning"
                  ghost
                  :disabled="!motorSql || !encendido || ocupadaBd"
                  @click="abrirRestaurar(null)"
                >
                  <template #icon
                    ><NIcon><ArrowUndo /></NIcon
                  ></template>
                  {{ t.restaurar }}
                </NButton>
              </span>
            </template>
            {{
              !motorSql
                ? t.soloSql
                : !encendido
                  ? t.encenderPrimero(nombre(activo))
                  : t.enCursoAyuda
            }}
          </NTooltip>
          <NTooltip :disabled="!!motorSql && encendido && !ocupadaBd">
            <template #trigger>
              <span>
                <NButton
                  size="small"
                  type="success"
                  ghost
                  :disabled="!motorSql || !encendido || ocupadaBd"
                  @click="dlgImportar = true"
                >
                  <template #icon
                    ><NIcon><Enter /></NIcon
                  ></template>
                  {{ t.importar }}
                </NButton>
              </span>
            </template>
            {{
              !motorSql
                ? t.soloSql
                : !encendido
                  ? t.encenderPrimero(nombre(activo))
                  : t.enCursoAyuda
            }}
          </NTooltip>
          <NTooltip :disabled="!!motorSql && encendido">
            <template #trigger>
              <span>
                <NButton
                  size="small"
                  type="info"
                  ghost
                  :disabled="!motorSql || !encendido"
                  @click="dlgLentas = true"
                >
                  <template #icon
                    ><NIcon><Speedometer /></NIcon
                  ></template>
                  {{ textos.consultasLentas.boton }}
                </NButton>
              </span>
            </template>
            {{ !motorSql ? t.soloSql : t.encenderPrimero(nombre(activo)) }}
          </NTooltip>
          <NTooltip :disabled="!!motorSql && encendido">
            <template #trigger>
              <span>
                <NButton
                  size="small"
                  type="info"
                  ghost
                  :disabled="!motorSql || !encendido"
                  data-testid="bd-registro-sql"
                  @click="dlgRegistro = true"
                >
                  <template #icon
                    ><NIcon><Reader /></NIcon
                  ></template>
                  {{ textos.registroSql.boton }}
                </NButton>
              </span>
            </template>
            {{ !motorSql ? t.soloSql : t.encenderPrimero(nombre(activo)) }}
          </NTooltip>
        </div>
      </div>

      <!-- Operación en curso o terminada cuyo diálogo ya no está abierto -->
      <section v-if="operacionSuelta && bd.operacion" class="operacion" aria-live="polite">
        <div class="operacion-cabeza">
          <p v-if="bd.enCurso" class="corriendo">
            <NSpin :size="16" />
            <span>{{ textoCorriendo }}</span>
          </p>
          <NButton
            v-if="!bd.enCurso"
            size="tiny"
            quaternary
            class="descartar"
            @click="bd.descartarOperacion()"
          >
            {{ t.progreso.descartar }}
          </NButton>
        </div>
        <PanelProgreso :lineas="bd.lineas" :limite="LIMITE_LINEAS" :alto="180" />
        <ResultadoOperacion v-if="!bd.enCurso" :operacion="bd.operacion" />
      </section>

      <!-- Motor apagado, encendiéndose o con error -->
      <div v-if="!encendido" class="apagado">
        <span class="apagado-icono"
          ><NIcon :size="22"><Power /></NIcon
        ></span>
        <div class="apagado-texto">
          <strong>
            {{
              servicio?.estado === 'iniciando'
                ? t.apagado.iniciando(nombre(activo))
                : servicio?.estado === 'error'
                  ? t.apagado.error(nombre(activo))
                  : t.apagado.titulo(nombre(activo))
            }}
          </strong>
          <span v-if="servicio?.estado === 'error' && servicio.mensaje" class="apagado-mensaje">
            {{ servicio.mensaje }}
          </span>
          <span v-else>{{ t.apagado.texto(nombre(activo)) }}</span>
        </div>
        <div class="apagado-botones">
          <NButton
            size="small"
            type="primary"
            ghost
            :loading="ocupado('encender') || servicio?.estado === 'iniciando'"
            :disabled="servicio?.estado === 'iniciando'"
            @click="encender"
          >
            <template #icon
              ><NIcon><Power /></NIcon
            ></template>
            {{ t.apagado.encender(nombre(activo)) }}
          </NButton>
          <NButton size="small" type="info" ghost @click="irAServicios">
            {{ t.apagado.verServicios }}
          </NButton>
        </div>
      </div>

      <!-- Lista de bases -->
      <section
        v-else
        class="tabla-bloque wc-tarjeta-tema wc-tarjeta-tema--fija"
        :aria-busy="cargandoBases"
      >
        <header class="tabla-cabeza">
          <!-- Con error no se dice «Cargando…»: el aviso de abajo explica qué pasa. -->
          <span class="total">{{
            bases ? t.total(bases.length) : errorBases ? '' : t.cargando
          }}</span>
          <NTooltip>
            <template #trigger>
              <NButton
                class="wc-boton-herramienta"
                size="tiny"
                quaternary
                circle
                :aria-label="t.recargar"
                :loading="cargandoBases"
                @click="cargarBases"
              >
                <template #icon
                  ><NIcon><Refresh /></NIcon
                ></template>
              </NButton>
            </template>
            {{ t.recargar }}
          </NTooltip>
        </header>

        <!-- Con qué gestor se abren las bases y, si falta algo, la acción que lo desbloquea. -->
        <div class="franja-gestor" data-testid="franja-gestor" :data-estado="vistaGestor.estado">
          <p>{{ textoGestor }}</p>
          <NButton
            v-if="vistaGestor.principal && vistaGestor.principal !== 'abrir'"
            size="small"
            type="primary"
            ghost
            :loading="ocupado('encender-php') || ocupado('encender')"
            data-testid="desbloquear-gestor"
            @click="desbloquearGestor(vistaGestor.principal)"
          >
            {{ etiquetaGestor(vistaGestor.principal) }}
          </NButton>
        </div>

        <!-- Errores con ayuda (15 dic): reintentar primero y, si no basta, Zen-Pas con la pregunta. -->
        <ErrorConAyuda
          v-if="errorBases"
          :titulo="t.errorLista"
          :mensaje="errorBases"
          :herramienta="textos.nav.basesDeDatos"
          reintentar
          @reintentar="cargarBases"
        />
        <NSkeleton v-else-if="!bases" text :repeat="3" />
        <EstadoVacio
          v-else-if="!bases.length"
          pequena
          :icono="Layers"
          :titulo="textos.estadosVacios.basesSinBases.titulo"
          :texto="textos.estadosVacios.basesSinBases.texto"
        >
          <NButton type="primary" size="small" @click="dlgNueva = true">
            <template #icon
              ><NIcon><Add /></NIcon
            ></template>
            {{ textos.estadosVacios.basesSinBases.accion }}
          </NButton>
        </EstadoVacio>
        <table v-else class="wc-tabla tabla">
          <thead>
            <tr>
              <th scope="col">{{ t.columnas.nombre }}</th>
              <th scope="col" :title="tb.ayudaColumna">{{ tb.columnaProyecto }}</th>
              <th scope="col" class="num">{{ t.columnas.tamano }}</th>
              <th scope="col" class="acc">
                <span class="oculto">{{ t.columnas.acciones }}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="b in bases"
              :key="b.nombre"
              :data-foco="activo ? focoBase(activo, b.nombre) : undefined"
            >
              <td class="nombre">{{ b.nombre }}</td>
              <td data-testid="base-proyecto">
                <div v-if="proyectosDeBase(b.nombre).length" class="proyectos">
                  <NButton
                    v-for="p in proyectosDeBase(b.nombre)"
                    :key="p.id"
                    text
                    type="primary"
                    size="small"
                    :aria-label="tb.irAlProyecto(p.nombre)"
                    :title="tb.irAlProyecto(p.nombre)"
                    @click="router.push(destinoSitio(p.id))"
                  >
                    {{ p.nombre }}
                  </NButton>
                </div>
                <NTag v-else size="small" :bordered="false">{{ tb.sinProyecto }}</NTag>
              </td>
              <td class="num">{{ formatearTamano(b.tamanoBytes) }}</td>
              <td class="acc">
                <div class="acciones">
                  <!-- Dos acciones con texto a la vista y el resto en «…», con su icono y su nombre. -->
                  <NButton
                    v-if="vistaGestor.estado === 'listo'"
                    type="primary"
                    size="small"
                    ghost
                    :aria-label="t.acciones.de(t.acciones.adminer, b.nombre)"
                    :loading="ocupado('adminer')"
                    @click="abrirAdminer(b.nombre)"
                  >
                    <template #icon
                      ><NIcon><OpenOutline /></NIcon
                    ></template>
                    {{ textos.acciones.abrir }}
                  </NButton>
                  <NTooltip v-if="motorSql" :disabled="!ocupadaBd">
                    <template #trigger>
                      <span>
                        <NButton
                          type="success"
                          size="small"
                          ghost
                          :aria-label="t.acciones.de(t.acciones.respaldar, b.nombre)"
                          :disabled="ocupadaBd"
                          @click="abrirRespaldar(b.nombre)"
                        >
                          <template #icon
                            ><NIcon><CloudDownload /></NIcon
                          ></template>
                          {{ t.acciones.respaldar }}
                        </NButton>
                      </span>
                    </template>
                    {{ t.enCursoAyuda }}
                  </NTooltip>
                  <MenuDesplegable
                    alinear-fin
                    trigger="click"
                    :options="opcionesFila()"
                    @select="(k: string | number) => accionFila(String(k), b.nombre)"
                  >
                    <NButton
                      class="wc-boton-herramienta"
                      size="small"
                      quaternary
                      circle
                      :aria-label="t.acciones.de(textos.acciones.masAcciones, b.nombre)"
                      :title="textos.acciones.masAcciones"
                    >
                      <template #icon
                        ><NIcon><EllipsisHorizontal /></NIcon
                      ></template>
                    </NButton>
                  </MenuDesplegable>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <!-- Herramientas para ver sus datos (1.0.1): Explorador, phpMyAdmin, Adminer, pgAdmin, DBeaver. -->
      <section
        v-if="tarjetasDatos.length"
        class="bloque-datos"
        aria-labelledby="bd-herramientas-datos"
      >
        <h2 id="bd-herramientas-datos" class="wc-etiqueta-seccion">{{ td.bloqueTitulo }}</h2>
        <p class="intro-datos">{{ td.bloqueIntro }}</p>
        <div class="rejilla-datos">
          <TarjetaDatos
            v-for="c in tarjetasDatos"
            :key="c.id"
            :logo="c.logo"
            :nombre="c.nombre"
            :descripcion="c.descripcion"
            :motores="c.motores"
            :accion-tipo="c.accionTipo"
            :accion-etiqueta="c.accionEtiqueta"
            :accion-ocupado-etiqueta="c.accionOcupadoEtiqueta"
            :aviso="c.aviso"
            :ocupado="c.ocupado"
            :servicio="c.servicio"
            :version="c.version"
            @accion="accionTarjeta(c.id)"
          />
        </div>
      </section>

      <!-- Q10: algo que casi nunca hace falta va plegado, con su resumen de una línea. -->
      <SeccionPlegable
        v-if="basesConInstantaneas.length"
        :titulo="textos.instantaneas.basesBorradas"
        :resumen="textos.instantaneas.basesBorradasAyuda"
        testid="bd-huerfanas-plegable"
        class="bloque-plegable"
      >
        <div class="acciones huerfanas">
          <NButton
            v-for="n in basesConInstantaneas"
            :key="n"
            type="primary"
            size="small"
            ghost
            :disabled="ocupadaBd"
            @click="abrirInstantaneas(n)"
          >
            <template #icon
              ><NIcon><Camera /></NIcon
            ></template>
            {{ n }}
          </NButton>
        </div>
      </SeccionPlegable>

      <SeccionPgvector v-if="activo === 'postgresql'" />
    </div>

    <!-- Diálogos -->
    <DialogoNuevaBase v-if="activo" v-model:show="dlgNueva" :motor="activo" @creada="cargarBases" />
    <DialogoRestaurar
      v-if="motorSql"
      v-model:show="dlgRestaurar"
      :motor="motorSql"
      :base-fija="baseFija"
    />
    <DialogoImportar v-if="motorSql" v-model:show="dlgImportar" :motor="motorSql" />
    <DialogoRespaldar
      v-if="motorSql"
      v-model:show="dlgRespaldar"
      :motor="motorSql"
      :base="baseElegida"
    />
    <PanelInstantaneas
      v-if="motorSql"
      v-model:show="dlgInstantaneas"
      :objetivo="bd.objetivo(motorSql) as ObjetivoSqlIpc"
      :base="baseElegida"
      @cambio="
        cargarBases();
        void cargarInstantaneasHuerfanas();
      "
    />
    <DialogoConexion v-if="activo" v-model:show="dlgConexion" :motor="activo" :base="baseElegida" />
    <DialogoConsultasLentas
      v-if="motorSql"
      v-model:show="dlgLentas"
      :motor="motorSql"
      :objetivo="bd.objetivo(motorSql) as ObjetivoSqlIpc"
      :nombre="nombre(motorSql)"
    />
    <DialogoRegistroSql
      v-if="motorSql"
      v-model:show="dlgRegistro"
      :motor="motorSql"
      :objetivo="bd.objetivo(motorSql) as ObjetivoSqlIpc"
      :nombre="nombre(motorSql)"
    />
    <DialogoEsquema
      v-if="motorSql"
      v-model:show="dlgEsquema"
      :motor="motorSql"
      :objetivo="bd.objetivo(motorSql) as ObjetivoSqlIpc"
      :base="baseElegida"
      :tabla-inicial="tablaEsquema"
      :desde-diagrama="esquemaDesdeDiagrama"
      @volver-al-diagrama="volverAlDiagrama"
    />
    <DialogoExplorador
      v-if="motorSql"
      v-model:show="dlgExplorador"
      :motor="motorSql"
      :objetivo="bd.objetivo(motorSql) as ObjetivoSqlIpc"
      :base="baseElegida"
      :nombre="nombre(motorSql)"
    />
    <DialogoPgAdmin
      v-if="activo === 'postgresql'"
      v-model:show="dlgPgAdmin"
      :motor="bd.objetivo('postgresql') as ObjetivoSqlIpc"
      :modo="modoPgAdmin"
      :version="pgAdmin?.version ?? null"
      @reparado="cargarPgAdmin"
    />
    <DialogoDiagrama
      v-if="motorSql"
      v-model:show="dlgDiagrama"
      :motor="motorSql"
      :objetivo="bd.objetivo(motorSql) as ObjetivoSqlIpc"
      :base="baseElegida"
      :reanudar="reanudarDiagrama"
      @ver-en-esquema="verEnEsquema"
    />

    <NModal
      v-model:show="dlgBorrar"
      preset="card"
      :title="t.dialogoBorrar.titulo(aBorrar)"
      size="small"
      :bordered="false"
      :style="{ width: '440px', maxWidth: 'calc(100vw - 32px)' }"
      :mask-closable="!ocupado('borrar')"
      :closable="!ocupado('borrar')"
    >
      <p class="advertencia">
        <NIcon :size="18"><Warning /></NIcon>
        <span>{{ t.dialogoBorrar.texto(aBorrar, activo ? nombre(activo) : '') }}</span>
      </p>
      <NForm :show-feedback="false" @submit.prevent="borrar">
        <NFormItem :label="t.dialogoBorrar.pedir(aBorrar)">
          <NInput
            v-model:value="escritoBorrar"
            :placeholder="aBorrar"
            :input-props="{ spellcheck: false, autocomplete: 'off' }"
            class="mono"
            autofocus
          />
        </NFormItem>
      </NForm>
      <template #action>
        <div class="acciones-dialogo">
          <NButton ghost size="small" :disabled="ocupado('borrar')" @click="dlgBorrar = false">
            {{ textos.acciones.cancelar }}
          </NButton>
          <NButton
            size="small"
            type="error"
            :disabled="!confirmacionValida(aBorrar, escritoBorrar)"
            :loading="ocupado('borrar')"
            @click="borrar"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
            {{ t.dialogoBorrar.boton }}
          </NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.vacio {
  padding: 40px 0 var(--wc-esp-8);
  border: 1px dashed color-mix(in srgb, var(--wc-borde-control) 70%, transparent);
  border-radius: 12px;
}
.esqueleto {
  margin-top: var(--wc-esp-3);
  border-radius: 12px;
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
  margin-bottom: var(--wc-esp-4);
}
.pestanas {
  width: auto;
  min-width: 280px;
  max-width: 520px;
}
.pestana {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  /* Aire a los lados: el logo de una pestaña no se pega al punto de estado de la anterior. */
  padding: 0 var(--wc-esp-2);
}
.principales {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.operacion {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-4);
  padding: 14px;
  border-radius: 12px;
  border: 1px solid rgba(var(--acento-rgb), 0.3);
  background: rgba(var(--acento-rgb), 0.05);
}
.operacion-cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 22px;
}
.descartar {
  margin-left: auto;
}
.corriendo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
  font-weight: 600;
}
.apagado {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  padding: 20px;
  border-radius: 12px;
  border: 1px dashed color-mix(in srgb, var(--wc-borde-control) 70%, transparent);
}
.apagado-icono {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(var(--wc-tinte-rgb), 0.1);
  flex: none;
}
.apagado-texto {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 220px;
  font-size: 13px;
}
.apagado-texto strong {
  font-size: 14.5px;
}
.apagado-texto span {
  opacity: 0.7;
}
.apagado-mensaje {
  color: var(--texto-error);
  opacity: 1 !important;
  white-space: pre-wrap;
}
.apagado-botones {
  display: flex;
  gap: 6px;
}
/* Las instantáneas huérfanas van tras la tabla de bases o el aviso de motor apagado: nunca pegadas. */
.bloque-datos {
  margin-top: var(--wc-esp-6);
}
.intro-datos {
  margin: var(--wc-esp-1) 0 var(--wc-esp-3);
  font-size: 13px;
  color: var(--wc-texto-secundario);
}
.rejilla-datos {
  display: grid;
  /* Bloques de 4 en una fila (evita que una 4.ª tarjeta quede suelta); baja a 2 y a 1 al estrechar. */
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--wc-esp-3);
}
@media (max-width: 1080px) {
  .rejilla-datos {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 600px) {
  .rejilla-datos {
    grid-template-columns: 1fr;
  }
}
.bloque-plegable {
  margin-top: var(--wc-esp-4);
}
.huerfanas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.tabla-bloque {
  padding: var(--wc-esp-2) var(--wc-esp-4) var(--wc-esp-3);
}
.tabla-cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 0;
}
.total {
  font-size: 12px;
  font-weight: 600;
  color: var(--wc-etiqueta-seccion);
}
.tabla {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}
.tabla th {
  padding: var(--wc-esp-2) 6px;
  text-align: left;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
  color: var(--wc-etiqueta-seccion);
}
.tabla td {
  padding: 6px;
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.12);
}
.tabla tbody tr:last-child td {
  border-bottom: none;
}
.tabla tbody tr:hover td {
  background: rgba(var(--wc-tinte-rgb), 0.05);
}
.nombre {
  font-family: var(--fuente-mono);
  font-size: 13px;
  word-break: break-all;
}
.proyectos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-2);
}
.num {
  text-align: center;
  font-family: var(--fuente-mono);
  font-size: 12.5px;
  white-space: nowrap;
  width: 110px;
}
/* La cabecera lleva la letra de las demás columnas; la monoespaciada es para las cifras. */
th.num {
  font-family: inherit;
  font-size: var(--wc-texto-xs);
}
.acc {
  width: 1%;
  white-space: nowrap;
}
.acciones {
  display: flex;
  justify-content: flex-end;
  gap: 2px;
}
.peligro:not(:disabled) :deep(.n-icon) {
  color: var(--texto-error);
}
.oculto {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
.sin-bases {
  margin: var(--wc-esp-2) 0;
  font-size: 13px;
  opacity: 0.75;
}
/* Franja del gestor: texto a la izquierda y la acción que desbloquea a la derecha (P2). */
.franja-gestor {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-ritmo-par) var(--wc-ritmo-grupo);
  margin-bottom: var(--wc-ritmo-grupo);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.franja-gestor p {
  flex: 1 1 280px;
  margin: 0;
}
.advertencia {
  display: flex;
  gap: var(--wc-esp-2);
  margin: 0 0 14px;
  font-size: 13px;
}
.advertencia .n-icon {
  color: var(--texto-error);
  flex: none;
}
.mono :deep(input) {
  font-family: var(--fuente-mono);
}
.acciones-dialogo {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>

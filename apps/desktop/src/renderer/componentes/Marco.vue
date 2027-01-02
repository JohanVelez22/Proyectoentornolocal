<script setup lang="ts">
import logo from '../assets/logo.png';
import {
  Albums as IconoProyectos,
  Bug as IconoDepuracion,
  Chatbubbles as IconoAgentes,
  ChevronBack as IconoAtras,
  ChevronForward as IconoAdelante,
  ContractOutline as IconoContraer,
  ExpandOutline as IconoExpandir,
  CodeSlash as IconoPhp,
  Construct as IconoHerramientas,
  Cube as IconoContenedores,
  DocumentText as IconoRegistros,
  Globe as IconoDominios,
  HelpCircleOutline as IconoAyuda,
  Home as IconoInicio,
  Mail as IconoCorreo,
  Medkit as IconoDoctor,
  ShieldCheckmark as IconoConfianza,
  PaperPlaneOutline as IconoTelegram,
  Server as IconoBases,
  Settings as IconoAjustes,
  Sparkles as IconoIa,
  Search as IconoBuscar,
  SwapHorizontal as IconoTuneles,
  Toggle as IconoServicios,
} from '@vicons/ionicons5';
import {
  NEllipsis,
  NIcon,
  NLayout,
  NLayoutContent,
  NLayoutHeader,
  NLayoutSider,
  NMenu,
  NTooltip,
  useDialog,
  useMessage,
  useNotification,
  type MenuOption,
} from 'naive-ui';
import type { Aviso } from '../../shared/api';
import { computed, h, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue';
import { useBloqueoTelegram } from '../composables/useBloqueoTelegram';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { argsDeAviso, useVersiones } from '../stores/versiones';
import { destinoAyuda } from '../utilidades/ayudaContextual';
import {
  atajoEnCampo,
  estadoHistorial,
  pasoDeBotonRaton,
  pasoDeTecla,
  type PasoHistorial,
} from '../utilidades/historial';
import { debeVolverArriba, destinoServicio, destinoVersion, rutaConFoco } from '../utilidades/foco';
import { recordarOrigen } from '../composables/origenNavegacion';
import BarraVolver from './BarraVolver.vue';
import { solicitudes } from '../composables/solicitudes';
import AsistenteInicio from './AsistenteInicio.vue';
import AsistentePrimerosPasos from './AsistentePrimerosPasos.vue';
import DialogoPrepararIa from './DialogoPrepararIa.vue';
import BotonDisco from './BotonDisco.vue';
import BotonIcono from './BotonIcono.vue';
import BotonPlegarMenu from './BotonPlegarMenu.vue';
import BotonMemoria from './BotonMemoria.vue';
import CampanaAvisos from './CampanaAvisos.vue';
import ConfirmacionMcp from './ConfirmacionMcp.vue';
import DialogoPermiso from './DialogoPermiso.vue';
import AvisosAgenda from './AvisosAgenda.vue';
import DialogoActualizacion from './DialogoActualizacion.vue';
import DialogoSalida from './DialogoSalida.vue';
import DialogoReportar from './comun/DialogoReportar.vue';
import PanelAvisos from './PanelAvisos.vue';
import Lobo from './Lobo.vue';
import PaletaComandos from './PaletaComandos.vue';
import SelectorTema from './SelectorTema.vue';
import SoltarArchivos from './SoltarArchivos.vue';
import { idioma, textos } from '../i18n';
import { gruposVisibles } from '../navegacion';
import { usePreferencias } from '../stores/preferencias';
import { useSitios } from '../stores/sitios';
import { useLobo } from '../stores/lobo';
import type { SeccionNav } from '../router';
import { detenerEntorno, iniciarEntorno } from '../stores/entorno';
import { resumenPastilla } from '../utilidades/pastilla';
import { herramientaDeAviso } from '../utilidades/destinoAviso';
import { ofrecerAlAbrir } from '../utilidades/primerArranqueIa';
import { propsTeclado, type PropsEntradaMenu } from '../utilidades/menuTeclado';
import {
  ANCHO_MENU,
  ANCHO_MENU_PLEGADO,
  ATAJO_PLEGAR_MENU,
  ICONO_MENU,
  SANGRIA_MENU,
  esAtajoPlegarMenu,
} from '../utilidades/menuLateral';
import { precargarVista } from '../utilidades/precargaVistas';
import { useAvisos } from '../stores/avisos';
import { useTelegram } from '../stores/telegram';
import { useMetricas, INTERVALO_PUERTOS_MS } from '../stores/metricas';
import { useProblemas } from '../stores/problemas';
import { useServicios } from '../stores/servicios';
import { useTuneles } from '../stores/tuneles';
import { sinAvisosRepetidos } from '../utilidades/notificacionesUnicas';
import { registrarMensajeInstalacion } from '../utilidades/avisoInstalacion';

const route = useRoute();
const router = useRouter();
const versiones = useVersiones();
const servicios = useServicios();
const lobo = useLobo();
const tuneles = useTuneles();
const { ejecutar } = useAccion();
const notification = useNotification();
const mensaje = useMessage();
// El mismo error que llega por dos caminos casi a la vez se muestra una sola vez.
sinAvisosRepetidos(notification);
sinAvisosRepetidos(mensaje);
// Los stores y composables que instalan desde el catálogo avisan por este mensaje (singleton).
registrarMensajeInstalacion(mensaje);
const dialog = useDialog();

const avisos = useAvisos();
const telegram = useTelegram();
useBloqueoTelegram();
const problemas = useProblemas();
const metricas = useMetricas();
const panelAvisos = ref(false);
/** Ventana estrecha (p. ej. escala de Windows alta): el menú lateral empieza plegado. */
const ANCHO_PLEGAR = 900;
const contraido = ref(typeof window !== 'undefined' && window.innerWidth < ANCHO_PLEGAR);
/** El ratón está sobre el menú: se deja ver el botón que lo pliega. */
const sobreMenu = ref(false);
function alternarMenu(): void {
  contraido.value = !contraido.value;
}
const falloArranque = ref(false);

const preferencias = usePreferencias();
const sitios = useSitios();

/** Buscador general (G2d): compacto y contraíble a solo la lupa; se recuerda en este equipo. */
const CLAVE_BUSCADOR = 'wolfcore.buscadorContraido';
function leerBuscadorContraido(): boolean {
  try {
    return window.localStorage.getItem(CLAVE_BUSCADOR) === '1';
  } catch {
    return false;
  }
}
const buscadorContraido = ref(leerBuscadorContraido());
function alternarBuscador(): void {
  buscadorContraido.value = !buscadorContraido.value;
  try {
    window.localStorage.setItem(CLAVE_BUSCADOR, buscadorContraido.value ? '1' : '0');
  } catch {
    // sin almacenamiento: el estado vale solo para esta sesión
  }
}

/**
 * Icono de una entrada del menú. El dibujo es el mismo plegado y desplegado (no se mueve). Con el
 * menú plegado, una zona que cubre el carril entero muestra un globo con el nombre de la pantalla;
 * desplegado no hay globo: el nombre ya está escrito.
 */
const icono = (c: Component, clave: SeccionNav) => () => [
  h(NIcon, null, { default: () => h(c) }),
  h(
    NTooltip,
    { placement: 'right', disabled: !contraido.value },
    {
      trigger: () => h('span', { class: 'zona-globo', 'aria-hidden': 'true' }),
      default: () => textos.nav[clave],
    },
  ),
];
const ICONOS: Record<SeccionNav, Component> = {
  inicio: IconoInicio,
  proyectos: IconoProyectos,
  agentes: IconoAgentes,
  servicios: IconoServicios,
  php: IconoPhp,
  basesDeDatos: IconoBases,
  correo: IconoCorreo,
  ia: IconoIa,
  tuneles: IconoTuneles,
  dominios: IconoDominios,
  telegram: IconoTelegram,
  contenedores: IconoContenedores,
  herramientas: IconoHerramientas,
  depuracion: IconoDepuracion,
  doctor: IconoDoctor,
  confianza: IconoConfianza,
  registros: IconoRegistros,
  ajustes: IconoAjustes,
  ayuda: IconoAyuda,
};
const item = (k: SeccionNav): MenuOption => ({
  key: k,
  // El recorrido de bienvenida resalta la entrada por el atributo data-nav de su texto.
  // Si el nombre no cabe (alemán, ruso) lleva puntos suspensivos y un globo con el nombre entero.
  label: () =>
    h(
      NEllipsis,
      { tooltip: { placement: 'right' } },
      { default: () => h('span', { 'data-nav': k }, textos.nav[k]) },
    ),
  icon: icono(ICONOS[k], k),
});
/** Barra lateral agrupada (se rearma al cambiar de idioma). */
const opciones = computed<MenuOption[]>(() =>
  gruposVisibles(preferencias.modulosVisibles).map((g) => ({
    type: 'group' as const,
    key: `grupo-${g.grupo}`,
    label: () => h('span', { class: 'grupo-texto' }, textos.navGrupos[g.grupo]),
    children: g.secciones.map(item),
  })),
);
/**
 * Ajustes y Ayuda (Ayuda justo debajo, G1d) van fijas al pie del lateral: con el menú largo y la
 * ventana a 1280×800 quedaban bajo el pliegue sin ninguna pista (F44). El resto se desplaza.
 */
const opcionesPie = computed<MenuOption[]>(() => [item('ajustes'), item('ayuda')]);

const seccion = computed<SeccionNav>(() => route.meta.seccion ?? 'inicio');
const titulo = computed(() => textos.nav[seccion.value]);

const pastilla = computed(() =>
  resumenPastilla({
    cargado: servicios.cargado,
    fallo: falloArranque.value,
    // La misma cuenta que Servicios e Inicio (`servicios.resumen`, sobre los servicios visibles).
    encendidos: servicios.resumen.encendidos,
    tuneles: tuneles.activos.length,
    // Con los procesos de proyecto: uno en error también pone la pastilla en alerta.
    hayError: servicios.resumen.conErrorVigilados > 0,
    conError: servicios.resumen.conErrorVigilados,
    errores: servicios.vigilados
      .filter((s) => s.estado === 'error')
      .map((s) => ({ id: s.id, nombre: s.nombre, mensaje: s.mensaje })),
    // La misma cuenta que la campana y el bloque «Problemas detectados» de Inicio.
    problemas: problemas.total,
  }),
);

/** Con un servicio en error, la pastilla lleva a su tarjeta (con foco); si no, a Servicios. */
function abrirPastilla(): void {
  const id = pastilla.value.destinoId;
  if (id) void router.push(destinoServicio(id));
  else navegar('servicios');
}

/**
 * Cada entrada lleva su nombre (plegado, el menú solo muestra iconos), recibe el foco con Tab y se
 * recorre con las flechas (F42).
 */
function propsEntrada(o: MenuOption): PropsEntradaMenu {
  const clave = typeof o.key === 'string' ? o.key : '';
  if (!(clave in ICONOS)) return {};
  // Al pasar el ratón o enfocar la entrada se adelanta la carga de su pantalla (Q12).
  const precargar = (): void => precargarVista(router, clave);
  return {
    ...propsTeclado(textos.nav[clave as SeccionNav]),
    onMouseenter: precargar,
    onFocus: precargar,
  } as unknown as PropsEntradaMenu;
}

function navegar(clave: string): void {
  void router.push({ name: clave });
}

// ---------------------------------------------------------------- Atrás y adelante (G1)
const puedeAtras = ref(false);
const puedeAdelante = ref(false);
/** Lee `history.state` (el de vue-router): hay a dónde ir si guarda la ruta anterior o la siguiente. */
function actualizarHistorial(): void {
  const e = estadoHistorial(window.history.state);
  puedeAtras.value = e.atras;
  puedeAdelante.value = e.adelante;
}
function irEnHistorial(paso: PasoHistorial): void {
  if (paso === 'atras' && puedeAtras.value) router.back();
  if (paso === 'adelante' && puedeAdelante.value) router.forward();
}
function alTeclaHistorial(e: KeyboardEvent): void {
  const paso = pasoDeTecla(e);
  if (paso && !e.defaultPrevented && !atajoEnCampo(e.target as HTMLElement)) {
    e.preventDefault();
    irEnHistorial(paso);
    return;
  }
  // Ctrl+B pliega o despliega el menú lateral (fuera de campos, editores y terminales).
  if (esAtajoPlegarMenu(e) && !e.defaultPrevented && !atajoEnCampo(e.target as HTMLElement)) {
    e.preventDefault();
    alternarMenu();
    return;
  }
  // F1: ayuda de esta pantalla (en el manual).
  if (e.key === 'F1' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault();
    abrirAyuda();
  }
  // F10: asistente Zen-Pas. Lo trae de vuelta si estaba oculto o cerrado; si está abierto, lo cierra.
  if (e.key === 'F10' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault();
    if (lobo.oculto || !lobo.abierto) lobo.mostrar();
    else lobo.abierto = false;
  }
}
function alBotonRaton(e: MouseEvent): void {
  const paso = pasoDeBotonRaton(e.button);
  if (!paso) return;
  e.preventDefault();
  irEnHistorial(paso);
}
/** Ayuda de la pantalla en la que se está: su capítulo del manual. */
function abrirAyuda(): void {
  if (route.name === 'ayuda') return;
  void router.push(destinoAyuda(String(route.name ?? 'inicio')));
}
// Cambiar de pantalla cierra los diálogos abiertos (se montan fuera de la vista): ninguno queda
// tapando otra pantalla.
const bajaRuta = router.afterEach((to, from) => {
  actualizarHistorial();
  recordarOrigen(from, to);
  if (to.path !== from.path) dialog.destroyAll();
  if (debeVolverArriba(to, from)) {
    // Con otra pantalla se espera a que salga la vista vieja (ver `alSalirVista`); con la misma
    // vista (otra pestaña con ruta propia) no hay salida: se sube ya.
    if (to.name === from.name) volverArriba();
    else subirAlSalir = true;
  }
});

const contenido = ref<{ scrollTo: (opciones: ScrollToOptions) => void } | null>(null);
let subirAlSalir = false;
/** El área con scroll de las pantallas vuelve arriba (no es la página: es un contenedor propio). */
function volverArriba(): void {
  contenido.value?.scrollTo({ top: 0, left: 0 });
}
/** La vista vieja ya salió: la nueva empieza arriba (y su foco, si lo pide, desplaza después). */
function alSalirVista(): void {
  if (!subirAlSalir) return;
  subirAlSalir = false;
  volverArriba();
}

/** Lleva a la pantalla de la acción de un aviso (si su ruta existe en la aplicación). */
function abrirAviso(a: Aviso): void {
  panelAvisos.value = false;
  // Un aviso que lleva a una herramienta (la salud de un disco): se abre esa herramienta.
  const herramienta = herramientaDeAviso(a);
  if (herramienta) {
    solicitudes.herramienta = herramienta;
    void router.push({ name: 'herramientas' });
    return;
  }
  const ruta = a.accion?.ruta;
  // Novedades de un repositorio (commits del remoto o actividad de GitHub): además de llevar a
  // la tarjeta del proyecto, se abre su panel del repositorio en «Novedades».
  const sitio = /^sitio:(.{1,128})$/.exec(a.accion?.foco ?? '')?.[1];
  if ((a.codigo === 'git.cambios_remotos' || a.codigo === 'git.novedades_github') && sitio) {
    solicitudes.verNovedades = sitio;
  }
  // Versión nueva: Servicios → Versiones del servicio y, si el aviso lo ofrece, el diálogo de
  // actualización (que es el único que actualiza).
  if (ruta === 'servicios.versiones') {
    const args = argsDeAviso(a.accion?.args);
    if (!args) {
      const foco = a.accion?.foco;
      void router.push(foco ? rutaConFoco(ruta, foco) : { name: ruta });
      return;
    }
    // La pestaña se desplaza hasta la tarjeta de la versión nueva y la resalta (D41).
    void router
      .push(destinoVersion(args.servicio, args.version))
      .then(() => versiones.abrirDesdeAviso(args))
      .catch(() => undefined);
    return;
  }
  if (!ruta || !router.hasRoute(ruta)) return;
  const foco = a.accion?.foco;
  void router.push(foco ? rutaConFoco(ruta, foco) : { name: ruta });
}

// Primer uso, con el entorno ya leído. Primero el asistente de primeros pasos (prepara el
// entorno y al final ofrece el recorrido): solo si no se vio y no hay nada en uso (versiones
// instaladas ni sitios). Quien ya usaba la app no lo ve solo: queda marcado como visto (migración)
// y, como antes, ve el recorrido si no lo vio y no tiene proyectos.
let asistenteRevisado = false;
/** Ya se decidió si se abre algún asistente de primer uso (para ofrecer después el de IA). */
const primerUsoDecidido = ref(false);
watch(
  () => [preferencias.cargado, servicios.cargado] as const,
  async ([prefs, entorno]) => {
    if (asistenteRevisado || !prefs || !entorno) return;
    asistenteRevisado = true;
    try {
      if (!preferencias.asistenteConfigVisto) {
        const enUso = await api()
          .primerosPasos.enUso()
          .catch(() => null);
        if (enUso === false && sitios.lista.length === 0) {
          solicitudes.primerosPasos = true;
          return;
        }
        if (enUso === true) void preferencias.marcarAsistenteConfigVisto().catch(() => undefined);
      }
      if (!preferencias.asistenteVisto && sitios.lista.length === 0) solicitudes.asistente = true;
    } finally {
      primerUsoDecidido.value = true;
    }
  },
  { immediate: true },
);

// «Preparar la IA local» (P6) se ofrece sola una vez, cuando ya no hay otro asistente abierto y
// solo si no hay ningún modelo local: quien ya tiene modelos no la ve (queda marcada como vista).
// Es opcional («Ahora no») y sigue en IA › Local.
let ofertaIaRevisada = false;
watch(
  () =>
    [
      preferencias.cargado,
      servicios.cargado,
      primerUsoDecidido.value,
      solicitudes.primerosPasos || solicitudes.asistente,
    ] as const,
  async ([prefs, entorno, decidido, otro]) => {
    if (ofertaIaRevisada || !prefs || !entorno || !decidido) return;
    if (preferencias.asistenteIaVisto) {
      ofertaIaRevisada = true;
      return;
    }
    if (otro) return;
    ofertaIaRevisada = true;
    const locales = await api()
      .lobo.estado()
      .then((e) => e.locales.length)
      .catch(() => null);
    const que = ofrecerAlAbrir({
      visto: preferencias.asistenteIaVisto,
      otroAsistenteAbierto: solicitudes.primerosPasos || solicitudes.asistente,
      modelosLocales: locales,
    });
    // Segunda pasada del 15 dic: no se abre otra guía encima de quien acaba de cerrar una; Inicio
    // enseña una invitación discreta y la guía sigue en IA › Modelos locales.
    if (que === 'ofrecer') solicitudes.ofertaIa = true;
    else if (que === 'marcar-visto') {
      void preferencias.marcarAsistenteIaVisto().catch(() => undefined);
    }
  },
  { immediate: true },
);

let bajaAviso: (() => void) | null = null;
let bajaCaptura: (() => void) | null = null;
let bajaCapturaOcr: (() => void) | null = null;
let vigilaPuertos: ReturnType<typeof setInterval> | null = null;

/** Al cruzar el umbral se pliega o despliega solo; el usuario puede cambiarlo después. */
let consultaAncho: MediaQueryList | null = null;
function alCambiarAncho(e: MediaQueryListEvent): void {
  contraido.value = e.matches;
}
onMounted(() => {
  actualizarHistorial();
  window.addEventListener('keydown', alTeclaHistorial);
  window.addEventListener('mouseup', alBotonRaton);
  window.addEventListener('popstate', actualizarHistorial);
  consultaAncho = window.matchMedia(`(max-width: ${ANCHO_PLEGAR - 1}px)`);
  consultaAncho.addEventListener('change', alCambiarAncho);
  // Los puertos ocupados cuentan como problema en la pastilla y la campana desde cualquier
  // pantalla, no solo desde Inicio (la misma lectura que usa el bloque de Inicio).
  void metricas.cargarPuertos();
  vigilaPuertos = setInterval(() => {
    if (!document.hidden) void metricas.cargarPuertos();
  }, INTERVALO_PUERTOS_MS);
  // El historial no es imprescindible: si no carga, la campana queda en cero.
  void avisos.cargar().catch(() => undefined);
  avisos.iniciar(abrirAviso);
  telegram.iniciar();
  void ejecutar(
    'arranque',
    async () => {
      await iniciarEntorno();
      return true;
    },
    { tituloError: textos.errores.arranque },
  ).then((ok) => {
    falloArranque.value = !ok;
    if (ok) void mostrarAvisoInicio();
  });
  // Avisos que llegan después (p. ej. un servicio automático que no encendió).
  bajaAviso = api().on('aviso:inicio', () => void mostrarAvisoInicio());
  // Una captura de pantalla pasó al conversor de imágenes (D35): se abre esa herramienta.
  // «Capturar y leer»: la región capturada va a la imagen a texto, que la recoge y la lee.
  bajaCapturaOcr = api().on('captura:imagen-ocr', () => {
    solicitudes.herramienta = 'imagenATexto';
    void router.push({ name: 'herramientas' });
  });
  bajaCaptura = api().on('captura:imagen', () => {
    solicitudes.herramienta = 'imagenes';
    void router.push({ name: 'herramientas' });
  });
});

/** Aviso del arranque (p. ej. la migración de la carpeta de datos): queda hasta que se cierra. */
async function mostrarAvisoInicio(): Promise<void> {
  let aviso: string | null = null;
  try {
    aviso = await api().avisoInicio();
  } catch {
    return; // no es imprescindible: el resto de la interfaz ya funciona
  }
  if (!aviso) return;
  notification.info({ title: textos.avisoInicio.titulo, content: aviso, closable: true });
}
onBeforeUnmount(() => {
  bajaRuta();
  window.removeEventListener('keydown', alTeclaHistorial);
  window.removeEventListener('mouseup', alBotonRaton);
  window.removeEventListener('popstate', actualizarHistorial);
  consultaAncho?.removeEventListener('change', alCambiarAncho);
  bajaAviso?.();
  bajaCaptura?.();
  bajaCapturaOcr?.();
  if (vigilaPuertos) clearInterval(vigilaPuertos);
  avisos.detener();
  telegram.detener();
  detenerEntorno();
});
</script>

<template>
  <NLayout has-sider class="marco">
    <NLayoutSider
      id="menu-lateral"
      bordered
      collapse-mode="width"
      :collapsed-width="ANCHO_MENU_PLEGADO"
      :width="ANCHO_MENU"
      :collapsed="contraido"
      :native-scrollbar="false"
      @mouseenter="sobreMenu = true"
      @mouseleave="sobreMenu = false"
    >
      <!--
        El contenido conserva su ancho plegado y desplegado; el lateral lo recorta. Así los iconos
        no cambian de sitio y el texto no se reacomoda: solo se animan el ancho y la opacidad.
        Por eso NMenu lleva `collapsed` en falso: si no, toma el estado del lateral y cambia la
        sangría y el tamaño de los iconos.
      -->
      <div class="lateral-columna" :class="{ plegado: contraido }" data-menu-lateral>
        <div class="marca">
          <img class="logo" :src="logo" alt="" aria-hidden="true" width="32" height="32" />
          <div class="marca-texto texto-plegable">
            <strong>{{ textos.app.nombre }}</strong>
            <span>{{ textos.app.lema }}</span>
          </div>
        </div>
        <div class="menu-desplazable">
          <NMenu
            :value="seccion"
            :options="opciones"
            :collapsed="false"
            :icon-size="ICONO_MENU"
            :collapsed-icon-size="ICONO_MENU"
            :indent="0"
            :root-indent="SANGRIA_MENU"
            :node-props="propsEntrada"
            @update:value="navegar"
          />
        </div>
        <div class="menu-pie">
          <NMenu
            :value="seccion"
            :options="opcionesPie"
            :collapsed="false"
            :icon-size="ICONO_MENU"
            :collapsed-icon-size="ICONO_MENU"
            :indent="0"
            :root-indent="SANGRIA_MENU"
            :node-props="propsEntrada"
            @update:value="navegar"
          />
        </div>
      </div>
    </NLayoutSider>
    <BotonPlegarMenu
      :plegado="contraido"
      :etiqueta="contraido ? textos.barra.desplegarMenu : textos.barra.plegarMenu"
      :atajo="ATAJO_PLEGAR_MENU"
      :visible="sobreMenu"
      controla="menu-lateral"
      @alternar="alternarMenu"
    />

    <NLayout class="principal">
      <NLayoutHeader class="cabecera">
        <div class="fila-cabecera">
          <div class="titulo-bloque">
            <!-- Historial: atrás y adelante (también Alt+←/→ y los botones laterales del ratón). -->
            <div class="navegacion-historial" role="group" :aria-label="textos.barra.atras">
              <BotonIcono
                :icono="IconoAtras"
                :etiqueta="textos.barra.atras"
                :deshabilitado="!puedeAtras"
                colocacion="right"
                @click="irEnHistorial('atras')"
              />
              <BotonIcono
                :icono="IconoAdelante"
                :etiqueta="textos.barra.adelante"
                :deshabilitado="!puedeAdelante"
                colocacion="right"
                @click="irEnHistorial('adelante')"
              />
            </div>
            <h1>{{ titulo }}</h1>
          </div>
          <!-- Buscador general (Ctrl+K) centrado en la barra; en ventanas estrechas queda como icono. -->
          <div class="cabecera-centro">
            <div class="buscador-grupo" :class="{ contraido: buscadorContraido }">
              <button
                type="button"
                class="buscador"
                :aria-label="textos.barra.paleta"
                :title="textos.barra.paleta"
                @click="solicitudes.paleta = true"
              >
                <NIcon :size="16" aria-hidden="true"><IconoBuscar /></NIcon>
                <span class="buscador-texto">{{ textos.barra.paleta }}</span>
                <kbd>{{ textos.barra.atajoPaleta }}</kbd>
              </button>
              <button
                type="button"
                class="buscador-plegar"
                :aria-label="
                  buscadorContraido ? textos.barra.expandirBuscador : textos.barra.contraerBuscador
                "
                :title="
                  buscadorContraido ? textos.barra.expandirBuscador : textos.barra.contraerBuscador
                "
                :aria-expanded="!buscadorContraido"
                @click="alternarBuscador"
              >
                <!-- Iconos de contraer/expandir, no flechas: «‹» junto a Atrás/Adelante parecía un
                     botón de navegación roto (QA 0.2.2, G-03). -->
                <NIcon :size="14" aria-hidden="true"
                  ><component :is="buscadorContraido ? IconoExpandir : IconoContraer"
                /></NIcon>
              </button>
            </div>
          </div>
          <div class="cabecera-acciones">
            <BotonMemoria />
            <BotonDisco />
            <CampanaAvisos @abrir="panelAvisos = true" />
            <!-- Tema Sistema / Claro / Oscuro (G2b). La Ayuda vive en el pie de la barra lateral (con
                 texto) y en F1: la cabecera ya no repite su icono. -->
            <SelectorTema compacto />
            <!-- Estado del entorno siempre con texto corto; al pulsarla lleva a Servicios. -->
            <button
              type="button"
              class="pastilla"
              :class="{ viva: pastilla.tono === 'viva', alerta: pastilla.tono === 'alerta' }"
              :title="pastilla.title"
              :aria-label="pastilla.title"
              @click="abrirPastilla"
            >
              <span class="pastilla-punto" aria-hidden="true" />
              <span class="pastilla-texto pastilla-largo" role="status">{{ pastilla.largo }}</span>
              <span class="pastilla-texto pastilla-corto" aria-hidden="true">{{
                pastilla.corto
              }}</span>
            </button>
          </div>
        </div>
      </NLayoutHeader>
      <NLayoutContent
        ref="contenido"
        class="contenido"
        :native-scrollbar="false"
        content-class="contenido-interno"
        data-contenido-principal
      >
        <BarraVolver />
        <RouterView v-slot="{ Component: vista }">
          <Transition name="vista" mode="out-in" @after-leave="alSalirVista">
            <!-- Al cambiar de idioma la vista se vuelve a montar: ningún texto queda copiado viejo. -->
            <component :is="vista" :key="`${route.name?.toString()}-${idioma}`" />
          </Transition>
        </RouterView>
      </NLayoutContent>
    </NLayout>
    <!-- Confirmaciones del servidor MCP: una sola instancia para toda la ventana. -->
    <PanelAvisos v-model:visible="panelAvisos" @abrir="abrirAviso" />
    <ConfirmacionMcp />
    <DialogoPermiso />
    <AvisosAgenda />
    <DialogoActualizacion />
    <DialogoReportar />
    <DialogoSalida />
    <PaletaComandos />
    <AsistenteInicio />
    <AsistentePrimerosPasos />
    <DialogoPrepararIa />
    <SoltarArchivos />
    <!-- Lobo (F10): asistente flotante de solo lectura; se vuelve a montar al cambiar de idioma. -->
    <Lobo :key="idioma" />
  </NLayout>
</template>

<style scoped>
.marco {
  height: 100vh;
}
/*
 * Marco flotante (segunda pasada del 15 dic): el menú lateral y la cabecera son dos piezas de
 * cristal con esquinas continuas y un filo de luz, separadas del borde de la ventana; el contenido
 * ocupa todo el alto y pasa por debajo de la cabecera al desplazarse. El desenfoque de la cabecera
 * va en su `::before` (una capa trasera sin texto); el lateral no lo lleva: bajo él solo está el
 * fondo fijo.
 */
.marco > :deep(.n-layout-scroll-container) > .n-layout-sider {
  box-sizing: border-box;
  height: calc(100vh - 2 * var(--wc-marco-margen));
  margin: var(--wc-marco-margen) 0 var(--wc-marco-margen) var(--wc-marco-margen);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-lg);
  box-shadow:
    inset 0 1px 0 var(--wc-cristal-filo),
    var(--wc-cristal-sombra);
  overflow: hidden;
}
/* El filete derecho de Naive sobra: la pieza ya tiene su borde entero. */
.marco :deep(.n-layout-sider__border) {
  display: none;
}
.lateral-columna {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 2 * var(--wc-marco-margen) - 2px);
  overflow: hidden;
}
/* El menú largo se desplaza por dentro con la barra a la vista; Ajustes y Ayuda quedan fijas abajo. */
.menu-desplazable {
  flex: 1 1 auto;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  /*
   * Fina y en el gris discreto del tema (sin la propiedad estándar de ancho, que en Chromium anula la barra
   * de estilos.css y pinta un carril blanco en el tema oscuro).
   */
}
.menu-desplazable::-webkit-scrollbar {
  width: 6px;
}
.menu-pie {
  flex: none;
  padding-block: var(--wc-esp-1);
}
/*
 * Plegar y desplegar: solo cambia el ancho del lateral. El contenido se
 * dispone igual en los dos estados, así cada icono queda a la misma altura y en la misma columna.
 *  - Columna de iconos: centrada en el carril de 56 px (sangría de 19 px + icono de 18 px), también
 *    el logotipo (12 px + 32 px). Los títulos de grupo empiezan en esa misma línea.
 *  - Textos: todos empiezan en la misma X, tienen ancho fijo y no saltan de línea; al estrecharse
 *    el lateral los recorta, no los reacomoda.
 *  - Títulos de grupo: plegados conservan su alto y quedan como un hueco: los grupos se separan con aire, sin líneas.
 *  - Animación: el ancho (--wc-nav-dur, --wc-nav-curva) y la opacidad del texto, que se desvanece
 *    antes de plegar y aparece al final del despliegue. Con «reducir movimiento» dura 0 ms.
 */
:deep(.n-layout-sider) {
  transition-duration: var(--wc-nav-dur);
  transition-timing-function: var(--wc-nav-curva);
}
.marca {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  box-sizing: border-box;
  flex: none;
  height: var(--wc-marca-alto);
  padding: 0 var(--wc-esp-3);
}
.logo {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  object-fit: contain;
  flex: none;
}
.marca-texto {
  display: flex;
  flex-direction: column;
  flex: none;
  /* Ancho fijo (el del menú desplegado): el lema no cambia de líneas mientras el menú se pliega. */
  width: calc(var(--wc-nav-ancho) - var(--wc-nav-plegado) - var(--wc-esp-2) - var(--wc-esp-3));
}
.marca-texto strong {
  font-size: var(--wc-texto-md);
  font-weight: 650;
  letter-spacing: -0.01em;
}
.marca-texto span {
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
  /* El lema entero, en dos líneas si hace falta: nunca con puntos suspensivos. En hindi y
     tailandés el interlineado compacto crece para que los signos de arriba no rocen (F22). */
  line-height: var(--wc-interlineado-compacto);
  /* Sin cortes a mitad de palabra en zh y ja; el respaldo parte solo si no cabe. */
  word-break: keep-all;
  overflow-wrap: anywhere;
}
.principal {
  height: 100vh;
}
/*
 * Menú compacto (ronda del 11 dic, P2, §2.1): entradas de 34 px con 2 px entre ellas, títulos de
 * grupo de 24 px y 12 px de aire entre grupos, sin líneas. Así las 14 entradas y las 2 del pie caben sin
 * desplazarse en una ventana de 768 px de alto; por debajo de 760 px, 32 px.
 */
:deep(.n-menu) {
  --n-item-height: var(--wc-nav-item) !important;
}
:deep(.n-menu .n-menu-item) {
  margin-top: var(--wc-nav-hueco);
}
:deep(.n-menu .n-menu-item-group .n-menu-item-group-title) {
  /* Alto automático: en hindi y tailandés crece con el interlineado y no recorta los signos (F22). */
  display: flex;
  align-items: center;
  height: auto;
  min-height: var(--wc-nav-grupo);
  line-height: var(--wc-interlineado-compacto);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  letter-spacing: 0.04em;
  white-space: nowrap;
  /* Recorta solo a lo ancho: a lo alto los signos del hindi y el tailandés siguen enteros. */
  overflow-x: clip;
}
:deep(.grupo-texto) {
  color: var(--wc-etiqueta-seccion);
}
:deep(.n-menu .n-menu-item-group + .n-menu-item-group) {
  margin-top: var(--wc-esp-3);
}
/* La entrada activa se ubica por una barra del acento, no solo por el color del texto. */
:deep(.n-menu .n-menu-item-content--selected::before) {
  box-shadow: inset 3px 0 0 var(--acento);
}
/*
 * Texto de cada entrada: ancho fijo, el que queda en el menú desplegado tras la sangría, el icono
 * (con sus 8 px) y los 18 px del borde derecho. Si el nombre no cabe lleva puntos suspensivos.
 */
:deep(.n-menu .n-menu-item-content .n-menu-item-content-header) {
  width: calc(var(--wc-nav-ancho) - (var(--wc-nav-plegado) + var(--wc-nav-icono)) / 2 - 26px);
}
/* Los textos aparecen al final del despliegue… */
.texto-plegable,
:deep(.grupo-texto),
:deep(.n-menu .n-menu-item-content .n-menu-item-content-header) {
  transition:
    color var(--transicion) ease,
    opacity calc(var(--wc-nav-dur) * 0.5) var(--wc-nav-curva) calc(var(--wc-nav-dur) * 0.5);
}
/* …y se desvanecen antes de que el menú termine de plegarse. Plegado, el texto no recibe el ratón. */
.plegado .texto-plegable,
.plegado :deep(.grupo-texto),
.plegado :deep(.n-menu .n-menu-item-content .n-menu-item-content-header) {
  opacity: 0;
  pointer-events: none;
  transition:
    color var(--transicion) ease,
    opacity calc(var(--wc-nav-dur) * 0.4) var(--wc-nav-curva);
}
/* Zona del globo con el nombre: cubre la entrada entera, y solo responde con el menú plegado. */
:deep(.zona-globo) {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.plegado :deep(.zona-globo) {
  pointer-events: auto;
}
@media (max-height: 760px) {
  :deep(.n-menu) {
    --n-item-height: 32px !important;
  }
}
/* El logotipo es oscuro: sobre el fondo del tema oscuro se aclara para que se distinga. */
:global(:root[data-tema='oscuro'] .logo) {
  filter: brightness(1.7) saturate(1.15);
}
/*
 * Título a la izquierda, buscador centrado y controles a la derecha. Las dos columnas de los lados
 * reparten el sitio por igual (1fr), así el buscador queda en el centro de la barra salvo que los
 * controles necesiten más.
 */
.cabecera {
  position: absolute !important;
  top: var(--wc-marco-margen);
  right: var(--wc-esp-3);
  left: var(--wc-esp-3);
  /* Naive le da `width: 100%`: con `left`, la pieza se salía de la ventana por la derecha. */
  width: auto;
  z-index: 6;
  box-sizing: border-box;
  height: var(--wc-cabecera-alto);
  padding: 0 var(--wc-esp-3);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-lg);
  background: transparent !important;
  box-shadow:
    inset 0 1px 0 var(--wc-cristal-filo),
    var(--wc-cristal-sombra);
  isolation: isolate;
  container-type: inline-size;
  /* La barra arrastra la ventana; el buscador y los controles no (ver más abajo). */
  -webkit-app-region: drag;
}
/* El fondo (y su desenfoque) en una capa trasera sin texto: el de la cabecera queda nítido. */
.cabecera::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: var(--wc-cabecera-fondo);
  -webkit-backdrop-filter: var(--wc-cabecera-desenfoque);
  backdrop-filter: var(--wc-cabecera-desenfoque);
}
.fila-cabecera {
  display: grid;
  /*
   * Los controles de la derecha nunca se encogen (min-content): su ancho depende del idioma y de
   * la pastilla de estado. El título (mínimo 240 px con los botones de historial: «Herramientas» ya no se corta a ~1180 px; luego puntos suspensivos) y el buscador
   * (fracción de 2, topado a 520 px en su botón) se reparten el resto, así nada se solapa a ningún
   * ancho. Las tres columnas son fracciones: una columna con tope fijo (p. ej. 520 px) se llevaría
   * el sitio antes que el título.
   */
  grid-template-columns: minmax(240px, 1fr) minmax(34px, 2fr) minmax(min-content, 1fr);
  align-items: center;
  column-gap: var(--wc-esp-4);
  height: 100%;
}
.titulo-bloque {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-width: 0;
}
.navegacion-historial {
  display: flex;
  flex: none;
  gap: var(--wc-esp-1);
  -webkit-app-region: no-drag;
}
.cabecera h1 {
  margin: 0;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-xl);
  font-weight: 650;
  letter-spacing: -0.015em;
}
.cabecera-centro {
  display: flex;
  justify-content: center;
  min-width: 0;
}
.cabecera-acciones {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
  -webkit-app-region: no-drag;
}
/*
 * Iconos de la cabecera (atrás/adelante, memoria, disco, avisos y tema): sin marco, al estilo de los
 * controles sobre el cristal de la barra. El relieve lo da un fondo suave al pasar el ratón o al
 * enfocar, no un borde; así la fila queda limpia y homogénea, sin recuadros sueltos. El borde se
 * deja transparente (no se quita) para que el icono no cambie de tamaño ni de posición. El resto de
 * la app conserva su botón de herramienta con borde (clase `wc-boton-herramienta` en 30+ sitios).
 */
.cabecera :deep(.n-button.wc-boton-herramienta:not(.n-button--disabled)) {
  --n-border: 1px solid transparent !important;
  --n-border-hover: 1px solid transparent !important;
  --n-border-pressed: 1px solid transparent !important;
  --n-border-focus: 1px solid transparent !important;
  --n-color-hover: rgba(var(--wc-tinte-rgb), 0.16) !important;
  --n-color-pressed: rgba(var(--wc-tinte-rgb), 0.24) !important;
  --n-color-focus: rgba(var(--wc-tinte-rgb), 0.16) !important;
}
.buscador-grupo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
  width: 100%;
  max-width: 340px;
  min-width: 0;
  -webkit-app-region: no-drag;
}
.buscador-grupo.contraido {
  width: auto;
}
.buscador-plegar {
  display: grid;
  flex: none;
  place-items: center;
  /* Mismo alto que el buscador (30 px): la fila queda simétrica. */
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  opacity: 0.72;
  cursor: pointer;
}
.buscador-plegar:hover,
.buscador-plegar:focus-visible {
  opacity: 1;
  background: rgba(var(--wc-tinte-rgb), 0.18);
}
.buscador {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  flex: 1;
  min-width: 0;
  height: 30px;
  padding: 0 var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.28);
  border-radius: var(--wc-radio-completo);
  background: rgba(var(--wc-tinte-rgb), 0.07);
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
  cursor: text;
  -webkit-app-region: no-drag;
}
.buscador-grupo.contraido .buscador {
  width: 30px;
  padding: 0;
  justify-content: center;
  border-radius: 50%;
  cursor: pointer;
}
.buscador-grupo.contraido .buscador-texto,
.buscador-grupo.contraido .buscador kbd {
  display: none;
}
.buscador:hover {
  border-color: rgba(var(--acento-rgb), 0.6);
}
.buscador:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.buscador-texto {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.75;
}
.buscador kbd {
  flex: none;
  font-family: var(--fuente);
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.pastilla-texto {
  white-space: nowrap;
}
.pastilla-largo {
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pastilla-corto {
  display: none;
}
/* Sitio justo: el buscador conserva el texto y cede el atajo, que no es imprescindible. */
@container (max-width: 1240px) {
  .buscador kbd {
    display: none;
  }
}
/* Ventana estrecha: el buscador pasa a un icono y deja su sitio al título y a los controles. */
@container (max-width: 900px) {
  .fila-cabecera {
    grid-template-columns: minmax(170px, 1fr) 34px minmax(min-content, 1fr);
  }
  .buscador-plegar {
    display: none;
  }
  .buscador-grupo {
    width: auto;
  }
  .buscador {
    flex: none;
    width: 34px;
    padding: 0;
    justify-content: center;
    border-radius: 50%;
    cursor: pointer;
  }
  .buscador-texto,
  .buscador kbd {
    display: none;
  }
  /*
   * Por debajo de 900 px la pastilla pasa al texto corto (máx. 14 caracteres) en todos los
   * estados: nunca se queda en un punto mudo ni corta el largo con puntos suspensivos (F02). En
   * alerta dice «N con error»: el color solo no basta (D54c). El largo sigue en el título.
   */
  .pastilla .pastilla-largo {
    display: none;
  }
  .pastilla .pastilla-corto {
    display: inline;
  }
}
.pastilla {
  margin-left: var(--wc-esp-2);
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  height: 28px;
  padding: 0 var(--wc-esp-2);
  border-radius: var(--wc-radio-completo);
  font: inherit;
  font-size: var(--wc-texto-xs);
  color: inherit;
  cursor: pointer;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.22);
  background: rgba(var(--wc-tinte-rgb), 0.07);
}
.pastilla:hover {
  border-color: rgba(var(--acento-rgb), 0.6);
}
.pastilla:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.pastilla-punto {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #8a8f98;
}
.pastilla.viva .pastilla-punto {
  background: #16a34a;
}
.pastilla.alerta .pastilla-punto {
  background: #dc2626;
}
/* Estado de alerta: borde, fondo y texto en rojo (más claro sobre el tema oscuro). */
.pastilla.alerta {
  border-color: rgba(220, 38, 38, 0.45);
  background: rgba(220, 38, 38, 0.08);
  color: #b91c1c;
}
:global(:root[data-tema='oscuro'] .pastilla.alerta) {
  color: #fca5a5;
}
.contenido {
  height: 100vh;
}
/* La barra de desplazamiento empieza bajo la cabecera, y a lo que se llega con el teclado o con un
   enlace tampoco queda tapado por ella. */
.contenido > :deep(.n-scrollbar-rail--vertical) {
  top: var(--wc-cabecera-hueco) !important;
}
.contenido > :deep(.n-scrollbar > .n-scrollbar-container),
.contenido :deep(.n-layout-scroll-container) {
  scroll-padding-top: var(--wc-cabecera-hueco);
}
/*
 * La cabecera flota con un margen arriba: lo que se desplaza se desvanece antes de asomar por esa
 * rendija (antes se veía un trozo cortado de tarjetas y textos por encima de la cabecera). Debajo
 * de la cabecera el contenido sigue ahí para su desenfoque.
 */
.contenido > :deep(.n-scrollbar > .n-scrollbar-container) {
  -webkit-mask-image: linear-gradient(
    to bottom,
    transparent calc(var(--wc-marco-margen) + var(--wc-esp-1)),
    #000 calc(var(--wc-marco-margen) + var(--wc-esp-4))
  );
  mask-image: linear-gradient(
    to bottom,
    transparent calc(var(--wc-marco-margen) + var(--wc-esp-1)),
    #000 calc(var(--wc-marco-margen) + var(--wc-esp-4))
  );
}
:deep(.contenido-interno) {
  /*
   * Abajo se reserva el hueco de Lobo (56 px más su margen, fijo en la esquina): así, con el final
   * de la pantalla a la vista, ningún botón queda debajo de él (G1).
   */
  padding: calc(var(--wc-cabecera-hueco) + var(--wc-esp-4)) var(--wc-esp-6)
    calc(var(--wc-esp-8) + var(--wc-hueco-lobo));
  max-width: var(--wc-ancho-vista);
}
.vista-enter-active {
  transition:
    opacity var(--transicion) ease,
    transform var(--transicion) ease;
}
/*
 * La vista que sale se quita al instante: con `out-in` la nueva no entra hasta que la anterior
 * termina de salir, y un fundido de salida sumaba 150 ms a cada cambio de pantalla (Q12).
 */
.vista-leave-active {
  transition: none;
}
.vista-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.vista-leave-to {
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .vista-enter-active {
    transition: none;
  }
}
</style>

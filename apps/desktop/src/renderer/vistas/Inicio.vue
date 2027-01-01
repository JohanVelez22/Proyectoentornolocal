<script setup lang="ts">
import {
  Add,
  CloudDone,
  CloudOffline,
  CloudUploadOutline,
  Close,
  Copy,
  Globe,
  MailUnread,
  Open,
  ShieldCheckmark,
  Sparkles,
  SwapHorizontal,
  Toggle,
  Warning,
} from '@vicons/ionicons5';
import { NAlert, NButton, NCard, NIcon, NSpace, NTag } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import GuiaEntorno from '../componentes/GuiaEntorno.vue';
import InicioPaneles from '../componentes/InicioPaneles.vue';
import { api } from '../api';
import BloqueProblemas from '../componentes/BloqueProblemas.vue';
import DialogoWorkspace from '../componentes/DialogoWorkspace.vue';
import PanelRendimiento from '../componentes/PanelRendimiento.vue';
import TarjetaWorkspace from '../componentes/TarjetaWorkspace.vue';
import { useAccion } from '../composables/useAccion';
import { useFoco } from '../composables/useFoco';
import { solicitudes } from '../composables/solicitudes';
import { useNoLeidos } from '../composables/useNoLeidos';
import { localeIntl, textos } from '../i18n';
import type { RouteLocationRaw } from 'vue-router';
import { destinoIa } from '../rutas';
import { destinoTunel } from '../utilidades/foco';
import { useHosts } from '../stores/hosts';
import { useIa } from '../stores/ia';
import { usePreferencias } from '../stores/preferencias';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import { useTuneles } from '../stores/tuneles';
import { useWorkspaces } from '../stores/workspaces';
import { useCopias } from '../stores/copias';
import { haceTiempo, tonoCopias } from '../utilidades/copias';
import type { Workspace } from '../../shared/api';
import EnlaceManual from '../componentes/EnlaceManual.vue';

const t = textos.inicio;
const router = useRouter();
const route = useRoute();
/** Prototipo G5c: `#/?disposicion=paneles` muestra Inicio en paneles; sin él, el de siempre. */
const enPaneles = computed(() => route.query['disposicion'] === 'paneles');
useFoco();
const servicios = useServicios();
const sitios = useSitios();
const tuneles = useTuneles();
const hosts = useHosts();
const { ejecutar } = useAccion();
const ia = useIa();
const correo = useNoLeidos();
const ti = textos.inicioExtra;

/**
 * IA local (segunda pasada del 15 dic): tras los primeros pasos ya no se abre sola otra guía
 * encima; queda una invitación discreta aquí, que se puede seguir o descartar.
 */
const preferencias = usePreferencias();
const invitaIa = computed(() => solicitudes.ofertaIa && !preferencias.asistenteIaVisto);
function descartarIa(): void {
  solicitudes.ofertaIa = false;
  void preferencias.marcarAsistenteIaVisto().catch(() => undefined);
}

// Copias de seguridad (G3d): una línea con la última copia que abre su tarjeta en Ajustes.
const copias = useCopias();
onMounted(() => copias.iniciar());
const tonoCopia = computed(() => tonoCopias(copias.estado));
const lineaCopias = computed(() => {
  const e = copias.estado;
  if (!e) return null;
  const tc = textos.copias.inicio;
  switch (tonoCopia.value) {
    case 'ok':
      return tc.ok(haceTiempo(e.ultima!.fecha, localeIntl.value));
    case 'error':
      return tc.error(haceTiempo(e.ultima!.fecha, localeIntl.value));
    case 'incompleta':
      return textos.p11c.respaldo.tituloCopia;
    case 'curso':
      return tc.curso;
    case 'nunca':
      return tc.nunca;
    default:
      return tc.sin;
  }
});
function abrirCopias(): void {
  void router.push({ name: 'ajustes', query: { foco: 'copias' } });
}

// Workspaces de arranque (D28): se cargan al entrar y su estado se relee cuando cambian los servicios.
const workspaces = useWorkspaces();
const tw = textos.workspaces;
const dialogoWorkspace = ref(false);
const enEdicion = ref<Workspace | null>(null);
function nuevoWorkspace(): void {
  enEdicion.value = null;
  dialogoWorkspace.value = true;
}
function editarWorkspace(w: Workspace): void {
  enEdicion.value = w;
  dialogoWorkspace.value = true;
}
let temporizadorEstados: ReturnType<typeof setTimeout> | null = null;
const huellaServicios = computed(() => servicios.lista.map((s) => `${s.id}:${s.estado}`).join(','));
watch(huellaServicios, () => {
  if (!workspaces.cargado || temporizadorEstados) return;
  temporizadorEstados = setTimeout(() => {
    temporizadorEstados = null;
    void workspaces.refrescarEstados().catch(() => undefined);
  }, 400);
});
onMounted(() => void workspaces.cargar().catch(() => undefined));
onBeforeUnmount(() => {
  if (temporizadorEstados) clearTimeout(temporizadorEstados);
});

const mailpit = computed(() => servicios.porId['mailpit']);
const ollama = computed(() => servicios.porId['ollama']);
const ollamaEncendido = computed(() => ollama.value?.estado === 'encendido');
// Los modelos se cuentan cuando Ollama está encendido (al entrar o al terminar de encender). Si el
// servicio propio no lo está, se pregunta igual: un Ollama instalado aparte también cuenta (F49).
watch(
  ollamaEncendido,
  (v) => {
    void (v ? ia.cargarModelos() : ia.sondearOllama());
  },
  { immediate: true },
);
const ollamaExterno = computed(() => !ollamaEncendido.value && ia.ollamaExterno);

/** Mosaico de correos: número si se pudo leer; si no, por qué no hay número. */
const tileCorreo = computed(() => {
  if (!mailpit.value) return { valor: ti.sinDato, detalle: ti.correoSinInstalar };
  if (!correo.encendido.value) return { valor: ti.sinDato, detalle: ti.correoApagado };
  if (correo.noLeidos.value === null) {
    return { valor: ti.sinDato, detalle: correo.error.value ? ti.sinLeer : '' };
  }
  return { valor: correo.noLeidos.value, detalle: '' };
});
const tileIa = computed(() => {
  if (ollamaExterno.value && ia.modelos) return { valor: ia.modelos.length, detalle: ti.iaExterno };
  if (!ollama.value) return { valor: ti.sinDato, detalle: ti.iaSinInstalar };
  if (!ollamaEncendido.value) return { valor: ti.sinDato, detalle: ti.iaApagada };
  if (!ia.modelos) return { valor: ti.sinDato, detalle: ia.errorModelos ? ti.sinLeer : '' };
  return { valor: ia.modelos.length, detalle: '' };
});

interface Tile {
  clave: string;
  etiqueta: string;
  valor: number | string;
  detalle: string;
  icono: Component;
  tono: 'neutro' | 'ok' | 'aviso';
  destino?: string | RouteLocationRaw;
}

/** Abre el asistente en Proyectos. */
function nuevoProyecto(): void {
  solicitudes.nuevoProyecto = true;
  void router.push({ name: 'proyectos' });
}

const tiles = computed<Tile[]>(() => [
  {
    clave: 'servicios',
    etiqueta: t.tiles.servicios,
    // La misma cuenta que Servicios y la pastilla de la cabecera. Sin nada instalado, «0 de 0» no
    // dice nada (QA 0.2.2, G-01): «Ningún servicio instalado» y lleva a Servicios › Versiones.
    ...(servicios.cargado && servicios.resumen.propios === 0
      ? {
          valor: ti.sinDato,
          detalle: textos.qa022.inicio.ningunServicio,
          destino: 'servicios.versiones',
        }
      : {
          valor: servicios.resumen.encendidos,
          detalle: t.tiles.serviciosDe(servicios.resumen.propios),
          destino: 'servicios',
        }),
    icono: Toggle,
    tono: servicios.resumen.encendidos > 0 ? 'ok' : 'neutro',
  },
  {
    clave: 'sitios',
    etiqueta: t.tiles.sitios,
    valor: sitios.lista.length,
    detalle: '',
    icono: Globe,
    tono: 'neutro',
    destino: 'proyectos',
  },
  {
    clave: 'tuneles',
    etiqueta: t.tiles.tuneles,
    valor: tuneles.activos.length,
    detalle: '',
    icono: SwapHorizontal,
    tono: tuneles.activos.length > 0 ? 'ok' : 'neutro',
    destino: 'tuneles',
  },
  {
    clave: 'hosts',
    etiqueta: t.tiles.hosts,
    valor: hosts.pendientes.length,
    detalle: hosts.pendientes.length
      ? t.tiles.hostsSinRegistrar(hosts.pendientes.length)
      : t.tiles.hostsOk,
    icono: hosts.pendientes.length ? Warning : ShieldCheckmark,
    tono: hosts.pendientes.length ? 'aviso' : 'ok',
    destino: { name: 'doctor', query: { revisar: 'hosts' } },
  },
  {
    clave: 'correo',
    etiqueta: ti.correo,
    ...tileCorreo.value,
    icono: MailUnread,
    tono:
      typeof tileCorreo.value.valor === 'number' && tileCorreo.value.valor > 0 ? 'ok' : 'neutro',
    destino: 'correo',
  },
  {
    clave: 'ia',
    etiqueta: ti.modelos,
    ...tileIa.value,
    icono: Sparkles,
    tono: typeof tileIa.value.valor === 'number' && tileIa.value.valor > 0 ? 'ok' : 'neutro',
    // Los modelos se gestionan en «Modelos locales», no en la primera pestaña (Agentes).
    destino: destinoIa('local'),
  },
]);

const listaTuneles = computed(() =>
  tuneles.activos.map((tun) => {
    const sitio = sitios.porId(tun.sitioId);
    return {
      sitioId: tun.sitioId,
      url: tun.url ?? '',
      nombre: sitio?.nombre || sitio?.dominio || t.tuneles.sitioDesconocido,
      dominio: sitio?.dominio ?? '',
    };
  }),
);

function rutaDeTile(destino: string | RouteLocationRaw): RouteLocationRaw {
  return typeof destino === 'string' ? { name: destino } : destino;
}

function copiar(texto: string): void {
  void ejecutar('copiar', () => api().sistema.copiar(texto), { exito: textos.acciones.copiado });
}
function abrir(url: string): void {
  void ejecutar(`abrir-${url}`, () => api().sistema.abrirUrl(url));
}
</script>

<template>
  <InicioPaneles v-if="enPaneles" />
  <div v-else class="inicio">
    <!-- Descripción a la izquierda y la acción principal a la derecha, como Proyectos y Doctor. -->
    <div class="wc-cabecera-vista">
      <p class="wc-descripcion-vista">{{ t.bienvenida }} <EnlaceManual /></p>
      <!--
        Con el equipo vacío el foco es la guía, que tiene justo debajo su botón relleno: aquí el
        botón queda en texto neutro (antes, en contorno del mismo color, competía con él).
      -->
      <NButton
        size="small"
        :type="sitios.lista.length === 0 ? 'default' : 'primary'"
        :ghost="sitios.lista.length > 0"
        :quaternary="sitios.lista.length === 0"
        class="nuevo-proyecto"
        @click="nuevoProyecto"
      >
        <template #icon
          ><NIcon><Add /></NIcon
        ></template>
        {{ textos.nuevoProyecto.boton }}
      </NButton>
    </div>

    <!-- Estado vacío: sin proyectos, el asistente de primeros pasos prepara el entorno. -->
    <GuiaEntorno v-if="sitios.lista.length === 0" />

    <section class="tiles">
      <component
        :is="tile.destino ? 'button' : 'div'"
        v-for="tile in tiles"
        :key="tile.clave"
        class="tile"
        :class="[
          `tono-${tile.tono}`,
          'wc-tarjeta-tema',
          'wc-tarjeta-tema--fija',
          { clicable: !!tile.destino },
        ]"
        :type="tile.destino ? 'button' : undefined"
        @click="tile.destino && router.push(rutaDeTile(tile.destino))"
      >
        <span class="tile-icono"
          ><NIcon :size="18"><component :is="tile.icono" /></NIcon
        ></span>
        <span class="tile-cuerpo">
          <span class="tile-etiqueta">{{ tile.etiqueta }}</span>
          <span v-if="typeof tile.valor === 'number'" class="tile-valor">
            {{ tile.valor }}
            <small v-if="tile.detalle">{{ tile.detalle }}</small>
          </span>
          <!-- Sin dato no hay cifra que mostrar: se dice qué falta, sin la raya grande de antes. -->
          <span v-else class="tile-falta">{{ tile.detalle || tile.valor }}</span>
        </span>
      </component>
    </section>

    <button
      v-if="lineaCopias"
      type="button"
      class="linea-copias"
      :class="`tono-${tonoCopia}`"
      data-testid="inicio-copias"
      @click="abrirCopias"
    >
      <NIcon :size="16" aria-hidden="true"
        ><CloudDone v-if="tonoCopia === 'ok'" /><CloudOffline
          v-else-if="tonoCopia === 'error'" /><CloudUploadOutline v-else
      /></NIcon>
      <span>{{ lineaCopias }}</span>
    </button>

    <div v-if="invitaIa" class="invita-ia" data-testid="inicio-invita-ia">
      <NIcon :size="16" aria-hidden="true"><Sparkles /></NIcon>
      <span>{{ textos.p11e.inicio.iaInvitacion }}</span>
      <NButton size="small" type="primary" ghost @click="solicitudes.prepararIa = true">
        {{ textos.prepararIa.titulo }}
      </NButton>
      <NButton
        size="small"
        quaternary
        circle
        :aria-label="textos.prepararIa.ahoraNo"
        :title="textos.prepararIa.ahoraNo"
        @click="descartarIa"
      >
        <template #icon
          ><NIcon><Close /></NIcon
        ></template>
      </NButton>
    </div>

    <NAlert v-if="hosts.duplicadosFuera.length" type="info" class="aviso-hosts" :show-icon="true">
      {{ t.hosts.duplicados }}
      <NSpace size="small" class="dominios">
        <NTag v-for="d in hosts.duplicadosFuera" :key="d" size="small" :bordered="false">
          {{ d }}
        </NTag>
      </NSpace>
    </NAlert>

    <BloqueProblemas />

    <PanelRendimiento />

    <NCard :title="tw.titulo" size="small" class="tarjeta workspaces">
      <template #header-extra>
        <NButton size="small" type="success" ghost @click="nuevoWorkspace">
          <template #icon
            ><NIcon><Add /></NIcon
          ></template>
          {{ tw.nuevo }}
        </NButton>
      </template>
      <p class="descripcion">{{ tw.descripcion }}</p>
      <div v-if="workspaces.lista.length" class="wc-rejilla-tarjetas">
        <TarjetaWorkspace
          v-for="w in workspaces.lista"
          :key="w.id"
          :workspace="w"
          @editar="editarWorkspace"
        />
      </div>
      <p v-else class="vacio">{{ tw.vacio }}</p>
    </NCard>
    <DialogoWorkspace v-model:show="dialogoWorkspace" :workspace="enEdicion" />

    <div class="columnas">
      <NCard :title="t.tuneles.titulo" size="small" class="tarjeta">
        <ul v-if="listaTuneles.length" class="lista">
          <li v-for="tun in listaTuneles" :key="tun.sitioId" :data-foco="`sitio:${tun.sitioId}`">
            <span class="nombre">
              <button
                type="button"
                class="enlace"
                :title="t.tuneles.irA(tun.nombre)"
                @click="router.push(destinoTunel(tun.sitioId))"
              >
                {{ tun.nombre }}
              </button>
              <a class="url" href="#" @click.prevent="abrir(tun.url)">{{ tun.url }}</a>
            </span>
            <NSpace size="small" :wrap="false">
              <NButton type="primary" size="small" ghost @click="abrir(tun.url)">
                <template #icon
                  ><NIcon><Open /></NIcon
                ></template>
                {{ textos.acciones.abrir }}
              </NButton>
              <NButton size="small" type="info" ghost @click="copiar(tun.url)">
                <template #icon
                  ><NIcon><Copy /></NIcon
                ></template>
                {{ textos.acciones.copiar }}
              </NButton>
            </NSpace>
          </li>
        </ul>
        <p v-else class="vacio">{{ t.tuneles.vacio }}</p>
      </NCard>
    </div>
  </div>
</template>

<style scoped>
.nuevo-proyecto {
  flex: none;
}
/* Línea de las copias de seguridad: discreta, bajo los mosaicos; abre su tarjeta de Ajustes. */
.invita-ia {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0 0 var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.invita-ia > .n-icon {
  flex: none;
  color: var(--acento);
}
.invita-ia > span {
  min-width: 0;
}
.linea-copias {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0 0 var(--wc-esp-4);
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-completo);
  background: transparent;
  color: var(--wc-texto-secundario);
  font: inherit;
  font-size: var(--wc-texto-sm);
  cursor: pointer;
}
.linea-copias:hover {
  color: var(--wc-texto-principal);
  border-color: var(--wc-borde);
}
.linea-copias:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.linea-copias.tono-ok .n-icon {
  color: var(--texto-ok);
}
.linea-copias.tono-error {
  color: var(--texto-error);
}
.linea-copias.tono-nunca .n-icon,
.linea-copias.tono-sin .n-icon {
  opacity: 0.8;
}
.tiles {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  /* Todas las filas del mismo alto: un mosaico con dos líneas de texto no descuadra a su fila. */
  grid-auto-rows: 1fr;
  gap: var(--wc-esp-3);
  margin-bottom: var(--wc-esp-4);
}
/* Mosaicos compactos (segunda pasada del 15 dic): icono, etiqueta y cifra en una fila baja. */
.tile {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  color: inherit;
  font: inherit;
  text-align: left;
}
.tile.clicable {
  cursor: pointer;
}
.tile.clicable:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
/* Todos los iconos con el tinte del acento (revisión de diseño): el verde y el ámbar son solo para un estado real. */
.tile-cuerpo {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.tile-falta {
  font-size: var(--wc-texto-sm);
  font-weight: 500;
  line-height: 1.35;
}
.tile-icono {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--wc-radio-md);
  background: rgba(var(--acento-rgb), 0.1);
  color: var(--acento);
}
.tono-aviso .tile-icono {
  color: var(--texto-aviso);
  background: color-mix(in srgb, var(--texto-aviso) 14%, transparent);
}
.tono-aviso {
  border-color: color-mix(in srgb, var(--texto-aviso) 45%, transparent);
}
.tile-valor {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  column-gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xl);
  font-weight: 650;
  line-height: 1.2;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}
.tile-valor small {
  font-size: var(--wc-texto-xs);
  font-weight: 400;
  opacity: 0.72;
  letter-spacing: 0;
}
.tile-etiqueta {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.aviso-hosts {
  margin-bottom: var(--wc-esp-4);
}
.dominios {
  margin: var(--wc-esp-2) 0 var(--wc-esp-3);
}
.workspaces {
  margin-bottom: var(--wc-esp-3);
}
.descripcion {
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
  opacity: 0.76;
}
.columnas {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--wc-esp-4);
}
.tarjeta {
  border-radius: var(--wc-radio-lg);
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
}
.lista li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) 0;
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.14);
}
.lista li:first-child {
  border-top: 0;
}
.nombre {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  font-weight: 500;
}
.enlace {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
}
.enlace:hover,
.enlace:focus-visible {
  text-decoration: underline;
}
.url {
  font-size: var(--wc-texto-xs);
  font-weight: 400;
  color: inherit;
  opacity: 0.76;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vacio {
  margin: var(--wc-esp-2) 0;
  opacity: 0.72;
}
@media (max-width: 1080px) {
  .tiles {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>

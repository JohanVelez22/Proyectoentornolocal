<script setup lang="ts">
import {
  BookOutline,
  Close,
  Copy,
  Globe,
  Open,
  Refresh,
  ShareSocialOutline,
  SwapHorizontal,
} from '@vicons/ionicons5';
import { NButton, NDataTable, NIcon, NTag, NTooltip, type DataTableColumns } from 'naive-ui';
import {
  computed,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  type Component,
  type HTMLAttributes,
} from 'vue';
import { useRouter } from 'vue-router';
import { solicitudes } from '../composables/solicitudes';
import type { EstadoCompartir, EstadoTunel, Sitio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import AvisoPlegable from '../componentes/AvisoPlegable.vue';
import EstadoPunto from '../componentes/EstadoPunto.vue';
import { useFoco } from '../composables/useFoco';
import { useTunel } from '../composables/useTunel';
import EstadoVacio from '../componentes/EstadoVacio.vue';
import TunelInspector from '../componentes/TunelInspector.vue';
import { textos } from '../i18n';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import { useTuneles } from '../stores/tuneles';
import { motivoTunelBloqueado, usaCloudflared } from '../utilidades/sitios';
import EnlaceManual from '../componentes/EnlaceManual.vue';

const t = textos.tuneles;
const tt = textos.tunel;
const router = useRouter();
const sitios = useSitios();
const tuneles = useTuneles();
const servicios = useServicios();
const { cerrar, renovar, abrirUrl, copiar, ocupado, trabajando } = useTunel();
useFoco();

interface Fila extends EstadoTunel {
  nombre: string;
  dominio: string;
  /** Carpeta del proyecto al que pertenece el túnel (G2g). */
  carpeta: string;
  datosReales: boolean;
  tunel: Sitio['tunel'];
}

/** Guía de túneles manuales con cloudflared y ngrok (carpeta y FTP), en Herramientas. */
function irAManuales(): void {
  solicitudes.herramienta = 'guiaTuneles';
  void router.push({ name: 'herramientas' });
}

// «Compartir carpeta o archivo» también abre un túnel: se muestra aquí con su carpeta o archivo.
const { ejecutar, ocupado: ocupadoAccion } = useAccion();
const compartido = ref<EstadoCompartir | null>(null);
let bajaCompartir: (() => void) | null = null;
onMounted(() => {
  void api()
    .compartir.estado()
    .then((e) => (compartido.value = e))
    .catch(() => undefined);
  bajaCompartir = api().on('compartir:estado', (e: EstadoCompartir) => (compartido.value = e));
});
onBeforeUnmount(() => bajaCompartir?.());
const compartiendo = computed(() => compartido.value?.fase === 'activa' && !!compartido.value.url);
function dejarDeCompartir(): void {
  void ejecutar('dejar-compartir', () => api().compartir.detener()).then((e) => {
    if (e) compartido.value = e;
  });
}

/** «Compartir carpeta o archivo» vive en Herramientas › Red. */
function irACompartir(): void {
  solicitudes.herramienta = 'compartir';
  void router.push({ name: 'herramientas' });
}

/** Pantalla Dominios: todos los proyectos con su dominio y «Abrir al iniciar». */
function irADominios(): void {
  void router.push({ name: 'dominios' });
}

const filas = computed<Fila[]>(() =>
  Object.values(tuneles.porSitio)
    .filter((tun) => tun.estado !== 'apagado')
    .map((tun) => {
      const sitio = sitios.porId(tun.sitioId);
      return {
        ...tun,
        nombre: sitio?.nombre || sitio?.dominio || t.sinNombre,
        dominio: sitio?.dominio ?? tun.sitioId,
        carpeta: sitio?.carpeta ?? '',
        datosReales: sitio?.datosReales ?? false,
        tunel: sitio?.tunel,
      };
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
);

/** Reintentar un túnel con error necesita Nginx encendido y cloudflared instalado. */
const bloqueo = (f: Fila): string | null => {
  const v = servicios.instalados['cloudflared'];
  return motivoTunelBloqueado({
    nginx: servicios.porId['nginx']?.estado,
    cloudflaredInstalado: v === undefined || !usaCloudflared(f.tunel) ? undefined : v.length > 0,
    tunel: f.estado,
  });
};

onMounted(() => {
  // Para saber si un túnel con error se puede reintentar.
  void servicios.cargarInstalados('cloudflared').catch(() => undefined);
});

/** «Reintentar ahora» un túnel de «Abrir al iniciar» caído: reinicia el backoff y reabre ya. */
function reintentarAhora(f: Fila): void {
  void ejecutar(`reintentar-${f.sitioId}`, () => api().tuneles.reintentarAhora(f.sitioId));
}

const claveFila = (f: Fila): string => f.sitioId;

/** El aviso de un túnel (`sitio:<id>`) resalta su fila. */
const propsFila = (f: Fila): HTMLAttributes =>
  ({ 'data-foco': `sitio:${f.sitioId}` }) as HTMLAttributes;

/** Botón de solo icono, con tooltip y nombre accesible. */
function botonIcono(o: {
  etiqueta: string;
  icono: Component;
  alPulsar: () => void;
  cargando?: boolean;
  deshabilitado?: boolean;
  tipo?: 'error';
}) {
  return h(NTooltip, null, {
    trigger: () =>
      h(
        NButton,
        {
          // Los iconos de acción (abrir, copiar, renovar) son neutros: sin `type` heredarían el
          // rojo de «Cancelar» del tema, así que llevan la clase de icono neutro. Solo «cerrar»
          // (destructivo) va con `type: 'error'` y sin clase, para quedar en rojo.
          class: o.tipo ? undefined : 'wc-boton-herramienta',
          quaternary: true,
          circle: true,
          size: 'small',
          type: o.tipo,
          loading: o.cargando,
          disabled: o.deshabilitado,
          'aria-label': o.etiqueta,
          onClick: o.alPulsar,
        },
        { icon: () => h(NIcon, null, { default: () => h(o.icono) }) },
      ),
    default: () => o.etiqueta,
  });
}

const columnas: DataTableColumns<Fila> = [
  {
    key: 'sitio',
    title: t.columnas.sitio,
    minWidth: 170,
    render: (f) =>
      h('div', { class: 'celda-sitio' }, [
        h('strong', null, f.nombre),
        h('span', { class: 'dominio' }, f.dominio),
        f.carpeta ? h('span', { class: 'carpeta', title: f.carpeta }, f.carpeta) : null,
      ]),
  },
  {
    key: 'estado',
    title: t.columnas.estado,
    width: 112,
    align: 'center',
    render: (f) => h(EstadoPunto, { estado: f.estado }),
  },
  {
    key: 'url',
    title: t.columnas.url,
    // El enlace y, sobre todo, el motivo de un fallo se leen enteros: bajan de línea, no se cortan.
    className: 'celda-url',
    minWidth: 170,
    render: (f) => {
      if (f.estado === 'activo' && f.url) {
        const url = f.url;
        const enlace = h(
          'a',
          {
            class: 'url',
            href: url,
            onClick: (e: MouseEvent) => {
              e.preventDefault();
              abrirUrl(url);
            },
          },
          url,
        );
        // Si no se pudo atar al ciclo de vida de la app, puede quedar vivo si la app se cae.
        return f.sinAtar
          ? h('span', null, [
              enlace,
              h(
                NTag,
                { size: 'small', type: 'warning', bordered: false, title: tt.sinAtarAyuda },
                () => tt.sinAtar,
              ),
            ])
          : enlace;
      }
      if (f.estado === 'error') {
        // «Abrir al iniciar»: si se cayó y se está reintentando solo, se avisa y se ofrece reintentar ya.
        if (f.reintentando)
          return h('span', { class: 'error reintento' }, [
            h('span', null, f.reintentando === 'lento' ? tt.reintentoLento : tt.reintentoRapido),
            h(
              NButton,
              {
                text: true,
                size: 'tiny',
                type: 'primary',
                class: 'reintentar-ahora',
                loading: ocupadoAccion(`reintentar-${f.sitioId}`),
                onClick: () => reintentarAhora(f),
              },
              () => tt.reintentarAhora,
            ),
          ]);
        return h('span', { class: 'error' }, f.mensaje || tt.error);
      }
      return h('span', { class: 'tenue' }, tt.abriendo);
    },
  },
  {
    key: 'acciones',
    title: t.columnas.acciones,
    width: 160,
    align: 'center',
    render: (f) => {
      const url = f.url;
      const ocupadoFila = trabajando(f.sitioId);
      return h('div', { class: 'celda-acciones' }, [
        botonIcono({
          etiqueta: tt.abrirUrl,
          icono: Open,
          deshabilitado: !url || f.estado !== 'activo',
          alPulsar: () => url && abrirUrl(url),
        }),
        botonIcono({
          etiqueta: tt.copiarUrl,
          icono: Copy,
          deshabilitado: !url || f.estado !== 'activo',
          alPulsar: () => url && copiar(url),
        }),
        botonIcono({
          etiqueta: bloqueo(f) ?? tt.renovar,
          icono: Refresh,
          cargando: ocupado(`renovar-${f.sitioId}`),
          deshabilitado: ocupadoFila || f.estado === 'iniciando' || !!bloqueo(f),
          alPulsar: () =>
            void renovar({
              id: f.sitioId,
              datosReales: f.datosReales,
              dominio: f.dominio,
              tunel: f.tunel,
            }),
        }),
        botonIcono({
          etiqueta: tt.cerrar,
          icono: Close,
          tipo: 'error',
          cargando: ocupado(`cerrar-${f.sitioId}`),
          deshabilitado: ocupadoFila,
          alPulsar: () => void cerrar(f.sitioId),
        }),
      ]);
    },
  },
];
</script>

<template>
  <div class="tuneles">
    <p class="wc-descripcion-vista">{{ t.descripcion }} <EnlaceManual /></p>

    <p class="compartir-enlace">
      <NButton
        size="small"
        ghost
        type="primary"
        data-testid="tuneles-compartir"
        @click="irACompartir"
      >
        <template #icon
          ><NIcon><ShareSocialOutline /></NIcon
        ></template>
        {{ t.compartir.enlace }}
      </NButton>
      <span class="compartir-ayuda">{{ t.compartir.ayuda }}</span>
    </p>

    <p class="compartir-enlace">
      <NButton
        size="small"
        ghost
        type="primary"
        data-testid="tuneles-manuales"
        @click="irAManuales"
      >
        <template #icon
          ><NIcon><BookOutline /></NIcon
        ></template>
        {{ t.manuales }}
      </NButton>
      <span class="compartir-ayuda">{{ t.manualesAyuda }}</span>
    </p>

    <p class="compartir-enlace">
      <NButton
        size="small"
        ghost
        type="primary"
        data-testid="tuneles-dominios"
        @click="irADominios"
      >
        <template #icon
          ><NIcon><Globe /></NIcon
        ></template>
        {{ textos.nav.dominios }}
      </NButton>
      <span class="compartir-ayuda">{{ t.dominiosAyuda }}</span>
    </p>

    <!-- Carpeta o archivo que se comparte ahora: también es un túnel (G2g). -->
    <section v-if="compartiendo && compartido" class="compartido" data-compartido>
      <strong>{{ t.compartido.titulo }}</strong>
      <span class="dominio">{{ compartido.rutaReal ?? compartido.ruta }}</span>
      <a
        v-if="compartido.url"
        class="url"
        :href="compartido.url"
        @click.prevent="abrirUrl(compartido.url)"
        >{{ compartido.url }}</a
      >
      <NButton
        size="small"
        type="error"
        ghost
        :loading="ocupadoAccion('dejar-compartir')"
        @click="dejarDeCompartir"
        >{{ t.compartido.dejar }}</NButton
      >
    </section>

    <!-- Inspector de peticiones (G3b): se expone desde aquí, con su puerto ya puesto. -->
    <TunelInspector />

    <AvisoPlegable :titulo="textos.avisoPlegable.tunelesRapidos" tipo="info" class="explicacion">
      {{ t.explicacion }}
    </AvisoPlegable>

    <EstadoVacio
      v-if="!filas.length"
      marco
      :icono="SwapHorizontal"
      :titulo="t.vacioTitulo"
      :texto="t.vacio"
    >
      <NButton type="primary" @click="router.push({ name: 'proyectos' })">{{
        t.irAProyectos
      }}</NButton>
    </EstadoVacio>

    <NDataTable
      v-else
      :columns="columnas"
      :data="filas"
      :row-key="claveFila"
      :row-props="propsFila"
      :bordered="false"
      table-layout="fixed"
      size="small"
      class="tabla"
    />
  </div>
</template>

<style scoped>
.compartir-enlace {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  margin: 0 0 var(--wc-esp-2);
}
.compartir-ayuda {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.explicacion {
  margin: var(--wc-esp-4) 0;
}
.tabla {
  border-radius: var(--wc-radio-lg);
  overflow: hidden;
  border: 1px solid var(--wc-borde);
}
.tabla :deep(.celda-url) {
  overflow-wrap: anywhere;
}
.tabla :deep(.celda-sitio) {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.compartido {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
  margin: var(--wc-esp-3) 0;
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.3);
  border-radius: var(--wc-radio-md);
}
.compartido .dominio,
.compartido .url {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: var(--wc-texto-xs);
}
.tabla :deep(.carpeta) {
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.tabla :deep(.dominio) {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
.tabla :deep(.url) {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  color: var(--texto-ok);
  text-decoration: none;
}
.tabla :deep(.url:hover) {
  text-decoration: underline;
}
.tabla :deep(.error) {
  color: var(--texto-error);
  font-size: var(--wc-texto-sm);
}
/* El aviso de reintento y «Reintentar ahora» van apilados, no pegados en la misma línea. */
.tabla :deep(.error.reintento) {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}
.tabla :deep(.tenue) {
  opacity: 0.72;
  font-size: var(--wc-texto-sm);
}
.tabla :deep(.celda-acciones) {
  display: inline-flex;
  gap: 2px;
}
</style>

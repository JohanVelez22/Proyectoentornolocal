<script setup lang="ts">
import { Globe, Open } from '@vicons/ionicons5';
import {
  NButton,
  NDataTable,
  NIcon,
  NSwitch,
  NTooltip,
  useDialog,
  useMessage,
  type DataTableColumns,
} from 'naive-ui';
import { computed, h, onMounted, ref, type VNodeChild } from 'vue';
import { useRouter } from 'vue-router';
import type { EstadoTunel, Sitio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import AvisoPlegable from '../componentes/AvisoPlegable.vue';
import EstadoPunto from '../componentes/EstadoPunto.vue';
import EstadoVacio from '../componentes/EstadoVacio.vue';
import SeccionSubdominiosSitio from '../componentes/SeccionSubdominiosSitio.vue';
import { useFoco } from '../composables/useFoco';
import { textos } from '../i18n';
import { useSitios } from '../stores/sitios';
import { useTuneles } from '../stores/tuneles';

/**
 * Pantalla global de dominios (1.0.2): reúne todos los proyectos con su dominio, sus subdominios,
 * el proveedor del túnel y su estado, y deja encender «Abrir al iniciar» desde un mismo sitio. Los
 * proyectos con datos reales (clientes) nunca aparecen aquí: no se publican.
 */
const t = textos.dominios;
const tt = textos.tunel;
const router = useRouter();
const sitios = useSitios();
const tuneles = useTuneles();
const { ejecutar, ocupado } = useAccion();
const dialog = useDialog();
const message = useMessage();
useFoco();

const cuenta = ref<{ disponible: boolean; conectada: boolean } | null>(null);
onMounted(() => {
  void api()
    .tuneles.cuentaCloudflare()
    .then((c) => (cuenta.value = c))
    .catch(() => undefined);
});

interface Fila {
  sitioId: string;
  nombre: string;
  dominio: string;
  tunel: Sitio['tunel'];
  sitio: Sitio;
  estado: EstadoTunel | null;
  esNombre: boolean;
}

/** Dirección pública: el dominio propio (siempre, aunque esté apagado) o la URL rápida (si activa). */
function direccionPublica(f: Fila): { url: string; texto: string } | null {
  if (f.esNombre && f.tunel?.dominio)
    return { url: `https://${f.tunel.dominio}`, texto: f.tunel.dominio };
  const url = f.estado?.url;
  if (url) return { url, texto: url.replace(/^https?:\/\//, '') };
  return null;
}
function abrirUrl(url: string): void {
  void api()
    .sistema.abrirUrl(url)
    .catch(() => undefined);
}

const filas = computed<Fila[]>(() =>
  sitios.lista
    // Nunca los proyectos con datos reales: no se publican (igual que «Abrir al iniciar»).
    .filter((s) => !s.datosReales && !!s.dominio)
    .map((s) => ({
      sitioId: s.id,
      nombre: s.nombre || s.dominio,
      dominio: s.dominio,
      tunel: s.tunel,
      sitio: s,
      estado: tuneles.porSitio[s.id] ?? null,
      esNombre: s.tunel?.proveedor === 'cloudflare-nombre',
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
);

const etiquetaProveedor = (f: Fila): string => {
  switch (f.tunel?.proveedor) {
    case 'cloudflare-nombre':
      return t.proveedor.cloudflareNombre;
    case 'cloudflare-rapido':
      return t.proveedor.cloudflareRapido;
    case 'ngrok':
      return t.proveedor.ngrok;
    case 'expose':
      return t.proveedor.expose;
    case 'tailscale':
      return t.proveedor.tailscale;
    default:
      return t.proveedor.ninguno;
  }
};

const resumenSubdominios = (s: Sitio): string => {
  const sub = s.subdominios;
  if (!sub?.comodin) return textos.subdominiosSitio.desactivados;
  return `*.${s.dominio} · ${textos.subdominiosSitio.enHosts(sub.lista?.length ?? 0)}`;
};

/** «Reintentar ahora» un túnel de «Abrir al iniciar» caído. */
function reintentarAhora(f: Fila): void {
  void ejecutar(`reintentar-${f.sitioId}`, () => api().tuneles.reintentarAhora(f.sitioId));
}

/** «Abrir al iniciar»: al encender pide confirmación (publica en cada arranque); al apagar no. */
function cambiarAbrirAlIniciar(f: Fila, valor: string | number | boolean): void {
  const activo = valor === true;
  if (!activo) {
    void aplicar(f, false);
    return;
  }
  dialog.warning({
    title: tt.abrirAlIniciarConfirmTitulo,
    content: tt.abrirAlIniciarConfirmTexto(f.dominio),
    positiveText: tt.abrirAlIniciarConfirmar,
    positiveButtonProps: { type: 'primary' },
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: () => void aplicar(f, true),
  });
}
async function aplicar(f: Fila, activo: boolean): Promise<void> {
  const ok = await ejecutar(
    `abrir-al-iniciar-${f.sitioId}`,
    async () => {
      await api().tuneles.fijarAbrirAlIniciar(f.sitioId, activo, activo);
      return true;
    },
    { tituloError: t.abrirAlIniciar },
  );
  if (ok) message.success(activo ? tt.abrirAlIniciarOk : tt.abrirAlIniciarApagadoOk);
}

const celdaEstado = (f: Fila): VNodeChild => {
  if (!f.estado || f.estado.estado === 'apagado')
    return h('span', { class: 'tenue' }, t.estadoApagado);
  const punto = h(EstadoPunto, { estado: f.estado.estado });
  if (f.estado.estado === 'error' && f.estado.reintentando)
    return h('div', { class: 'estado-reintento' }, [
      punto,
      h(
        'span',
        { class: 'aviso-reintento' },
        f.estado.reintentando === 'lento' ? tt.reintentoLento : tt.reintentoRapido,
      ),
      h(
        NButton,
        {
          text: true,
          size: 'tiny',
          type: 'primary',
          loading: ocupado(`reintentar-${f.sitioId}`),
          onClick: () => reintentarAhora(f),
        },
        () => tt.reintentarAhora,
      ),
    ]);
  return punto;
};

const columnas = computed<DataTableColumns<Fila>>(() => [
  { type: 'expand', renderExpand: (f) => h(SeccionSubdominiosSitio, { sitio: f.sitio }) },
  {
    key: 'proyecto',
    title: t.columnas.proyecto,
    minWidth: 160,
    render: (f) =>
      h('div', { class: 'celda-sitio' }, [
        h('strong', null, f.nombre),
        h('span', { class: 'dominio' }, f.dominio),
      ]),
  },
  {
    key: 'subdominios',
    title: t.columnas.subdominios,
    minWidth: 150,
    render: (f) => h('span', { class: 'tenue' }, resumenSubdominios(f.sitio)),
  },
  {
    key: 'proveedor',
    title: t.columnas.proveedor,
    width: 180,
    render: (f) => h('span', { class: f.tunel ? undefined : 'tenue' }, etiquetaProveedor(f)),
  },
  {
    key: 'direccionPublica',
    title: t.columnas.direccionPublica,
    minWidth: 170,
    render: (f) => {
      const dir = direccionPublica(f);
      if (!dir) return h('span', { class: 'tenue' }, '—');
      return h(
        'a',
        {
          class: 'url',
          href: dir.url,
          onClick: (e: MouseEvent) => {
            e.preventDefault();
            abrirUrl(dir.url);
          },
        },
        dir.texto,
      );
    },
  },
  { key: 'estado', title: t.columnas.estado, minWidth: 140, render: celdaEstado },
  {
    key: 'abrirAlIniciar',
    title: t.columnas.abrirAlIniciar,
    width: 130,
    align: 'center',
    render: (f) => {
      if (!f.esNombre)
        return h(NTooltip, null, {
          trigger: () => h('span', { class: 'tenue' }, '—'),
          default: () => t.soloDominioPropio,
        });
      return h(NSwitch, {
        value: f.tunel?.abrirAlIniciar === true,
        loading: ocupado(`abrir-al-iniciar-${f.sitioId}`),
        'aria-label': t.abrirAlIniciar,
        'onUpdate:value': (v: string | number | boolean) => cambiarAbrirAlIniciar(f, v),
      });
    },
  },
  {
    key: 'acciones',
    title: t.columnas.acciones,
    width: 120,
    align: 'center',
    render: (f) =>
      h(NTooltip, null, {
        trigger: () =>
          h(
            NButton,
            {
              class: 'wc-boton-herramienta',
              quaternary: true,
              circle: true,
              size: 'small',
              'aria-label': t.configurarTunel,
              onClick: () =>
                void router.push({ name: 'proyectos', query: { sitio: f.sitioId, tunel: '1' } }),
            },
            { icon: () => h(NIcon, null, { default: () => h(Open) }) },
          ),
        default: () => t.configurarTunel,
      }),
  },
]);
</script>

<template>
  <div class="dominios">
    <p class="wc-descripcion-vista">{{ t.descripcion }}</p>
    <p class="config-aclaracion">{{ t.configEnProyectos }}</p>

    <p class="cuenta" data-testid="dominios-cuenta">
      <NIcon class="cuenta-icono"><Globe /></NIcon>
      <span v-if="cuenta?.conectada" class="cuenta-ok">{{ t.cuenta.conectada }}</span>
      <span v-else class="cuenta-no">{{ t.cuenta.noConectada }}</span>
      <NButton size="tiny" text type="primary" @click="router.push({ name: 'tuneles' })">{{
        t.cuenta.gestionar
      }}</NButton>
    </p>

    <AvisoPlegable :titulo="t.limitesTitulo" tipo="info" class="limites">
      {{ t.limites }}
    </AvisoPlegable>

    <EstadoVacio v-if="!filas.length" marco :icono="Globe" :titulo="t.vacioTitulo" :texto="t.vacio">
      <NButton type="primary" @click="router.push({ name: 'proyectos' })">{{
        t.irAProyectos
      }}</NButton>
    </EstadoVacio>

    <NDataTable
      v-else
      :columns="columnas"
      :data="filas"
      :row-key="(f: Fila) => f.sitioId"
      :bordered="false"
      size="small"
      class="tabla"
    />
  </div>
</template>

<style scoped>
.config-aclaracion {
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.cuenta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-2);
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
}
.cuenta-icono {
  color: var(--wc-texto-secundario);
}
.cuenta-ok {
  color: var(--wc-vivo-success);
}
.cuenta-no {
  color: var(--wc-texto-secundario);
}
.limites {
  margin: var(--wc-esp-3) 0;
}
.tabla {
  border-radius: var(--wc-radio-lg);
  overflow: hidden;
  border: 1px solid var(--wc-borde);
}
/* Las celdas se pintan en funciones `render` dentro de NDataTable: necesitan `:deep`. */
.tabla :deep(.celda-sitio) {
  display: flex;
  flex-direction: column;
}
.tabla :deep(.celda-sitio .dominio) {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.tabla :deep(.tenue) {
  opacity: 0.72;
  font-size: var(--wc-texto-sm);
}
.tabla :deep(.url) {
  color: var(--wc-vivo-primary);
  text-decoration: none;
  font-size: var(--wc-texto-sm);
  word-break: break-all;
}
.tabla :deep(.url:hover) {
  text-decoration: underline;
}
.tabla :deep(.estado-reintento) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-2);
}
.tabla :deep(.aviso-reintento) {
  color: var(--texto-error);
  font-size: var(--wc-texto-xs);
}
</style>

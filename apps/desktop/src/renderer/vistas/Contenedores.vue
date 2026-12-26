<script setup lang="ts">
import { Cube, Refresh } from '@vicons/ionicons5';
import ErrorConAyuda from '../componentes/comun/ErrorConAyuda.vue';
import EstadoVacio from '../componentes/EstadoVacio.vue';
import { NAlert, NButton, NIcon, NModal, NSpace, NSpin, NTab, NTabs } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { AccionContenedor, Contenedor, MotorContenedores } from '../../shared/api';
import { api } from '../api';
import FilaContenedor from '../componentes/FilaContenedor.vue';
import AsistenteContenedores from '../componentes/contenedores/AsistenteContenedores.vue';
import PanelCompose from '../componentes/contenedores/PanelCompose.vue';
import PanelMaquinaPodman from '../componentes/contenedores/PanelMaquinaPodman.vue';
import PanelMotores from '../componentes/contenedores/PanelMotores.vue';
import PanelImagenes from '../componentes/contenedores/PanelImagenes.vue';
import PanelVolumenes from '../componentes/contenedores/PanelVolumenes.vue';
import VisorRegistro from '../componentes/contenedores/VisorRegistro.vue';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useContenedores } from '../stores/contenedores';
import { motorDetectado } from '../utilidades/pasosAsistentes';
import EnlaceManual from '../componentes/EnlaceManual.vue';

const t = textos.contenedores;
const tv = textos.estadosVacios;
/**
 * El aviso sin contenedores nombra la orden del motor en uso (23-dic): con Podman decía «docker
 * run». Las órdenes no se traducen, así que basta con cambiarlas en el texto de cada idioma.
 */
const textoVacio = computed(() =>
  tienda.motor === 'podman'
    ? tv.contenedoresVacio.texto
        .replaceAll('docker run', 'podman run')
        .replaceAll('docker compose', 'podman compose')
    : tv.contenedoresVacio.texto,
);
const tg = textos.p3.contenedores;
const tienda = useContenedores();
const { ejecutar, ocupado } = useAccion();

const PESTANAS = ['contenedores', 'imagenes', 'volumenes', 'compose'] as const;
type Pestana = (typeof PESTANAS)[number];
const pestana = ref<Pestana>('contenedores');
const ETIQUETAS: Record<Pestana, string> = {
  contenedores: t.pestanaContenedores,
  imagenes: t.pestanaImagenes,
  volumenes: t.pestanaVolumenes,
  compose: t.pestanaCompose,
};

const cargando = ref(true);
onMounted(() => {
  void ejecutar('detectar', () => tienda.entrar()).finally(() => {
    cargando.value = false;
  });
});
onBeforeUnmount(() => void tienda.salir());

const estado = computed(() => tienda.estadoMotor);
/**
 * La guía (P3) hace falta mientras no haya un motor que responda. Una vez abierta sola, sigue a la
 * vista hasta que la persona la oculte: así se llega al último paso (el contenedor de prueba).
 */
const necesitaGuia = computed(() => tienda.motores !== null && !estado.value?.responde);
const guiaAbierta = ref<boolean | null>(null);
const guiaEnSesion = ref(false);
watch(necesitaGuia, (v) => v && (guiaEnSesion.value = true), { immediate: true });
const mostrarGuia = computed(() => necesitaGuia.value || (guiaAbierta.value ?? guiaEnSesion.value));
/** «Instalar» o «Poner en marcha» de una tarjeta: abre la guía en ese motor y la trae a la vista. */
const preferido = ref<MotorContenedores | null>(null);
const guia = ref<InstanceType<typeof AsistenteContenedores> | null>(null);
/** La tarjeta marcada: la que se pulsó o, si no, el motor en uso o el que ya está instalado. */
const seleccionado = computed(
  () => preferido.value ?? tienda.motor ?? motorDetectado(tienda.motores),
);
/** Un clic en la tarjeta: si el motor responde pasa a usarse; si no, la guía cambia a ese motor. */
function seleccionar(m: MotorContenedores): void {
  preferido.value = m;
  if (!tienda.motores?.find((x) => x.motor === m)?.responde) {
    guiaAbierta.value = true;
    return;
  }
  if (tienda.motor !== m && !ocupado('motor')) {
    void ejecutar('motor', () => tienda.elegirMotor(m));
  }
}
async function preparar(m: MotorContenedores): Promise<void> {
  preferido.value = m;
  guiaAbierta.value = true;
  await nextTick();
  (guia.value?.$el as HTMLElement | undefined)?.scrollIntoView?.({
    behavior: 'smooth',
    block: 'start',
  });
}
const remoto = computed(() => tienda.motores?.some((m) => m.hostRemotoIgnorado) ?? false);

function refrescar(): void {
  void ejecutar('refrescar', async () => {
    await tienda.detectar();
    await tienda.refrescar();
    if (pestana.value === 'imagenes') await tienda.cargarImagenes();
    else if (pestana.value === 'volumenes') await tienda.cargarVolumenes();
    else if (pestana.value === 'compose') await tienda.cargarCompose();
    else void tienda.cargarUso();
  });
}

function abrir(url: string): void {
  void ejecutar('abrir', () => api().sistema.abrirUrl(url));
}

/* ───────────── Acciones (detener, reiniciar y borrar con diálogo) ───────────── */

type AccionConDialogo = 'detener' | 'reiniciar' | 'borrar';
const pedido = ref<{ c: Contenedor; a: AccionConDialogo } | null>(null);

function pedir(c: Contenedor, a: AccionContenedor): void {
  if (a === 'iniciar') {
    void hacer(c, a);
    return;
  }
  pedido.value = { c, a };
}

const nombreDe = (c: Contenedor): string => c.nombre || c.id.slice(0, 12);

function hacer(c: Contenedor, a: AccionContenedor, confirmacion?: true): Promise<unknown> {
  return ejecutar(`accion-${c.id}`, () => tienda.accion(c, a, confirmacion), {
    exito: t.hecho[a](nombreDe(c)),
  });
}

/** Única vía a detener, reiniciar y borrar: el botón Confirmar del diálogo pasa `true`. */
function confirmar(): void {
  const p = pedido.value;
  if (!p) return;
  pedido.value = null;
  if (p.a === 'borrar') {
    void ejecutar(`accion-${p.c.id}`, () => tienda.eliminar(p.c, true), {
      exito: t.hechoBorrado(nombreDe(p.c)),
    });
    return;
  }
  void hacer(p.c, p.a, true);
}

const textoPedido = computed(() => {
  const p = pedido.value;
  if (!p) return { titulo: '', cuerpo: '' };
  if (p.a === 'borrar') {
    return { titulo: t.confirmarBorrarTitulo, cuerpo: t.confirmarBorrar(nombreDe(p.c)) };
  }
  return p.a === 'detener'
    ? { titulo: t.confirmarDetenerTitulo, cuerpo: t.confirmarDetener(nombreDe(p.c)) }
    : { titulo: t.confirmarReiniciarTitulo, cuerpo: t.confirmarReiniciar(nombreDe(p.c)) };
});

/* ───────────── Registros ───────────── */

function registros(c: Contenedor): void {
  if (tienda.registro?.id === c.id && !tienda.registro.compose) {
    void ejecutar('registro', () => tienda.cerrarRegistro());
    return;
  }
  void ejecutar('registro', () => tienda.abrirRegistro(c));
}
</script>

<template>
  <div class="contenedores">
    <div class="wc-cabecera-vista">
      <p class="wc-descripcion-vista">{{ t.descripcion }} <EnlaceManual /></p>
      <NSpace align="center">
        <NButton
          v-if="!necesitaGuia && tienda.motores !== null"
          size="small"
          type="primary"
          ghost
          :aria-expanded="mostrarGuia"
          data-testid="contenedores-guia-alternar"
          @click="guiaAbierta = !mostrarGuia"
        >
          {{ mostrarGuia ? tg.cerrarGuia : tg.abrirGuia }}
        </NButton>
        <NButton size="small" type="info" ghost :loading="ocupado('refrescar')" @click="refrescar">
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ t.refrescar }}
        </NButton>
      </NSpace>
    </div>

    <NSpin
      v-if="cargando && tienda.motores === null"
      :description="t.detectando"
      class="cargando"
    />

    <PanelMotores
      v-if="tienda.motores !== null"
      :motores="tienda.motores"
      :motor="tienda.motor"
      :seleccionado="seleccionado"
      :ocupado="ocupado('motor')"
      @seleccionar="seleccionar"
      @elegir="seleccionar"
      @preparar="preparar"
    />

    <!--
      P3: sin motor, o con el motor apagado o sin máquina, la guía paso a paso dice qué falta y qué
      pulsar. Con todo en marcha no estorba: se abre desde «Guía de instalación».
    -->
    <AsistenteContenedores
      v-if="mostrarGuia"
      ref="guia"
      :motores="tienda.motores"
      :motor="tienda.motor"
      :preferido="preferido"
      :comprobando="ocupado('refrescar')"
      @comprobar="refrescar"
      @elegir="seleccionar"
    />

    <!-- La detección falló (no es «no hay motor»): sin esto la pantalla quedaba en blanco. -->
    <ErrorConAyuda
      v-else-if="!cargando && tienda.motores === null"
      :mensaje="t.errorDetectar"
      :herramienta="textos.nav.contenedores"
      reintentar
      :reintentando="ocupado('refrescar')"
      data-testid="contenedores-error-detectar"
      @reintentar="refrescar"
    />

    <!-- Podman en marcha: su máquina, con apagar (ronda usuario). -->
    <PanelMaquinaPodman
      v-else-if="estado?.motor === 'podman'"
      :responde="estado.responde"
      @cambio="refrescar"
    />

    <NAlert v-if="remoto" type="warning" :show-icon="true" class="nota">{{ t.remoto }}</NAlert>
    <NAlert v-if="estado?.origen === 'path'" type="info" class="nota">
      {{ t.desdePath }}
    </NAlert>

    <template v-if="estado?.responde">
      <NTabs v-model:value="pestana" type="line" size="small" animated>
        <NTab v-for="p in PESTANAS" :key="p" :name="p">{{ ETIQUETAS[p] }}</NTab>
      </NTabs>

      <template v-if="pestana === 'contenedores'">
        <EstadoVacio
          v-if="tienda.lista.length === 0"
          marco
          :icono="Cube"
          :titulo="tv.contenedoresVacio.titulo"
          :texto="textoVacio"
        >
          <NButton
            type="primary"
            ghost
            size="small"
            :loading="ocupado('refrescar')"
            @click="refrescar"
          >
            {{ tv.contenedoresVacio.accion }}
          </NButton>
        </EstadoVacio>
        <div v-else class="tabla">
          <table class="wc-tabla">
            <thead>
              <tr>
                <th>{{ t.columnas.nombre }}</th>
                <th class="larga">{{ t.columnas.imagen }}</th>
                <th>{{ t.columnas.estado }}</th>
                <th>{{ t.columnaUso }}</th>
                <th>{{ t.columnas.puertos }}</th>
                <th>{{ t.columnas.acciones }}</th>
              </tr>
            </thead>
            <tbody>
              <FilaContenedor
                v-for="c in tienda.lista"
                :key="c.id"
                :contenedor="c"
                :uso="tienda.uso[c.id]"
                :ocupado="ocupado(`accion-${c.id}`)"
                :con-registro="tienda.registro?.id === c.id && !tienda.registro.compose"
                @accion="(a) => pedir(c, a)"
                @borrar="pedido = { c, a: 'borrar' }"
                @abrir="abrir"
                @registros="registros(c)"
              />
            </tbody>
          </table>
        </div>
      </template>

      <PanelImagenes v-else-if="pestana === 'imagenes'" :key="String(tienda.motor)" />
      <PanelVolumenes v-else-if="pestana === 'volumenes'" :key="String(tienda.motor)" />
      <PanelCompose v-else :key="String(tienda.motor)" />

      <VisorRegistro
        v-if="tienda.registro"
        :registro="tienda.registro"
        @cerrar="ejecutar('registro', () => tienda.cerrarRegistro())"
        @pausar="tienda.pausarRegistro()"
        @reanudar="tienda.reanudarRegistro()"
        @vaciar="tienda.vaciarRegistro()"
      />
    </template>

    <NModal
      :show="pedido !== null"
      preset="dialog"
      type="warning"
      :title="textoPedido.titulo"
      :positive-text="t.confirmar"
      :negative-text="t.cancelar"
      @positive-click="confirmar"
      @negative-click="pedido = null"
      @close="pedido = null"
      @mask-click="pedido = null"
    >
      {{ textoPedido.cuerpo }}
    </NModal>
  </div>
</template>

<style scoped>
.contenedores {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.parrafo {
  margin: 0 0 var(--wc-esp-2);
}
.cargando {
  margin: var(--wc-esp-6) 0;
}
.tabla {
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--wc-texto-sm);
}
th {
  text-align: left;
  padding: var(--wc-esp-2);
  font-weight: 600;
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.35);
}
</style>

<script setup lang="ts">
import { Apps, ArrowDown, ArrowUp, DocumentText, Refresh } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NModal, NTag } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import type {
  AccionCompose,
  AvisoCompose,
  EstadoCompose,
  ProyectoCompose,
} from '../../../shared/api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { useContenedores } from '../../stores/contenedores';
import BotonPedirAyuda from '../comun/BotonPedirAyuda.vue';
import EstadoVacio from '../EstadoVacio.vue';

/**
 * Proyectos de WolfCore con archivo de Compose: sus servicios y los botones Levantar (up -d),
 * Bajar (down, sin borrar volúmenes) y Registros. Las dos acciones piden confirmación; la de
 * levantar nombra el archivo y avisa de lo que pide (socket, privileged, red o procesos del equipo).
 */
const t = textos.contenedores;
const tc = t.compose;
const tienda = useContenedores();
const { ejecutar, ocupado } = useAccion();

const NOMBRES = { docker: 'Docker', podman: 'Podman' } as const;
/**
 * Lo que el usuario ve en el diálogo: el estado (huella y avisos) tal como estaba al pulsar el botón.
 * Al confirmar se devuelve esa huella: si el archivo o los avisos cambiaron entre tanto, el núcleo
 * lo rechaza como vista desfasada.
 */
const pedido = ref<{
  p: ProyectoCompose;
  a: AccionCompose;
  huella: string;
  avisos: AvisoCompose[];
} | null>(null);

const recargar = (): Promise<unknown> => ejecutar('compose', () => tienda.cargarCompose());
onMounted(() => void recargar());

const estadoDe = (p: ProyectoCompose): EstadoCompose | undefined => tienda.estadosCompose[p.id];

const AVISOS = {
  socket: tc.avisoSocket,
  privilegiado: tc.avisoPrivilegiado,
  montaje_fuera: tc.avisoMontajeFuera,
  cap_add: tc.avisoCapAdd,
  dispositivos: tc.avisoDispositivos,
  security_opt: tc.avisoSecurityOpt,
  red_host: tc.avisoRedHost,
  pid_host: tc.avisoPidHost,
  ipc_host: tc.avisoIpcHost,
  userns_host: tc.avisoUsernsHost,
  build_ssh: tc.avisoBuildSsh,
  build_fuera: tc.avisoBuildFuera,
  archivo_fuera: tc.avisoArchivoFuera,
} as const;

const avisosPedido = computed(() => {
  const p = pedido.value;
  if (!p || p.a !== 'levantar') return [];
  return p.avisos.map((a) => AVISOS[a]);
});

const TIPO_SERVICIO = { corriendo: 'success', detenido: 'default', sin_crear: 'info' } as const;
const TEXTO_SERVICIO = {
  corriendo: tc.estadoCorriendo,
  detenido: tc.estadoDetenido,
  sin_crear: tc.estadoSinCrear,
} as const;

/** Hay estado cargado, Compose responde, el archivo se lee y no declara proveedores. */
function listo(p: ProyectoCompose): boolean {
  const e = estadoDe(p);
  return e !== undefined && e.composeDisponible && !e.error && !e.proveedor;
}

function hayContenedores(p: ProyectoCompose): boolean {
  return (estadoDe(p)?.servicios ?? []).some((s) => s.total > 0);
}

/** Abre el diálogo con lo que hay cargado; sin estado (ni huella) no se puede pedir nada. */
function pedir(p: ProyectoCompose, a: AccionCompose): void {
  const e = estadoDe(p);
  if (!e || !listo(p)) return;
  pedido.value = { p, a, huella: e.huella, avisos: e.avisos };
}

/** Única vía a levantar o bajar: el botón Confirmar del diálogo pasa `true`. */
function confirmar(): void {
  const x = pedido.value;
  if (!x) return;
  pedido.value = null;
  void ejecutar(`compose-${x.p.id}`, () => tienda.accionCompose(x.p.id, x.a, true, x.huella), {
    exito: x.a === 'levantar' ? tc.hechoLevantar(x.p.nombre) : tc.hechoBajar(x.p.nombre),
  });
}

function registros(p: ProyectoCompose): void {
  if (tienda.registro?.compose && tienda.registro.id === p.id) {
    void ejecutar('registro', () => tienda.cerrarRegistro());
    return;
  }
  void ejecutar('registro', () => tienda.abrirRegistroCompose(p));
}
</script>

<template>
  <div class="compose">
    <p class="explicacion">{{ tc.explicacion }}</p>
    <EstadoVacio
      v-if="tienda.proyectosCompose.length === 0"
      marco
      :icono="Apps"
      :titulo="tc.vacioTitulo"
      :texto="tc.vacioTexto"
    />
    <article v-for="p in tienda.proyectosCompose" :key="p.id" class="proyecto">
      <header class="cabecera">
        <div class="titulo">
          <strong>{{ p.nombre }}</strong>
          <code class="archivo">{{ tc.archivo(p.archivo) }}</code>
        </div>
        <div class="botones">
          <NButton
            size="small"
            type="primary"
            ghost
            :disabled="!listo(p)"
            :loading="ocupado(`compose-${p.id}`)"
            @click="pedir(p, 'levantar')"
          >
            <template #icon
              ><NIcon><ArrowUp /></NIcon
            ></template>
            {{ tc.levantar }}
          </NButton>
          <NButton
            type="error"
            ghost
            size="small"
            :disabled="!listo(p) || !hayContenedores(p)"
            :loading="ocupado(`compose-${p.id}`)"
            @click="pedir(p, 'bajar')"
          >
            <template #icon
              ><NIcon><ArrowDown /></NIcon
            ></template>
            {{ tc.bajar }}
          </NButton>
          <NButton
            size="small"
            ghost
            :type="tienda.registro?.compose && tienda.registro.id === p.id ? 'primary' : 'default'"
            :class="{
              'wc-boton-herramienta': !(tienda.registro?.compose && tienda.registro.id === p.id),
            }"
            :disabled="estadoDe(p)?.composeDisponible === false"
            @click="registros(p)"
          >
            <template #icon
              ><NIcon><DocumentText /></NIcon
            ></template>
            {{ tc.registros }}
          </NButton>
        </div>
      </header>

      <NAlert v-if="estadoDe(p)?.composeDisponible === false" type="warning">
        {{ tc.sinCompose(NOMBRES[tienda.motor ?? 'docker']) }}
        <div class="error-salidas">
          <NButton
            size="small"
            type="info"
            ghost
            :loading="ocupado('compose')"
            data-testid="compose-reintentar"
            @click="recargar"
          >
            <template #icon
              ><NIcon><Refresh /></NIcon
            ></template>
            {{ textos.acciones.reintentar }}
          </NButton>
          <BotonPedirAyuda
            :error="tc.sinCompose(NOMBRES[tienda.motor ?? 'docker'])"
            :herramienta="`${textos.nav.contenedores} · ${p.nombre}`"
            size="small"
          />
        </div>
      </NAlert>
      <NAlert v-else-if="estadoDe(p)?.proveedor" type="error">
        {{ tc.bloqueadoProveedor }}
      </NAlert>
      <NAlert v-else-if="estadoDe(p)?.error" type="error">
        {{ tc.errorArchivo }} <code class="error">{{ estadoDe(p)?.error }}</code>
        <div class="error-salidas">
          <NButton
            size="small"
            type="info"
            ghost
            :loading="ocupado('compose')"
            data-testid="compose-reintentar"
            @click="recargar"
          >
            <template #icon
              ><NIcon><Refresh /></NIcon
            ></template>
            {{ textos.acciones.reintentar }}
          </NButton>
          <BotonPedirAyuda
            :error="`${tc.errorArchivo} ${estadoDe(p)?.error}`"
            :herramienta="`${textos.nav.contenedores} · ${p.nombre}`"
            size="small"
          />
        </div>
      </NAlert>
      <ul v-else-if="estadoDe(p)?.servicios.length" class="servicios" :aria-label="tc.servicios">
        <li v-for="s in estadoDe(p)!.servicios" :key="s.nombre">
          <code>{{ s.nombre }}</code>
          <NTag size="small" :bordered="false" :type="TIPO_SERVICIO[s.estado]">
            {{ TEXTO_SERVICIO[s.estado] }}
          </NTag>
          <span v-if="s.total > 0" class="tenue">{{ tc.resumen(s.enMarcha, s.total) }}</span>
        </li>
      </ul>
    </article>

    <NModal
      :show="pedido !== null"
      preset="dialog"
      type="warning"
      :title="pedido?.a === 'levantar' ? tc.confirmarLevantarTitulo : tc.confirmarBajarTitulo"
      :positive-text="pedido?.a === 'levantar' ? tc.levantar : tc.bajar"
      :negative-text="t.cancelar"
      @positive-click="confirmar"
      @negative-click="pedido = null"
      @close="pedido = null"
      @mask-click="pedido = null"
    >
      <p v-if="pedido" class="cuerpo">
        {{
          pedido.a === 'levantar'
            ? tc.confirmarLevantar(pedido.p.nombre, pedido.p.archivo)
            : tc.confirmarBajar(pedido.p.nombre)
        }}
      </p>
      <ul v-if="avisosPedido.length" class="avisos">
        <li v-for="a in avisosPedido" :key="a">{{ a }}</li>
      </ul>
    </NModal>
  </div>
</template>

<style scoped>
.compose {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.explicacion {
  margin: 0;
  max-width: 640px;
  opacity: 0.75;
}
.proyecto {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.3);
  border-radius: var(--wc-radio-md);
}
.cabecera {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--wc-esp-3);
  flex-wrap: wrap;
}
.titulo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.archivo {
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
  word-break: break-all;
}
.botones {
  display: flex;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
.servicios {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.servicios li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
.tenue {
  opacity: 0.72;
  font-size: var(--wc-texto-xs);
}
.error {
  word-break: break-word;
}
.error-salidas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
.cuerpo {
  margin: 0;
}
.avisos {
  margin: var(--wc-esp-3) 0 0;
  padding-left: var(--wc-esp-4);
  color: var(--texto-aviso);
}
</style>

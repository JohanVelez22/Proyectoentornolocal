<script setup lang="ts">
import { Expand, Images, Scan } from '@vicons/ionicons5';
import { NButton, NIcon, NTabPane, NTabs, useMessage } from 'naive-ui';
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref, type Component } from 'vue';
import { useRouter } from 'vue-router';
import type { EstadoCapturaUi, ModoCaptura } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';

const PanelGrabacion = defineAsyncComponent(() => import('./PanelGrabacion.vue'));

/**
 * Captura y grabación de pantalla en una sola herramienta (pestañas «Captura» y «Grabación», G2g).
 * Abre la captura de pantalla (D35). Las ventanas de WolfCore Dev se ocultan un instante para no
 * salir en la imagen; lo capturado no sale del equipo ni se guarda hasta que el usuario lo guarda.
 */
const t = textos.captura.panel;
const { ejecutar, ocupado } = useAccion();
const message = useMessage();
const router = useRouter();
/** La tarjeta de Captura en Ajustes (donde se activa el atajo global). */
const irAAjustes = (): void => {
  void router.push({ name: 'ajustes', query: { foco: 'captura' } });
};
const estado = ref<EstadoCapturaUi | null>(null);
const pestana = ref<'captura' | 'grabacion'>('captura');

onMounted(async () => {
  try {
    estado.value = await api().captura.leer();
  } catch {
    estado.value = null;
  }
});

const MODOS: { id: ModoCaptura; icono: Component; nombre: () => string; ayuda: () => string }[] = [
  { id: 'region', icono: Scan, nombre: () => t.region, ayuda: () => t.regionAyuda },
  { id: 'ventana', icono: Images, nombre: () => t.ventana, ayuda: () => t.ventanaAyuda },
  { id: 'pantalla', icono: Expand, nombre: () => t.pantalla, ayuda: () => t.pantallaAyuda },
];

/** Segundos de cuenta atrás antes de captar TODA la pantalla (F54): el usuario ve qué se va a captar. */
const SEGUNDOS_CUENTA = 3;
const cuenta = ref<number | null>(null);
let relojCuenta: ReturnType<typeof setInterval> | null = null;

function pararCuenta(): void {
  if (relojCuenta) clearInterval(relojCuenta);
  relojCuenta = null;
  cuenta.value = null;
}

function iniciarCuenta(): void {
  pararCuenta();
  cuenta.value = SEGUNDOS_CUENTA;
  relojCuenta = setInterval(() => {
    const quedan = (cuenta.value ?? 1) - 1;
    if (quedan > 0) {
      cuenta.value = quedan;
      return;
    }
    pararCuenta();
    // Si la ventana dejó de verse (cerrada a la bandeja, minimizada…) no se capta nada a ciegas.
    if (document.visibilityState !== 'visible') return;
    void capturar('pantalla');
  }, 1000);
}

/**
 * La cuenta atrás solo tiene sentido mientras el usuario la ve: si oculta, minimiza o deja la
 * ventana, se cancela (cerrar la ventana solo la esconde y el reloj seguiría corriendo).
 */
function alOcultar(): void {
  if (document.hidden) pararCuenta();
}
onMounted(() => {
  document.addEventListener('visibilitychange', alOcultar);
  window.addEventListener('blur', pararCuenta);
});
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', alOcultar);
  window.removeEventListener('blur', pararCuenta);
  pararCuenta();
});

/** «Región» y «Ventana» piden elegir en pantalla; «Pantalla completa» capta ya, así que antes avisa. */
function pedir(modo: ModoCaptura): void {
  if (modo === 'pantalla') iniciarCuenta();
  else void capturar(modo);
}

async function capturar(modo: ModoCaptura): Promise<void> {
  const r = await ejecutar('captura-' + modo, () => api().captura.iniciar(modo));
  if (!r || r.ok) return;
  if (r.codigo === 'captura.permiso_denegado') message.warning(t.permisoDenegado);
  else if (r.codigo === 'captura.ocupada') message.info(t.ocupada);
  else message.error(t.noDisponible);
}
</script>

<template>
  <NTabs v-model:value="pestana" type="line" animated class="pestanas" :aria-label="t.pestanas">
    <NTabPane name="captura" :tab="t.pestanaCaptura" display-directive="show:lazy">
      <div class="herr">
        <p class="herr-tenue">{{ t.ayuda }}</p>
        <div class="modos">
          <NButton
            v-for="m in MODOS"
            :key="m.id"
            type="primary"
            class="modo"
            ghost
            :loading="ocupado('captura-' + m.id)"
            :disabled="(estado !== null && !estado.sistema.disponible) || cuenta !== null"
            :data-modo="m.id"
            @click="pedir(m.id)"
          >
            <template #icon
              ><NIcon><component :is="m.icono" /></NIcon
            ></template>
            <span class="modo-texto">
              <strong>{{ m.nombre() }}</strong>
              <small>{{ m.ayuda() }}</small>
            </span>
          </NButton>
        </div>
        <div v-if="cuenta !== null" class="cuenta" role="alert" data-cuenta>
          <span>{{ t.cuentaPantalla(cuenta) }}</span>
          <NButton ghost size="small" data-cancelar-cuenta @click="pararCuenta">{{
            textos.acciones.cancelar
          }}</NButton>
        </div>
        <p v-if="estado && !estado.sistema.disponible" class="herr-tenue">{{ t.noDisponible }}</p>
        <p v-else-if="estado && estado.atajoActivo && estado.config.atajo" class="herr-tenue">
          {{ t.atajoActivo(estado.config.atajo) }}
        </p>
        <!-- «Se activa en Ajustes»: con un acceso que lleva a esa tarjeta exacta. -->
        <p v-else-if="estado" class="herr-tenue atajo-inactivo">
          {{ t.atajoInactivo }}
          <NButton text type="primary" data-ir-ajustes-captura @click="irAAjustes">{{
            textos.acciones.irA(textos.nav.ajustes)
          }}</NButton>
        </p>
      </div>
    </NTabPane>
    <NTabPane name="grabacion" :tab="t.pestanaGrabacion" display-directive="show:lazy">
      <PanelGrabacion />
    </NTabPane>
  </NTabs>
</template>

<style scoped>
/* Tres opciones con el mismo relleno que las tarjetas de la app y aire entre título y texto (F18). */
.modos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-3) 0;
}
.modo {
  height: auto;
  padding: var(--wc-esp-3) var(--wc-esp-4);
  justify-content: flex-start;
  text-align: start;
}
.modo-texto {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  white-space: normal;
  line-height: var(--wc-interlineado-compacto);
}
.cuenta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  margin-bottom: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-4);
  border: 1px solid var(--acento);
  border-radius: var(--wc-radio-md);
}
.modo-texto small {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
</style>

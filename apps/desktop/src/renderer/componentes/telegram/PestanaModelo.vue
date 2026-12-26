<script setup lang="ts">
import {
  HardwareChipOutline,
  CloudOutline,
  MicOutline,
  SpeedometerOutline,
} from '@vicons/ionicons5';
import {
  NButton,
  NIcon,
  NRadioButton,
  NRadioGroup,
  NSkeleton,
  useDialog,
  useNotification,
} from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { EstadoLobo } from '../../../shared/api';
import { api } from '../../api';
import { mensajeDeError } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { destinoIa } from '../../rutas';
import { useDictado } from '../../stores/dictado';
import { useTelegram } from '../../stores/telegram';
import { idVozNeuronal } from '../../utilidades/colaLecturaNeuronal';
import {
  SELECCION_AUTO,
  usoDelModelo,
  type SeleccionModeloIa,
} from '../../utilidades/selectorModelo';
import SelectorModeloIa from '../SelectorModeloIa.vue';
import TituloSeccion from '../TituloSeccion.vue';

/**
 * Telegram › Modelo (P9a): qué modelo EXACTO responde las preguntas del chat. Reutiliza el selector
 * de IA (Zen-Pas y el Chat): modelos locales y cualquier proveedor configurado. Con uno en la nube
 * dice, sin rodeos, a dónde saldrán los mensajes. La guardia de secretos y la confirmación del
 * primer uso viven en el núcleo y no cambian.
 */
const tp = textos.telegramPantalla;
const t = tp.modelo;
const tq = tp.q9;
const router = useRouter();
const notification = useNotification();
const dialog = useDialog();
const telegram = useTelegram();
const dictado = useDictado();
const estadoIa = ref<EstadoLobo | null>(null);
const ocupado = ref(false);

/** Por encima de esto, medido en la última respuesta, el modelo local se considera lento. */
const LIMITE_LENTO_MS = 20_000;

const e = computed(() => telegram.estado);
const seleccion = computed<SeleccionModeloIa>(() => {
  const x = e.value;
  if (!x) return SELECCION_AUTO;
  if (x.proveedorIa) return { tipo: 'proveedor', id: x.proveedorIa };
  if (x.modeloLocal) return { tipo: 'local', ...x.modeloLocal };
  return SELECCION_AUTO;
});
const uso = computed(() => usoDelModelo(seleccion.value, estadoIa.value));
/** El modelo exacto: «Ollama · qwen2.5-coder:7b» (o el proveedor y su modelo). */
const exacto = computed(() => {
  const u = uso.value.usando;
  if (!u) return null;
  return u.modelo ? `${u.nombre} · ${u.modelo}` : u.nombre;
});
const saleDelEquipo = computed(() => uso.value.usando !== null && !uso.value.usando.local);
const nombreNube = computed(() => uso.value.usando?.nombre ?? '');

const ultima = computed(() => e.value?.ultimaRespuesta ?? null);
const segundos = (ms: number): string => (ms / 1000).toFixed(1);
const lenta = computed(
  () => ultima.value !== null && ultima.value.local && ultima.value.duracionMs > LIMITE_LENTO_MS,
);

async function cargarIa(): Promise<void> {
  try {
    estadoIa.value = await api().lobo.estado();
  } catch (x) {
    notification.error({ title: t.titulo, content: mensajeDeError(x), duration: 7000 });
  }
}

/** No se pudo leer el estado: se ofrece reintentar en vez de cargar para siempre. */
const fallo = ref(false);
async function cargarTodo(): Promise<void> {
  fallo.value = false;
  await Promise.all([telegram.cargar().catch(() => undefined), cargarIa()]);
  fallo.value = !e.value || !estadoIa.value;
}
onMounted(() => {
  telegram.iniciar();
  void cargarTodo();
});

function falloGuardar(x: unknown): void {
  notification.error({
    title: textos.ajustes.telegram.errorGuardar,
    content: mensajeDeError(x),
    duration: 7000,
  });
}

async function guardar(cambios: Parameters<ReturnType<typeof api>['telegram']['configurar']>[0]) {
  if (ocupado.value) return;
  ocupado.value = true;
  try {
    await api().telegram.configurar(cambios);
    await telegram.cargar();
  } catch (x) {
    falloGuardar(x);
  } finally {
    ocupado.value = false;
  }
}

/**
 * B6: el permiso para que los mensajes del chat salgan a un proveedor en la nube solo se da aquí,
 * con su diálogo (desde Telegram ya no se puede).
 */
function permitirNube(): void {
  dialog.warning({
    title: tq.nube.confirmarTitulo.replace('{proveedor}', nombreNube.value),
    content: tq.nube.confirmarTexto,
    positiveText: tq.nube.permitir,
    negativeText: textos.ajustes.telegram.cancelar,
    onPositiveClick: () => guardar({ nubeAceptada: true }),
  });
}
const retirarNube = () => guardar({ nubeAceptada: false });

/** Q9: la voz con que responde el bot es la voz natural elegida en IA › Voz (si lo es). */
const vozNatural = computed(() => idVozNeuronal(dictado.vozLectura));
const modoVoz = computed(() => e.value?.respuestaVoz ?? 'voz');
const elegirModoVoz = (v: 'nunca' | 'voz' | 'siempre') => guardar({ respuestaVoz: v });
// El proceso principal no ve la preferencia de lectura (vive en esta ventana): se le pasa el id.
watch(
  [() => e.value?.vozRespuesta, vozNatural],
  ([actual, deseada]) => {
    if (e.value && actual !== undefined && actual !== deseada) {
      void api()
        .telegram.configurar({ vozRespuesta: deseada })
        .then(() => telegram.cargar())
        .catch(() => undefined);
    }
  },
  { immediate: true },
);

async function elegir(s: SeleccionModeloIa): Promise<void> {
  if (ocupado.value) return;
  ocupado.value = true;
  try {
    if (s.tipo === 'proveedor') await api().telegram.configurar({ proveedorIa: s.id });
    else if (s.tipo === 'local') {
      await api().telegram.configurar({
        proveedorIa: null,
        modeloLocal: { motor: s.motor, modelo: s.modelo },
      });
    } else await api().telegram.configurar({ proveedorIa: null, modeloLocal: null });
    await telegram.cargar();
  } catch (x) {
    notification.error({
      title: textos.ajustes.telegram.errorGuardar,
      content: mensajeDeError(x),
      duration: 7000,
    });
  } finally {
    ocupado.value = false;
  }
}
</script>

<template>
  <div class="pestana">
    <section class="wc-tarjeta-tema tarjeta" data-foco="telegram-modelo">
      <header class="cabeza">
        <h2 class="titulo"><TituloSeccion :icono="HardwareChipOutline" :texto="t.titulo" /></h2>
      </header>
      <p class="ayuda">{{ t.ayuda }}</p>
      <div v-if="(!e || !estadoIa) && fallo">
        <NButton type="info" ghost data-reintentar @click="cargarTodo">{{
          textos.acciones.reintentar
        }}</NButton>
      </div>
      <NSkeleton v-else-if="!e || !estadoIa" text :repeat="3" />
      <template v-else>
        <p v-if="exacto" class="exacto" data-testid="telegram-modelo-exacto">
          <NIcon :size="16" aria-hidden="true">
            <CloudOutline v-if="saleDelEquipo" /><HardwareChipOutline v-else />
          </NIcon>
          <span>{{ t.responde.replace('{modelo}', exacto) }}</span>
        </p>
        <p v-else class="ayuda aviso" role="note">{{ t.sinModelo }}</p>

        <SelectorModeloIa
          id-control="telegram-proveedor"
          :estado="estadoIa"
          :model-value="seleccion"
          :deshabilitado="ocupado"
          @update:model-value="elegir"
          @buscar="cargarIa"
          @ir-a-local="router.push(destinoIa('local'))"
          @ir-a-gratis="router.push(destinoIa('nube'))"
        />

        <div v-if="saleDelEquipo" class="nota nube" role="note" data-testid="telegram-nota-nube">
          <strong>{{ t.nube.replace('{proveedor}', nombreNube) }}</strong>
          <span>{{ tq.nube.ayuda }}</span>
          <span v-if="e.nubeAceptada">{{ textos.ajustes.telegram.iaNubeAceptada }}</span>
          <span v-else>{{ tq.nube.pendiente }}</span>
          <NButton
            v-if="!e.nubeAceptada"
            size="small"
            type="warning"
            :disabled="ocupado"
            data-testid="telegram-nube-permitir"
            @click="permitirNube"
          >
            {{ tq.nube.permitir }}
          </NButton>
          <NButton
            v-else
            size="small"
            type="warning"
            ghost
            :disabled="ocupado"
            data-testid="telegram-nube-retirar"
            @click="retirarNube"
          >
            {{ tq.nube.retirar }}
          </NButton>
        </div>

        <p class="ayuda">{{ t.escribiendo }}</p>
      </template>
    </section>

    <section v-if="e" class="wc-tarjeta-tema tarjeta" data-foco="telegram-voz">
      <header class="cabeza">
        <h2 class="titulo"><TituloSeccion :icono="MicOutline" :texto="tq.voz.titulo" /></h2>
      </header>
      <p class="ayuda">{{ tq.voz.ayuda }}</p>
      <NRadioGroup
        :value="modoVoz"
        :disabled="ocupado"
        name="telegram-respuesta-voz"
        :aria-label="tq.voz.titulo"
        data-testid="telegram-respuesta-voz"
        @update:value="elegirModoVoz"
      >
        <NRadioButton value="nunca" data-tono="neutro">{{ tq.voz.modos.nunca }}</NRadioButton>
        <NRadioButton value="voz" data-tono="info">{{ tq.voz.modos.voz }}</NRadioButton>
        <NRadioButton value="siempre" data-tono="ok">{{ tq.voz.modos.siempre }}</NRadioButton>
      </NRadioGroup>
      <template v-if="modoVoz !== 'nunca'">
        <p v-if="vozNatural" class="exacto" data-testid="telegram-voz-usada">
          <NIcon :size="16" aria-hidden="true"><MicOutline /></NIcon>
          <span>{{ tq.voz.usa.replace('{voz}', vozNatural) }}</span>
        </p>
        <div v-else class="nota" role="note" data-testid="telegram-voz-sin-natural">
          <span>{{ tq.voz.sinNeuronal }}</span>
          <NButton size="small" type="primary" ghost @click="router.push(destinoIa('voz'))">
            {{ tq.voz.irVoz }}
          </NButton>
        </div>
      </template>
    </section>

    <section v-if="ultima" class="wc-tarjeta-tema tarjeta" data-testid="telegram-ultima">
      <p class="exacto">
        <NIcon :size="16" aria-hidden="true"><SpeedometerOutline /></NIcon>
        <span>
          {{
            t.ultima
              .replace('{modelo}', ultima.modelo)
              .replace('{segundos}', segundos(ultima.duracionMs))
          }}
        </span>
      </p>
      <div v-if="lenta" class="nota lenta" role="note" data-testid="telegram-lenta">
        <strong>{{ t.lentaTitulo }}</strong>
        <span>{{ t.lenta.replace('{segundos}', segundos(ultima.duracionMs)) }}</span>
        <NButton size="small" type="primary" ghost @click="router.push(destinoIa('local'))">
          {{ t.irIa }}
        </NButton>
      </div>
    </section>
  </div>
</template>

<style scoped>
.pestana {
  display: flex;
  flex-direction: column;
  gap: var(--wc-rejilla-hueco);
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.ayuda {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.ayuda.aviso {
  color: var(--texto-aviso);
}
.exacto {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.nota {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid color-mix(in srgb, var(--texto-aviso) 45%, transparent);
  background: color-mix(in srgb, var(--texto-aviso) 10%, transparent);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.nota strong {
  color: var(--texto-aviso);
}
</style>

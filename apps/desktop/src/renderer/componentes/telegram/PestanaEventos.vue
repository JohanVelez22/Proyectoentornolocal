<script setup lang="ts">
import { ListOutline } from '@vicons/ionicons5';
import { NButton, useDialog, useNotification } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { EventoTelegram } from '@pel/core';
import { api } from '../../api';
import { mensajeDeError } from '../../composables/useAccion';
import { textos } from '../../i18n';
import TituloSeccion from '../TituloSeccion.vue';

/**
 * Telegram › Eventos (P9a): cada mensaje, comando y respuesta del bot con su id, hora, chat, usuario,
 * tipo, resumen (nunca tokens ni claves), resultado y duración. Se exportan a CSV (el núcleo
 * neutraliza las fórmulas) y también se ven como fuente «Telegram» en Registros. Texto plano.
 */
const tp = textos.telegramPantalla;
const t = tp.eventos;
const ts = textos.ajustes.telegram;
const router = useRouter();
const dialog = useDialog();
const notification = useNotification();

const eventos = ref<EventoTelegram[]>([]);
const ocupado = ref(false);
/** Tope de lo que se pinta de una vez (en disco se guardan hasta 5.000). */
const MAX_PINTADOS = 300;
const mostrados = computed(() => eventos.value.slice(0, MAX_PINTADOS));
const TOPE_GUARDADO = 5000;

async function cargar(): Promise<void> {
  try {
    eventos.value = await api().telegram.eventos();
  } catch {
    eventos.value = [];
  }
}

let refresco: ReturnType<typeof setInterval> | null = null;
onMounted(() => {
  void cargar();
  refresco = setInterval(() => {
    if (!document.hidden) void cargar();
  }, 5000);
});
onBeforeUnmount(() => {
  if (refresco) clearInterval(refresco);
});

function fallo(x: unknown, titulo: string): void {
  notification.error({ title: titulo, content: mensajeDeError(x), duration: 7000 });
}

async function exportar(): Promise<void> {
  if (ocupado.value) return;
  ocupado.value = true;
  try {
    const r = await api().telegram.exportarEventos();
    if (r.guardado) notification.success({ title: t.exportado, duration: 3000 });
  } catch (x) {
    fallo(x, t.errorExportar);
  } finally {
    ocupado.value = false;
  }
}

function borrar(): void {
  dialog.warning({
    title: t.borrarTitulo,
    content: t.borrarTexto,
    positiveText: t.borrar,
    negativeText: ts.cancelar,
    onPositiveClick: async () => {
      try {
        await api().telegram.borrarEventos();
        eventos.value = [];
      } catch (x) {
        fallo(x, ts.errorGuardar);
      }
    },
  });
}

const verEnRegistros = (): void => {
  void router.push({ name: 'registros', query: { fuente: 'telegram' } });
};

const fecha = (iso: string): string =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'medium' });
const duracion = (ms: number | null): string =>
  ms === null ? '' : ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`;
</script>

<template>
  <section class="wc-tarjeta-tema tarjeta" data-foco="telegram-eventos">
    <header class="cabeza">
      <h2 class="titulo"><TituloSeccion :icono="ListOutline" :texto="t.titulo" /></h2>
      <div class="acciones">
        <NButton size="small" secondary :disabled="ocupado" @click="verEnRegistros">
          {{ t.verEnRegistros }}
        </NButton>
        <NButton
          type="success"
          size="small"
          secondary
          :disabled="ocupado || eventos.length === 0"
          data-testid="telegram-exportar"
          @click="exportar"
        >
          {{ t.exportar }}
        </NButton>
        <NButton size="small" secondary :disabled="ocupado || eventos.length === 0" @click="borrar">
          {{ t.borrar }}
        </NButton>
      </div>
    </header>
    <p class="ayuda">{{ t.ayuda }}</p>
    <p class="ayuda">{{ t.tope.replace('{n}', String(TOPE_GUARDADO)) }}</p>
    <p v-if="eventos.length === 0" class="ayuda">{{ t.vacio }}</p>
    <div v-else class="envoltorio" tabindex="0">
      <table class="tabla" data-testid="telegram-eventos">
        <thead>
          <tr>
            <th scope="col">{{ t.columnas.hora }}</th>
            <th scope="col">{{ t.columnas.tipo }}</th>
            <th scope="col">{{ t.columnas.chat }}</th>
            <th scope="col">{{ t.columnas.resumen }}</th>
            <th scope="col">{{ t.columnas.resultado }}</th>
            <th scope="col">{{ t.columnas.duracion }}</th>
            <th scope="col">{{ t.columnas.id }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="e in mostrados" :key="e.id" :data-resultado="e.resultado">
            <td class="num">{{ fecha(e.fecha) }}</td>
            <td>{{ t.tipos[e.tipo] }}</td>
            <td class="quien">
              <span class="num">{{ e.chat ?? '' }}</span>
              <small v-if="e.usuario">@{{ e.usuario }}</small>
            </td>
            <td class="resumen">
              {{ e.resumen }}
              <small v-if="e.modelo" class="modelo">{{ e.modelo }}</small>
              <small v-if="e.repeticiones > 1" class="modelo">×{{ e.repeticiones }}</small>
            </td>
            <td>
              <span class="resultado">{{ t.resultados[e.resultado] }}</span>
              <small
                v-if="e.pin"
                class="pin"
                :data-pin="e.pin"
                :data-testid="`telegram-evento-pin-${e.pin}`"
                >{{ t.pin[e.pin] }}</small
              >
            </td>
            <td class="num">{{ duracion(e.duracionMs) }}</td>
            <td class="num id">{{ e.id }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-4);
  flex-wrap: wrap;
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.ayuda {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.envoltorio {
  max-height: 480px;
  overflow: auto;
}
.tabla {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--wc-texto-sm);
}
.tabla th {
  position: sticky;
  top: 0;
  text-align: left;
  padding: var(--wc-esp-2);
  background: var(--wc-superficie-tarjeta);
  border-bottom: 1px solid color-mix(in srgb, currentColor 20%, transparent);
  font-weight: 600;
  white-space: nowrap;
}
.tabla td {
  padding: var(--wc-esp-2);
  vertical-align: top;
  border-bottom: 1px solid color-mix(in srgb, currentColor 10%, transparent);
}
.num {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.id {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.quien {
  display: flex;
  flex-direction: column;
}
.quien small,
.modelo {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.modelo {
  display: block;
}
.resumen {
  overflow-wrap: anywhere;
  min-width: 160px;
}
.resultado {
  font-weight: 600;
}
[data-resultado='ok'] .resultado {
  color: var(--texto-ok);
}
[data-resultado='error'] .resultado {
  color: var(--texto-error);
}
[data-resultado='ignorado'] .resultado,
[data-resultado='limitado'] .resultado {
  color: var(--texto-aviso);
}
/* P9b: el resultado del PIN, debajo del resultado de la orden. */
.pin {
  display: block;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
}
.pin[data-pin='correcto'] {
  color: var(--texto-ok);
}
.pin[data-pin='incorrecto'] {
  color: var(--texto-error);
}
</style>

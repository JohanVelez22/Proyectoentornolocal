<script setup lang="ts">
import { CopyOutline, ListOutline, TrashOutline } from '@vicons/ionicons5';
import { NButton, NIcon, useDialog, useNotification } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { EventoTelegram } from '@pel/core';
import { api } from '../../api';
import { useAvisoGuardado } from '../../composables/useAvisoGuardado';
import { mensajeDeError } from '../../composables/useAccion';
import { textos } from '../../i18n';
import TituloSeccion from '../TituloSeccion.vue';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

const { avisarGuardado } = useAvisoGuardado();

/**
 * Telegram › Eventos (P9a): cada mensaje, comando y respuesta del bot con su id, hora, chat, usuario,
 * tipo, resumen (nunca tokens ni claves), resultado y duración. Se exportan a CSV (el núcleo
 * neutraliza las fórmulas) y también se ven como fuente «Telegram» en Registros. Texto plano.
 *
 * Sirve a los dos canales (`canal`): los de WhatsApp son propios y no salen en Registros.
 */
const props = withDefaults(defineProps<{ canal?: 'telegram' | 'whatsapp' }>(), {
  canal: 'telegram',
});
const deWhatsApp = props.canal === 'whatsapp';
const fuente = () => (deWhatsApp ? api().whatsapp : api().telegram);
const tp = textos.telegramPantalla;
const t = tp.eventos;
const tq = tp.q9;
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
    eventos.value = await fuente().eventos();
  } catch {
    // Se conserva lo que ya se veía: un fallo al leer no es «no hay eventos». Vuelve a leer en 5 s.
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
    const r = await fuente().exportarEventos();
    if (r.guardado) avisarGuardado(r.ruta, t.exportado);
  } catch (x) {
    fallo(x, t.errorExportar);
  } finally {
    ocupado.value = false;
  }
}

function borrar(): void {
  dialog.warning({
    title: deWhatsApp ? textos.p11d.remoto.secciones.borrarEventosTitulo : t.borrarTitulo,
    content: deWhatsApp ? textos.p11d.remoto.secciones.borrarEventosTexto : t.borrarTexto,
    positiveText: t.borrar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: ts.cancelar,
    onPositiveClick: async () => {
      try {
        await fuente().borrarEventos();
        eventos.value = [];
      } catch (x) {
        fallo(x, deWhatsApp ? textos.p11d.remoto.secciones.errorBorrar : ts.errorGuardar);
      }
    },
  });
}

const verEnRegistros = (): void => {
  void router.push({ name: 'registros', query: { fuente: 'telegram' } });
};

/** Q9: un solo resultado por fila: con PIN, «PIN correcto/incorrecto» (es lo que importa). */
const resultadoDe = (e: EventoTelegram): { texto: string; tono: string } =>
  e.pin
    ? { texto: t.pin[e.pin], tono: e.pin === 'correcto' ? 'ok' : 'error' }
    : { texto: t.resultados[e.resultado], tono: e.resultado };
const resumenCompleto = (e: EventoTelegram): string =>
  [e.resumen, e.modelo, e.repeticiones > 1 ? `×${e.repeticiones}` : null]
    .filter((x) => x)
    .join(' · ');

async function copiarId(id: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(id);
    notification.success({ title: tq.eventos.idCopiado, duration: 2000 });
  } catch {
    // Sin permiso del portapapeles: el id sigue en su título.
  }
}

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
        <NButton
          v-if="!deWhatsApp"
          size="small"
          type="info"
          ghost
          :disabled="ocupado"
          @click="verEnRegistros"
        >
          {{ t.verEnRegistros }}
        </NButton>
        <NButton
          type="success"
          size="small"
          ghost
          :disabled="ocupado || eventos.length === 0"
          data-testid="telegram-exportar"
          @click="exportar"
        >
          {{ t.exportar }}
        </NButton>
        <NButton
          type="error"
          size="small"
          ghost
          :disabled="ocupado || eventos.length === 0"
          data-testid="telegram-borrar-eventos"
          @click="borrar"
        >
          <template #icon
            ><NIcon><TrashOutline /></NIcon
          ></template>
          {{ t.borrar }}
        </NButton>
      </div>
    </header>
    <p class="ayuda">{{ t.ayuda }}</p>
    <p class="ayuda">{{ t.tope.replace('{n}', String(TOPE_GUARDADO)) }}</p>
    <p v-if="eventos.length === 0" class="ayuda">{{ t.vacio }}</p>
    <div v-else class="envoltorio" tabindex="0">
      <table class="wc-tabla tabla" data-testid="telegram-eventos">
        <colgroup>
          <col class="c-hora" />
          <col class="c-tipo" />
          <col class="c-chat" />
          <col class="c-resumen" />
          <col class="c-resultado" />
          <col class="c-duracion" />
          <col class="c-id" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" :title="t.columnas.hora">{{ t.columnas.hora }}</th>
            <th scope="col" :title="t.columnas.tipo">{{ t.columnas.tipo }}</th>
            <th scope="col" :title="t.columnas.chat">{{ t.columnas.chat }}</th>
            <th class="larga" scope="col" :title="t.columnas.resumen">{{ t.columnas.resumen }}</th>
            <th scope="col" :title="t.columnas.resultado">{{ t.columnas.resultado }}</th>
            <th scope="col" :title="t.columnas.duracion">{{ t.columnas.duracion }}</th>
            <th scope="col" :title="t.columnas.id">{{ t.columnas.id }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="e in mostrados" :key="e.id" :data-resultado="e.resultado">
            <td class="num">{{ fecha(e.fecha) }}</td>
            <td class="corta">{{ t.tipos[e.tipo] }}</td>
            <td class="corta" :title="e.usuario ? `${e.chat ?? ''} · @${e.usuario}` : undefined">
              <span class="num">{{ e.chat ?? '' }}</span>
              <small v-if="e.usuario" class="usuario"> @{{ e.usuario }}</small>
            </td>
            <td class="larga corta resumen" :title="resumenCompleto(e)">
              {{ e.resumen }}
              <small v-if="e.modelo" class="modelo"> · {{ e.modelo }}</small>
              <small v-if="e.repeticiones > 1" class="modelo"> ×{{ e.repeticiones }}</small>
            </td>
            <td class="corta">
              <span
                class="etiqueta"
                :data-tono="resultadoDe(e).tono"
                :data-pin="e.pin ?? undefined"
                :data-testid="e.pin ? `telegram-evento-pin-${e.pin}` : undefined"
                >{{ resultadoDe(e).texto }}</span
              >
            </td>
            <td class="num derecha">{{ duracion(e.duracionMs) }}</td>
            <td class="id">
              <span class="id-texto" :title="e.id">{{ e.id }}</span>
              <button
                type="button"
                class="copiar"
                :aria-label="`${tq.eventos.copiarId}: ${e.id}`"
                :title="tq.eventos.copiarId"
                @click="copiarId(e.id)"
              >
                <NIcon :size="14" aria-hidden="true"><CopyOutline /></NIcon>
              </button>
            </td>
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
/* Q9: la tabla ocupa el ancho de la ventana y el alto que queda; la cabecera queda fija. */
.envoltorio {
  max-height: max(320px, calc(100vh - 330px));
  overflow: auto;
  border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
  border-radius: var(--wc-radio-md);
}
.tabla {
  width: 100%;
  /* Por debajo, la tabla se desplaza a lo ancho: el resumen nunca queda ilegible. */
  min-width: 1000px;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: var(--wc-texto-sm);
}
/* Columnas proporcionales: el resumen se lleva lo que sobra; duración e id, compactas. */
.c-hora {
  width: 178px;
}
.c-tipo {
  width: 104px;
}
.c-chat {
  width: 14%;
}
.c-resultado {
  width: 132px;
}
.c-duracion {
  width: 96px;
}
.c-id {
  width: 112px;
}
.tabla th {
  position: sticky;
  top: 0;
  z-index: 1;
  text-align: left;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  background: var(--wc-superficie-tarjeta);
  box-shadow: inset 0 -1px 0 color-mix(in srgb, currentColor 20%, transparent);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tabla td {
  height: 40px;
  padding: 0 var(--wc-esp-3);
  vertical-align: middle;
  border-bottom: 1px solid color-mix(in srgb, currentColor 10%, transparent);
}
.tabla tbody tr:hover td {
  background: color-mix(in srgb, currentColor 4%, transparent);
}
/* Filas de una línea: lo que no cabe se corta con «…» y se lee entero en el título. */
.corta,
.num {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.num {
  font-variant-numeric: tabular-nums;
}
.derecha {
  text-align: right;
}
.usuario,
.modelo {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.etiqueta {
  display: inline-block;
  max-width: 100%;
  padding: 1px var(--wc-esp-2);
  border-radius: 999px;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  line-height: 1.6;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
  color: var(--tono);
  background: color-mix(in srgb, var(--tono) 13%, transparent);
  border: 1px solid color-mix(in srgb, var(--tono) 35%, transparent);
  --tono: var(--wc-texto-secundario);
}
.etiqueta[data-tono='ok'] {
  --tono: var(--texto-ok);
}
.etiqueta[data-tono='error'] {
  --tono: var(--texto-error);
}
.etiqueta[data-tono='ignorado'],
.etiqueta[data-tono='limitado'] {
  --tono: var(--texto-aviso);
}
.id {
  white-space: nowrap;
}
.id-texto {
  display: inline-block;
  max-width: calc(100% - 26px);
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.copiar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-left: 2px;
  padding: 0;
  border: 0;
  border-radius: var(--wc-radio-sm);
  background: transparent;
  color: var(--wc-texto-secundario);
  cursor: pointer;
  vertical-align: middle;
}
.copiar:hover,
.copiar:focus-visible {
  color: var(--wc-texto-principal);
  background: color-mix(in srgb, currentColor 10%, transparent);
}
</style>

<script setup lang="ts">
import {
  ArrowDownCircleOutline,
  ArrowUpCircleOutline,
  ChatbubblesOutline,
  CheckmarkDoneOutline,
  InformationCircleOutline,
  MicOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon, NSwitch, useNotification } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { EntradaRegistroTelegram } from '@pel/core';
import { api } from '../../api';
import { mensajeDeError } from '../../composables/useAccion';
import { useDesplazamientoPegado } from '../../composables/useDesplazamientoPegado';
import { textos } from '../../i18n';
import { useTelegram } from '../../stores/telegram';
import BotonIrAlFinal from '../BotonIrAlFinal.vue';
import LoboCabeza from '../LoboCabeza.vue';
import TituloSeccion from '../TituloSeccion.vue';

/**
 * Telegram › Conversación (P9a): el registro local de lo recibido y enviado. «Recibido» y «Enviado»
 * se distinguen por icono Y color (tokens del tema con contraste AA), nunca solo por color. «Ver
 * como chat» lo pinta como burbujas: recibido a la izquierda, enviado a la derecha, con la hora.
 * Todo es texto plano interpolado: lo escrito en Telegram es un dato, no marcado.
 *
 * Sirve a los dos canales (`canal`): WhatsApp tiene su propio registro y sus colores.
 */
const props = withDefaults(defineProps<{ canal?: 'telegram' | 'whatsapp' }>(), {
  canal: 'telegram',
});
const deWhatsApp = props.canal === 'whatsapp';
const fuente = () => (deWhatsApp ? api().whatsapp : api().telegram);
const tp = textos.telegramPantalla;
const t = tp.conversacion;
const tc = tp.q9.chat;
const ts = textos.ajustes.telegram;
const notification = useNotification();
const telegram = useTelegram();

const registro = ref<EntradaRegistroTelegram[]>([]);
/** Se abre como en Telegram; la lista con fechas completas queda a un toque. */
const comoChat = ref(true);
const ocupado = ref(false);

/** El registro viene del más nuevo al más viejo; el chat se lee de arriba abajo. */
const MAX_MOSTRADAS = 100;
const lista = computed(() => registro.value.slice(0, MAX_MOSTRADAS));
/** El chat es la conversación: los fallos de conexión se ven en la lista y en Eventos, no aquí. */
const cronologica = computed(() =>
  registro.value
    .filter((r) => r.sentido !== 'sistema' || r.tipo !== 'error')
    .slice(0, MAX_MOSTRADAS)
    .reverse(),
);
/** Un PIN o una confirmación se anotan sin su texto: se ve que se escribió algo, nunca qué. */
const OCULTO = '••••';

/** Los chats ajenos ignorados solo los cuenta el bot de Telegram. */
const ignorados = computed(() => telegram.estado?.ignorados ?? 0);

async function cargar(): Promise<void> {
  try {
    registro.value = await fuente().registro();
  } catch {
    // Se conserva lo que ya se veía: un fallo al leer no es «no hay mensajes». Vuelve a leer solo.
  }
}

let refresco: ReturnType<typeof setInterval> | null = null;
/** El nombre y el estado del bot solo existen en Telegram. */
function cargarBot(): void {
  if (!deWhatsApp) void telegram.cargar().catch(() => undefined);
}
onMounted(() => {
  if (!deWhatsApp) telegram.iniciar();
  cargarBot();
  void cargar();
  // El registro cambia con cada mensaje: se lee de nuevo con calma mientras la pantalla está a la vista.
  refresco = setInterval(() => {
    if (!document.hidden) {
      void cargar();
      cargarBot();
    }
  }, 5000);
});
onBeforeUnmount(() => {
  if (refresco) clearInterval(refresco);
});

async function borrar(): Promise<void> {
  if (ocupado.value) return;
  ocupado.value = true;
  try {
    await fuente().borrarRegistro();
    registro.value = [];
  } catch (x) {
    notification.error({
      title: deWhatsApp ? textos.p11d.remoto.secciones.errorBorrar : ts.errorGuardar,
      content: mensajeDeError(x),
      duration: 7000,
    });
  } finally {
    ocupado.value = false;
  }
}

const sentido = (s: EntradaRegistroTelegram['sentido']): string =>
  s === 'recibido' ? ts.sentidoRecibido : s === 'enviado' ? ts.sentidoEnviado : ts.sentidoSistema;
const fecha = (iso: string): string =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'medium' });
const hora = (iso: string): string =>
  new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
const etiquetaBurbuja = (r: EntradaRegistroTelegram): string =>
  (r.sentido === 'enviado' ? t.mensajeEnviado : t.mensajeRecibido).replace('{hora}', hora(r.fecha));

/** Día local (AAAA-MM-DD) de una fecha ISO, para los separadores. */
const dia = (iso: string): string => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const nombreDia = (iso: string): string => {
  const hoy = new Date();
  const ayer = new Date(hoy.getTime() - 86_400_000);
  if (dia(iso) === dia(hoy.toISOString())) return tc.hoy;
  if (dia(iso) === dia(ayer.toISOString())) return tc.ayer;
  return new Date(iso).toLocaleDateString(undefined, { dateStyle: 'long' });
};

/**
 * Q9: la vista de chat como en Telegram. Lo que la persona escribe (recibido por el bot) va a la
 * derecha; lo del bot (Zen-Pas), a la izquierda con el lobo. Un separador por día y, en cada
 * grupo seguido del mismo lado, solo la última burbuja lleva colita (y el avatar).
 */
interface FilaChat {
  clave: string;
  tipo: 'dia' | 'mensaje';
  r?: EntradaRegistroTelegram;
  texto?: string;
  ultimaDelGrupo?: boolean;
}
const lado = (r: EntradaRegistroTelegram): string => (r.sentido === 'sistema' ? 's' : r.sentido);
const filasChat = computed<FilaChat[]>(() => {
  const out: FilaChat[] = [];
  const lista = cronologica.value;
  let ultimoDia = '';
  lista.forEach((r, i) => {
    const d = dia(r.fecha);
    if (d !== ultimoDia) {
      out.push({ clave: `d-${d}`, tipo: 'dia', texto: nombreDia(r.fecha) });
      ultimoDia = d;
    }
    const sig = lista[i + 1];
    out.push({
      clave: `m-${i}`,
      tipo: 'mensaje',
      r,
      ultimaDelGrupo: !sig || lado(sig) !== lado(r) || dia(sig.fecha) !== d,
    });
  });
  return out;
});

/**
 * Como en Telegram, la vista de chat abre abajo (lo último). Lo que llega después baja la vista
 * solo si la persona ya estaba abajo; si subió a leer, aparece «Ir al final» con la cuenta (P1).
 */
const listaChat = ref<HTMLElement | null>(null);
const desplazamiento = useDesplazamientoPegado(listaChat);
watch(
  comoChat,
  (v) => {
    if (v) void desplazamiento.seguir({ forzar: true });
  },
  { immediate: true },
);
watch(
  () => cronologica.value.at(-1)?.fecha,
  (fecha, antes) => {
    if (!comoChat.value || fecha === undefined) return;
    const llegaron =
      antes === undefined ? 0 : cronologica.value.filter((r) => r.fecha > antes).length;
    void desplazamiento.seguir({ forzar: antes === undefined, nuevos: llegaron });
  },
);

/** Trozos de un mensaje: las órdenes (`/estado`) van en el color de los enlaces, como en Telegram. */
const trozos = (texto: string): { orden: boolean; texto: string }[] =>
  texto
    .split(/(?<=^|\s)(\/[a-z_]{2,32})(?=\s|$|[.,:;])/)
    .map((x, i) => ({ orden: i % 2 === 1, texto: x }))
    .filter((x) => x.texto !== '');
const bot = computed(() => (deWhatsApp ? null : (telegram.estado?.bot ?? null)));
const subtitulo = computed(() =>
  deWhatsApp ? 'WhatsApp' : bot.value?.usuario ? `@${bot.value.usuario} · bot` : 'bot',
);

/** Duración de una nota: «0:07», «1:42». */
const duracionNota = (s: number): string =>
  `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
/**
 * Barras de la forma de onda: el audio no se guarda (privacidad), así que la forma es decorativa,
 * fija para cada nota (sale de su fecha y su duración) y no dice nada de lo que se habló.
 */
function barras(r: EntradaRegistroTelegram): number[] {
  let x = 0;
  for (const c of `${r.fecha}|${r.voz ?? 0}`) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  const n = 28;
  return Array.from({ length: n }, (_, i) => {
    x = (x * 1103515245 + 12345) >>> 0;
    const envolvente = Math.sin((Math.PI * (i + 0.5)) / n) * 0.6 + 0.4;
    return Math.round((0.25 + ((x >>> 8) % 1000) / 1333) * envolvente * 100);
  });
}
</script>

<template>
  <section class="wc-tarjeta-tema tarjeta" data-foco="telegram-conversacion">
    <header class="cabeza">
      <h2 class="titulo"><TituloSeccion :icono="ChatbubblesOutline" :texto="t.titulo" /></h2>
      <label class="interruptor">
        <span>{{ t.verComoChat }}</span>
        <NSwitch v-model:value="comoChat" :aria-label="t.verComoChat" />
      </label>
    </header>
    <p class="ayuda">{{ t.ayuda }}</p>
    <p v-if="!deWhatsApp" class="ayuda" data-testid="telegram-ignorados">
      {{ ts.ignorados.replace('{n}', String(ignorados)) }}
    </p>
    <p v-if="registro.length === 0 || (comoChat && cronologica.length === 0)" class="ayuda">
      {{ ts.registroVacio }}
    </p>

    <!-- Lista con colores e iconos por sentido. -->
    <ul v-else-if="!comoChat" class="registro" tabindex="0" data-testid="telegram-lista">
      <li v-for="(r, i) in lista" :key="i" :data-sentido="r.sentido">
        <time :datetime="r.fecha">{{ fecha(r.fecha) }}</time>
        <strong class="sentido">
          <NIcon :size="16" aria-hidden="true">
            <ArrowDownCircleOutline v-if="r.sentido === 'recibido'" />
            <ArrowUpCircleOutline v-else-if="r.sentido === 'enviado'" />
            <InformationCircleOutline v-else />
          </NIcon>
          {{ sentido(r.sentido) }}
        </strong>
        <span class="texto">{{ r.texto }}</span>
      </li>
    </ul>

    <!-- Q9: como en Telegram: lo propio a la derecha, el bot (el lobo) a la izquierda. -->
    <div v-else class="zona-pegada" :data-canal="canal">
      <div class="barra-chat">
        <span class="avatar-barra" aria-hidden="true"><LoboCabeza :tamano="38" /></span>
        <span class="quien"
          ><strong>{{ bot?.nombre || 'Zen-Pas' }}</strong
          ><small>{{ subtitulo }}</small></span
        >
      </div>
      <ol
        ref="listaChat"
        class="chat"
        tabindex="0"
        data-testid="telegram-chat"
        @scroll.passive="desplazamiento.alDesplazar"
        @wheel.passive="desplazamiento.alRueda"
      >
        <template v-for="f in filasChat" :key="f.clave">
          <li v-if="f.tipo === 'dia'" class="separador" role="separator">
            <span>{{ f.texto }}</span>
          </li>
          <li
            v-else-if="f.r"
            :class="['fila-chat', f.r.sentido, { cola: f.ultimaDelGrupo }]"
            :data-sentido="f.r.sentido"
          >
            <span v-if="f.r.sentido === 'enviado'" class="avatar" :title="tc.avatar">
              <LoboCabeza v-if="f.ultimaDelGrupo" :tamano="30" />
            </span>
            <div
              :class="['burbuja', f.r.sentido, { voz: f.r.voz !== undefined }]"
              :aria-label="etiquetaBurbuja(f.r)"
            >
              <span v-if="f.r.sentido === 'sistema'" class="aviso-sistema">
                <NIcon :size="14" aria-hidden="true"><InformationCircleOutline /></NIcon>
                {{ f.r.texto || t.sistema }}
              </span>
              <template v-else>
                <!-- Nota de voz: el audio no se guarda; se ve su forma y la transcripción. -->
                <div
                  v-if="f.r.voz !== undefined"
                  class="nota-voz"
                  data-testid="telegram-nota-voz"
                  :title="tc.sinAudio"
                >
                  <span class="boton-voz" aria-hidden="true">
                    <NIcon :size="18"><MicOutline /></NIcon>
                  </span>
                  <span class="onda" aria-hidden="true">
                    <i v-for="(b, j) in barras(f.r)" :key="j" :style="{ height: `${b}%` }" />
                  </span>
                  <span class="duracion">
                    <span class="sr">{{
                      f.r.sentido === 'enviado' ? tc.respuestaVoz : tc.notaVoz
                    }}</span>
                    {{ duracionNota(f.r.voz) }}
                  </span>
                </div>
                <details v-if="f.r.voz !== undefined && f.r.texto" class="transcripcion">
                  <summary>{{ tc.transcripcion }}</summary>
                  <span class="cuerpo" dir="auto">{{ f.r.texto }}</span>
                </details>
                <span v-else-if="f.r.voz === undefined" class="cuerpo con-hora" dir="auto"
                  ><template v-for="(x, j) in trozos(f.r.texto || OCULTO)" :key="j"
                    ><span v-if="x.orden" class="orden">{{ x.texto }}</span
                    ><template v-else>{{ x.texto }}</template></template
                  ></span
                >
                <span class="pie">
                  <time class="hora" :datetime="f.r.fecha">{{ hora(f.r.fecha) }}</time>
                  <NIcon
                    v-if="f.r.sentido === 'recibido'"
                    class="checks"
                    :size="15"
                    role="img"
                    :aria-label="tc.entregado"
                  >
                    <CheckmarkDoneOutline />
                  </NIcon>
                </span>
              </template>
            </div>
          </li>
        </template>
      </ol>
      <BotonIrAlFinal
        :visible="desplazamiento.mostrarBoton.value"
        :nuevos="desplazamiento.nuevos.value"
        @ir="desplazamiento.irAlFinal"
      />
    </div>

    <div v-if="registro.length > 0" class="acciones">
      <NButton size="small" type="error" ghost :disabled="ocupado" @click="borrar">
        <template #icon
          ><NIcon><TrashOutline /></NIcon
        ></template>
        {{ ts.registroBorrar }}
      </NButton>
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
.interruptor {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.ayuda {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.acciones {
  display: flex;
  gap: var(--wc-esp-2);
}
/* Colores por sentido: tokens de texto del tema (AA sobre la superficie de la tarjeta). */
[data-sentido='recibido'] {
  --tono: var(--texto-enlace);
}
[data-sentido='enviado'] {
  --tono: var(--texto-ok);
}
[data-sentido='sistema'] {
  --tono: var(--wc-texto-secundario);
}
.registro {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 420px;
  overflow: auto;
  font-size: var(--wc-texto-sm);
}
.registro li {
  display: grid;
  grid-template-columns: 170px 110px 1fr;
  gap: var(--wc-esp-3);
  align-items: baseline;
  padding: var(--wc-esp-2) var(--wc-esp-2);
  border-left: 3px solid var(--tono);
  border-bottom: 1px solid color-mix(in srgb, currentColor 10%, transparent);
}
.registro time {
  color: var(--wc-texto-secundario);
  font-variant-numeric: tabular-nums;
}
.sentido {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  color: var(--tono);
}
.texto {
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
@media (max-width: 760px) {
  .registro li {
    grid-template-columns: 1fr;
    gap: var(--wc-esp-1);
  }
}
/*
 * El chat con los colores de Telegram (claro, y el azul noche en oscuro): cabecera con el bot,
 * fondo con dibujos, burbuja propia a la derecha y la del bot a la izquierda, con su colita y la
 * hora dentro del globo. Colores propios a propósito: se tiene que reconocer de un vistazo.
 */
/* Envuelve la conversación para colocar «Ir al final» encima (P1). */
.zona-pegada {
  --tg-barra: #ffffff;
  --tg-fondo: linear-gradient(160deg, #dbddbb 0%, #b5d0a4 38%, #8fc1a4 70%, #d5d88d 100%);
  --tg-dibujos: url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22148%22 height=%22132%22 fill=%22none%22 stroke=%22%233d6b4a%22 stroke-width=%221.5%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M14 18l22-9-7 22-5-8z%22/%3E%3Cpath d=%22M70 12l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z%22/%3E%3Crect x=%22112%22 y=%2212%22 width=%2220%22 height=%2215%22 rx=%224%22/%3E%3Cpath d=%22M117 27v5l6-5%22/%3E%3Cpath d=%22M24 62c-7-6-4-13 1-13 3 0 4 3 4 3s1-3 4-3c5 0 8 7-9 17%22/%3E%3Ccircle cx=%2276%22 cy=%2262%22 r=%229%22/%3E%3Cpath d=%22M76 57v5l4 3%22/%3E%3Cpath d=%22M112 70V54l14-3v15%22/%3E%3Ccircle cx=%22109%22 cy=%2270%22 r=%223%22/%3E%3Ccircle cx=%22123%22 cy=%2266%22 r=%223%22/%3E%3Cpath d=%22M14 104h18v13H14z%22/%3E%3Cpath d=%22M14 104l9 7 9-7%22/%3E%3Cpath d=%22M66 114l6-16 14 10z%22/%3E%3Cpath d=%22M112 100l5-6 4 6 5-6v12a7 7 0 0 1-14 0z%22/%3E%3C/svg%3E');
  --tg-dibujos-a: 0.2;
  --tg-propia: #eeffde;
  --tg-bot: #ffffff;
  --tg-texto: #0f1419;
  --tg-hora-propia: #35743a;
  --tg-hora-bot: #5f6b76;
  --tg-checks: #2f8f36;
  --tg-enlace: #1c6fb8;
  --tg-pastilla: rgba(42, 78, 50, 0.86);
  --tg-voz: #3390ec;
  position: relative;
  overflow: hidden;
  background: var(--tg-fondo);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-lg);
  color: var(--tg-texto);
}
:root[data-tema='oscuro'] .zona-pegada {
  --tg-barra: #17212b;
  --tg-fondo: linear-gradient(160deg, #0e1621 0%, #12202f 55%, #0e1621 100%);
  --tg-dibujos: url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22148%22 height=%22132%22 fill=%22none%22 stroke=%22%237fa6cc%22 stroke-width=%221.5%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M14 18l22-9-7 22-5-8z%22/%3E%3Cpath d=%22M70 12l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z%22/%3E%3Crect x=%22112%22 y=%2212%22 width=%2220%22 height=%2215%22 rx=%224%22/%3E%3Cpath d=%22M117 27v5l6-5%22/%3E%3Cpath d=%22M24 62c-7-6-4-13 1-13 3 0 4 3 4 3s1-3 4-3c5 0 8 7-9 17%22/%3E%3Ccircle cx=%2276%22 cy=%2262%22 r=%229%22/%3E%3Cpath d=%22M76 57v5l4 3%22/%3E%3Cpath d=%22M112 70V54l14-3v15%22/%3E%3Ccircle cx=%22109%22 cy=%2270%22 r=%223%22/%3E%3Ccircle cx=%22123%22 cy=%2266%22 r=%223%22/%3E%3Cpath d=%22M14 104h18v13H14z%22/%3E%3Cpath d=%22M14 104l9 7 9-7%22/%3E%3Cpath d=%22M66 114l6-16 14 10z%22/%3E%3Cpath d=%22M112 100l5-6 4 6 5-6v12a7 7 0 0 1-14 0z%22/%3E%3C/svg%3E');
  --tg-dibujos-a: 0.1;
  --tg-propia: #2b5278;
  --tg-bot: #182533;
  --tg-texto: #f5f7fa;
  --tg-hora-propia: #a9cbea;
  --tg-hora-bot: #93a5b5;
  --tg-checks: #7cc4ff;
  --tg-enlace: #a9d6ff;
  --tg-pastilla: rgba(24, 37, 51, 0.88);
  --tg-voz: #5aa9ee;
}
/* WhatsApp: los mismos globos con sus colores, para no confundir un canal con otro. */
.zona-pegada[data-canal='whatsapp'] {
  --tg-fondo: #efeae2;
  --tg-propia: #d9fdd3;
  --tg-checks: #1f7ae0;
}
:root[data-tema='oscuro'] .zona-pegada[data-canal='whatsapp'] {
  --tg-barra: #202c33;
  --tg-fondo: #0b141a;
  --tg-propia: #005c4b;
  --tg-bot: #202c33;
  --tg-hora-propia: #b6d9d1;
  --tg-pastilla: rgba(32, 44, 51, 0.92);
}
.barra-chat {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-4);
  background: var(--tg-barra);
  border-bottom: 1px solid color-mix(in srgb, var(--tg-texto) 12%, transparent);
}
.avatar-barra {
  display: inline-flex;
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  overflow: hidden;
}
.quien {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.3;
}
.quien strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.quien small {
  color: var(--tg-hora-bot);
  font-size: var(--wc-texto-xs);
}
.chat {
  --burbuja-propia: var(--tg-propia);
  --burbuja-bot: var(--tg-bot);
  position: relative;
  list-style: none;
  margin: 0;
  padding: var(--wc-esp-3) var(--wc-esp-4);
  min-height: 280px;
  max-height: max(360px, calc(100vh - 400px));
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
/* Los dibujos van detrás de los mensajes y no se desplazan con ellos, como en Telegram. */
.zona-pegada::before {
  content: '';
  position: absolute;
  inset: 55px 0 0;
  background-image: var(--tg-dibujos);
  opacity: var(--tg-dibujos-a);
  pointer-events: none;
}
.separador {
  align-self: center;
  margin: var(--wc-esp-2) 0;
}
.separador span {
  display: inline-block;
  padding: 2px var(--wc-esp-3);
  border-radius: 999px;
  background: var(--tg-pastilla);
  color: #fff;
  font-size: var(--wc-texto-xs);
  font-weight: 600;
}
.fila-chat {
  display: flex;
  align-items: flex-end;
  gap: var(--wc-esp-2);
}
.fila-chat.cola {
  margin-bottom: var(--wc-esp-2);
}
.fila-chat.recibido {
  justify-content: flex-end;
}
.fila-chat.sistema {
  justify-content: center;
}
.avatar {
  flex: 0 0 30px;
  width: 30px;
  height: 30px;
  display: inline-flex;
  border-radius: 50%;
  overflow: hidden;
}
.burbuja {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 72px;
  max-width: min(74%, 540px);
  padding: var(--wc-esp-2) var(--wc-esp-3) 4px;
  border-radius: 14px;
  color: var(--tg-texto);
  font-size: var(--wc-texto-md);
  line-height: 1.4;
  box-shadow: 0 1px 1.5px color-mix(in srgb, #000 16%, transparent);
}
.burbuja.recibido {
  background: var(--burbuja-propia);
}
.burbuja.enviado {
  background: var(--burbuja-bot);
}
/* Colita: solo en la última burbuja de cada grupo, hacia su lado. */
.cola .burbuja.recibido {
  border-bottom-right-radius: 4px;
}
.cola .burbuja.enviado {
  border-bottom-left-radius: 4px;
}
.cola .burbuja.recibido::after,
.cola .burbuja.enviado::after {
  content: '';
  position: absolute;
  bottom: 0;
  width: 10px;
  height: 14px;
}
.cola .burbuja.recibido::after {
  right: -7px;
  background: radial-gradient(circle at 100% 0, transparent 9.5px, var(--burbuja-propia) 10px);
}
.cola .burbuja.enviado::after {
  left: -7px;
  background: radial-gradient(circle at 0 0, transparent 9.5px, var(--burbuja-bot) 10px);
}
.burbuja.sistema {
  max-width: 100%;
  padding-bottom: var(--wc-esp-2);
  background: var(--tg-pastilla);
  box-shadow: none;
}
.cuerpo {
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
/* Hueco al final del texto para la hora: si no cabe en esa línea, baja a la siguiente. */
.cuerpo.con-hora::after {
  content: '';
  display: inline-block;
  width: 86px;
}
.cuerpo.con-hora + .pie {
  position: absolute;
  right: var(--wc-esp-3);
  bottom: 5px;
}
.orden {
  color: var(--tg-enlace);
}
.recibido .hora {
  color: var(--tg-hora-propia);
}
.pie {
  display: inline-flex;
  align-self: flex-end;
  align-items: center;
  gap: var(--wc-esp-1);
  margin-top: -2px;
}
.hora {
  font-size: var(--wc-texto-xs);
  color: var(--tg-hora-bot);
  font-variant-numeric: tabular-nums;
}
.checks {
  color: var(--tg-checks);
}
.nota-voz {
  display: grid;
  grid-template-columns: 36px minmax(120px, 1fr) auto;
  align-items: center;
  gap: var(--wc-esp-2);
  padding-top: 2px;
}
.boton-voz {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--tg-voz);
  color: #fff;
}
.onda {
  display: flex;
  align-items: center;
  gap: 2px;
  height: 26px;
}
.onda i {
  flex: 1 1 0;
  min-width: 2px;
  max-width: 3px;
  border-radius: 2px;
  background: var(--tg-voz);
}
.duracion {
  font-size: var(--wc-texto-xs);
  color: inherit;
  font-variant-numeric: tabular-nums;
}
.transcripcion summary {
  cursor: pointer;
  color: var(--tg-enlace);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
}
.transcripcion[open] summary {
  margin-bottom: 2px;
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.aviso-sistema {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  color: #fff;
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
</style>

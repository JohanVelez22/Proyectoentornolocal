<script setup lang="ts">
import { KeyOutline, LogoWhatsapp, CloseOutline } from '@vicons/ionicons5';
import {
  NButton,
  NIcon,
  NInput,
  NRadio,
  NRadioGroup,
  NSkeleton,
  NSwitch,
  NTag,
  useDialog,
} from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type {
  CambiosConversacion,
  EstadoConversacion,
  MotorContenedores,
  TunelWebhook,
  ViaWhatsApp,
} from '@pel/core';
import { api } from '../../api';
import { mensajeDeError, useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { paramsRemoto } from '../../rutas';
import BloqueComando from '../comun/BloqueComando.vue';
import { motoresInstalados } from '../../utilidades/motoresInstalados';
import BotonConMotivo from '../comun/BotonConMotivo.vue';
import EleccionMotor from '../comun/EleccionMotor.vue';
import TituloSeccion from '../TituloSeccion.vue';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

/**
 * «Conversar por WhatsApp»: la vía (WAHA con un QR, o la oficial de Meta), el número con el que se
 * puede hablar y el interruptor. Las órdenes, los permisos y el PIN son los de Telegram. Encender
 * pide confirmación: puede descargar WAHA o abrir un enlace público.
 */
const t = textos.r20.wa;
const router = useRouter();
const dialog = useDialog();
const { ejecutar, ocupado } = useAccion();

const e = ref<EstadoConversacion | null>(null);
const telefono = ref('');
const secreto = ref('');
const sinMotor = ref(false);

function volcar(x: EstadoConversacion): void {
  // El número que se está escribiendo no se pisa cuando llega un cambio de estado.
  if (e.value === null || x.config.telefono !== e.value.config.telefono) {
    telefono.value = x.config.telefono ?? '';
  }
  e.value = x;
}
const quitarEvento = api().on('whatsapp:conversacion', volcar);
onBeforeUnmount(quitarEvento);
/** No se pudo leer el estado: se ofrece reintentar en vez de cargar para siempre. */
const fallo = ref(false);
async function leer(): Promise<void> {
  fallo.value = false;
  const x = await ejecutar('leer', () => api().whatsapp.conversacion());
  fallo.value = !x;
  if (x) volcar(x);
}
onMounted(async () => {
  await leer();
  // En un equipo que solo tiene Podman no se propone Docker (ni al revés).
  const hay = await motoresInstalados();
  sinMotor.value = hay?.length === 0;
  if (hay?.[0] && c.value && apagada.value && !hay.includes(c.value.motor)) {
    await configurar({ motor: hay[0] });
  }
});

async function hacer(
  clave: string,
  fn: () => Promise<EstadoConversacion>,
): Promise<EstadoConversacion | undefined> {
  const x = await ejecutar(clave, fn);
  if (x) volcar(x);
  return x;
}
const configurar = (c: CambiosConversacion) =>
  hacer('configurar', () => api().whatsapp.configurarConversacion(c));

const c = computed(() => e.value?.config ?? null);
const apagada = computed(() => e.value?.fase === 'apagado' || e.value?.fase === 'error');
const tono = computed(() => {
  const f = e.value?.fase;
  if (f === 'conectado') return 'success' as const;
  if (f === 'error') return 'error' as const;
  return f === 'apagado' ? ('default' as const) : ('info' as const);
});
const numeroBien = computed(() => /^\+?[\d\s().-]{7,40}$/.test(telefono.value.trim()));
const motivoEncender = computed(() =>
  !numeroBien.value
    ? t.telefonoAyuda
    : c.value?.via === 'meta' && !e.value?.secreto
      ? t.secretoAyuda
      : null,
);

async function guardarSecreto(): Promise<void> {
  const v = secreto.value.trim();
  if (await hacer('secreto', () => api().whatsapp.guardarSecreto(v))) secreto.value = '';
}

async function encender(): Promise<void> {
  const listo = await hacer('encender', async () => {
    const tel = telefono.value.trim();
    if (tel.replace(/\D/g, '') !== (c.value?.telefono ?? '')) {
      await api().whatsapp.configurarConversacion({ telefono: tel });
    }
    return api().whatsapp.conversacion();
  });
  if (!listo) return;
  const texto =
    listo.config.via === 'meta'
      ? t.encenderMeta
      : listo.imagen === true
        ? t.encenderWaha
        : t.encenderBaja.replace('{mb}', String(MB_WAHA));
  dialog.info({
    title: t.encenderTitulo,
    content: texto,
    positiveText: t.encender,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => void hacer('encender', () => api().whatsapp.encender(true)),
  });
}

function desvincular(): void {
  dialog.warning({
    title: t.desvincularTitulo,
    content: t.desvincularTexto,
    positiveText: t.desvincular,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () =>
      void hacer('desvincular', () => api().whatsapp.desvincularConversacion(true)),
  });
}

/** Qué escribir y a quién, cuando ya está conectada. */
const listo = computed(() => {
  const x = e.value;
  if (x?.fase !== 'conectado') return null;
  if (x.config.via === 'meta') return t.listoMeta;
  if (!x.vinculado) return null;
  return x.vinculado === x.config.telefono
    ? t.vinculadoPropio
    : t.vinculadoOtro.replace('{numero}', x.vinculado);
});
</script>

<script lang="ts">
/** Lo que pesa la imagen de WAHA (el mismo número que `MB_IMAGEN_WAHA` del núcleo). */
export const MB_WAHA = 760;
</script>

<template>
  <section class="wc-tarjeta-tema tarjeta" data-testid="whatsapp-conversar">
    <header class="cabeza">
      <h2 class="titulo"><TituloSeccion :icono="LogoWhatsapp" :texto="t.titulo" /></h2>
      <NTag
        v-if="e"
        size="small"
        :type="tono"
        :bordered="false"
        role="status"
        data-testid="whatsapp-fase"
        >{{ t.fases[e.fase] }}</NTag
      >
    </header>
    <p class="ayuda">{{ t.texto }}</p>

    <div v-if="(!e || !c) && fallo">
      <NButton type="info" ghost data-reintentar @click="leer">{{
        textos.acciones.reintentar
      }}</NButton>
    </div>
    <NSkeleton v-else-if="!e || !c" text :repeat="4" />
    <template v-else>
      <div class="bloque">
        <span class="nombre">{{ t.via }}</span>
        <NRadioGroup
          :value="c.via"
          :disabled="!apagada || ocupado('configurar')"
          :aria-label="t.via"
          @update:value="(v: ViaWhatsApp) => configurar({ via: v })"
        >
          <div class="opciones">
            <NRadio value="waha" data-testid="whatsapp-via-waha">{{ t.viaWaha }}</NRadio>
            <NRadio value="meta" data-testid="whatsapp-via-meta">{{ t.viaMeta }}</NRadio>
          </div>
        </NRadioGroup>
        <p class="ayuda">{{ c.via === 'waha' ? t.wahaTexto : t.metaTexto }}</p>
        <p v-if="c.via === 'waha'" class="nota" role="note" data-testid="whatsapp-riesgo">
          {{ t.wahaRiesgo }}
        </p>
      </div>

      <label class="campo">
        <span class="nombre">{{ t.telefono }}</span>
        <NInput
          v-model:value="telefono"
          size="small"
          :maxlength="40"
          :disabled="!apagada"
          :input-props="{ type: 'tel', autocomplete: 'tel' }"
          data-testid="whatsapp-telefono"
        />
        <small class="ayuda">{{ t.telefonoAyuda }}</small>
      </label>

      <EleccionMotor
        v-if="c.via === 'waha'"
        :model-value="c.motor"
        :etiqueta="t.motor"
        :disabled="!apagada"
        @update:model-value="(m: MotorContenedores) => configurar({ motor: m })"
      />
      <p v-if="c.via === 'waha' && sinMotor" class="nota" role="note">
        {{ textos.r20.aislado.requiere }}
      </p>
      <template v-if="c.via === 'meta'">
        <div class="campo">
          <span class="nombre">{{ t.secreto }}</span>
          <p v-if="e.secreto" class="ok" data-testid="whatsapp-secreto-hay">{{ t.secretoHay }}</p>
          <div class="fila">
            <NInput
              v-model:value="secreto"
              class="crece"
              type="password"
              size="small"
              show-password-on="click"
              :maxlength="100"
              :input-props="{ autocomplete: 'off', spellcheck: false }"
              :aria-label="t.secreto"
              data-testid="whatsapp-secreto"
            />
            <NButton
              size="small"
              type="primary"
              ghost
              :disabled="secreto.trim() === ''"
              :loading="ocupado('secreto')"
              data-testid="whatsapp-guardar-secreto"
              @click="guardarSecreto"
              >{{ textos.acciones.guardar }}</NButton
            >
          </div>
          <small class="ayuda">{{ t.secretoAyuda }}</small>
        </div>
        <div class="bloque en-linea">
          <span class="nombre">{{ t.tunel }}</span>
          <NRadioGroup
            :value="c.tunel"
            :disabled="!apagada"
            :aria-label="t.tunel"
            @update:value="(v: TunelWebhook) => configurar({ tunel: v })"
          >
            <div class="opciones">
              <NRadio value="cloudflare-rapido">Cloudflare</NRadio>
              <NRadio value="ngrok">ngrok</NRadio>
            </div>
          </NRadioGroup>
        </div>
      </template>

      <p v-if="e.error" class="error" role="alert" data-testid="whatsapp-conversar-error">
        {{ mensajeDeError({ codigo: e.error }) }}
      </p>

      <div v-if="e.qr" class="qr" data-testid="whatsapp-qr">
        <img :src="`data:image/png;base64,${e.qr}`" :alt="t.qrAlt" width="240" height="240" />
        <p class="ayuda">{{ t.qrTexto }}</p>
      </div>
      <p v-if="listo" class="ok" data-testid="whatsapp-listo">{{ listo }}</p>
      <div v-if="e.webhook && e.entregas === 0" class="bloque" data-testid="whatsapp-webhook">
        <p class="ayuda">{{ t.webhookTexto }}</p>
        <span class="nombre">{{ t.url }}</span>
        <BloqueComando :comandos="e.webhook.url" />
        <span class="nombre">{{ t.verificacion }}</span>
        <BloqueComando :comandos="e.webhook.verificacion" />
      </div>
      <p v-if="e.webhook && e.entregas > 0" class="ok">{{ t.webhookBien }}</p>

      <label v-if="c.via === 'waha'" class="fila">
        <NSwitch
          :value="c.avisos"
          size="small"
          :aria-label="t.avisos"
          data-testid="whatsapp-conversar-avisos"
          @update:value="(v: boolean) => configurar({ avisos: v })"
        />
        <span>{{ t.avisos }}</span>
      </label>

      <div class="fila">
        <BotonConMotivo v-if="apagada" :motivo="motivoEncender">
          <NButton
            size="small"
            type="primary"
            :disabled="!!motivoEncender"
            :loading="ocupado('encender')"
            data-testid="whatsapp-encender"
            @click="encender"
            >{{ t.encender }}</NButton
          >
        </BotonConMotivo>
        <NButton
          v-else
          size="small"
          type="warning"
          ghost
          :loading="ocupado('apagar')"
          data-testid="whatsapp-apagar"
          @click="hacer('apagar', () => api().whatsapp.apagar())"
          >{{ t.apagar }}</NButton
        >
        <NButton
          v-if="e.fase === 'qr' || (e.fase === 'error' && c.via === 'waha' && c.activa)"
          size="small"
          type="success"
          ghost
          :loading="ocupado('qr')"
          data-testid="whatsapp-otro-qr"
          @click="hacer('qr', () => api().whatsapp.otroQr())"
          >{{ t.otroQr }}</NButton
        >
        <NButton
          size="small"
          type="info"
          ghost
          data-testid="whatsapp-permisos"
          @click="router.push({ name: 'telegram', params: paramsRemoto('whatsapp', 'comandos') })"
        >
          <template #icon
            ><NIcon><KeyOutline /></NIcon
          ></template>
          {{ t.permisos }}
        </NButton>
        <NButton
          v-if="c.telefono"
          size="small"
          type="error"
          ghost
          :loading="ocupado('desvincular')"
          data-testid="whatsapp-desvincular-conversacion"
          @click="desvincular"
          ><template #icon
            ><NIcon><CloseOutline /></NIcon></template
          >{{ t.desvincular }}</NButton
        >
      </div>
    </template>
  </section>
</template>

<style scoped>
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-4);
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
small.ayuda {
  display: block;
  font-size: var(--wc-texto-xs);
}
.bloque,
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.campo {
  max-width: 520px;
}
.bloque.en-linea {
  flex-flow: row wrap;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-4);
}
.nombre {
  font-weight: 500;
}
.opciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-4);
}
.nota {
  margin: 0;
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid color-mix(in srgb, var(--texto-aviso) 45%, transparent);
  background: color-mix(in srgb, var(--texto-aviso) 10%, transparent);
  line-height: var(--wc-interlineado);
}
.fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.crece {
  flex: 1;
  min-width: 200px;
}
.qr {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-4);
}
.qr img {
  border-radius: var(--wc-radio-md);
  background: #fff;
}
.qr .ayuda {
  flex: 1;
  min-width: 220px;
}
.ok {
  margin: 0;
  color: var(--texto-ok);
  font-size: var(--wc-texto-sm);
}
.error {
  margin: 0;
  color: var(--texto-error);
  font-size: var(--wc-texto-sm);
}
</style>

<script setup lang="ts">
import { Copy, Open, QrCode, Refresh, Settings } from '@vicons/ionicons5';
import { NButton, NIcon, NSpin, NSwitch, NTag, NTooltip } from 'naive-ui';
import { computed, ref } from 'vue';
import type { EstadoTunel, Sitio } from '../../shared/api';
import { useTunel } from '../composables/useTunel';
import { textos } from '../i18n';
import { useServicios } from '../stores/servicios';
import { useTuneles } from '../stores/tuneles';
import { motivoTunelBloqueado, sitioNoConfiable, usaCloudflared } from '../utilidades/sitios';
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';
import DialogoQr from './DialogoQr.vue';
import DialogoTunel from './DialogoTunel.vue';

const props = defineProps<{ sitio: Sitio }>();

const t = textos.tunel;
const servicios = useServicios();
const tuneles = useTuneles();
const { abrir, cerrar, renovar, abrirUrl, copiar, ocupado, trabajando } = useTunel();

const tunel = computed<EstadoTunel>(
  () =>
    tuneles.porSitio[props.sitio.id] ?? { sitioId: props.sitio.id, estado: 'apagado', url: null },
);
const abriendo = computed(
  () =>
    tunel.value.estado === 'iniciando' ||
    ocupado(`abrir-${props.sitio.id}`) ||
    ocupado(`renovar-${props.sitio.id}`),
);
const cerrando = computed(() => ocupado(`cerrar-${props.sitio.id}`));
const fase = computed<'apagado' | 'abriendo' | 'cerrando' | 'activo' | 'error'>(() => {
  if (cerrando.value) return 'cerrando';
  if (abriendo.value) return 'abriendo';
  if (tunel.value.estado === 'activo' && tunel.value.url) return 'activo';
  if (tunel.value.estado === 'error') return 'error';
  return 'apagado';
});

const cloudflared = computed(() => {
  // ngrok, Expose y Tailscale no necesitan cloudflared.
  if (!usaCloudflared(props.sitio.tunel)) return undefined;
  const v = servicios.instalados['cloudflared'];
  return v === undefined ? undefined : v.length > 0;
});
const bloqueo = computed(() =>
  motivoTunelBloqueado({
    noConfiable: sitioNoConfiable(props.sitio),
    datosReales: props.sitio.datosReales === true,
    nginx: servicios.porId['nginx']?.estado,
    cloudflaredInstalado: cloudflared.value,
    tunel: fase.value === 'apagado' ? 'apagado' : tunel.value.estado,
  }),
);

const verQr = ref(false);
const verOpciones = ref(false);

const encendido = computed(() => fase.value === 'activo' || fase.value === 'abriendo');

function cambiar(valor: boolean): void {
  if (trabajando(props.sitio.id)) return;
  if (valor) void abrir(props.sitio);
  else void cerrar(props.sitio.id);
}
</script>

<template>
  <div class="tunel" :class="`fase-${fase}`">
    <!-- Interruptor, nombre y engranaje juntos: la descripción empieza en la misma columna que
         la de Red local y FTP (clase común `wc-compartir-cabeza`). -->
    <span class="wc-compartir-cabeza cabeza-tunel">
      <NTooltip :disabled="!bloqueo" placement="top-start">
        <template #trigger>
          <span class="interruptor">
            <NSwitch
              size="small"
              :value="encendido"
              :loading="fase === 'abriendo' || fase === 'cerrando'"
              :disabled="!!bloqueo || fase === 'cerrando'"
              :aria-label="t.interruptor(sitio.dominio)"
              @update:value="cambiar"
            />
            <span class="etiqueta">{{ t.etiqueta }}</span>
          </span>
        </template>
        {{ bloqueo }}
      </NTooltip>

      <NTooltip>
        <template #trigger>
          <NButton
            class="wc-boton-herramienta"
            quaternary
            circle
            size="tiny"
            :disabled="fase === 'abriendo' || fase === 'cerrando'"
            :aria-label="t.opciones"
            @click="verOpciones = true"
          >
            <template #icon
              ><NIcon><Settings /></NIcon
            ></template>
          </NButton>
        </template>
        {{ t.opciones }}
      </NTooltip>
    </span>
    <DialogoTunel v-model:show="verOpciones" :sitio="sitio" />

    <div class="detalle" aria-live="polite">
      <template v-if="fase === 'abriendo' || fase === 'cerrando'">
        <NSpin :size="12" />
        <span class="tenue">{{ fase === 'abriendo' ? t.abriendo : t.cerrando }}</span>
      </template>

      <template v-else-if="fase === 'activo' && tunel.url">
        <a class="url" :href="tunel.url" @click.prevent="abrirUrl(tunel.url)">{{ tunel.url }}</a>
        <NTag
          v-if="tunel.sinAtar"
          size="small"
          type="warning"
          :bordered="false"
          :title="t.sinAtarAyuda"
          >{{ t.sinAtar }}</NTag
        >
        <span class="iconos">
          <NTooltip>
            <template #trigger>
              <NButton
                class="wc-boton-herramienta"
                quaternary
                circle
                size="tiny"
                :aria-label="t.abrirUrl"
                @click="abrirUrl(tunel.url)"
              >
                <template #icon
                  ><NIcon><Open /></NIcon
                ></template>
              </NButton>
            </template>
            {{ t.abrirUrl }}
          </NTooltip>
          <NTooltip>
            <template #trigger>
              <NButton
                class="wc-boton-herramienta"
                quaternary
                circle
                size="tiny"
                :aria-label="t.copiarUrl"
                @click="copiar(tunel.url)"
              >
                <template #icon
                  ><NIcon><Copy /></NIcon
                ></template>
              </NButton>
            </template>
            {{ t.copiarUrl }}
          </NTooltip>
          <NTooltip>
            <template #trigger>
              <NButton
                class="wc-boton-herramienta"
                quaternary
                circle
                size="tiny"
                :aria-label="t.verQr"
                @click="verQr = true"
              >
                <template #icon
                  ><NIcon><QrCode /></NIcon
                ></template>
              </NButton>
            </template>
            {{ t.verQr }}
          </NTooltip>
          <NTooltip>
            <template #trigger>
              <NButton
                class="wc-boton-herramienta"
                quaternary
                circle
                size="tiny"
                :aria-label="t.renovar"
                @click="renovar(sitio)"
              >
                <template #icon
                  ><NIcon><Refresh /></NIcon
                ></template>
              </NButton>
            </template>
            {{ t.renovar }}
          </NTooltip>
        </span>
        <DialogoQr v-model:show="verQr" :texto="tunel.url" :titulo="t.qrTitulo" />
      </template>

      <template v-else-if="fase === 'error'">
        <span class="error" :title="tunel.mensaje">{{ tunel.mensaje || t.error }}</span>
        <NTooltip :disabled="!bloqueo">
          <template #trigger>
            <span>
              <NButton
                size="tiny"
                type="warning"
                ghost
                :disabled="!!bloqueo"
                @click="renovar(sitio)"
              >
                <template #icon
                  ><NIcon><Refresh /></NIcon
                ></template>
                {{ textos.acciones.renovar }}
              </NButton>
            </span>
          </template>
          {{ bloqueo }}
        </NTooltip>
        <BotonPedirAyuda
          class="ayuda"
          :error="tunel.mensaje || t.error"
          :herramienta="`${textos.nav.tuneles} · ${sitio.dominio}`"
        />
      </template>

      <span v-else class="tenue">{{ t.apagadoAyuda }}</span>
    </div>
  </div>
</template>

<style scoped>
.tunel {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 28px;
  font-size: 12.5px;
}
.cabeza-tunel {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.interruptor {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  flex: none;
}
.etiqueta {
  font-weight: 500;
  opacity: 0.75;
}
.detalle {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
  flex: 1;
}
.tenue {
  opacity: 0.72;
}
.url {
  font-family: var(--fuente-mono);
  font-size: 12px;
  color: var(--texto-ok);
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.url:hover {
  text-decoration: underline;
}
.iconos {
  display: inline-flex;
  gap: 2px;
  flex: none;
}
.ayuda {
  flex: none;
}
.error {
  color: var(--texto-error);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
</style>

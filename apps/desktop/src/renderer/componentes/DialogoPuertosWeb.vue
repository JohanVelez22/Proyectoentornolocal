<script setup lang="ts">
import { NButton, NForm, NFormItem, NInputNumber, NModal, useNotification } from 'naive-ui';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { CampoPuertoWeb, ComprobacionPuertoWeb } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { rellenar } from '../utilidades/equipo';

/**
 * Puertos de Nginx (HTTP y HTTPS) o de Apache (P4). Cada puerto se comprueba mientras se escribe,
 * contra el sistema real: si lo usa otro programa se dice cuál (nombre y PID); si está libre no se
 * avisa de nada. Siempre en 127.0.0.1. WolfCore Dev nunca cierra el programa que lo ocupa.
 */
const props = defineProps<{
  show: boolean;
  servicio: 'nginx' | 'apache';
  nombre: string;
  http: number;
  /** Solo Nginx; Apache no tiene HTTPS propio (lo termina Nginx). */
  https: number | null;
}>();
const emit = defineEmits<{ 'update:show': [v: boolean]; guardado: [] }>();

const t = textos.servicios.puertosWeb;
const notification = useNotification();
const { ejecutar, ocupado } = useAccion();

const httpNuevo = ref<number | null>(props.http);
const httpsNuevo = ref<number | null>(props.https);
const resultados = ref<Partial<Record<CampoPuertoWeb, ComprobacionPuertoWeb | null>>>({});
const campoHttp = computed<CampoPuertoWeb>(() =>
  props.servicio === 'apache' ? 'apache' : 'nginx-http',
);
const conHttps = computed(() => props.servicio === 'nginx');

watch(
  () => props.show,
  (v) => {
    if (!v) return;
    httpNuevo.value = props.http;
    httpsNuevo.value = props.https;
    resultados.value = {};
  },
);

let temporizadores: Partial<Record<CampoPuertoWeb, ReturnType<typeof setTimeout>>> = {};
/** Número de la comprobación en curso por campo: una respuesta vieja no pisa una más nueva. */
const secuencia: Partial<Record<CampoPuertoWeb, number>> = {};

function programar(campo: CampoPuertoWeb, valor: number | null, actual: number | null): void {
  const previo = temporizadores[campo];
  if (previo) clearTimeout(previo);
  const n = (secuencia[campo] = (secuencia[campo] ?? 0) + 1);
  if (valor === null || valor === actual) {
    resultados.value = { ...resultados.value, [campo]: null };
    return;
  }
  temporizadores[campo] = setTimeout(() => {
    void api()
      .servicios.comprobarPuertoWeb(campo, valor)
      .then((r) => {
        if (secuencia[campo] === n) resultados.value = { ...resultados.value, [campo]: r };
      })
      .catch(() => undefined);
  }, 250);
}

watch(httpNuevo, (v) => programar(campoHttp.value, v, props.http));
watch(httpsNuevo, (v) => {
  if (conHttps.value) programar('nginx-https', v, props.https);
});
onBeforeUnmount(() => {
  for (const x of Object.values(temporizadores)) if (x) clearTimeout(x);
  temporizadores = {};
});

/** El problema de un puerto con su explicación (nunca nada si el puerto está libre). */
function problema(campo: CampoPuertoWeb): string | null {
  const c = resultados.value[campo];
  if (!c || c.valido || c.problema === null) return null;
  switch (c.problema) {
    case 'ocupado':
      return rellenar(t.ocupado, {
        puerto: c.puerto,
        proceso: c.ocupante?.nombre ?? '',
        pid: c.ocupante?.pid ?? 0,
      });
    case 'asignado':
      return rellenar(t.asignado, { puerto: c.puerto, otro: c.otro ?? '' });
    case 'privilegios':
      return t.privilegios;
    case 'reservado':
      return rellenar(t.reservado, { puerto: c.puerto });
    case 'misma_que_otra':
      return t.repetido;
    default:
      return t.rango;
  }
}
const propuesta = (campo: CampoPuertoWeb): number | null => {
  const c = resultados.value[campo];
  return c && !c.valido ? c.propuesta : null;
};
function usar(campo: CampoPuertoWeb, p: number): void {
  if (campo === 'nginx-https') httpsNuevo.value = p;
  else httpNuevo.value = p;
}

const camposValidos = (v: number | null): boolean =>
  v !== null && (v === 80 || v === 443 || (v >= 1024 && v <= 65535));
const cambiaHttp = computed(() => httpNuevo.value !== props.http);
const cambiaHttps = computed(() => conHttps.value && httpsNuevo.value !== props.https);
const hayProblema = computed(
  () => problema(campoHttp.value) !== null || (conHttps.value && problema('nginx-https') !== null),
);
const puedeGuardar = computed(
  () =>
    (cambiaHttp.value || cambiaHttps.value) &&
    camposValidos(httpNuevo.value) &&
    (!conHttps.value || camposValidos(httpsNuevo.value)) &&
    !hayProblema.value,
);

async function guardar(): Promise<void> {
  if (!puedeGuardar.value) return;
  const http = httpNuevo.value!;
  const https = httpsNuevo.value;
  const r = await ejecutar('guardar', () =>
    api().servicios.cambiarPuertosWeb(props.servicio, {
      ...(cambiaHttp.value ? { http } : {}),
      ...(cambiaHttps.value && https !== null ? { https } : {}),
    }),
  );
  if (r === undefined) return;
  notification.success({
    title:
      props.servicio === 'apache'
        ? rellenar(t.hechoApache, { puerto: http })
        : rellenar(t.hechoNginx, { http, https: https ?? props.https ?? 443 }),
    content:
      props.servicio === 'nginx' && http !== 80
        ? rellenar(t.direcciones, { ejemplo: `http://sitio.test:${http}` })
        : undefined,
    duration: 8000,
  });
  emit('guardado');
  emit('update:show', false);
}

const estilo = { width: '460px', maxWidth: 'calc(100vw - 32px)' };
</script>

<template>
  <NModal
    :show="show"
    preset="card"
    :title="rellenar(t.titulo, { nombre })"
    size="small"
    :bordered="false"
    :style="estilo"
    :mask-closable="!ocupado('guardar')"
    data-testid="dialogo-puertos-web"
    @update:show="(v: boolean) => emit('update:show', v)"
  >
    <NForm :show-feedback="false" class="formulario" @submit.prevent="guardar">
      <NFormItem :label="servicio === 'apache' ? textos.servicios.puerto : t.http">
        <div class="campo">
          <NInputNumber
            v-model:value="httpNuevo"
            :min="1"
            :max="65535"
            :show-button="false"
            :status="problema(campoHttp) ? 'error' : undefined"
            class="campo-puerto"
            data-testid="puerto-http"
            autofocus
          />
          <template v-if="problema(campoHttp)">
            <p class="problema" role="alert" data-testid="problema-http">
              {{ problema(campoHttp) }}
            </p>
            <NButton
              v-if="propuesta(campoHttp) !== null"
              size="tiny"
              type="primary"
              ghost
              data-testid="usar-http"
              @click="usar(campoHttp, propuesta(campoHttp)!)"
            >
              {{ rellenar(t.usar, { puerto: propuesta(campoHttp)! }) }}
            </NButton>
          </template>
        </div>
      </NFormItem>
      <NFormItem v-if="conHttps" :label="t.https">
        <div class="campo">
          <NInputNumber
            v-model:value="httpsNuevo"
            :min="1"
            :max="65535"
            :show-button="false"
            :status="problema('nginx-https') ? 'error' : undefined"
            class="campo-puerto"
            data-testid="puerto-https"
          />
          <template v-if="problema('nginx-https')">
            <p class="problema" role="alert" data-testid="problema-https">
              {{ problema('nginx-https') }}
            </p>
            <NButton
              v-if="propuesta('nginx-https') !== null"
              size="tiny"
              type="primary"
              ghost
              data-testid="usar-https"
              @click="usar('nginx-https', propuesta('nginx-https')!)"
            >
              {{ rellenar(t.usar, { puerto: propuesta('nginx-https')! }) }}
            </NButton>
          </template>
        </div>
      </NFormItem>
    </NForm>
    <p class="ayuda">{{ t.ayuda }}</p>
    <p class="ayuda">{{ rellenar(t.ayudaCambio, { nombre }) }}</p>
    <template #action>
      <div class="acciones-dialogo">
        <NButton ghost size="small" @click="emit('update:show', false)">{{
          textos.acciones.cancelar
        }}</NButton>
        <NButton
          size="small"
          type="primary"
          :disabled="!puedeGuardar"
          :loading="ocupado('guardar')"
          data-testid="guardar-puertos-web"
          @click="guardar"
        >
          {{ t.guardar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.formulario {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  width: 100%;
}
.campo-puerto {
  width: 160px;
}
.problema {
  margin: 0;
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
  color: var(--texto-error);
}
.ayuda {
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado);
  color: var(--wc-texto-secundario);
}
.acciones-dialogo {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>

<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NCheckboxGroup,
  NIcon,
  NInputNumber,
  NRadio,
  NRadioGroup,
  NSkeleton,
  NSwitch,
  NTag,
  useMessage,
  useNotification,
} from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { AjustesXdebugRama, EstadoXdebugRama } from '../../shared/api';
import { api } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { textos } from '../i18n';

/**
 * Xdebug de una versión de PHP entera (G3c): un interruptor que escribe un bloque propio en su
 * php.ini (prueba, copia con fecha y reinicio de sus php-cgi con vuelta atrás). La DLL sale solo
 * del catálogo con huella oficial; sin ella para esta compilación, el interruptor lo explica.
 */
const props = defineProps<{ rama: string; recarga: number }>();
const emit = defineEmits<{ cambio: [] }>();

const t = textos.php.xdebugRama;
const MODOS = ['debug', 'develop', 'coverage', 'profile', 'trace'] as const;
const message = useMessage();
const notification = useNotification();
const { ejecutar, ocupado } = useAccion();

const estado = ref<EstadoXdebugRama | null>(null);
const ajustes = ref<AjustesXdebugRama>({
  modo: ['debug', 'develop'],
  inicio: 'trigger',
  puerto: 9003,
});
/** Error «sin huella» del último intento (se muestra junto al interruptor, no como aviso suelto). */
const sinHuella = ref(false);

function desde(e: EstadoXdebugRama): void {
  estado.value = e;
  ajustes.value = { ...e.ajustes, modo: [...e.ajustes.modo] };
}

async function cargar(): Promise<void> {
  const rama = props.rama;
  const e = await api().php.xdebug(rama);
  if (rama === props.rama) desde(e);
}

watch(
  () => props.rama,
  () => {
    estado.value = null;
    sinHuella.value = false;
    void ejecutar('cargar', cargar);
  },
  { immediate: true },
);
// Otra pestaña cambió el php.ini: se vuelve a leer sin vaciar lo que se ve.
watch(
  () => props.recarga,
  () => void ejecutar('cargar', cargar),
);

const cambiados = computed(
  () =>
    estado.value !== null && JSON.stringify(ajustes.value) !== JSON.stringify(estado.value.ajustes),
);
/** Sin DLL y sin descarga con huella: el interruptor no puede encender. */
const bloqueado = computed(
  () =>
    estado.value !== null &&
    !estado.value.activo &&
    !estado.value.dll &&
    estado.value.descargable === false,
);
const ocupadoAlguno = computed(() => ocupado('cambiar') || ocupado('cargar'));

async function aplicar(activo: boolean, exito: string): Promise<void> {
  if (ocupado('cambiar')) return;
  sinHuella.value = false;
  const a = { ...ajustes.value, modo: [...ajustes.value.modo] };
  await ejecutar('cambiar', async () => {
    try {
      desde(await api().php.xdebugCambiar(props.rama, activo, a));
      message.success(exito);
      // El php.ini cambió: las otras pestañas lo vuelven a leer.
      emit('cambio');
    } catch (e) {
      if ((e as { codigo?: unknown } | null)?.codigo === 'catalogo.sin_huella') {
        sinHuella.value = true;
        return;
      }
      notification.error({
        title: textos.errores.titulo,
        content: mensajeDeError(e),
        duration: 10000,
        keepAliveOnHover: true,
      });
    }
  });
}

function alternar(v: boolean): void {
  void aplicar(v, v ? t.activado(props.rama) : t.desactivado(props.rama));
}

function copiarLaunch(): void {
  void ejecutar('launch', () => api().php.xdebugCopiarLaunch(props.rama), {
    exito: t.launchCopiado,
  });
}
</script>

<template>
  <div class="xdebug">
    <NAlert type="info">{{ t.ayuda }}</NAlert>
    <div v-if="estado === null" class="carga" :aria-label="t.cargando" aria-busy="true">
      <NSkeleton height="40px" :sharp="false" />
      <NSkeleton text :repeat="2" />
    </div>
    <template v-else>
      <section class="fila-interruptor" :aria-label="t.titulo(rama)">
        <NSwitch
          :value="estado.activo"
          :loading="ocupado('cambiar')"
          :disabled="bloqueado || ocupadoAlguno"
          :aria-label="t.interruptor(rama)"
          @update:value="alternar"
        />
        <div class="texto">
          <span class="nombre">{{ t.titulo(rama) }}</span>
          <span class="tenue">{{ estado.activo ? t.activo : t.apagado }}</span>
        </div>
        <NTag
          v-if="estado.activo && !estado.gestionado"
          size="small"
          :bordered="false"
          type="warning"
        >
          {{ t.aMano }}
        </NTag>
      </section>

      <NAlert
        v-if="estado.expuestos.length"
        type="error"
        :title="t.expuestosTitulo"
        role="alert"
        data-testid="xdebug-expuestos"
      >
        {{ t.expuestos(estado.expuestos.join(', ')) }}
        <template v-if="ajustes.inicio === 'yes'"> {{ t.expuestosYes }}</template>
      </NAlert>
      <NAlert v-if="estado.activo" type="warning" :title="t.rendimientoTitulo">
        {{ t.rendimiento(rama) }}
      </NAlert>
      <NAlert v-if="sinHuella || bloqueado" type="warning" :title="t.sinHuellaTitulo" role="alert">
        {{ t.sinHuella(rama) }}
      </NAlert>
      <p v-else-if="!estado.dll && estado.descargable === true" class="tenue nota">
        {{ t.descarga(estado.versionCatalogo ?? '') }}
      </p>
      <p v-else-if="!estado.dll && estado.descargable === null" class="tenue nota">
        {{ t.descargaDesconocida }}
      </p>
      <p v-if="!estado.encendida" class="tenue nota">{{ t.apagadaRama(rama) }}</p>

      <section class="bloque" :aria-label="t.ajustesTitulo">
        <h4>{{ t.ajustesTitulo }}</h4>
        <div class="campo">
          <span class="campo-etiqueta">{{ t.modo }}</span>
          <NCheckboxGroup v-model:value="ajustes.modo" :aria-label="t.modo">
            <span class="modos">
              <NCheckbox
                v-for="m in MODOS"
                :key="m"
                :value="m"
                :label="textos.phpSitio.modos[m]"
                :disabled="ajustes.modo.length === 1 && ajustes.modo[0] === m"
              />
            </span>
          </NCheckboxGroup>
        </div>
        <div class="campos">
          <div class="campo">
            <span class="campo-etiqueta">{{ t.inicio }}</span>
            <NRadioGroup v-model:value="ajustes.inicio" size="small" :aria-label="t.inicio">
              <NRadio value="trigger">{{ textos.phpSitio.inicioTrigger }}</NRadio>
              <NRadio value="yes">{{ textos.phpSitio.inicioYes }}</NRadio>
            </NRadioGroup>
          </div>
          <div class="campo">
            <span class="campo-etiqueta">{{ t.puerto }}</span>
            <NInputNumber
              :value="ajustes.puerto"
              size="small"
              class="puerto"
              :min="1024"
              :max="65535"
              :aria-label="t.puerto"
              @update:value="(v: number | null) => (ajustes.puerto = v ?? 9003)"
            />
          </div>
        </div>
        <small class="tenue">{{ t.ajustesAyuda }}</small>
        <div class="acciones">
          <NButton
            v-if="estado.activo"
            size="small"
            type="primary"
            :loading="ocupado('cambiar')"
            :disabled="!cambiados || ocupadoAlguno"
            @click="aplicar(true, t.ajustesAplicados)"
          >
            {{ t.aplicarAjustes }}
          </NButton>
          <NButton
            size="small"
            type="info"
            ghost
            :loading="ocupado('launch')"
            @click="copiarLaunch"
          >
            <template #icon
              ><NIcon><Copy /></NIcon
            ></template>
            {{ t.copiarLaunch }}
          </NButton>
        </div>
        <small class="tenue">{{ t.launchAyuda }}</small>
      </section>
    </template>
  </div>
</template>

<style scoped>
.xdebug {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.carga {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.fila-interruptor {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.texto {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.nombre {
  font-weight: 600;
}
.tenue {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.nota {
  margin: 0;
}
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.bloque h4 {
  margin: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.campos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3) var(--wc-esp-6);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.campo-etiqueta {
  font-size: var(--wc-texto-xs);
  color: var(--wc-etiqueta-seccion);
}
.modos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-4);
}
.puerto {
  width: calc(var(--wc-esp-8) * 4);
}
.acciones {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
</style>

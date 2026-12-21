<script setup lang="ts">
import { ChevronDown, CopyOutline, SwapHorizontal } from '@vicons/ionicons5';
import { NButton, NIcon, NRadioButton, NRadioGroup, useDialog, useNotification } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { EstadoServidorWebSitio, ResultadoAplicar, Sitio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { destinoInstalar } from '../utilidades/foco';
import { hayParaEsteSistema } from '../utilidades/programasSistema';

/**
 * Servidor web del sitio (G5b): Nginx (por omisión) o Apache detrás de Nginx, para los proyectos
 * que dependen de sus `.htaccess`. Muestra la vista previa del VirtualHost antes de cambiar y pide
 * confirmación; el núcleo prueba la configuración con `httpd -t` antes de escribirla.
 */
const props = defineProps<{ sitio: Sitio }>();
const emit = defineEmits<{ aplicado: [r: ResultadoAplicar] }>();

const t = textos.servidorWebSitio;
const dialog = useDialog();
const notification = useNotification();
const router = useRouter();
const { ejecutar, ocupado } = useAccion();

/** Tipos que admiten Apache (igual que `TIPOS_CON_APACHE` del núcleo). */
const COMPATIBLES: readonly Sitio['tipo'][] = [
  'laravel',
  'codeigniter3',
  'codeigniter4',
  'wordpress',
  'personalizado',
  'estatico',
];

/** Apache no publica binarios para Linux ni macOS: sin él no hay nada que elegir. */
const hayApache = hayParaEsteSistema('apache');

const abierto = ref(false);
const verVista = ref(false);
const estado = ref<EstadoServidorWebSitio | null>(null);
const elegido = ref<'nginx' | 'apache'>('nginx');
const idPanel = computed(() => `servidor-web-${props.sitio.id}`);
const compatible = computed(() => COMPATIBLES.includes(props.sitio.tipo));
const actual = computed<'nginx' | 'apache'>(() =>
  props.sitio.servidorWeb === 'apache' ? 'apache' : 'nginx',
);
const resumen = computed(() => (actual.value === 'apache' ? t.resumenApache : t.resumenNginx));
const cambiado = computed(() => elegido.value !== actual.value);
const faltaApache = computed(
  () => elegido.value === 'apache' && estado.value !== null && !estado.value.instalado,
);

async function cargar(): Promise<void> {
  const sitioId = props.sitio.id;
  const e = await ejecutar('cargar', () => api().sitios.servidorWeb(sitioId), {
    tituloError: t.errorCargar,
  });
  if (e && props.sitio.id === sitioId) estado.value = e;
}

watch(abierto, (v) => {
  if (!v) return;
  elegido.value = actual.value;
  void cargar();
});
watch(actual, (v) => {
  elegido.value = v;
  if (abierto.value) void cargar();
});

function copiar(): void {
  const texto = estado.value?.vista ?? '';
  if (!texto) return;
  void ejecutar('copiar', () => api().sistema.copiar(texto), { exito: t.copiado });
}

function aplicar(): void {
  const servidor = elegido.value;
  dialog.warning({
    title: t.confirmarTitulo,
    content:
      servidor === 'apache'
        ? t.confirmarApache(props.sitio.dominio)
        : t.confirmarNginx(props.sitio.dominio),
    positiveText: t.confirmar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: async () => {
      const r = await ejecutar('aplicar', () =>
        api().sitios.cambiarServidorWeb(props.sitio.id, servidor, true),
      );
      if (!r) return;
      emit('aplicado', r.aplicar);
      if (!r.aplicar.nginx.ok) {
        notification.error({
          title: textos.errores.titulo,
          content: r.aplicar.nginx.salida,
          duration: 10000,
        });
      } else if (r.aplicar.apache && !r.aplicar.apache.ok) {
        notification.error({
          title: t.falloApache,
          content: r.aplicar.apache.salida,
          duration: 10000,
        });
      } else {
        notification.success({ title: t.cambiado, duration: 4000 });
      }
      await cargar();
    },
  });
}
</script>

<template>
  <div v-if="compatible && (hayApache || actual === 'apache')" class="servidor-web">
    <div class="cabeza">
      <span class="etiqueta">{{ t.etiqueta }}</span>
      <div class="detalle">
        <span class="tenue" data-testid="servidor-web-resumen">{{ resumen }}</span>
        <NButton
          text
          size="tiny"
          type="primary"
          class="desplegar"
          :aria-expanded="abierto"
          :aria-controls="idPanel"
          @click="abierto = !abierto"
        >
          {{ abierto ? t.ocultar : t.mostrar }}
          <NIcon class="chevron" :class="{ girado: abierto }" aria-hidden="true"
            ><ChevronDown
          /></NIcon>
        </NButton>
      </div>
    </div>

    <div v-if="abierto" :id="idPanel" class="panel">
      <NRadioGroup v-model:value="elegido" size="small" :aria-label="t.elegir">
        <NRadioButton value="nginx" data-tono="ok" data-testid="servidor-web-nginx">{{
          t.nginx
        }}</NRadioButton>
        <NRadioButton value="apache" data-tono="aviso" data-testid="servidor-web-apache">{{
          t.apache
        }}</NRadioButton>
      </NRadioGroup>
      <small class="tenue">{{
        elegido === 'apache' ? t.explicacionApache : t.explicacionNginx
      }}</small>

      <template v-if="elegido === 'apache' && estado">
        <small v-if="faltaApache" class="aviso" role="note" data-testid="servidor-web-falta">
          {{ t.noInstalado }}
          <NButton text size="tiny" type="primary" @click="router.push(destinoInstalar('apache'))">
            {{ t.irAServicios }}
          </NButton>
        </small>
        <small
          v-else-if="estado.ocupadoPor"
          class="aviso"
          role="alert"
          data-testid="servidor-web-ocupado"
          >{{
            t.puertoOcupado(estado.ocupadoPor.nombre, estado.ocupadoPor.pid, estado.puerto)
          }}</small
        >
        <small v-else class="tenue estado-apache">
          {{ t.estadoApache(estado.version ?? '', estado.puerto) }} ·
          {{ estado.encendido ? t.encendido : t.apagado }}
        </small>

        <div v-if="estado.vista" class="vista">
          <div class="vista-cabeza">
            <NButton
              ghost
              size="tiny"
              type="primary"
              :aria-expanded="verVista"
              @click="verVista = !verVista"
            >
              {{ verVista ? t.ocultarVista : t.verVista }}
            </NButton>
            <NButton
              v-if="verVista"
              size="tiny"
              type="info"
              ghost
              :loading="ocupado('copiar')"
              @click="copiar"
            >
              <template #icon
                ><NIcon><CopyOutline /></NIcon
              ></template>
              {{ t.copiar }}
            </NButton>
          </div>
          <template v-if="verVista">
            <pre class="codigo" tabindex="0" data-testid="servidor-web-vista">{{
              estado.vista
            }}</pre>
            <small class="tenue ruta">{{ t.vistaAyuda(estado.conf) }}</small>
          </template>
        </div>
      </template>

      <div class="acciones">
        <NButton
          size="small"
          type="primary"
          :loading="ocupado('aplicar')"
          :disabled="!cambiado || faltaApache || ocupado('cargar')"
          data-testid="servidor-web-aplicar"
          @click="aplicar"
        >
          <template #icon
            ><NIcon><SwapHorizontal /></NIcon
          ></template>
          {{ t.aplicar }}
        </NButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.servidor-web {
  font-size: var(--wc-texto-sm);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: calc(var(--wc-esp-6) + var(--wc-esp-1));
}
.etiqueta {
  font-weight: 500;
  color: var(--wc-texto-secundario);
  flex: none;
}
.detalle {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  min-width: 0;
  flex: 1;
}
.tenue {
  color: var(--wc-texto-secundario);
}
.desplegar {
  font-size: var(--wc-texto-xs);
}
.chevron {
  margin-left: var(--wc-esp-1);
  transition: transform 0.15s ease;
}
.chevron.girado {
  transform: rotate(180deg);
}
.panel {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-2) 0 var(--wc-esp-1);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  /* El mismo fondo que los paneles de PHP y Nginx de la tarjeta. */
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.panel > small {
  max-width: 72ch;
}
.aviso {
  color: var(--texto-aviso);
  font-weight: 500;
}
.vista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  width: 100%;
}
.vista-cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-height: calc(var(--wc-esp-6) + var(--wc-esp-1));
}
.codigo {
  margin: 0;
  max-height: 260px;
  overflow: auto;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid var(--wc-borde-suave);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre;
}
.ruta {
  overflow-wrap: anywhere;
}
.acciones {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-1);
}
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>

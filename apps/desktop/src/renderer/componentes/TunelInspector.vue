<script setup lang="ts">
import { Copy, Radio } from '@vicons/ionicons5';
import { NButton, NIcon, NRadioButton, NRadioGroup, NTooltip, useDialog } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { EstadoInspector, ProveedorTunelInspector } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';

/**
 * Tarjeta del inspector de peticiones en Túneles (G3b). «Exponer con un túnel» trae aquí con el
 * puerto ya puesto; el túnel lo abre el usuario con su confirmación (el núcleo la exige) y se
 * cierra con el inspector o con la app.
 */
const t = textos.inspectorHttp.tuneles;
const router = useRouter();
const dialogo = useDialog();
const { ejecutar, ocupado } = useAccion();

const estado = ref<EstadoInspector | null>(null);
const proveedor = ref<ProveedorTunelInspector>('cloudflare-rapido');
/** Se llegó desde el inspector: la tarjeta se resalta (y se avisa si ya no escucha). */
const pedido = ref(solicitudes.tunelInspector);
solicitudes.tunelInspector = false;
let baja: (() => void) | null = null;

onMounted(() => {
  baja = api().on('inspector:estado', (e) => (estado.value = e));
  void api()
    .inspector.estado()
    .then((e) => (estado.value = e))
    .catch(() => undefined);
});
onBeforeUnmount(() => baja?.());

const activo = computed(() => estado.value?.activo === true);
const fase = computed(() => estado.value?.tunel.fase ?? 'inactivo');

function confirmar(): void {
  const puerto = estado.value?.puerto;
  if (!puerto) return;
  dialogo.warning({
    title: t.confirmarTitulo,
    content: t.confirmarTexto(puerto),
    positiveText: t.abrir,
    negativeText: textos.acciones.cancelar,
    // Sin foco automático en «Abrir túnel»: Intro nunca expone nada.
    autoFocus: false,
    onPositiveClick: () => {
      void ejecutar('abrir', () => api().inspector.abrirTunel(proveedor.value, true)).then((e) => {
        if (e) estado.value = e;
      });
    },
  });
}

async function cerrarTunel(): Promise<void> {
  const e = await ejecutar('cerrar', () => api().inspector.cerrarTunel());
  if (e) estado.value = e;
}
async function detener(): Promise<void> {
  const e = await ejecutar('detener', () => api().inspector.detener());
  if (e) estado.value = e;
}
async function copiar(texto: string): Promise<void> {
  await ejecutar('copiar', () => api().sistema.copiar(texto), {
    exito: textos.acciones.copiado,
  });
}
function volver(): void {
  solicitudes.herramienta = 'inspectorHttp';
  void router.push({ name: 'herramientas' });
}
</script>

<template>
  <section
    v-if="activo || pedido"
    class="tarjeta-inspector"
    :class="{ resaltada: pedido }"
    data-tunel-inspector
    :aria-label="t.titulo"
  >
    <div class="cabeza">
      <NIcon :size="18" aria-hidden="true"><Radio /></NIcon>
      <strong>{{ t.titulo }}</strong>
    </div>
    <p v-if="!activo" class="texto">{{ t.inactivo }}</p>
    <template v-else-if="estado">
      <p class="texto">{{ t.texto(estado.puerto ?? 0) }}</p>
      <div class="fila">
        <span class="etiqueta">{{ t.puerto }}</span>
        <code class="valor" data-testid="tunel-inspector-puerto"
          >127.0.0.1:{{ estado.puerto }}</code
        >
      </div>
      <template v-if="fase === 'activo' && estado.tunel.url">
        <div class="fila">
          <span class="etiqueta">{{ t.publica }}</span>
          <code class="valor url">{{ estado.tunel.url }}</code>
          <NTooltip>
            <template #trigger>
              <NButton
                class="wc-boton-herramienta"
                size="small"
                quaternary
                circle
                :aria-label="textos.acciones.copiar"
                @click="copiar(estado.tunel.url)"
              >
                <template #icon
                  ><NIcon><Copy /></NIcon
                ></template>
              </NButton>
            </template>
            {{ textos.acciones.copiar }}
          </NTooltip>
        </div>
      </template>
      <div v-else class="fila">
        <span class="etiqueta">{{ t.proveedor }}</span>
        <NRadioGroup
          v-model:value="proveedor"
          size="small"
          :aria-label="t.proveedor"
          :disabled="fase !== 'inactivo'"
        >
          <NRadioButton value="cloudflare-rapido" data-tono="aviso">Cloudflare</NRadioButton>
          <NRadioButton value="ngrok" data-tono="info">ngrok</NRadioButton>
        </NRadioGroup>
      </div>
      <div class="acciones">
        <NButton
          v-if="fase !== 'activo'"
          size="small"
          type="primary"
          ghost
          :loading="fase === 'abriendo' || ocupado('abrir')"
          @click="confirmar"
          >{{ fase === 'abriendo' ? t.abriendo : t.abrir }}</NButton
        >
        <NButton
          v-else
          size="small"
          ghost
          type="error"
          :loading="ocupado('cerrar')"
          @click="cerrarTunel"
          >{{ t.cerrar }}</NButton
        >
        <NButton size="small" ghost @click="volver">{{ t.volver }}</NButton>
        <NButton type="error" size="small" ghost :loading="ocupado('detener')" @click="detener">{{
          t.detener
        }}</NButton>
      </div>
      <p class="nota">{{ t.nota }}</p>
    </template>
  </section>
</template>

<style scoped>
.tarjeta-inspector {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-3) 0;
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
}
.tarjeta-inspector.resaltada {
  border-color: rgba(var(--acento-rgb), 0.55);
  background: rgba(var(--acento-rgb), 0.08);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-md);
}
.texto,
.nota {
  margin: 0;
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
  color: var(--wc-texto-secundario);
}
.nota {
  font-size: var(--wc-texto-xs);
}
.fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.etiqueta {
  min-width: 120px;
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.valor {
  min-width: 0;
  overflow-wrap: anywhere;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  user-select: text;
}
.url {
  color: var(--texto-ok);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
</style>

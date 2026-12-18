<script setup lang="ts">
import type { ResumenTecnico } from '@pel/core';
import { NAlert, NButton, NCheckbox, NInput, NModal, useNotification } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { api } from '../../api';
import { solicitudes } from '../../composables/solicitudes';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { armarReporte } from '../../utilidades/reporte';

/**
 * «Reportar un problema», guiado: tres preguntas (qué hacía, qué esperaba, qué pasó) y un resumen
 * técnico opcional. La persona ve ENTERO lo que se va a copiar antes de copiarlo. Desde aquí no se
 * envía nada: el texto va al portapapeles y se abre la página fija de reportes (la dirección la
 * pone el proceso principal, sin parámetros de esta ventana). Los reportes son públicos y se avisa.
 *
 * Una sola instancia en el Marco; se abre con `solicitudes.reporte` desde Ayuda, Ajustes, el
 * Doctor o un aviso de error.
 */
const t = textos.reporte;
const notification = useNotification();
const { ejecutar, ocupado } = useAccion();

const hacia = ref('');
const esperaba = ref('');
const paso = ref('');
const incluir = ref(true);
const resumen = ref<ResumenTecnico | null>(null);
const estadoResumen = ref<'cargando' | 'listo' | 'fallo'>('cargando');

const abierto = computed(() => solicitudes.reporte !== null);

watch(
  () => solicitudes.reporte,
  async (pedido) => {
    if (!pedido) return;
    hacia.value = '';
    esperaba.value = '';
    paso.value = pedido.paso;
    incluir.value = true;
    resumen.value = null;
    estadoResumen.value = 'cargando';
    try {
      resumen.value = await api().reporte.resumen();
      estadoResumen.value = 'listo';
    } catch {
      // Sin resumen se puede reportar igual: se dice y se copia lo escrito.
      estadoResumen.value = 'fallo';
    }
  },
);

const vacio = computed(() => [hacia, esperaba, paso].every((c) => c.value.trim() === ''));
const texto = computed(() =>
  armarReporte(
    { hacia: hacia.value, esperaba: esperaba.value, paso: paso.value },
    incluir.value ? resumen.value : null,
  ),
);

function cerrar(): void {
  solicitudes.reporte = null;
}

async function copiar(abrir: boolean): Promise<void> {
  if (vacio.value) return;
  const hecho = await ejecutar(abrir ? 'copiar-abrir' : 'copiar', async () => {
    await api().sistema.copiar(texto.value);
    if (abrir) await api().actualizador.reportarProblema();
    return true;
  });
  if (!hecho) return;
  notification.success({
    title: t.copiado,
    ...(abrir ? { content: t.copiadoPegar } : {}),
    duration: 8000,
  });
  cerrar();
}
</script>

<template>
  <NModal
    :show="abierto"
    preset="card"
    :title="t.titulo"
    size="small"
    :bordered="false"
    :style="{ width: '640px', maxWidth: 'calc(100vw - 32px)', maxHeight: 'calc(100vh - 32px)' }"
    content-style="overflow-y: auto; min-height: 0"
    data-testid="dialogo-reportar"
    @update:show="(v: boolean) => !v && cerrar()"
  >
    <div class="cuerpo">
      <p class="intro">{{ t.intro }}</p>
      <NAlert type="warning" :show-icon="true" data-testid="reporte-publico">
        {{ t.publico }}
      </NAlert>

      <label class="campo">
        <span class="rotulo">{{ t.hacia }}</span>
        <NInput
          v-model:value="hacia"
          type="textarea"
          :autosize="{ minRows: 1, maxRows: 5 }"
          :placeholder="t.haciaEjemplo"
          :maxlength="2000"
          :input-props="{ 'aria-label': t.hacia }"
          data-testid="reporte-hacia"
        />
      </label>
      <label class="campo">
        <span class="rotulo">{{ t.esperaba }}</span>
        <NInput
          v-model:value="esperaba"
          type="textarea"
          :autosize="{ minRows: 1, maxRows: 5 }"
          :placeholder="t.esperabaEjemplo"
          :maxlength="2000"
          :input-props="{ 'aria-label': t.esperaba }"
          data-testid="reporte-esperaba"
        />
      </label>
      <label class="campo">
        <span class="rotulo">{{ t.paso }}</span>
        <NInput
          v-model:value="paso"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 6 }"
          :placeholder="t.pasoEjemplo"
          :maxlength="4000"
          :input-props="{ 'aria-label': t.paso }"
          data-testid="reporte-paso"
        />
      </label>

      <div class="campo">
        <NCheckbox
          v-model:checked="incluir"
          :disabled="estadoResumen !== 'listo'"
          data-testid="reporte-incluir"
        >
          {{ t.incluir }}
        </NCheckbox>
        <small class="ayuda">{{ t.incluirAyuda }}</small>
        <small v-if="estadoResumen === 'cargando'" class="ayuda" role="status">
          {{ t.preparando }}
        </small>
        <small v-else-if="estadoResumen === 'fallo'" class="ayuda" role="status">
          {{ t.sinResumen }}
        </small>
      </div>

      <div class="campo">
        <span id="reporte-vista-rotulo" class="rotulo">{{ t.vista }}</span>
        <small class="ayuda">{{ t.vistaAyuda }}</small>
        <pre
          class="vista"
          tabindex="0"
          aria-labelledby="reporte-vista-rotulo"
          data-testid="reporte-vista"
          >{{ texto }}</pre>
      </div>
      <small class="ayuda">{{ t.cuenta }}</small>
    </div>

    <template #footer>
      <div class="pie">
        <small v-if="vacio" class="ayuda falta" role="status">{{ t.faltaTexto }}</small>
        <NButton ghost size="small" @click="cerrar">{{ textos.acciones.cancelar }}</NButton>
        <NButton
          size="small"
          type="info"
          ghost
          :disabled="vacio || ocupado('copiar-abrir')"
          :loading="ocupado('copiar')"
          data-testid="reporte-solo-copiar"
          @click="copiar(false)"
        >
          {{ t.soloCopiar }}
        </NButton>
        <NButton
          size="small"
          type="primary"
          :disabled="vacio || ocupado('copiar')"
          :loading="ocupado('copiar-abrir')"
          data-testid="reporte-copiar-abrir"
          @click="copiar(true)"
        >
          {{ t.copiarAbrir }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.intro {
  margin: 0;
  line-height: 1.5;
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.rotulo {
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.ayuda {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
  line-height: 1.5;
}
.vista {
  margin: 0;
  max-height: 160px;
  overflow: auto;
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-codigo-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-codigo-fondo);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: text;
}
.vista:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.pie {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.falta {
  margin-inline-end: auto;
}
</style>

<script setup lang="ts">
import { Folder } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NModal, NSpin, useMessage } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { MotorSql } from '../../shared/api';
import { api } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { useContrasenaCopias } from '../composables/useContrasenaCopias';
import { useCopias } from '../stores/copias';
import { textoDestino } from '../utilidades/copias';
import { textos } from '../i18n';
import { LIMITE_LINEAS, useBd } from '../stores/bd';
import PanelProgreso from './PanelProgreso.vue';
import ResultadoOperacion from './ResultadoOperacion.vue';

/** Respalda una base en la carpeta por defecto o en una elegida con el diálogo de Windows. */
const props = defineProps<{ motor: MotorSql; base: string }>();
const mostrar = defineModel<boolean>('show', { required: true });

const t = textos.bd.dialogoRespaldar;
const bd = useBd();
const { ejecutar, ocupado } = useAccion();

const carpeta = ref<string | null>(null);
const lanzado = ref(false);
// Copias de seguridad (G3d): la misma base, además, como copia en el destino de las copias.
const copias = useCopias();
const message = useMessage();
const { pedir: pedirContrasena } = useContrasenaCopias();
const nube = ref(false);
const nubeHecha = ref<boolean | null>(null);
const destinoNube = computed(() =>
  textoDestino(copias.estado?.config.destino ?? null, { ...textos.copias.servicios }),
);

const corriendo = computed(() => lanzado.value && bd.enCurso);
const operacion = computed(() => (lanzado.value ? bd.operacion : null));

watch(mostrar, (v) => {
  if (!v) return;
  void bd.cargarCarpetaRespaldos();
  carpeta.value = null;
  lanzado.value = false;
  nube.value = false;
  nubeHecha.value = null;
  copias.iniciar();
});

async function elegirCarpeta(): Promise<void> {
  const c = await ejecutar('elegir', () => api().sistema.elegirCarpeta());
  if (c) carpeta.value = c;
}

async function respaldar(): Promise<void> {
  if (bd.enCurso) return;
  // La contraseña (si las copias van cifradas y no se recordó) se pide antes de empezar.
  let clave: string | undefined;
  if (nube.value) {
    const c = await pedirContrasena();
    if (c === null) return;
    clave = c;
  }
  lanzado.value = true;
  const op = await bd.respaldar(props.motor, props.base, carpeta.value);
  if (!nube.value || op.estado !== 'ok') return;
  // El respaldo local ya está: la copia en la nube va aparte y su fallo no lo deshace.
  try {
    await api().copias.hacerBase(
      props.motor,
      props.base,
      clave === undefined ? undefined : { contrasena: clave },
    );
    nubeHecha.value = true;
    message.success(textos.copias.respaldarNubeHecha);
  } catch (e) {
    nubeHecha.value = false;
    message.error(`${textos.copias.respaldarNubeFallo} ${mensajeDeError(e)}`, { duration: 10000 });
  }
}

function alCambiar(v: boolean): void {
  if (!v) cerrar();
}

function cerrar(): void {
  if (corriendo.value) return;
  if (lanzado.value) bd.descartarOperacion();
  mostrar.value = false;
}
</script>

<template>
  <NModal
    :show="mostrar"
    preset="card"
    :title="t.titulo(base)"
    size="small"
    :bordered="false"
    :style="{ width: '520px', maxWidth: 'calc(100vw - 32px)' }"
    :closable="!corriendo"
    :mask-closable="!corriendo"
    :close-on-esc="!corriendo"
    @update:show="alCambiar"
  >
    <template v-if="!lanzado">
      <p class="formato">{{ t.formato[motor] }}</p>
      <div class="destino">
        <span class="etiqueta">{{ t.destino }}</span>
        <div class="ruta">
          <NIcon :size="18"><Folder /></NIcon>
          <code>{{
            carpeta ?? (bd.carpetaRespaldos ? t.porDefectoEn(bd.carpetaRespaldos) : t.porDefecto)
          }}</code>
        </div>
        <div class="botones">
          <NButton
            type="info"
            ghost
            size="small"
            :loading="ocupado('elegir')"
            @click="elegirCarpeta"
          >
            {{ t.cambiar }}
          </NButton>
          <NButton v-if="carpeta" size="small" type="warning" ghost @click="carpeta = null">
            {{ t.porDefectoVolver }}
          </NButton>
        </div>
      </div>
      <div v-if="copias.configuradas" class="nube" data-testid="respaldar-nube">
        <NCheckbox v-model:checked="nube">{{ textos.copias.respaldarNube }}</NCheckbox>
        <small class="ayuda-nube">{{ textos.copias.respaldarNubeAyuda(destinoNube) }}</small>
      </div>
    </template>
    <div v-else class="operacion">
      <p v-if="corriendo" class="corriendo">
        <NSpin :size="16" />
        <span>{{ textos.bd.progreso.corriendo.respaldar?.(base) }}</span>
      </p>
      <PanelProgreso :lineas="bd.lineas" :limite="LIMITE_LINEAS" :alto="160" />
      <ResultadoOperacion
        v-if="operacion && operacion.estado !== 'corriendo'"
        :operacion="operacion"
      />
      <p v-if="nubeHecha !== null" class="ayuda-nube" :class="nubeHecha ? 'ok' : 'error'">
        {{ nubeHecha ? textos.copias.respaldarNubeHecha : textos.copias.respaldarNubeFallo }}
      </p>
    </div>
    <template #action>
      <div class="acciones">
        <template v-if="!lanzado">
          <NButton ghost size="small" @click="cerrar">{{ textos.acciones.cancelar }}</NButton>
          <NButton size="small" type="primary" :disabled="bd.enCurso" @click="respaldar">
            {{ t.boton }}
          </NButton>
        </template>
        <NButton v-else size="small" ghost :disabled="corriendo" @click="cerrar">
          {{ textos.acciones.cerrar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.nube {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin-top: var(--wc-esp-4);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde-suave);
}
.ayuda-nube {
  margin: 0;
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado);
  color: var(--wc-texto-secundario);
  overflow-wrap: anywhere;
}
.ayuda-nube.ok {
  color: var(--texto-ok);
}
.ayuda-nube.error {
  color: var(--texto-error);
}
.formato {
  margin: 0 0 14px;
  font-size: 12.5px;
  opacity: 0.76;
}
.destino {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.etiqueta {
  font-size: 12px;
  opacity: 0.75;
}
.ruta {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) 10px;
  border-radius: 8px;
  background: rgba(var(--wc-tinte-rgb), 0.08);
}
.ruta .n-icon {
  opacity: 0.72;
  flex: none;
}
.ruta code {
  font-family: var(--fuente-mono);
  font-size: 12.5px;
  word-break: break-all;
}
.botones {
  display: flex;
  gap: var(--wc-esp-2);
}
.operacion {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.corriendo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
  font-weight: 600;
}
.acciones {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>

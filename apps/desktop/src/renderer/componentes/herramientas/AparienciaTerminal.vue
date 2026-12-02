<script setup lang="ts">
import type {
  EstadoDestinoApariencia,
  IdDestinoApariencia,
  VistaApariencia,
  VistaDeshacerApariencia,
} from '@pel/core';
import { NAlert, NButton, NSlider, NSwitch, NTag } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import VistaDiff from './VistaDiff.vue';

/**
 * Apariencia de Windows Terminal (ronda de usuario): efecto acrílico y opacidad para todos los
 * perfiles (`profiles.defaults`). Igual que la fuente de las terminales: se ve primero el cambio,
 * se escribe solo lo mostrado (huellas), con copia con fecha y escritura atómica, y «Deshacer»
 * devuelve solo esas dos claves. Arriba, una muestra de cómo se verá (simulada, no es la terminal).
 */
const t = textos.herramientas.aparienciaTerm;
const ta = textos.herramientas.archivoAjeno;
const { ejecutar, ocupado } = useAccion();

const destinos = ref<EstadoDestinoApariencia[]>([]);
const acrilico = ref(true);
const opacidad = ref(80);
const resultado = ref<string | null>(null);
const panel = ref<{
  id: IdDestinoApariencia;
  modo: 'poner' | 'deshacer';
  vista: VistaApariencia | VistaDeshacerApariencia;
} | null>(null);

const hayTerminal = computed(() => destinos.value.some((d) => d.estado !== 'sin-archivo'));

async function cargar(): Promise<void> {
  const d = await ejecutar('apariencia-estado', () =>
    api().herramientas.aparienciaTerminalEstado(),
  );
  if (!d) return;
  destinos.value = d;
  // Se parte de lo que ya tiene la terminal estable, si lo tiene.
  const wt = d.find((x) => x.estado === 'listo');
  if (wt?.acrilico !== null && wt?.acrilico !== undefined) acrilico.value = wt.acrilico;
  if (wt?.opacidad !== null && wt?.opacidad !== undefined) opacidad.value = wt.opacidad;
}
onMounted(() => void cargar());

const cancelar = (): void => {
  panel.value = null;
};

async function verCambio(id: IdDestinoApariencia): Promise<void> {
  resultado.value = null;
  const v = await ejecutar('apariencia-vista', () =>
    api().herramientas.aparienciaTerminalVista(id, {
      acrilico: acrilico.value,
      opacidad: opacidad.value,
    }),
  );
  if (v) panel.value = { id, modo: 'poner', vista: v };
}

async function verDeshacer(id: IdDestinoApariencia): Promise<void> {
  resultado.value = null;
  const v = await ejecutar('apariencia-vista', () =>
    api().herramientas.aparienciaTerminalDeshacerVista(id),
  );
  if (v) panel.value = { id, modo: 'deshacer', vista: v };
}

async function escribir(): Promise<void> {
  const p = panel.value;
  if (!p) return;
  const v = p.vista;
  const opciones = { acrilico: acrilico.value, opacidad: opacidad.value };
  const r = await ejecutar('apariencia-escribir', () =>
    p.modo === 'poner'
      ? api().herramientas.aparienciaTerminalAplicar(p.id, opciones, v.huellaBase, v.huella, true)
      : api().herramientas.aparienciaTerminalDeshacer(p.id, v.huellaBase, v.huella, true),
  );
  if (!r) return;
  resultado.value =
    p.modo === 'deshacer' ? ta.hechoDeshacer : r.respaldo ? ta.hechoCopia(r.respaldo) : ta.hecho;
  panel.value = null;
  await cargar();
}

const copiaDe = (v: VistaApariencia | VistaDeshacerApariencia): string =>
  'copia' in v ? v.copia : '';

/** Muestra simulada: el fondo deja ver un «escritorio» a través según la opacidad. */
const estiloMuestra = computed(() => ({
  '--opacidad': String(opacidad.value / 100),
  '--desenfoque': acrilico.value ? '6px' : '0px',
}));
</script>

<template>
  <section class="apariencia" aria-labelledby="apariencia-titulo" data-testid="apariencia-term">
    <div id="apariencia-titulo" class="herr-etiqueta">{{ t.titulo }}</div>
    <p class="herr-tenue">{{ t.ayuda }}</p>

    <NAlert
      v-if="destinos.length && !hayTerminal"
      type="info"
      :show-icon="false"
      :bordered="false"
      data-testid="apariencia-sin-wt"
    >
      {{ t.sinTerminal }}
    </NAlert>

    <template v-else-if="destinos.length">
      <div class="controles">
        <label class="control">
          <NSwitch
            v-model:value="acrilico"
            data-testid="apariencia-acrilico"
            @update:value="cancelar"
          />
          <span>{{ t.acrilico }}</span>
        </label>
        <label class="control opacidad">
          <span>{{ t.opacidad(opacidad) }}</span>
          <NSlider
            v-model:value="opacidad"
            :min="20"
            :max="100"
            :step="5"
            :aria-label="t.opacidad(opacidad)"
            data-testid="apariencia-opacidad"
            @update:value="cancelar"
          />
        </label>
      </div>
      <div
        class="muestra"
        :style="estiloMuestra"
        aria-hidden="true"
        data-testid="apariencia-muestra"
      >
        <div class="ventana">
          <span class="p1">PS C:\Users\dev&gt;</span> <span>git status</span><br />
          <span class="p2">On branch main</span>
        </div>
      </div>
      <p class="herr-tenue">{{ t.muestraNota }}</p>

      <ul class="destinos">
        <li v-for="d in destinos" :key="d.id" class="destino" :data-destino="d.id">
          <div class="datos">
            <div class="cabeza">
              <strong>{{ d.nombre }}</strong>
              <NTag v-if="d.estado === 'listo'" size="small" :bordered="false">
                {{
                  t.actual(
                    d.acrilico === true ? t.si : t.no,
                    d.opacidad === null ? '100' : String(d.opacidad),
                  )
                }}
              </NTag>
            </div>
            <small v-if="d.estado === 'sin-archivo'" class="herr-tenue">{{ t.sinArchivo }}</small>
            <small v-else-if="d.estado === 'no-editable'" class="herr-tenue">{{
              t.noEditable
            }}</small>
          </div>
          <div class="acciones">
            <NButton
              size="small"
              type="primary"
              :disabled="d.estado !== 'listo'"
              :loading="ocupado('apariencia-vista')"
              :data-testid="`apariencia-usar-${d.id}`"
              @click="verCambio(d.id)"
            >
              {{ t.aplicar(d.nombre) }}
            </NButton>
            <NButton
              v-if="d.copias > 0"
              size="small"
              secondary
              :loading="ocupado('apariencia-vista')"
              :data-testid="`apariencia-deshacer-${d.id}`"
              @click="verDeshacer(d.id)"
            >
              {{ ta.deshacer }}
            </NButton>
          </div>

          <div v-if="panel && panel.id === d.id" class="panel" data-testid="apariencia-panel">
            <div class="herr-etiqueta">{{ ta.vistaPrevia }}</div>
            <NAlert
              v-if="panel.modo === 'deshacer'"
              type="warning"
              :show-icon="false"
              :bordered="false"
            >
              {{ ta.deshacerAviso(copiaDe(panel.vista)) }}
            </NAlert>
            <p v-if="!panel.vista.cambia" class="herr-tenue">{{ ta.sinCambios }}</p>
            <VistaDiff v-else :lineas="panel.vista.diff" :ruta="panel.vista.ruta" />
            <div class="herr-fila">
              <NButton
                type="primary"
                :disabled="!panel.vista.cambia"
                :loading="ocupado('apariencia-escribir')"
                data-testid="apariencia-escribir"
                @click="escribir"
              >
                {{ panel.modo === 'deshacer' ? ta.volverCopia : ta.escribir }}
              </NButton>
              <NButton @click="cancelar">{{ textos.acciones.cancelar }}</NButton>
            </div>
          </div>
        </li>
      </ul>
    </template>

    <div v-if="resultado" class="resultado">
      <p class="herr-ok" role="status" data-testid="apariencia-resultado">{{ resultado }}</p>
      <p class="herr-tenue">{{ ta.nuevaTerminal }}</p>
    </div>
  </section>
</template>

<style scoped>
.apariencia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.controles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-4);
}
.control {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.control.opacidad {
  flex: 1 1 260px;
}
.control.opacidad > :last-child {
  flex: 1;
}
.muestra {
  position: relative;
  padding: var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  background:
    linear-gradient(135deg, #2b579a 0 30%, transparent 30% 100%),
    linear-gradient(45deg, #e8a33d 0 40%, #3a8f5c 40% 100%);
  overflow: hidden;
}
.ventana {
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-sm);
  background: rgba(12, 12, 12, var(--opacidad));
  backdrop-filter: blur(var(--desenfoque));
  color: #f2f2f2;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  line-height: 1.6;
}
.p1 {
  color: #8ad7ff;
}
.p2 {
  color: #b5e8a3;
}
.destinos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.destino {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid rgba(128, 128, 128, 0.2);
  border-radius: var(--wc-radio-md);
}
.datos {
  display: flex;
  flex: 1 1 260px;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.cabeza {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.panel {
  display: flex;
  flex: 1 1 100%;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.resultado p {
  margin: 0;
}
</style>

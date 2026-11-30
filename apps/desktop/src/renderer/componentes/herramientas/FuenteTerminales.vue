<script setup lang="ts">
import type {
  EstadoDestinoFuente,
  EstadoFuentesNerd,
  IdDestinoFuente,
  VistaDeshacerFuente,
  VistaFuente,
} from '@pel/core';
import { NAlert, NButton, NRadioButton, NRadioGroup, NTag } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import VistaDiff from './VistaDiff.vue';

/**
 * Fuente de las terminales (G2t): pone la Nerd Font elegida en Windows Terminal (estable y Preview)
 * y en VS Code. Son archivos ajenos: se ve primero el cambio (diff), se escribe solo lo mostrado
 * (huella del archivo visto y de lo que se escribe), con copia con fecha y escritura atómica, y
 * «Deshacer» vuelve a la última copia. Si el archivo no se puede editar con seguridad, no se
 * escribe y se explica. La ventana solo manda el destino (lista cerrada) y el nombre de la fuente.
 */
const props = defineProps<{ version: number }>();
const t = textos.herramientas.fuenteTerm;
const ta = textos.herramientas.archivoAjeno;
const { ejecutar, ocupado } = useAccion();

const destinos = ref<EstadoDestinoFuente[]>([]);
const nerd = ref<EstadoFuentesNerd | null>(null);
const familia = ref<string | null>(null);
const resultado = ref<string | null>(null);
const panel = ref<{
  id: IdDestinoFuente;
  modo: 'poner' | 'deshacer';
  vista: VistaFuente | VistaDeshacerFuente;
} | null>(null);

const instaladas = computed(() => (nerd.value?.fuentes ?? []).filter((f) => f.instalada !== 'no'));

async function cargar(): Promise<void> {
  const [d, n] = await Promise.all([
    ejecutar('fuente-estado', () => api().herramientas.fuenteTerminalesEstado()),
    ejecutar('fuente-nerd', () => api().herramientas.fuentesNerdEstado()),
  ]);
  if (d) destinos.value = d;
  if (n) nerd.value = n;
  const hay = instaladas.value;
  if (!hay.some((f) => f.familia === familia.value)) {
    familia.value = (hay.find((f) => f.id === 'Meslo') ?? hay[0])?.familia ?? null;
  }
}

onMounted(() => void cargar());
watch(
  () => props.version,
  () => void cargar(),
);

function cancelar(): void {
  panel.value = null;
}

async function verCambio(id: IdDestinoFuente): Promise<void> {
  const f = familia.value;
  if (!f) return;
  resultado.value = null;
  const v = await ejecutar('fuente-vista', () => api().herramientas.fuenteTerminalesVista(id, f));
  if (v) panel.value = { id, modo: 'poner', vista: v };
}

async function verDeshacer(id: IdDestinoFuente): Promise<void> {
  resultado.value = null;
  const v = await ejecutar('fuente-vista', () =>
    api().herramientas.fuenteTerminalesDeshacerVista(id),
  );
  if (v) panel.value = { id, modo: 'deshacer', vista: v };
}

async function escribir(): Promise<void> {
  const p = panel.value;
  if (!p) return;
  const v = p.vista;
  const f = familia.value;
  const r = await ejecutar('fuente-escribir', () =>
    p.modo === 'poner'
      ? api().herramientas.fuenteTerminalesAplicar(p.id, f ?? '', v.huellaBase, v.huella, true)
      : api().herramientas.fuenteTerminalesDeshacer(p.id, v.huellaBase, v.huella, true),
  );
  if (!r) return;
  resultado.value =
    p.modo === 'deshacer' ? ta.hechoDeshacer : r.respaldo ? ta.hechoCopia(r.respaldo) : ta.hecho;
  panel.value = null;
  await cargar();
}

function copiaDe(v: VistaFuente | VistaDeshacerFuente): string {
  return 'copia' in v ? v.copia : '';
}
</script>

<template>
  <section class="term" aria-labelledby="fuente-term-titulo" data-testid="fuente-terminales">
    <div id="fuente-term-titulo" class="herr-etiqueta">{{ t.titulo }}</div>
    <p class="herr-tenue">{{ t.ayuda }}</p>

    <p v-if="instaladas.length === 0" class="herr-tenue" data-testid="fuente-term-sin-fuentes">
      {{ t.sinFuentes }}
    </p>
    <template v-else>
      <div class="herr-etiqueta">{{ t.fuente }}</div>
      <NRadioGroup
        v-model:value="familia"
        data-testid="fuente-term-familia"
        @update:value="cancelar"
      >
        <NRadioButton v-for="f in instaladas" :key="f.id" :value="f.familia">
          {{ f.nombre }}
        </NRadioButton>
      </NRadioGroup>

      <ul class="destinos">
        <li v-for="d in destinos" :key="d.id" class="destino" :data-destino="d.id">
          <div class="datos">
            <div class="cabeza">
              <strong>{{ d.nombre }}</strong>
              <NTag
                v-if="d.estado === 'listo'"
                size="small"
                :bordered="false"
                :type="d.fuente === familia ? 'success' : 'default'"
              >
                {{ d.fuente ? t.actual(d.fuente) : t.sinFuente }}
              </NTag>
            </div>
            <small v-if="d.estado === 'sin-archivo'" class="herr-tenue">{{ t.sinArchivo }}</small>
            <small v-else-if="d.estado === 'no-editable'" class="herr-tenue">{{
              t.noEditable
            }}</small>
            <small v-else-if="d.sobrescritas > 0" class="herr-tenue">{{
              t.propias(d.sobrescritas)
            }}</small>
            <small v-if="d.id === 'vscode' && d.estado === 'listo'" class="herr-tenue">{{
              t.notaVsCode
            }}</small>
          </div>
          <div class="acciones">
            <NButton
              size="small"
              type="primary"
              :disabled="d.estado !== 'listo' || !familia || d.fuente === familia"
              :loading="ocupado('fuente-vista')"
              :data-testid="`fuente-usar-${d.id}`"
              @click="verCambio(d.id)"
            >
              {{ d.fuente === familia && d.estado === 'listo' ? t.yaUsa : t.usar(d.nombre) }}
            </NButton>
            <NButton
              v-if="d.copias > 0"
              size="small"
              secondary
              :loading="ocupado('fuente-vista')"
              :data-testid="`fuente-deshacer-${d.id}`"
              @click="verDeshacer(d.id)"
            >
              {{ ta.deshacer }}
            </NButton>
          </div>

          <div v-if="panel && panel.id === d.id" class="panel" data-testid="fuente-panel">
            <div class="herr-etiqueta">{{ ta.vistaPrevia }}</div>
            <NAlert
              v-if="panel.modo === 'deshacer'"
              type="warning"
              :show-icon="false"
              :bordered="false"
              data-testid="fuente-deshacer-aviso"
            >
              {{ ta.deshacerAviso(copiaDe(panel.vista)) }}
            </NAlert>
            <p v-if="!panel.vista.cambia" class="herr-tenue">{{ ta.sinCambios }}</p>
            <VistaDiff v-else :lineas="panel.vista.diff" :ruta="panel.vista.ruta" />
            <div class="herr-fila">
              <NButton
                type="primary"
                :disabled="!panel.vista.cambia"
                :loading="ocupado('fuente-escribir')"
                data-testid="fuente-escribir"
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
      <p class="herr-ok" role="status" data-testid="fuente-term-resultado">{{ resultado }}</p>
      <p class="herr-tenue">{{ ta.nuevaTerminal }}</p>
    </div>
  </section>
</template>

<style scoped>
.term {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-4);
}
.destinos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  width: 100%;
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
.resultado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.resultado p {
  margin: 0;
}
</style>

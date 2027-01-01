<script setup lang="ts">
import { Copy, LockClosed, Refresh } from '@vicons/ionicons5';
import { NButton, NCollapse, NCollapseItem, NIcon, NInput, NSpin, NTooltip } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import type { EntornoSistema, InfoEquipo } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { lineasEquipo, resumenEquipo } from '../../utilidades/equipo';
import EditorPath from './EditorPath.vue';

const t = textos.herramientas.entorno;
const te = t.equipo;
const { ejecutar, ocupado } = useAccion();

const version = ref<string | null>(null);
const entorno = ref<EntornoSistema | null>(null);
const filtro = ref('');
const equipo = ref<InfoEquipo | null>(null);
const lineas = computed(() => (equipo.value ? lineasEquipo(equipo.value, te) : []));

/** Motores (Chrome/Electron) leídos del agente de usuario: el renderer no ve `process`. */
const motores = (navigator.userAgent.match(/(Chrome|Electron)\/[\d.]+/g) ?? []).join(' · ');

const datos: [string, string][] = [
  [t.navegador, motores || navigator.userAgent],
  [t.plataforma, navigator.platform],
  [t.idioma, navigator.language],
  [t.zona, Intl.DateTimeFormat().resolvedOptions().timeZone],
  [t.nucleos, String(navigator.hardwareConcurrency || '—')],
];

const variables = computed(() => {
  const q = filtro.value.trim().toLowerCase();
  const l = entorno.value?.variables ?? [];
  return q
    ? l.filter(
        (v) =>
          v.nombre.toLowerCase().includes(q) ||
          (!v.enmascarada && v.valor.toLowerCase().includes(q)),
      )
    : l;
});

/** Los valores con nombre de secreto ya llegan enmascarados desde el núcleo. */
async function cargar(forzar = false): Promise<void> {
  void cargarEquipo(forzar);
  const r = await ejecutar('cargar', () => api().herramientas.entorno());
  if (r) entorno.value = r;
}

/** «Mi equipo» (D55): nunca falla; lo que no se lea llega como «desconocido». */
async function cargarEquipo(forzar: boolean): Promise<void> {
  const r = await ejecutar('equipo', () => api().herramientas.equipo(forzar));
  if (r) equipo.value = r;
}

/** El valor de una variable visible (las enmascaradas no se copian: no se tiene su valor). */
function copiarValor(valor: string): void {
  void ejecutar('copiarValor', () => api().sistema.copiar(valor), {
    exito: textos.acciones.copiado,
  });
}

/** Texto plano para un ticket de soporte: sin números de serie ni identificadores únicos. */
function copiarResumen(): void {
  if (!equipo.value) return;
  const texto = resumenEquipo(equipo.value, te, version.value);
  void ejecutar('copiarResumen', () => api().sistema.copiar(texto), { exito: te.resumenCopiado });
}

onMounted(async () => {
  void cargar();
  try {
    version.value = await api().sistema.version();
  } catch {
    version.value = null;
  }
});
</script>

<template>
  <div class="herr">
    <dl class="herr-datos">
      <dt>{{ t.aplicacion }}</dt>
      <dd>{{ version ?? '—' }}</dd>
      <template v-for="[k, v] in datos" :key="k">
        <dt>{{ k }}</dt>
        <dd>{{ v }}</dd>
      </template>
    </dl>

    <div data-testid="mi-equipo">
      <div class="herr-etiqueta">{{ te.titulo }}</div>
      <NSpin v-if="!equipo && ocupado('equipo')" :size="18" />
      <dl v-else-if="equipo" class="herr-datos">
        <template v-for="(l, i) in lineas" :key="i">
          <dt>{{ l.etiqueta }}</dt>
          <dd>{{ l.valor }}</dd>
        </template>
      </dl>
      <div class="herr-fila">
        <NButton
          type="info"
          ghost
          size="small"
          :disabled="!equipo"
          data-testid="copiar-resumen"
          @click="copiarResumen"
        >
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
          {{ te.copiarResumen }}
        </NButton>
        <span class="herr-tenue">{{ te.privacidad }}</span>
      </div>
    </div>

    <div class="herr-fila">
      <NButton type="info" ghost size="small" :loading="ocupado('cargar')" @click="cargar(true)">
        <template #icon
          ><NIcon><Refresh /></NIcon
        ></template>
        {{ t.actualizar }}
      </NButton>
    </div>

    <NSpin v-if="!entorno && ocupado('cargar')" :size="18" />
    <template v-if="entorno">
      <div>
        <div class="herr-etiqueta">{{ t.herramientas }}</div>
        <dl class="herr-datos">
          <template v-for="h in entorno.herramientas" :key="h.nombre">
            <dt>{{ h.nombre }}</dt>
            <dd v-if="h.versiones.length">{{ h.versiones.join(', ') }}</dd>
            <dd v-else class="tenue">{{ h.sinRespuesta ? t.sinRespuesta : t.noInstalada }}</dd>
          </template>
        </dl>
      </div>

      <NCollapse :default-expanded-names="['path']">
        <NCollapseItem :title="t.path" name="path">
          <EditorPath />
        </NCollapseItem>
        <NCollapseItem :title="`${t.variables} (${entorno.variables.length})`" name="variables">
          <NInput
            v-model:value="filtro"
            clearable
            size="small"
            :placeholder="t.filtro"
            class="filtro"
          />
          <dl class="herr-datos variables">
            <template v-for="v in variables" :key="v.nombre">
              <dt>{{ v.nombre }}</dt>
              <dd v-if="v.enmascarada" class="tenue">
                <NTooltip>
                  <template #trigger>
                    <span class="oculto"
                      ><NIcon :size="13"><LockClosed /></NIcon> {{ v.valor }}</span
                    >
                  </template>
                  {{ t.enmascarada }}
                </NTooltip>
              </dd>
              <dd v-else class="valor">
                <span>{{ v.valor }}</span>
                <NButton
                  v-if="v.valor"
                  class="wc-boton-herramienta"
                  quaternary
                  size="tiny"
                  :title="textos.acciones.copiar"
                  :aria-label="`${textos.acciones.copiar}: ${v.nombre}`"
                  data-testid="var-copiar"
                  @click="copiarValor(v.valor)"
                >
                  <template #icon>
                    <NIcon><Copy /></NIcon>
                  </template>
                </NButton>
              </dd>
            </template>
          </dl>
        </NCollapseItem>
      </NCollapse>
    </template>
  </div>
</template>

<style scoped>
.tenue {
  opacity: 0.72;
}
.lista {
  margin: 0;
  padding-left: 26px;
  font-family: var(--fuente-mono);
  font-size: 12px;
  word-break: break-all;
  max-height: 320px;
  overflow: auto;
}
.filtro {
  max-width: 280px;
  margin-bottom: var(--wc-esp-2);
}
.variables {
  max-height: 420px;
  overflow: auto;
  font-size: 12px;
}
.variables dt {
  font-family: var(--fuente-mono);
  word-break: break-all;
}
.valor {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-1);
}
.valor span {
  min-width: 0;
  word-break: break-all;
}
.oculto {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
</style>

<script setup lang="ts">
import {
  CheckmarkCircle,
  CopyOutline,
  ShieldCheckmarkOutline,
  StopCircleOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import { NAlert, NButton, NCheckbox, NIcon, NModal, NProgress, NSpin, NTag } from 'naive-ui';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type {
  NivelAuditoria,
  ProgresoAuditoriaSeguridad,
  ResultadoAuditoriaSeguridad,
  Sitio,
} from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { localeIntl, textos } from '../i18n';
import { crearPlantillaReutilizable } from '../utilidades/reutilizarPlantilla';

const props = defineProps<{ sitio: Sitio | null; embebido?: boolean }>();
const emit = defineEmits<{ cerrar: [] }>();

// El contenido se escribe una vez y se usa suelto (en un NModal) o embebido en el paraguas.
const [DefCuerpo, UsaCuerpo] = crearPlantillaReutilizable();

const t = computed(() => textos.r22.auditoria);
const { ejecutar, ocupado } = useAccion();

const sondas = ref(true);
const capturas = ref(false);
const progreso = ref<ProgresoAuditoriaSeguridad | null>(null);
const resultado = ref<ResultadoAuditoriaSeguridad | null>(null);
const corriendo = computed(() => progreso.value !== null);
const abierto = computed(() => props.sitio !== null);

/** Color del nivel para la etiqueta. */
const TIPO_NIVEL: Record<NivelAuditoria, 'error' | 'warning' | 'info' | 'default'> = {
  critico: 'error',
  alto: 'warning',
  medio: 'info',
  bajo: 'default',
};

const faseTexto = computed(() => {
  const p = progreso.value;
  if (!p) return '';
  return p.fase === 'codigo'
    ? t.value.faseCodigo
    : p.fase === 'sondas'
      ? t.value.faseSondas
      : t.value.faseCapturas;
});
const porcentaje = computed(() => {
  const p = progreso.value;
  if (!p || p.total <= 0) return 0;
  return Math.min(100, Math.round((p.hechos / p.total) * 100));
});

async function cargar(): Promise<void> {
  const id = props.sitio?.id;
  resultado.value = null;
  progreso.value = null;
  if (!id) return;
  const e = await ejecutar('cargar', () => api().auditoria.estado(id), { soloAbierta: true });
  if (e && props.sitio?.id === id) resultado.value = e.ultimo;
}
watch(() => props.sitio?.id, cargar, { immediate: true });

let encuesta: ReturnType<typeof setInterval> | null = null;
function pararEncuesta(): void {
  if (encuesta) clearInterval(encuesta);
  encuesta = null;
}
onBeforeUnmount(pararEncuesta);

async function auditar(): Promise<void> {
  const s = props.sitio;
  if (!s || corriendo.value) return;
  progreso.value = { fase: 'codigo', hechos: 0, total: 1, actual: '' };
  resultado.value = null;
  encuesta = setInterval(() => {
    void api()
      .auditoria.progreso()
      .then((p) => {
        if (p && corriendo.value) progreso.value = p;
      })
      .catch(() => undefined);
  }, 400);
  const r = await ejecutar('auditar', () =>
    api().auditoria.iniciar(s.id, { sondas: sondas.value, capturas: capturas.value }),
  );
  pararEncuesta();
  if (props.sitio?.id !== s.id) return;
  progreso.value = null;
  if (r) resultado.value = r;
}

function cancelar(): void {
  void ejecutar('cancelar', () => api().auditoria.cancelar());
}

async function borrarCapturas(): Promise<void> {
  const id = props.sitio?.id;
  if (!id) return;
  await ejecutar('borrar-capturas', () => api().auditoria.borrarCapturas(id), {
    exito: t.value.capturasBorradas,
  });
  if (resultado.value) resultado.value = { ...resultado.value, capturas: [] };
}

function informeTexto(r: ResultadoAuditoriaSeguridad): string {
  const fecha = new Date(r.inicio).toLocaleString(localeIntl.value, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const cab = [
    `WolfCore Dev — ${t.value.titulo}`,
    `${props.sitio?.nombre || props.sitio?.dominio || ''}${r.url ? ` · ${r.url}` : ''} · ${fecha}`,
    `${r.hallazgos.length} · ${r.archivosMirados} ${t.value.archivosMirados}`,
    '',
  ];
  const cuerpo = r.hallazgos.flatMap((h) => {
    const tipo = t.value.tipos[h.tipo];
    const lineas = [
      `[${t.value.niveles[h.nivel]}] ${tipo.titulo} (${h.total} ${h.total === 1 ? t.value.caso : t.value.casos})`,
      `  ${tipo.texto}`,
      ...h.casos.map((c) => `  - ${c.donde}${c.detalle ? `: ${c.detalle}` : ''}`),
      '',
    ];
    return lineas;
  });
  const propias = (r.personalizados ?? []).flatMap((p) => [
    `[${t.value.niveles[p.nivel]}] ${p.nombre}`,
    `  ${p.mensaje}`,
    `  - ${p.donde}${p.detalle ? `: ${p.detalle}` : ''}`,
    ...(p.arreglo ? [`  ${t.value.arregloLabel}: ${p.arreglo}`] : []),
    '',
  ]);
  const seccionPropias = propias.length ? [`${t.value.personalizadosTitulo}:`, '', ...propias] : [];
  return [...cab, ...cuerpo, ...seccionPropias].join('\n');
}

async function copiar(): Promise<void> {
  const r = resultado.value;
  if (!r) return;
  await ejecutar('copiar', () => api().sistema.copiar(informeTexto(r)), {
    exito: t.value.informeCopiado,
  });
}

function cerrar(): void {
  if (corriendo.value) cancelar();
  pararEncuesta();
  emit('cerrar');
}
</script>

<template>
  <DefCuerpo>
    <div class="auditar">
      <p class="herr-tenue">{{ t.intro }}</p>
      <NAlert type="warning" data-testid="auditar-aviso">
        {{ t.avisoLegal }}
      </NAlert>

      <div v-if="!corriendo" class="opciones">
        <NCheckbox v-model:checked="sondas" data-testid="auditar-sondas">
          {{ t.opcionSondas }}
        </NCheckbox>
        <p class="herr-tenue sangria">{{ t.opcionSondasAyuda }}</p>
        <NCheckbox v-model:checked="capturas" :disabled="!sondas" data-testid="auditar-capturas">
          {{ t.opcionCapturas }}
        </NCheckbox>
        <p class="herr-tenue sangria">{{ t.opcionCapturasAyuda }}</p>
      </div>

      <div class="botonera">
        <NButton
          v-if="!corriendo"
          type="primary"
          :loading="ocupado('auditar')"
          data-testid="auditar-iniciar"
          @click="auditar"
        >
          <template #icon
            ><NIcon><ShieldCheckmarkOutline /></NIcon
          ></template>
          {{ t.auditar }}
        </NButton>
        <NButton v-else ghost data-testid="auditar-cancelar" @click="cancelar">
          <template #icon
            ><NIcon><StopCircleOutline /></NIcon
          ></template>
          {{ t.cancelar }}
        </NButton>
      </div>

      <div v-if="corriendo" class="progreso" data-testid="auditar-progreso">
        <NSpin size="small" />
        <div class="pbar">
          <span>{{ faseTexto }}</span>
          <NProgress type="line" :percentage="porcentaje" :show-indicator="false" />
          <small v-if="progreso?.actual" class="herr-mono">{{ progreso.actual }}</small>
        </div>
      </div>

      <template v-if="resultado && !corriendo">
        <div class="resumen" data-testid="auditar-resumen">
          <strong>{{ t.resumenTitulo }}</strong>
          <span class="herr-tenue">
            {{ resultado.archivosMirados }} {{ t.archivosMirados
            }}<template v-if="resultado.conSondas"> · {{ t.conSondas }}</template>
          </span>
        </div>

        <NAlert v-if="resultado.estado === 'sin_proyecto'" type="warning">{{
          t.estadoSinProyecto
        }}</NAlert>
        <p v-else-if="sondas && !resultado.conSondas" class="herr-tenue">{{ t.estadoNoAbre }}</p>

        <div v-if="resultado.hallazgos.length === 0" class="blindado" data-testid="auditar-limpio">
          <NIcon :size="22" color="var(--texto-ok)"><CheckmarkCircle /></NIcon>
          <div>
            <strong>{{ t.sinHallazgos }}</strong>
            <p class="herr-tenue">{{ t.sinHallazgosNota }}</p>
          </div>
        </div>

        <ul v-else class="hallazgos">
          <li
            v-for="(h, i) in resultado.hallazgos"
            :key="h.tipo"
            :data-testid="`auditar-hallazgo-${i}`"
            :data-tipo="h.tipo"
          >
            <div class="cabh">
              <NTag :type="TIPO_NIVEL[h.nivel]" size="small" round>{{ t.niveles[h.nivel] }}</NTag>
              <strong>{{ t.tipos[h.tipo].titulo }}</strong>
              <small class="herr-tenue">{{ h.total }} {{ h.total === 1 ? t.caso : t.casos }}</small>
            </div>
            <p class="texto">{{ t.tipos[h.tipo].texto }}</p>
            <ul class="casos">
              <li v-for="(c, j) in h.casos" :key="j">
                <code class="herr-mono donde">{{ c.donde }}</code>
                <span v-if="c.detalle" class="detalle herr-mono">{{ c.detalle }}</span>
              </li>
            </ul>
          </li>
        </ul>

        <div
          v-if="resultado.personalizados && resultado.personalizados.length"
          class="personalizados"
          data-testid="auditar-personalizados"
        >
          <h4 class="herr-tenue titulo-prop">{{ t.personalizadosTitulo }}</h4>
          <ul class="hallazgos">
            <li
              v-for="(p, i) in resultado.personalizados"
              :key="i"
              :data-testid="`auditar-personalizado-${i}`"
            >
              <div class="cabh">
                <NTag :type="TIPO_NIVEL[p.nivel]" size="small" round>{{ t.niveles[p.nivel] }}</NTag>
                <strong>{{ p.nombre }}</strong>
              </div>
              <p class="texto">{{ p.mensaje }}</p>
              <ul class="casos">
                <li>
                  <code class="herr-mono donde">{{ p.donde }}</code>
                  <span v-if="p.detalle" class="detalle herr-mono">{{ p.detalle }}</span>
                </li>
              </ul>
              <p v-if="p.arreglo" class="texto arreglo-prop">
                <strong>{{ t.arregloLabel }}:</strong> {{ p.arreglo }}
              </p>
            </li>
          </ul>
        </div>

        <div v-if="resultado.capturas.length" class="evidencia" data-testid="auditar-evidencia">
          <span>{{ t.evidenciaTitulo }}: {{ resultado.capturas.length }}</span>
          <NButton
            size="tiny"
            type="error"
            quaternary
            :loading="ocupado('borrar-capturas')"
            data-testid="auditar-borrar-capturas"
            @click="borrarCapturas"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
            {{ t.borrarCapturas }}
          </NButton>
        </div>

        <div class="botonera">
          <NButton size="small" quaternary :loading="ocupado('copiar')" @click="copiar">
            <template #icon
              ><NIcon><CopyOutline /></NIcon
            ></template>
            {{ t.copiarInforme }}
          </NButton>
        </div>
      </template>
    </div>
  </DefCuerpo>
  <NModal
    v-if="!embebido"
    :show="abierto"
    preset="card"
    class="auditar-modal"
    :title="t.titulo"
    :bordered="false"
    size="small"
    :mask-closable="!corriendo"
    :closable="!corriendo"
    data-testid="auditar"
    @close="cerrar"
    @update:show="(v: boolean) => !v && cerrar()"
  >
    <UsaCuerpo />
  </NModal>
  <UsaCuerpo v-else />
</template>

<style scoped>
.auditar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
.auditar > p {
  margin: 0;
}
.opciones {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.sangria {
  margin: 0 0 var(--wc-esp-2) var(--wc-esp-6);
  font-size: 12px;
}
.botonera {
  display: flex;
  gap: var(--wc-esp-3);
  flex-wrap: wrap;
}
.progreso {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
.pbar {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.pbar small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.resumen {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.blindado {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.blindado p {
  margin: var(--wc-esp-1) 0 0;
}
.personalizados {
  margin-top: var(--wc-esp-4);
}
.titulo-prop {
  margin: 0 0 var(--wc-esp-2);
}
.arreglo-prop {
  margin-top: var(--wc-esp-1);
}
.hallazgos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.hallazgos > li {
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.cabh {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
.texto {
  margin: var(--wc-esp-2) 0;
}
.casos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.casos li {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12px;
}
.donde {
  color: var(--wc-texto-principal);
  overflow-wrap: anywhere;
}
.detalle {
  color: var(--wc-texto-secundario);
  overflow-wrap: anywhere;
}
.evidencia {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
</style>

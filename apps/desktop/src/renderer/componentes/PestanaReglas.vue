<script setup lang="ts">
import { NAlert, NButton, NRadioButton, NRadioGroup, useDialog, useMessage } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { ArchivoReglas, IdiomaReglas, ModoReglas, VistaPreviaReglas } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { idioma as idiomaUi, textos } from '../i18n';
import { useSitios } from '../stores/sitios';
import Desplegable from './Desplegable.vue';

/**
 * Reglas de IA para un proyecto: AGENTS.md, CLAUDE.md o `.cursor/rules/wolfcore.mdc`. Siempre con
 * vista previa, confirmación y copia con fecha; solo cambia el bloque entre las marcas de WolfCore
 * Dev. Nunca maneja claves.
 */
const t = textos.iaProyecto.reglas;
const ta = textos.asistentes;
const dialog = useDialog();
const message = useMessage();
const sitios = useSitios();
const { ejecutar, ocupado } = useAccion();

const ARCHIVOS: ArchivoReglas[] = ['AGENTS.md', 'CLAUDE.md', '.cursor/rules/wolfcore.mdc'];

const sitioId = ref<string | null>(sitios.lista[0]?.id ?? null);
const archivo = ref<ArchivoReglas>('AGENTS.md');
const idioma = ref<IdiomaReglas>(idiomaUi.value === 'es' ? 'es' : 'en');
const modo = ref<ModoReglas>('poner');
const vista = ref<VistaPreviaReglas | null>(null);

const opcionesSitio = computed(() =>
  [...sitios.lista]
    .sort((a, b) => a.nombre.localeCompare(b.nombre))
    .map((s) => ({ value: s.id, label: `${s.nombre} · ${s.dominio}` })),
);
const opcionesArchivo = ARCHIVOS.map((a) => ({ value: a, label: a }));
const opcionesIdioma = [
  { value: 'es', label: textos.preferencias.idiomas.es },
  { value: 'en', label: textos.preferencias.idiomas.en },
];

// Cualquier cambio de la selección invalida la vista previa (la huella ya no corresponde).
watch([sitioId, archivo, idioma, modo], () => {
  vista.value = null;
});
watch(
  () => sitios.lista,
  (l) => {
    if (!l.some((s) => s.id === sitioId.value)) sitioId.value = l[0]?.id ?? null;
  },
);

const marca = (tipo: string): string => (tipo === 'mas' ? '+' : tipo === 'menos' ? '−' : ' ');
const sitio = computed(() => sitios.lista.find((s) => s.id === sitioId.value) ?? null);

async function verVistaPrevia(): Promise<void> {
  const id = sitioId.value;
  if (!id) return;
  const v = await ejecutar('vista', () =>
    api().ia.reglasVistaPrevia(id, archivo.value, idioma.value, modo.value),
  );
  vista.value = v ?? null;
}

function pedirEscritura(): void {
  const v = vista.value;
  const s = sitio.value;
  if (!v || !s || v.sinCambios) return;
  const quitar = modo.value === 'quitar';
  dialog.warning({
    title: quitar ? t.confirmarQuitar(v.archivo) : t.confirmarEscribir(v.archivo),
    content: t.copia,
    positiveText: quitar ? t.quitar : t.escribir,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: async () => {
      const r = await ejecutar('escribir', () =>
        api().ia.reglasEscribir(s.id, archivo.value, idioma.value, {
          huella: v.huella,
          confirmado: true,
          ...(quitar ? { modo: 'quitar' as const } : {}),
        }),
      );
      if (r) {
        message.success(`${t.hecho(v.archivo)}${r.respaldo ? ` ${t.hechoCopia}` : ''}`);
        await verVistaPrevia();
      }
    },
  });
}
</script>

<template>
  <section class="reglas">
    <h2>{{ t.titulo }}</h2>
    <p class="intro">{{ t.intro }}</p>
    <p v-if="!sitios.lista.length" class="tenue">{{ t.sinProyectos }}</p>
    <template v-else>
      <div class="campos">
        <label class="campo">
          <span class="etiqueta">{{ t.proyecto }}</span>
          <Desplegable v-model:value="sitioId" :options="opcionesSitio" filterable />
        </label>
        <label class="campo">
          <span class="etiqueta">{{ t.archivo }}</span>
          <Desplegable v-model:value="archivo" :options="opcionesArchivo" />
        </label>
        <label class="campo corto">
          <span class="etiqueta">{{ textos.preferencias.idioma }}</span>
          <Desplegable v-model:value="idioma" :options="opcionesIdioma" />
        </label>
      </div>
      <NRadioGroup v-model:value="modo" size="small" class="modo" name="modo-reglas">
        <NRadioButton value="poner">{{ t.modoPoner }}</NRadioButton>
        <NRadioButton value="quitar">{{ t.modoQuitar }}</NRadioButton>
      </NRadioGroup>
      <div class="acciones">
        <NButton
          type="primary"
          secondary
          :disabled="!sitioId"
          :loading="ocupado('vista')"
          @click="verVistaPrevia"
        >
          {{ t.vistaPrevia }}
        </NButton>
      </div>

      <div v-if="vista" class="vista" aria-live="polite">
        <p class="etiqueta">{{ t.acciones[vista.accion] }}</p>
        <template v-if="!vista.sinCambios">
          <p class="etiqueta">{{ t.cambios }}</p>
          <div class="diff" tabindex="0">
            <div v-for="(l, i) in vista.lineas" :key="i" :class="['linea', l.tipo]">
              <span class="marca" aria-hidden="true">{{ marca(l.tipo) }}</span>{{
                l.tipo === 'omitido' ? ta.omitidas(l.omitidas ?? 0) : l.texto
              }}
            </div>
          </div>
          <NAlert type="info" :show-icon="false" class="aviso">{{ t.copia }}</NAlert>
          <div class="acciones">
            <NButton
              type="primary"
              :loading="ocupado('escribir')"
              :disabled="ocupado('escribir')"
              @click="pedirEscritura"
            >
              {{ modo === 'quitar' ? t.quitar : t.escribir }}
            </NButton>
          </div>
        </template>
      </div>
    </template>
  </section>
</template>

<style scoped>
.reglas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  max-width: 880px;
}
h2 {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.intro,
.tenue {
  margin: 0;
  font-size: var(--wc-texto-sm);
  opacity: 0.8;
}
.campos {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 2fr) minmax(0, 1fr);
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.etiqueta {
  margin: 0;
  font-size: var(--wc-texto-xs);
  font-weight: 500;
}
.acciones {
  display: flex;
  gap: var(--wc-esp-2);
}
.vista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.diff {
  padding: var(--wc-esp-2) 0;
  max-height: 320px;
  overflow: auto;
  border-radius: var(--wc-radio-md);
  background: rgba(128, 128, 128, 0.1);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  line-height: 1.5;
}
.linea {
  padding: 0 var(--wc-esp-3);
  white-space: pre-wrap;
  overflow-wrap: break-word;
  word-break: normal;
}
.marca {
  display: inline-block;
  width: 1.4em;
  font-weight: 700;
}
.omitido {
  opacity: 0.7;
  font-style: italic;
  text-align: center;
}
.mas {
  background: rgba(24, 160, 88, 0.18);
}
.menos {
  background: rgba(208, 48, 80, 0.18);
}
@media (max-width: 900px) {
  .campos {
    grid-template-columns: 1fr;
  }
}
</style>

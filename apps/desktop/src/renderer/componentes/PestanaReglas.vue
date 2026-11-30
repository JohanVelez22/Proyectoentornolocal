<script setup lang="ts">
import {
  NAlert,
  NButton,
  NInput,
  NRadioButton,
  NRadioGroup,
  useDialog,
  useMessage,
} from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type {
  ArchivoReglas,
  EstadoArchivoReglas,
  IdiomaReglas,
  ModoReglas,
  VistaPreviaReglas,
} from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { idioma as idiomaUi, textos } from '../i18n';
import { useSitios } from '../stores/sitios';
import Desplegable from './Desplegable.vue';

/**
 * Reglas de IA para un proyecto: AGENTS.md, CLAUDE.md, GEMINI.md, .cursorrules, .windsurfrules,
 * .github/copilot-instructions.md o `.cursor/rules/wolfcore.mdc`. Se reconocen los que ya existen.
 * Siempre con vista previa, confirmación y copia con fecha. Se puede poner o quitar el bloque de
 * WolfCore Dev o EDITAR el archivo dentro de la app (el bloque entre las marcas no se toca y no se
 * aceptan claves). Nunca maneja claves.
 */
const t = textos.iaProyecto.reglas;
const ta = textos.asistentes;
const dialog = useDialog();
const message = useMessage();
const sitios = useSitios();
const { ejecutar, ocupado } = useAccion();

const ARCHIVOS: ArchivoReglas[] = [
  'AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  '.cursorrules',
  '.windsurfrules',
  '.github/copilot-instructions.md',
  '.cursor/rules/wolfcore.mdc',
];

const sitioId = ref<string | null>(sitios.lista[0]?.id ?? null);
const archivo = ref<ArchivoReglas>('AGENTS.md');
const idioma = ref<IdiomaReglas>(idiomaUi.value === 'es' ? 'es' : 'en');
/** `editar` es de esta pantalla: escribe el texto entero (salvo el bloque de WolfCore Dev). */
const modoUi = ref<'poner' | 'quitar' | 'editar'>('poner');
const modo = computed<ModoReglas>(() => (modoUi.value === 'quitar' ? 'quitar' : 'poner'));
const editando = computed(() => modoUi.value === 'editar');
const vista = ref<VistaPreviaReglas | null>(null);
const estados = ref<EstadoArchivoReglas[]>([]);
const textoEditor = ref('');
const baseHuella = ref<string | null>(null);
const vistaEdicion = ref<{
  existe: boolean;
  sinCambios: boolean;
  lineas: VistaPreviaReglas['lineas'];
  huella: string;
} | null>(null);

const opcionesSitio = computed(() =>
  [...sitios.lista]
    .sort((a, b) => a.nombre.localeCompare(b.nombre))
    .map((s) => ({ value: s.id, label: `${s.nombre} · ${s.dominio}` })),
);
const estadoDe = (a: ArchivoReglas): EstadoArchivoReglas | undefined =>
  estados.value.find((e) => e.archivo === a);
const opcionesArchivo = computed(() =>
  ARCHIVOS.map((a) => ({ value: a, label: estadoDe(a)?.existe ? `${a} ✓` : a })),
);
const kb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} KB`;
const textoEstado = computed(() => {
  const e = estadoDe(archivo.value);
  if (!e) return '';
  if (!e.existe) return t.estadoNuevo;
  const partes = [t.estadoExiste(kb(e.bytes))];
  if (e.bloque === 'si') partes.push(t.estadoBloque);
  if (e.bloque === 'roto') partes.push(t.estadoRoto);
  return partes.join(' · ');
});

/** Reconoce qué archivos de reglas tiene el proyecto elegido (solo lee). */
async function cargarEstados(): Promise<void> {
  const id = sitioId.value;
  if (!id) {
    estados.value = [];
    return;
  }
  const r = await ejecutar('estados', () => api().ia.reglasEstado(id));
  estados.value = r ?? [];
}
const opcionesIdioma = [
  { value: 'es', label: textos.preferencias.idiomas.es },
  { value: 'en', label: textos.preferencias.idiomas.en },
];

// Cualquier cambio de la selección invalida la vista previa (la huella ya no corresponde).
watch([sitioId, archivo, idioma, modoUi], () => {
  vista.value = null;
  vistaEdicion.value = null;
  baseHuella.value = null;
  textoEditor.value = '';
});
watch(sitioId, () => void cargarEstados(), { immediate: true });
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

/** Abre el archivo elegido en el editor (texto con LF); aún no se escribe nada. */
async function abrirParaEditar(): Promise<void> {
  const id = sitioId.value;
  if (!id) return;
  const r = await ejecutar('leer', () => api().ia.reglasLeer(id, archivo.value));
  if (!r) return;
  textoEditor.value = r.texto;
  baseHuella.value = r.baseHuella;
  vistaEdicion.value = null;
}

async function verCambiosEdicion(): Promise<void> {
  const id = sitioId.value;
  if (!id || baseHuella.value === null) return;
  const v = await ejecutar('vista', () =>
    api().ia.reglasEdicionVistaPrevia(id, archivo.value, textoEditor.value),
  );
  vistaEdicion.value = v ?? null;
}
// Editar el texto invalida los cambios mostrados (la huella ya no corresponde).
watch(textoEditor, () => (vistaEdicion.value = null));

function pedirGuardarEdicion(): void {
  const v = vistaEdicion.value;
  const s = sitio.value;
  if (!v || !s || v.sinCambios || baseHuella.value === null) return;
  const base = baseHuella.value;
  const nombre = archivo.value;
  dialog.warning({
    title: t.confirmarEscribir(nombre),
    content: t.copia,
    positiveText: t.guardarCambios,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: async () => {
      const r = await ejecutar('escribir', () =>
        api().ia.reglasEdicionEscribir(s.id, nombre, textoEditor.value, {
          huella: v.huella,
          baseHuella: base,
          confirmado: true,
        }),
      );
      if (r) {
        message.success(`${t.hecho(nombre)}${r.respaldo ? ` ${t.hechoCopia}` : ''}`);
        void cargarEstados();
        await abrirParaEditar();
      }
    },
  });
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
      <p v-if="textoEstado" class="tenue" data-estado-archivo>{{ textoEstado }}</p>
      <NRadioGroup v-model:value="modoUi" size="small" class="modo" name="modo-reglas">
        <NRadioButton value="poner">{{ t.modoPoner }}</NRadioButton>
        <NRadioButton value="quitar">{{ t.modoQuitar }}</NRadioButton>
        <NRadioButton value="editar" data-modo-editar>{{ t.modoEditar }}</NRadioButton>
      </NRadioGroup>

      <!-- Editar el archivo dentro de la app (G2k): vista previa, copia con fecha y bloque intacto. -->
      <div v-if="editando" class="edicion">
        <NAlert type="info" :show-icon="false">{{ t.editarAyuda }}</NAlert>
        <div class="acciones">
          <NButton
            type="primary"
            secondary
            :disabled="!sitioId"
            :loading="ocupado('leer')"
            data-abrir-editar
            @click="abrirParaEditar"
          >
            {{ t.abrirEditar }}
          </NButton>
        </div>
        <template v-if="baseHuella !== null">
          <label class="campo">
            <span class="etiqueta">{{ t.editorEtiqueta }}</span>
            <NInput
              v-model:value="textoEditor"
              type="textarea"
              :rows="14"
              :maxlength="1048576"
              :input-props="{ spellcheck: false }"
              class="editor"
              data-editor
            />
          </label>
          <div class="acciones">
            <NButton
              secondary
              :loading="ocupado('vista')"
              data-ver-cambios
              @click="verCambiosEdicion"
            >
              {{ t.vistaPrevia }}
            </NButton>
          </div>
          <div v-if="vistaEdicion" class="vista" aria-live="polite">
            <p v-if="vistaEdicion.sinCambios" class="etiqueta">{{ t.acciones.sin_cambios }}</p>
            <template v-else>
              <p class="etiqueta">{{ t.cambios }}</p>
              <div class="diff" tabindex="0">
                <div v-for="(l, i) in vistaEdicion.lineas" :key="i" :class="['linea', l.tipo]">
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
                  data-guardar-edicion
                  @click="pedirGuardarEdicion"
                >
                  {{ t.guardarCambios }}
                </NButton>
              </div>
            </template>
          </div>
        </template>
      </div>
      <div v-else class="acciones">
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

      <div v-if="vista && !editando" class="vista" aria-live="polite">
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
.edicion {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.editor :deep(textarea) {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
@media (max-width: 900px) {
  .campos {
    grid-template-columns: 1fr;
  }
}
</style>

<script setup lang="ts">
import { NAlert, NButton, NIcon, NInput, NTag, useDialog, useMessage } from 'naive-ui';
import { Add, Refresh, SaveOutline, CloseOutline } from '@vicons/ionicons5';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';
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
import { formatearDecimal, idioma as idiomaUi, textos } from '../i18n';
import { useSitios } from '../stores/sitios';
import type { NivelCalidad } from '../utilidades/calidad';
import { bloqueIntacto, conMarcas, sinMarcas } from '../utilidades/reglasEditor';
import { fichaProyecto } from '@pel/core';
import type { TextoPartido } from '../utilidades/reglasEditor';
import Desplegable from './Desplegable.vue';
import InsigniaCalidad from './InsigniaCalidad.vue';

/**
 * Reglas de IA para un proyecto: AGENTS.md, CLAUDE.md, GEMINI.md, .cursorrules, .windsurfrules,
 * .github/copilot-instructions.md o `.cursor/rules/wolfcore.mdc`. Se reconocen los que ya existen.
 * El texto del archivo está siempre a la vista y se edita ahí mismo, también las reglas que puso
 * WolfCore Dev: si las cambia pasan a ser suyas y WolfCore ya no las actualiza. Guardar enseña
 * siempre qué cambia, pide confirmación y deja una copia con fecha. Nunca maneja claves.
 */
const t = textos.iaProyecto.reglas;
const tr = textos.reglasIa;
const tn = textos.r21.reglasEditor;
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
/** La vista previa de añadir, actualizar o quitar las reglas de WolfCore. */
const modo = ref<ModoReglas>('poner');
const vista = ref<VistaPreviaReglas | null>(null);
const estados = ref<EstadoArchivoReglas[]>([]);
/** Lo que hay en el archivo (sin las marcas a la vista) y lo que la persona lleva escrito. */
const leido = ref<(TextoPartido & { baseHuella: string }) | null>(null);
const textoEditor = ref('');
/** Lo escrito sin guardar en cada archivo: cambiar de proyecto y volver no lo pierde. */
const borradores = new Map<string, string>();
const clave = computed(() => `${sitioId.value ?? ''}|${archivo.value}`);
const cambiado = computed(() => leido.value !== null && textoEditor.value !== leido.value.texto);
/** Cambió las reglas de WolfCore: pasan a ser suyas. */
const seHaceSuyo = computed(
  () => !!leido.value?.bloque && !bloqueIntacto(textoEditor.value, leido.value.bloque),
);
const textoParaGuardar = computed(() => conMarcas(textoEditor.value, leido.value?.bloque ?? null));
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
const kb = (bytes: number): string => `${formatearDecimal(bytes / 1024, 1)} KB`;
const actual = computed(() => estadoDe(archivo.value));
const tieneBloque = computed(() => actual.value?.bloque === 'si');
const textoArchivo = computed(() => {
  const e = actual.value;
  if (!e) return '';
  return e.existe ? t.estadoExiste(kb(e.bytes)) : t.estadoNuevo;
});

/** Estado de las reglas del archivo elegido, con su color (verde, naranja o rojo) y su texto. */
const indicador = computed<{ nivel: NivelCalidad | null; texto: string; clave: string } | null>(
  () => {
    const e = actual.value;
    if (!e) return null;
    if (e.bloque === 'roto') return { nivel: 'baja', texto: tr.estados.rotas, clave: 'rotas' };
    if (e.personalizadas) return { nivel: 'alta', texto: tn.suyas, clave: 'suyas' };
    if (e.bloque !== 'si') return { nivel: null, texto: tr.estados.sin, clave: 'sin' };
    if (e.alDia) return { nivel: 'alta', texto: tr.estados.alDia, clave: 'alDia' };
    return { nivel: 'media', texto: tr.estados.nueva, clave: 'nueva' };
  },
);
/** Añadir o actualizar no cambia nada si el bloque ya es el de esta versión y en este idioma. */
const nadaQuePoner = computed(() => actual.value?.alDia === idioma.value);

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

function cerrar(): void {
  vista.value = null;
  vistaEdicion.value = null;
}

/** Lee el archivo. Con `descartar`, lo escrito sin guardar se olvida. */
async function leerArchivo(descartar = false): Promise<void> {
  const id = sitioId.value;
  const k = clave.value;
  cerrar();
  leido.value = null;
  if (!id) return;
  const r = await ejecutar('leer', () => api().ia.reglasLeer(id, archivo.value));
  // Mientras se leía se eligió otro archivo: esta respuesta ya no vale.
  if (!r || clave.value !== k) return;
  if (descartar) borradores.delete(k);
  leido.value = { ...sinMarcas(r.texto), baseHuella: r.baseHuella };
  textoEditor.value = borradores.get(k) ?? leido.value.texto;
}
async function releer(): Promise<void> {
  await Promise.all([leerArchivo(true), cargarEstados()]);
}
function anadirFicha(): void {
  const s = sitio.value;
  if (!s) return;
  const ficha = fichaProyecto(s, idioma.value);
  textoEditor.value = textoEditor.value.trim() ? `${ficha}\n${textoEditor.value}` : ficha;
}

// Cualquier cambio de la selección cierra lo abierto (la huella ya no corresponde).
watch(idioma, cerrar);
watch(sitioId, () => void cargarEstados(), { immediate: true });
watch(
  () => sitios.lista,
  (l) => {
    if (!l.some((s) => s.id === sitioId.value)) sitioId.value = l[0]?.id ?? null;
  },
);

const marca = (tipo: string): string => (tipo === 'mas' ? '+' : tipo === 'menos' ? '−' : ' ');
const sitio = computed(() => sitios.lista.find((s) => s.id === sitioId.value) ?? null);
watch([sitioId, archivo], () => void leerArchivo(), { immediate: true });

/** Muestra qué cambiaría al poner (añadir o actualizar) o al quitar las reglas. */
async function verVistaPrevia(que: 'poner' | 'quitar'): Promise<void> {
  const id = sitioId.value;
  if (!id) return;
  cerrar();
  modo.value = que;
  const v = await ejecutar('vista', () =>
    api().ia.reglasVistaPrevia(id, archivo.value, idioma.value, modo.value),
  );
  vista.value = v ?? null;
}

async function verCambiosEdicion(): Promise<void> {
  const id = sitioId.value;
  if (!id || !leido.value) return;
  vista.value = null;
  const v = await ejecutar('vista', () =>
    api().ia.reglasEdicionVistaPrevia(id, archivo.value, textoParaGuardar.value),
  );
  vistaEdicion.value = v ?? null;
}
// Editar el texto invalida los cambios mostrados (la huella ya no corresponde).
watch(textoEditor, (v) => {
  vistaEdicion.value = null;
  if (cambiado.value) borradores.set(clave.value, v);
  else if (leido.value) borradores.delete(clave.value);
});

function pedirGuardarEdicion(): void {
  const v = vistaEdicion.value;
  const s = sitio.value;
  if (!v || !s || v.sinCambios || !leido.value) return;
  const base = leido.value.baseHuella;
  const texto = textoParaGuardar.value;
  const nombre = archivo.value;
  dialog.warning({
    title: t.confirmarEscribir(nombre),
    content: t.copia,
    positiveText: t.guardarCambios,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: async () => {
      const r = await ejecutar('escribir', () =>
        api().ia.reglasEdicionEscribir(s.id, nombre, texto, {
          huella: v.huella,
          baseHuella: base,
          confirmado: true,
        }),
      );
      if (r) {
        message.success(`${t.hecho(nombre)}${r.respaldo ? ` ${t.hechoCopia}` : ''}`);
        await releer();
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
    positiveText: quitar ? tr.quitar : t.escribir,
    positiveButtonProps: quitar
      ? ({ type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo)
      : undefined,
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
        // Lo que se llevaba escrito sigue en el editor; el archivo de debajo ya es el nuevo.
        const escrito = cambiado.value ? null : clave.value;
        if (escrito) borradores.delete(escrito);
        await Promise.all([leerArchivo(), cargarEstados()]);
      }
    },
  });
}
</script>

<template>
  <section class="reglas">
    <h2>{{ t.titulo }}</h2>
    <p class="intro" data-explicacion>{{ tr.explicacion }}</p>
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

      <div v-if="indicador" class="estado" data-estado-reglas :data-clave="indicador.clave">
        <span class="etiqueta">{{ tr.estado }}</span>
        <InsigniaCalidad v-if="indicador.nivel" :nivel="indicador.nivel" :texto="indicador.texto" />
        <NTag v-else size="small" round :bordered="false">{{ indicador.texto }}</NTag>
        <span class="tenue" data-estado-archivo>{{ textoArchivo }}</span>
      </div>
      <p v-if="actual?.bloque === 'roto'" class="aviso-roto">{{ tr.ayudaRotas }}</p>

      <div v-if="(!tieneBloque && !actual?.personalizadas) || tieneBloque" class="acciones">
        <!-- Solo lo que se puede hacer ahora: nada bloqueado sin explicación. -->
        <NButton
          v-if="actual?.bloque !== 'roto' && !nadaQuePoner"
          type="primary"
          ghost
          :loading="ocupado('vista') && modo === 'poner'"
          data-poner
          @click="verVistaPrevia('poner')"
        >
          {{ tieneBloque ? tr.actualizar : tr.anadir }}
        </NButton>
        <NButton
          v-if="tieneBloque"
          type="error"
          ghost
          :loading="ocupado('vista') && modo === 'quitar'"
          data-quitar
          @click="verVistaPrevia('quitar')"
        >
          <template #icon
            ><NIcon><CloseOutline /></NIcon
          ></template>
          {{ tr.quitar }}
        </NButton>
      </div>
      <p v-if="nadaQuePoner" class="tenue">{{ tr.ayudaAlDia }}</p>

      <!-- Vista previa de añadir, actualizar o quitar las reglas. -->
      <div v-if="vista" class="vista" aria-live="polite" data-vista-reglas>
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
          <NAlert type="info" class="aviso">{{ t.copia }}</NAlert>
          <div class="acciones">
            <NButton
              :type="modo === 'quitar' ? 'error' : 'primary'"
              ghost
              :loading="ocupado('escribir')"
              :disabled="ocupado('escribir')"
              data-confirmar
              @click="pedirEscritura"
            >
              <template v-if="modo === 'quitar'" #icon
                ><NIcon><CloseOutline /></NIcon
              ></template>
              {{ modo === 'quitar' ? tr.quitar : t.escribir }}
            </NButton>
            <NButton ghost @click="cerrar">{{ textos.acciones.cancelar }}</NButton>
          </div>
        </template>
      </div>

      <!-- El archivo, siempre editable: vista previa, copia con fecha y confirmación al guardar. -->
      <div class="edicion" data-edicion>
        <label class="campo">
          <span class="titulo-editor">{{ tn.titulo }}</span>
          <span class="tenue">{{ tn.ayuda }}</span>
          <NInput
            v-model:value="textoEditor"
            type="textarea"
            :autosize="{ minRows: 10, maxRows: 24 }"
            :maxlength="1048576"
            :disabled="!leido"
            :placeholder="tn.ejemplo"
            :aria-label="t.editorEtiqueta"
            class="editor"
            data-editor
          />
        </label>
        <NAlert v-if="seHaceSuyo" type="info" data-se-hace-suyo>{{ tn.avisoSuyas }}</NAlert>
        <div class="acciones">
          <NButton
            v-if="cambiado"
            type="primary"
            ghost
            :loading="ocupado('vista') && !vista"
            data-ver-cambios
            @click="verCambiosEdicion"
          >
            <template #icon
              ><NIcon><SaveOutline /></NIcon
            ></template>
            {{ t.guardarCambios }}
          </NButton>
          <NButton v-if="leido" type="info" ghost data-ficha @click="anadirFicha">
            <template #icon
              ><NIcon><Add /></NIcon
            ></template>
            {{ tn.ficha }}
          </NButton>
          <NButton ghost :loading="ocupado('leer')" data-releer @click="releer">
            <template #icon
              ><NIcon><Refresh /></NIcon
            ></template>
            {{ cambiado ? tn.descartar : tn.releer }}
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
            <NAlert type="info" class="aviso">{{ t.copia }}</NAlert>
            <div class="acciones">
              <NButton
                type="primary"
                ghost
                :loading="ocupado('escribir')"
                data-guardar-edicion
                @click="pedirGuardarEdicion"
              >
                {{ t.escribir }}
              </NButton>
              <NButton ghost @click="vistaEdicion = null">{{ textos.acciones.cancelar }}</NButton>
            </div>
          </template>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.reglas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
h2 {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.intro {
  margin: 0;
  max-width: 72ch;
  font-size: var(--wc-texto-sm);
}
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
.estado {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.aviso-roto {
  margin: 0;
  color: var(--texto-error);
  font-size: var(--wc-texto-sm);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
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
  background: rgba(var(--wc-tinte-rgb), 0.1);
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
.titulo-editor {
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.edicion {
  padding-top: var(--wc-esp-4);
  border-top: 1px solid var(--wc-borde-suave);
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

<script setup lang="ts">
import { Compartment, EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { textos } from '../../../i18n';
import { extensionesBase, lenguajeDe, temaEditor } from '../../../utilidades/editorCm';

/**
 * Editor del script de «Crear scripts»: CodeMirror con el resaltado de su tipo y el tema de la
 * aplicación. No toma el foco al aparecer. Si el texto cambia desde fuera (otra plantilla, la
 * respuesta de la IA), se reemplaza entero; lo que escribe la persona sube por `update:modelValue`.
 */
const props = defineProps<{ modelValue: string; extension: string; etiqueta: string }>();
const emit = defineEmits<{ 'update:modelValue': [texto: string]; guardar: [] }>();

const host = ref<HTMLElement | null>(null);
const vista = shallowRef<EditorView | null>(null);
const compTema = new Compartment();
const compLenguaje = new Compartment();
const oscuro = ref(false);
let observador: MutationObserver | null = null;
const leerTema = (): boolean => document.documentElement.dataset['tema'] === 'oscuro';

/** `.command` es bash: se resalta como `.sh`; `.cmd` como un `.bat`. */
const rutaResaltado = (ext: string): string =>
  `script.${ext === 'command' ? 'sh' : ext === 'cmd' ? 'bat' : ext}`;

function estado(doc: string): EditorState {
  return EditorState.create({
    doc,
    extensions: [
      compTema.of(temaEditor(oscuro.value)),
      compLenguaje.of([]),
      extensionesBase({
        etiqueta: props.etiqueta,
        frases: textos.editorCodigo.cm,
        alCambiar: () => emit('update:modelValue', vista.value?.state.doc.toString() ?? ''),
        alMoverCursor: () => undefined,
        alGuardar: () => emit('guardar'),
      }),
    ],
  });
}

async function resaltar(): Promise<void> {
  const ext = props.extension;
  const lenguaje = (await lenguajeDe(rutaResaltado(ext))) ?? [];
  if (ext === props.extension)
    vista.value?.dispatch({ effects: compLenguaje.reconfigure(lenguaje) });
}

watch(oscuro, (o) => vista.value?.dispatch({ effects: compTema.reconfigure(temaEditor(o)) }));
watch(
  () => props.extension,
  () => void resaltar(),
);
watch(
  () => props.modelValue,
  (texto) => {
    const v = vista.value;
    if (!v || v.state.doc.toString() === texto) return;
    v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: texto } });
  },
);

onMounted(() => {
  oscuro.value = leerTema();
  observador = new MutationObserver(() => {
    oscuro.value = leerTema();
  });
  observador.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-tema'],
  });
  if (host.value) {
    vista.value = new EditorView({ parent: host.value, state: estado(props.modelValue) });
    void resaltar();
  }
});

onBeforeUnmount(() => {
  observador?.disconnect();
  vista.value?.destroy();
  vista.value = null;
});
</script>

<template>
  <div ref="host" class="editor-script" data-testid="scripts-editor"></div>
</template>

<style scoped>
.editor-script {
  height: min(48vh, 480px);
  min-height: 240px;
  overflow: hidden;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.editor-script :deep(.cm-editor) {
  height: 100%;
}
</style>

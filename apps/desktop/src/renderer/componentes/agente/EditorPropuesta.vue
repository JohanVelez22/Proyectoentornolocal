<script setup lang="ts">
import { Compartment, EditorState, Prec } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { textos } from '../../i18n';
import { extensionesBase, lenguajeDe, temaEditor } from '../../utilidades/editorCm';

/**
 * Retocar a mano lo que propuso el agente (añadir un texto, un emoji…) antes de aceptarlo:
 * CodeMirror con el resaltado del archivo y el tema de la aplicación. Ctrl+S (Cmd+S) guarda y
 * Escape cancela. No escribe en el disco: lo guardado pasa a ser la propuesta del archivo.
 */
const props = defineProps<{ modelValue: string; ruta: string; etiqueta: string }>();
const emit = defineEmits<{
  'update:modelValue': [texto: string];
  guardar: [];
  cancelar: [];
}>();

const host = ref<HTMLElement | null>(null);
const vista = shallowRef<EditorView | null>(null);
const compTema = new Compartment();
const compLenguaje = new Compartment();
const oscuro = ref(false);
let observador: MutationObserver | null = null;
const leerTema = (): boolean => document.documentElement.dataset['tema'] === 'oscuro';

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
      Prec.highest(
        keymap.of([
          {
            key: 'Escape',
            run: () => {
              emit('cancelar');
              return true;
            },
          },
        ]),
      ),
    ],
  });
}

async function resaltar(): Promise<void> {
  const ruta = props.ruta;
  const ext = (await lenguajeDe(ruta)) ?? [];
  if (ruta === props.ruta) vista.value?.dispatch({ effects: compLenguaje.reconfigure(ext) });
}

watch(oscuro, (o) => vista.value?.dispatch({ effects: compTema.reconfigure(temaEditor(o)) }));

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
    vista.value.focus();
  }
});

onBeforeUnmount(() => {
  observador?.disconnect();
  vista.value?.destroy();
  vista.value = null;
});
</script>

<template>
  <div ref="host" class="editor-propuesta" data-testid="editor-propuesta"></div>
</template>

<style scoped>
.editor-propuesta {
  height: min(52vh, 520px);
  min-height: 220px;
  overflow: hidden;
}
.editor-propuesta :deep(.cm-editor) {
  height: 100%;
}
</style>

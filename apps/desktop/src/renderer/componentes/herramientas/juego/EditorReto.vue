<script setup lang="ts">
import { Compartment, EditorState, Prec } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import type { LenguajeJuego } from '@pel/core';
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { textos } from '../../../i18n';
import { extensionesBase, lenguajeDe, temaEditor } from '../../../utilidades/editorCm';
import { ARCHIVO_DE_LENGUAJE } from '../../../utilidades/retosGuiados';

/**
 * Editor del código de un reto guiado (P7): CodeMirror con el resaltado del lenguaje y el tema de
 * la aplicación. Ctrl+Intro (Cmd+Intro en macOS) pide comprobar. No ejecuta nada.
 */
const props = defineProps<{ modelValue: string; lenguaje: LenguajeJuego; etiqueta: string }>();
const emit = defineEmits<{ 'update:modelValue': [codigo: string]; comprobar: [] }>();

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
        alGuardar: () => undefined,
      }),
      Prec.highest(
        keymap.of([
          {
            key: 'Mod-Enter',
            preventDefault: true,
            run: () => {
              emit('comprobar');
              return true;
            },
          },
        ]),
      ),
    ],
  });
}

async function resaltar(): Promise<void> {
  const l = props.lenguaje;
  const ext = (await lenguajeDe(ARCHIVO_DE_LENGUAJE[l])) ?? [];
  if (l === props.lenguaje) vista.value?.dispatch({ effects: compLenguaje.reconfigure(ext) });
}

// Otro reto (o «Restablecer»): el texto llega de fuera y sustituye al del editor.
watch(
  () => props.modelValue,
  (nuevo) => {
    const v = vista.value;
    if (v && nuevo !== v.state.doc.toString()) v.setState(estado(nuevo));
    if (v) void resaltar();
  },
);
watch(() => props.lenguaje, resaltar);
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
  }
});

onBeforeUnmount(() => {
  observador?.disconnect();
  vista.value?.destroy();
  vista.value = null;
});
</script>

<template>
  <div ref="host" class="editor-reto" data-testid="editor-reto"></div>
</template>

<style scoped>
.editor-reto {
  height: min(44vh, 380px);
  min-height: 220px;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  overflow: hidden;
}
.editor-reto :deep(.cm-editor) {
  height: 100%;
}
</style>

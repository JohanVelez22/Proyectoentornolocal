<script setup lang="ts">
import { NButton, NInput } from 'naive-ui';
import { computed, nextTick, ref, watch } from 'vue';
import type { IndiceCarpetaEditor } from '../../../shared/api';
import { api } from '../../api';
import { textos } from '../../i18n';
import { mensajeDeError } from '../../utilidades/errores';
import { filtrarArchivos, trozosMarcados } from '../../utilidades/editorArbol';
import IconoArchivo from './IconoArchivo.vue';

/**
 * «Ir a archivo» (Ctrl+P): busca por nombre dentro de la carpeta abierta en el explorador. El
 * índice lo arma el proceso principal (acotado) una vez por carpeta; filtrar es local e inmediato.
 * Sin carpeta abierta busca entre las pestañas y los archivos recientes (antes se quedaba con el
 * campo apagado, sin responder ni a Esc) y ofrece abrir una carpeta.
 */
const props = defineProps<{
  raiz: string | null;
  verOcultas: boolean;
  /** Rutas completas de las pestañas abiertas y de los recientes. */
  otros?: readonly string[];
}>();
const abierto = defineModel<boolean>('abierto', { required: true });
const emit = defineEmits<{ elegir: [ruta: string]; abrirCarpeta: [] }>();

const ide = textos.editorCodigoExt.ide;
const consulta = ref('');
const elegido = ref(0);
const indice = ref<IndiceCarpetaEditor | null>(null);
const cargando = ref(false);
const error = ref<string | null>(null);
const campo = ref<InstanceType<typeof NInput> | null>(null);
let pedido = 0;

async function indexar(): Promise<void> {
  const r = props.raiz;
  if (!r) return;
  const n = (pedido += 1);
  cargando.value = true;
  error.value = null;
  try {
    const i = await api().editorCodigo.indexar(r, props.verOcultas);
    if (n === pedido) indice.value = i;
  } catch (e) {
    if (n === pedido) error.value = mensajeDeError(e);
  } finally {
    if (n === pedido) cargando.value = false;
  }
}

/** Se vuelve a indexar al abrir: así sale lo que se creó fuera desde la última vez. */
watch(abierto, async (v) => {
  if (!v) return;
  consulta.value = '';
  elegido.value = 0;
  if (props.raiz) void indexar();
  await nextTick();
  campo.value?.focus();
});
watch(
  () => [props.raiz, props.verOcultas],
  () => {
    indice.value = null;
  },
);

/** Sin carpeta: las pestañas y los recientes, con «/» para poder filtrarlos igual. */
const sueltos = computed(() => {
  const mapa = new Map<string, string>();
  for (const r of props.otros ?? []) mapa.set(r.replace(/\\/g, '/'), r);
  return mapa;
});
const resultados = computed(() => {
  const i = indice.value;
  const lista = props.raiz ? i?.archivos : [...sueltos.value.keys()];
  if (!lista) return [];
  return filtrarArchivos(consulta.value, lista, 60).map((c) => {
    const corte = c.relativa.lastIndexOf('/') + 1;
    return {
      ...c,
      nombre: c.relativa.slice(corte),
      // Sin carpeta se enseña la ruta tal como es (con la barra de Windows).
      carpeta: (props.raiz ? c.relativa : (sueltos.value.get(c.relativa) ?? c.relativa)).slice(
        0,
        Math.max(0, corte - 1),
      ),
      trozos: trozosMarcados(c.relativa.slice(corte), c.marcas, corte),
    };
  });
});
watch(consulta, () => {
  elegido.value = 0;
});

function elegir(relativa: string): void {
  if (!props.raiz) {
    const ruta = sueltos.value.get(relativa);
    if (!ruta) return;
    abierto.value = false;
    emit('elegir', ruta);
    return;
  }
  const i = indice.value;
  if (!i) return;
  const base = i.raiz.endsWith(i.separador) ? i.raiz : `${i.raiz}${i.separador}`;
  abierto.value = false;
  emit('elegir', `${base}${relativa.split('/').join(i.separador)}`);
}

function alTeclado(ev: KeyboardEvent): void {
  const n = resultados.value.length;
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
    ev.preventDefault();
    if (n === 0) return;
    elegido.value = (elegido.value + (ev.key === 'ArrowDown' ? 1 : -1) + n) % n;
    void nextTick(() =>
      document
        .querySelector<HTMLElement>('.ir-a-archivo [aria-selected="true"]')
        ?.scrollIntoView({ block: 'nearest' }),
    );
  } else if (ev.key === 'Enter') {
    ev.preventDefault();
    const r = resultados.value[elegido.value];
    if (r) elegir(r.relativa);
  } else if (ev.key === 'Escape') {
    ev.preventDefault();
    ev.stopPropagation();
    abierto.value = false;
  }
}
</script>

<template>
  <div v-if="abierto" class="velo" @mousedown.self="abierto = false">
    <div
      class="ir-a-archivo"
      role="dialog"
      :aria-label="ide.irAArchivo"
      @keydown.esc.stop.prevent="abierto = false"
    >
      <NInput
        ref="campo"
        v-model:value="consulta"
        size="small"
        :placeholder="ide.irAArchivoAyuda"
        :input-props="{
          'aria-label': ide.irAArchivo,
          'aria-controls': 'ir-a-archivo-lista',
          spellcheck: false,
          autocomplete: 'off',
        }"
        @keydown="alTeclado"
      />
      <div v-if="!raiz" class="sin-carpeta">
        <span>{{ otros?.length ? ide.sinCarpetaRecientes : ide.sinCarpetaBuscar }}</span>
        <NButton
          size="tiny"
          type="primary"
          ghost
          data-ir-abrir-carpeta
          @click="((abierto = false), emit('abrirCarpeta'))"
          >{{ ide.abrirCarpeta }}</NButton
        >
      </div>
      <p v-if="raiz && error" class="nota" role="alert">{{ error }}</p>
      <p v-else-if="cargando && !indice" class="nota">{{ ide.indexando }}</p>
      <template v-else>
        <ul id="ir-a-archivo-lista" class="lista" role="listbox" :aria-label="ide.irAArchivo">
          <li
            v-for="(r, i) in resultados"
            :key="r.relativa"
            role="option"
            :aria-selected="i === elegido"
            :class="{ elegido: i === elegido }"
            @mousemove="elegido = i"
            @mousedown.prevent="elegir(r.relativa)"
          >
            <IconoArchivo :nombre="r.nombre" />
            <span class="nombre">
              <template v-for="(t, k) in r.trozos" :key="k">
                <mark v-if="t.marcado">{{ t.texto }}</mark>
                <template v-else>{{ t.texto }}</template>
              </template>
            </span>
            <span class="carpeta">{{ r.carpeta }}</span>
          </li>
        </ul>
        <p v-if="(indice || !raiz) && consulta && resultados.length === 0" class="nota">
          {{ ide.sinResultados }}
        </p>
        <p v-if="indice?.truncado" class="nota">{{ ide.indiceTruncado }}</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.velo {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: var(--wc-esp-4);
  background: transparent;
}
.ir-a-archivo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  width: min(560px, calc(100% - 32px));
  max-height: min(420px, 80%);
  padding: var(--wc-esp-2);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-elevada);
  box-shadow: var(--wc-sombra-2);
}
.lista {
  min-height: 0;
  margin: 0;
  padding: 0;
  overflow: auto;
  list-style: none;
}
.lista li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: 4px var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  font-size: var(--wc-texto-sm);
  white-space: nowrap;
  cursor: pointer;
}
.lista li.elegido {
  background: rgba(var(--acento-rgb), 0.16);
}
.nombre {
  flex: none;
}
.nombre mark {
  background: none;
  color: var(--acento);
  font-weight: 600;
}
.carpeta {
  min-width: 0;
  overflow: hidden;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
  text-overflow: ellipsis;
}
.sin-carpeta {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: 0 var(--wc-esp-2);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.sin-carpeta span {
  flex: 1;
}
.nota {
  margin: 0;
  padding: 0 var(--wc-esp-2);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
</style>

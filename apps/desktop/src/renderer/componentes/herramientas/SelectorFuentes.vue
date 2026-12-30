<script setup lang="ts">
import type { EstadoFuentesNerd } from '@pel/core';
import { Search, CloseOutline } from '@vicons/ionicons5';
import {
  NButton,
  NIcon,
  NInput,
  NRadioButton,
  NRadioGroup,
  NTag,
  useDialog,
  useMessage,
} from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { formatoBytes } from '../../utilidades/metricas';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

/**
 * Selector de Nerd Fonts (G1d). La fuente se baja del release oficial con su huella SHA-256 (lo
 * hace el núcleo; aquí solo se manda el id de una lista cerrada) y se instala solo para el
 * usuario. Quitar toca únicamente lo del usuario y pide confirmación. La vista previa usa la
 * propia fuente cuando está instalada; si no, la monoespaciada del sistema (y lo dice).
 */
/** Se avisa al instalar o quitar una fuente (otros paneles vuelven a leer cuáles hay). */
const emit = defineEmits<{ cambio: [] }>();
const t = textos.herramientas.fuentesNerd;
const message = useMessage();
const dialog = useDialog();
const { ejecutar, ocupado } = useAccion();

const estado = ref<EstadoFuentesNerd | null>(null);
/** Texto de ejemplo: código, símbolos de Powerline (E0B0) y de iconos (F121, F07B). */
const MUESTRA = `const lobo = () => 'WolfCore'; // == != =>      `;

const hayOcupada = computed(() => ocupado('instalar') || ocupado('quitar'));

// Todas las del release (ronda usuario): búsqueda por nombre o familia y filtro de instaladas.
const busqueda = ref('');
const filtro = ref<'todas' | 'instaladas'>('todas');
const normalizar = (x: string): string =>
  x
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[\s_-]/g, '');
const visibles = computed(() => {
  const q = normalizar(busqueda.value.trim());
  return (estado.value?.fuentes ?? []).filter(
    (f) =>
      (filtro.value === 'todas' || f.instalada !== 'no') &&
      (q === '' || normalizar(`${f.nombre} ${f.familia}`).includes(q)),
  );
});
const estiloFuente = (familia: string): Record<string, string> => ({
  fontFamily: `'${familia}', var(--fuente-mono), monospace`,
});

async function cargar(): Promise<void> {
  const r = await ejecutar('estado', () => api().herramientas.fuentesNerdEstado());
  if (r) estado.value = r;
}
onMounted(cargar);

async function instalar(id: string, nombre: string): Promise<void> {
  const ok = await ejecutar('instalar', async () => {
    await api().herramientas.fuentesNerdInstalar(id);
    return true;
  });
  if (ok) message.success(t.instaladaOk(nombre));
  await cargar();
  emit('cambio');
}

function pedirQuitar(id: string, nombre: string, verificada = true): void {
  const d = dialog.warning({
    title: t.quitarTitulo(nombre),
    // Sin nombres comprobados se quita todo lo de su raíz, también sus variantes Mono y Propo.
    content: verificada ? t.quitarTexto : `${t.quitarTexto} ${t.quitarVariantes}`,
    positiveText: t.quitar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: async () => {
      d.loading = true;
      const ok = await ejecutar('quitar', async () => {
        await api().herramientas.fuentesNerdQuitar(id, true);
        return true;
      });
      d.loading = false;
      if (ok) message.success(t.quitadaOk(nombre));
      await cargar();
      emit('cambio');
    },
  });
}
</script>

<template>
  <section class="fuentes" aria-labelledby="titulo-fuentes-nerd" data-testid="selector-fuentes">
    <div id="titulo-fuentes-nerd" class="herr-etiqueta">{{ t.titulo }}</div>
    <p class="herr-tenue">{{ t.ayuda }}</p>
    <p class="herr-tenue">{{ t.peso }}</p>
    <div class="buscador">
      <NInput
        v-model:value="busqueda"
        clearable
        size="small"
        :placeholder="t.buscar"
        :aria-label="t.buscar"
        data-testid="fuentes-buscar"
      >
        <template #prefix
          ><NIcon><Search /></NIcon
        ></template>
      </NInput>
      <NRadioGroup v-model:value="filtro" size="small" :aria-label="t.filtro">
        <NRadioButton value="todas">{{ t.todas(estado?.fuentes.length ?? 0) }}</NRadioButton>
        <NRadioButton value="instaladas">{{ t.soloInstaladas }}</NRadioButton>
      </NRadioGroup>
    </div>
    <p v-if="estado && !visibles.length" class="herr-tenue" data-testid="fuentes-sin-resultados">
      {{ t.sinResultados }}
    </p>
    <!-- Una sola vez para toda la lista, no repetido en cada fuente (F36). -->
    <p v-if="estado?.fuentes.some((x) => x.instalada === 'no')" class="herr-tenue">
      {{ t.sinVistaPrevia }}
    </p>
    <ul v-if="estado" class="lista">
      <li v-for="f in visibles" :key="f.id" class="fila" :data-fuente="f.id">
        <div class="datos">
          <div class="cabeza">
            <!-- Vista previa del nombre: en su propia fuente cuando está instalada. -->
            <strong class="nombre" :style="f.instalada !== 'no' ? estiloFuente(f.familia) : {}">{{
              f.nombre
            }}</strong>
            <small class="herr-tenue">{{ formatoBytes(f.bytes) }}</small>
            <NTag
              size="small"
              :bordered="false"
              :type="f.instalada === 'no' ? 'default' : 'success'"
            >
              {{
                f.instalada === 'usuario'
                  ? t.instalada
                  : f.instalada === 'sistema'
                    ? t.delSistema
                    : t.noInstalada
              }}
            </NTag>
          </div>
          <div
            class="muestra"
            :style="estiloFuente(f.familia)"
            :aria-label="`${t.vistaPrevia}: ${f.nombre}`"
          >
            {{ MUESTRA }}
          </div>
          <small v-if="f.instalada === 'sistema'" class="herr-tenue">{{ t.soloUsuario }}</small>
        </div>
        <div class="acciones">
          <NButton
            v-if="f.instalada === 'usuario'"
            type="error"
            size="small"
            ghost
            :disabled="hayOcupada"
            :data-testid="`quitar-${f.id}`"
            @click="pedirQuitar(f.id, f.nombre, f.verificada)"
          >
            <template #icon
              ><NIcon><CloseOutline /></NIcon
            ></template>
            {{ t.quitar }}
          </NButton>
          <NButton
            v-else-if="f.instalada === 'no'"
            type="success"
            size="small"
            ghost
            :loading="ocupado('instalar')"
            :disabled="hayOcupada"
            :data-testid="`instalar-${f.id}`"
            @click="instalar(f.id, f.nombre)"
          >
            {{ ocupado('instalar') ? t.instalando : t.instalar }}
          </NButton>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.fuentes {
  margin-top: var(--wc-esp-4);
}
.buscador {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-2);
}
.buscador > :first-child {
  flex: 1 1 220px;
  max-width: 360px;
}
.lista {
  max-height: 560px;
  overflow: auto;
}
.nombre {
  font-size: var(--wc-texto-md);
}
.lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.fila {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
  border-radius: var(--wc-radio-md);
}
.datos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.cabeza {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.muestra {
  overflow-wrap: anywhere;
  font-size: var(--wc-texto-md);
}
.acciones {
  flex: none;
}
</style>

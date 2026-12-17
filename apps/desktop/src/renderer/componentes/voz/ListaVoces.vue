<script setup lang="ts">
import { NButton, useMessage } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useVoces } from '../../composables/useVoces';
import { idioma, textos } from '../../i18n';
import { reproducirWav, type Reproduccion } from '../../utilidades/audioVoz';
import { rellenar } from '../../utilidades/equipo';
import {
  filtrarVoces,
  idiomasDeVoces,
  ordenarVoces,
  PROVEEDORES_LISTA,
  type FilaVoz,
  type ProveedorLista,
} from '../../utilidades/listaVoces';
import { nombreIdioma } from '../../utilidades/nombresIdioma';
import Desplegable from '../Desplegable.vue';
import InsigniaCalidad from '../InsigniaCalidad.vue';

/**
 * La lista única de voces (P4a), la misma en IA › Voz y en Herramientas › Texto a voz: las voces
 * naturales locales, las de Windows sin descarga y las de los proveedores de voz. Se filtra por
 * proveedor, idioma y lugar donde se genera el audio; cada voz que ya puede sonar tiene «Escuchar»
 * (una frase en SU idioma) y, a la que le falta algo, el botón que lo resuelve en vez de uno gris.
 */
const props = withDefaults(
  defineProps<{
    /** Voz en uso (su valor guardado), para marcarla. Sin esto no hay botón «Usar». */
    elegida?: string | null;
    /** Enseña «Usar» en las voces que ya pueden sonar. */
    conUsar?: boolean;
  }>(),
  { elegida: null, conUsar: false },
);
const emit = defineEmits<{
  usar: [clave: string];
  /** Falta el programa de voz o la descarga de esa voz: lo resuelve Texto a voz. */
  descargar: [fila: FilaVoz];
  /** Falta configurar el proveedor: lo resuelve IA › Voz. */
  configurar: [proveedor: 'azure' | 'elevenlabs'];
}>();

const t = textos.p4voz.lista;
const voces = useVoces();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const TODOS = '*';
const PASO = 40;
const filtroProveedor = ref<ProveedorLista | '*'>(TODOS);
/** Lo que eligió el usuario; sin elegir, el idioma de la interfaz si tiene voces. */
const filtroIdiomaElegido = ref<string | null>(null);
const filtroOrigen = ref<'local' | 'nube' | '*'>(TODOS);
const limite = ref(PASO);

const baseInterfaz = computed(() => idioma.value.split('-')[0]!);
const idiomas = computed(() => {
  const con = idiomasDeVoces(voces.filas.value);
  // Los idiomas sin voz local también se pueden elegir: ahí se explica por qué no la hay.
  for (const sin of Object.keys(voces.estado.local?.sinVozLocal ?? {})) {
    if (!con.includes(sin)) con.push(sin);
  }
  return con.sort();
});
const filtroIdioma = computed(() => {
  if (filtroIdiomaElegido.value !== null) return filtroIdiomaElegido.value;
  return idiomas.value.includes(baseInterfaz.value) ? baseInterfaz.value : TODOS;
});

const opcionesProveedor = computed(() => [
  { label: t.todosProveedores, value: TODOS },
  ...PROVEEDORES_LISTA.map((p) => ({ label: t.proveedores[p], value: p })),
]);
const opcionesIdioma = computed(() => [
  { label: t.todosIdiomas, value: TODOS },
  ...idiomas.value.map((b) => ({ label: nombreIdioma(b, idioma.value), value: b })),
]);
const opcionesOrigen = computed(() => [
  { label: t.origenTodos, value: TODOS },
  { label: t.origenLocal, value: 'local' },
  { label: t.origenNube, value: 'nube' },
]);

function fijarProveedor(v: string | null): void {
  filtroProveedor.value = (v ?? TODOS) as ProveedorLista | '*';
  limite.value = PASO;
}
function fijarIdioma(v: string | null): void {
  filtroIdiomaElegido.value = v ?? TODOS;
  limite.value = PASO;
}
function fijarOrigen(v: string | null): void {
  filtroOrigen.value = (v ?? TODOS) as 'local' | 'nube' | '*';
  limite.value = PASO;
}

const filtradas = computed(() =>
  ordenarVoces(
    filtrarVoces(voces.filas.value, {
      proveedor: filtroProveedor.value,
      idioma: filtroIdioma.value,
      origen: filtroOrigen.value,
    }),
  ),
);
const visibles = computed(() => filtradas.value.slice(0, limite.value));
const restantes = computed(() => Math.max(0, filtradas.value.length - limite.value));

/** Por qué el idioma elegido no tiene voz local (turco, japonés, coreano, indonesio). */
const sinVozLocal = computed(() => {
  const motivo = voces.estado.local?.sinVozLocal?.[filtroIdioma.value];
  if (!motivo) return '';
  return rellenar(t.sinVozLocal[motivo], {
    idioma: nombreIdioma(filtroIdioma.value, idioma.value),
  });
});
const erroresNube = computed(() =>
  (['azure', 'elevenlabs'] as const)
    .filter((p) => voces.estado.errorNube[p] !== undefined)
    .map((p) =>
      rellenar(t.errorNube, { proveedor: t.proveedores[p], motivo: voces.estado.errorNube[p]! }),
    ),
);

const idiomaDe = (v: FilaVoz): string =>
  v.idioma === '*' ? t.variosIdiomas : nombreIdioma(v.idioma, idioma.value);
const detalleDe = (v: FilaVoz): string =>
  [idiomaDe(v), v.genero ? t.generos[v.genero] : null, v.motor ?? t.proveedores[v.proveedor]]
    .filter((x) => x !== null)
    .join(' · ');
const faltaDe = (v: FilaVoz): string =>
  v.falta === null ? '' : rellenar(t.falta[v.falta], { proveedor: t.proveedores[v.proveedor] });

// ---- «Escuchar»: una frase en el idioma de la voz ----

const sonando = ref<{ clave: string; rep: Reproduccion } | null>(null);
function detener(): void {
  sonando.value?.rep.detener();
  sonando.value = null;
}

async function muestraDe(v: FilaVoz): Promise<Uint8Array> {
  if (v.proveedor === 'local')
    return (await api().herramientas.vozSintetizar('', v.id, 1, true)).wav;
  const muestra = v.idioma === '*' ? idioma.value : v.idioma;
  if (v.proveedor === 'windows') {
    return (await api().vocesWindows.sintetizar({ voz: v.id, muestra })).wav;
  }
  return (
    await api().vocesNube.sintetizar({
      proveedor: v.proveedor,
      voz: v.id,
      muestra,
      origen: 'prueba',
    })
  ).wav;
}

async function escuchar(v: FilaVoz): Promise<void> {
  detener();
  const wav = await ejecutar(`escuchar-${v.clave}`, () => muestraDe(v));
  if (!wav) return;
  try {
    const rep = await reproducirWav(wav);
    sonando.value = { clave: v.clave, rep };
    void rep.terminado.then(() => {
      if (sonando.value?.rep === rep) sonando.value = null;
    });
  } catch {
    message.error(t.noSuena);
  }
}

function resolver(v: FilaVoz): void {
  if (v.falta === 'configurar' && (v.proveedor === 'azure' || v.proveedor === 'elevenlabs')) {
    emit('configurar', v.proveedor);
  } else emit('descargar', v);
}

// Siempre al abrir: una voz recién instalada o un proveedor recién configurado se ven sin recargar
// (el núcleo recuerda las voces de Windows y las de cada proveedor, así que es barato).
onMounted(() => void voces.cargar());
onBeforeUnmount(detener);
</script>

<template>
  <section class="lista-voces" data-testid="lista-voces">
    <header class="cabeza">
      <h4 class="titulo">{{ t.titulo }}</h4>
      <p class="tenue">{{ t.intro }}</p>
    </header>

    <div class="filtros">
      <label class="filtro">
        <span class="etiqueta">{{ t.filtroProveedor }}</span>
        <Desplegable
          :value="filtroProveedor"
          :options="opcionesProveedor"
          size="small"
          data-testid="voces-filtro-proveedor"
          @update:value="fijarProveedor"
        />
      </label>
      <label class="filtro">
        <span class="etiqueta">{{ t.filtroIdioma }}</span>
        <Desplegable
          :value="filtroIdioma"
          :options="opcionesIdioma"
          size="small"
          data-testid="voces-filtro-idioma"
          @update:value="fijarIdioma"
        />
      </label>
      <label class="filtro">
        <span class="etiqueta">{{ t.filtroOrigen }}</span>
        <Desplegable
          :value="filtroOrigen"
          :options="opcionesOrigen"
          size="small"
          data-testid="voces-filtro-origen"
          @update:value="fijarOrigen"
        />
      </label>
      <div class="filtro accion">
        <NButton
          size="small"
          type="info"
          ghost
          :loading="voces.estado.cargando"
          data-testid="voces-actualizar"
          @click="voces.cargar(true)"
        >
          {{ t.actualizar }}
        </NButton>
      </div>
    </div>

    <p v-if="sinVozLocal" class="wc-callout nota" role="note" data-testid="voces-sin-local">
      {{ sinVozLocal }}
    </p>
    <p v-if="filtroProveedor === 'windows'" class="tenue" data-testid="voces-nota-windows">
      {{ t.windowsNota }}
    </p>
    <p
      v-for="e in erroresNube"
      :key="e"
      class="wc-callout wc-callout--aviso nota"
      role="status"
      data-testid="voces-error-nube"
    >
      {{ e }}
    </p>

    <ul v-if="visibles.length" class="filas" :aria-label="t.titulo">
      <li
        v-for="v in visibles"
        :key="v.clave"
        class="fila"
        :class="{ elegida: v.clave === props.elegida }"
        :data-proveedor="v.proveedor"
        :data-falta="v.falta ?? 'nada'"
        data-testid="voz-fila"
      >
        <div class="quien">
          <span class="nombre">{{ v.nombre }}</span>
          <span class="tenue">{{ detalleDe(v) }}</span>
        </div>
        <div class="marcas">
          <InsigniaCalidad
            v-if="v.recomendada"
            nivel="alta"
            :texto="t.recomendada"
            :ayuda="t.recomendadaAyuda"
            data-recomendada
          />
          <span v-if="v.nube" class="marca nube" :title="t.enNubeAyuda">{{ t.enNube }}</span>
          <span v-else class="marca">{{ t.enEquipo }}</span>
          <span v-if="v.falta" class="marca falta" data-testid="voz-falta">{{ faltaDe(v) }}</span>
        </div>
        <div class="acciones">
          <template v-if="v.falta === null">
            <NButton
              v-if="sonando?.clave === v.clave"
              size="small"
              type="error"
              ghost
              data-testid="voz-detener"
              @click="detener"
            >
              {{ t.detener }}
            </NButton>
            <NButton
              v-else
              size="small"
              type="info"
              ghost
              :loading="ocupado(`escuchar-${v.clave}`)"
              data-testid="voz-escuchar-fila"
              @click="escuchar(v)"
            >
              {{ t.escuchar }}
            </NButton>
            <template v-if="props.conUsar">
              <span
                v-if="v.clave === props.elegida"
                class="marca en-uso"
                data-testid="voz-en-uso"
                >{{ t.enUso }}</span
              >
              <NButton
                v-else
                size="small"
                type="primary"
                ghost
                data-testid="voz-usar"
                @click="emit('usar', v.clave)"
              >
                {{ t.usar }}
              </NButton>
            </template>
          </template>
          <NButton
            v-else-if="v.falta === 'configurar'"
            size="small"
            type="primary"
            ghost
            data-testid="voz-configurar"
            @click="resolver(v)"
          >
            {{ t.configurar }}
          </NButton>
          <NButton
            v-else
            size="small"
            type="success"
            ghost
            data-testid="voz-descargar"
            @click="resolver(v)"
          >
            {{ v.falta === 'programa' ? t.instalarPrograma : t.descargar }}
          </NButton>
        </div>
      </li>
    </ul>
    <p v-else-if="voces.estado.cargado" class="tenue" data-testid="voces-vacia">{{ t.vacia }}</p>

    <div v-if="restantes > 0" class="mas">
      <NButton size="small" type="info" ghost data-testid="voces-mas" @click="limite += PASO">
        {{ rellenar(t.mostrarMas, { n: Math.min(PASO, restantes) }) }}
      </NButton>
    </div>
  </section>
</template>

<style scoped>
.lista-voces {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-width: 0;
}
.cabeza {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.tenue {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.filtros {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
  align-items: end;
  gap: var(--wc-esp-3);
}
.filtro {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.etiqueta {
  font-size: var(--wc-texto-xs);
  font-weight: 500;
}
.nota {
  margin: 0;
}
.filas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.fila {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-sm);
}
.fila.elegida {
  border-color: var(--acento);
}
.quien {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.nombre {
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  overflow-wrap: anywhere;
}
.marcas,
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.acciones {
  justify-content: flex-end;
}
.marca {
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.marca.nube,
.marca.falta {
  color: var(--texto-aviso);
  opacity: 1;
}
.marca.en-uso {
  color: var(--texto-ok);
  font-weight: 600;
  opacity: 1;
}
.mas {
  display: flex;
  justify-content: center;
}
@media (max-width: 720px) {
  .filtros,
  .fila {
    grid-template-columns: minmax(0, 1fr);
  }
  .acciones {
    justify-content: flex-start;
  }
}
</style>

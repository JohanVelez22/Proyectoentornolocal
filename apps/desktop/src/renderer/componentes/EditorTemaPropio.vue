<script setup lang="ts">
import { Checkmark, MoonOutline, SunnyOutline, TrashOutline } from '@vicons/ionicons5';
import { MAX_NOMBRE_TEMA, type IdTema, type TemaPropio } from '@pel/core';
import {
  NButton,
  NIcon,
  NInput,
  NModal,
  NPopconfirm,
  NSwitch,
  NTag,
  useNotification,
  useOsTheme,
} from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { mensajeDeError } from '../composables/useAccion';
import { textos } from '../i18n';
import { usePreferencias } from '../stores/preferencias';
import { degradadoCss } from '../tema';
import {
  ACENTOS,
  borradorDesde,
  coloresAjustados,
  resolverPropio,
  type CampoTemaPropio,
} from '../temas';
import { nombreTema } from '../utilidades/nombreTema';
import CampoColor from './CampoColor.vue';
import BotonConMotivo from './comun/BotonConMotivo.vue';
import Desplegable from './Desplegable.vue';

/**
 * Crear o editar un tema propio (19 dic): se parte de los colores de cualquier tema y se cambian el
 * fondo (con degradado o sin él), las tarjetas, el color principal y el texto, con una vista previa
 * al lado. Claro u oscuro sale del fondo. La legibilidad la asegura `resolverPropio`, igual que en
 * los demás temas: aquí solo se dice qué colores se ajustan. Nada se aplica hasta guardar.
 */
const props = defineProps<{ show: boolean; tema: TemaPropio | null }>();
const emit = defineEmits<{ cerrar: [] }>();

const t = textos.r19.temas;
const preferencias = usePreferencias();
const notification = useNotification();
const osTheme = useOsTheme();

type Borrador = Omit<TemaPropio, 'id'>;
const borrador = ref<Borrador>(borradorDesde('oscuro'));
const conDegradado = ref(false);
const segundo = ref('#000000');
const partida = ref<IdTema>('oscuro');
const guardando = ref(false);

/** Los colores de otro tema, sin tocar el nombre que ya se escribió. */
function partirDe(id: IdTema): void {
  partida.value = id;
  const b = borradorDesde(id, preferencias.acento);
  borrador.value = { ...b, nombre: borrador.value.nombre };
  conDegradado.value = b.fondo2 !== null;
  segundo.value = b.fondo2 ?? b.acento;
}

watch(
  () => props.show,
  (v) => {
    if (!v) return;
    if (props.tema) {
      const { id, ...resto } = props.tema;
      partida.value = id;
      borrador.value = { ...resto };
      conDegradado.value = resto.fondo2 !== null;
      segundo.value = resto.fondo2 ?? resto.acento;
    } else {
      partirDe(preferencias.temaActivo(osTheme.value === 'dark'));
      borrador.value.nombre = t.nombreInicial;
    }
  },
  { immediate: true },
);

const final = computed<Borrador>(() => ({
  ...borrador.value,
  nombre: borrador.value.nombre.trim(),
  fondo2: conDegradado.value ? segundo.value : null,
}));
const r = computed(() => resolverPropio(final.value));
const fondo = computed(() => (r.value.degradado ? degradadoCss(r.value) : r.value.pagina));

const NOMBRES: Record<CampoTemaPropio, string> = {
  fondo: t.fondo,
  fondo2: t.fondo2,
  tarjeta: t.tarjeta,
  acento: t.acento,
  texto: t.texto,
};
const ajustados = computed(() =>
  coloresAjustados(final.value)
    .map((c) => NOMBRES[c])
    .join(', '),
);
const CAMPOS = ['fondo', 'tarjeta', 'acento', 'texto'] as const;
const MUESTRAS = ACENTOS.flatMap((a) => [a.claro, a.oscuro]);
const cambiar = (campo: (typeof CAMPOS)[number], v: string): void => {
  borrador.value = { ...borrador.value, [campo]: v };
};

const opciones = computed(() =>
  preferencias.temasVisibles.map((id) => ({ label: nombreTema(id), value: id })),
);

const motivo = computed<string | null>(() => {
  if (!final.value.nombre) return t.nombreFalta;
  return preferencias.hayHuecoTemaPropio(r.value.oscuro, props.tema?.id ?? null)
    ? null
    : t.lleno(preferencias.maxTemasPropios);
});

async function hacer(f: () => Promise<void>): Promise<void> {
  guardando.value = true;
  try {
    await f();
    emit('cerrar');
  } catch (e) {
    notification.error({
      title: textos.preferencias.errorGuardar,
      content: mensajeDeError(e),
      duration: 6000,
    });
  } finally {
    guardando.value = false;
  }
}
const guardar = (): Promise<void> =>
  hacer(() => preferencias.guardarTemaPropio(final.value, props.tema?.id ?? null));
const borrar = (): Promise<void> =>
  hacer(async () => {
    if (props.tema) await preferencias.borrarTemaPropio(props.tema.id);
  });
</script>

<template>
  <NModal
    :show="show"
    preset="card"
    :title="tema ? t.tituloEditar : t.tituloNuevo"
    class="editor-tema"
    style="width: min(860px, calc(100vw - 48px))"
    :auto-focus="false"
    :mask-closable="false"
    @update:show="(v: boolean) => !v && emit('cerrar')"
  >
    <p class="ayuda">{{ t.ayuda }}</p>
    <div class="cuerpo">
      <div class="campos">
        <label class="campo">
          <span>{{ t.nombre }}</span>
          <NInput
            v-model:value="borrador.nombre"
            size="small"
            :maxlength="MAX_NOMBRE_TEMA"
            :input-props="{ 'aria-label': t.nombre }"
            data-testid="tema-propio-nombre"
          />
        </label>
        <div class="campo">
          <span id="tema-propio-partir">{{ t.partir }}</span>
          <Desplegable
            :value="partida"
            :options="opciones"
            size="small"
            filterable
            aria-labelledby="tema-propio-partir"
            data-testid="tema-propio-partir"
            @update:value="(v: unknown) => partirDe(v as IdTema)"
          />
        </div>
        <div class="colores">
          <div v-for="c in CAMPOS" :key="c" class="campo" :data-color="c">
            <span>{{ NOMBRES[c] }}</span>
            <CampoColor
              :value="borrador[c]"
              :etiqueta="NOMBRES[c]"
              :muestras="c === 'acento' ? MUESTRAS : undefined"
              @update:value="(v: string) => cambiar(c, v)"
            />
          </div>
        </div>
        <div class="degradado">
          <label class="interruptor">
            <NSwitch
              v-model:value="conDegradado"
              :aria-label="t.degradado"
              data-testid="tema-propio-degradado"
            />
            <span>{{ t.degradado }}</span>
          </label>
          <div v-if="conDegradado" data-color="fondo2">
            <CampoColor v-model:value="segundo" :etiqueta="t.fondo2" />
          </div>
        </div>
      </div>

      <section class="lado" :aria-label="t.vista">
        <div class="lado-titulo">
          <span>{{ t.vista }}</span>
          <NTag size="small" data-testid="tema-propio-modo">
            <template #icon>
              <NIcon><component :is="r.oscuro ? MoonOutline : SunnyOutline" /></NIcon>
            </template>
            {{ r.oscuro ? t.modoOscuro : t.modoClaro }}
          </NTag>
        </div>
        <div
          class="vista"
          aria-hidden="true"
          data-testid="tema-propio-vista"
          :style="{ background: fondo, borderColor: r.borde, color: r.texto }"
        >
          <div class="v-menu" :style="{ background: r.lateral, borderColor: r.borde }">
            <span class="v-activo" :style="{ color: r.primario, background: `${r.primario}26` }">{{
              textos.nav.inicio
            }}</span>
            <span>{{ textos.nav.proyectos }}</span>
            <span>{{ textos.nav.servicios }}</span>
            <span>{{ textos.nav.ajustes }}</span>
          </div>
          <div class="v-tarjeta" :style="{ background: r.tarjeta, borderColor: r.borde }">
            <strong>{{ final.nombre || t.nombreInicial }}</strong>
            <small :style="{ color: r.textoSecundario }">{{ t.ayuda }}</small>
            <span class="v-campo" :style="{ borderColor: r.bordeControl, color: r.texto3 }"
              >api.test</span
            >
            <span class="v-botones">
              <span :style="{ background: r.primario, color: r.sobrePrimario }">{{
                textos.acciones.guardar
              }}</span>
              <span :style="{ boxShadow: `inset 0 0 0 1px ${r.bordeControl}`, color: r.texto }">{{
                textos.acciones.cancelar
              }}</span>
            </span>
          </div>
        </div>
        <p class="ayuda" role="status" data-testid="tema-propio-legible">
          <NIcon v-if="!ajustados" class="bien" aria-hidden="true"><Checkmark /></NIcon>
          {{ ajustados ? t.ajustado(ajustados) : t.legible }}
        </p>
      </section>
    </div>

    <template #footer>
      <div class="pie">
        <NPopconfirm
          v-if="tema"
          :positive-text="t.borrar"
          :negative-text="textos.acciones.cancelar"
          :positive-button-props="{ type: 'error' }"
          @positive-click="borrar"
        >
          <template #trigger>
            <NButton size="small" type="error" ghost data-testid="tema-propio-borrar">
              <template #icon
                ><NIcon><TrashOutline /></NIcon
              ></template>
              {{ t.borrar }}
            </NButton>
          </template>
          <span class="borrar-aviso">{{ t.borrarAviso(tema.nombre) }}</span>
        </NPopconfirm>
        <span class="hueco" />
        <NButton size="small" ghost @click="emit('cerrar')">{{ textos.acciones.cancelar }}</NButton>
        <BotonConMotivo :motivo="motivo">
          <NButton
            size="small"
            type="primary"
            :disabled="motivo !== null"
            :loading="guardando"
            data-testid="tema-propio-guardar"
            @click="guardar"
          >
            {{ t.guardar }}
          </NButton>
        </BotonConMotivo>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.ayuda {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.cuerpo {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--wc-esp-6);
  margin-top: var(--wc-esp-4);
}
@media (max-width: 760px) {
  .cuerpo {
    grid-template-columns: minmax(0, 1fr);
  }
}
.campos,
.lado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-width: 0;
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  font-size: var(--wc-texto-sm);
}
.colores {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wc-esp-3);
}
/* Alto fijo: al encender el degradado aparece su color sin mover lo demás. */
.degradado {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: 28px;
  font-size: var(--wc-texto-sm);
}
.interruptor {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.lado-titulo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.vista {
  display: flex;
  flex: 1;
  gap: var(--wc-esp-2);
  min-height: 208px;
  padding: var(--wc-esp-3);
  border: 1px solid;
  border-radius: var(--wc-radio-lg);
  font-size: var(--wc-texto-sm);
  overflow: hidden;
}
.v-menu {
  display: flex;
  flex: 0 0 34%;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  padding: var(--wc-esp-2);
  border: 1px solid;
  border-radius: var(--wc-radio-md);
}
.v-menu > span {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.v-tarjeta {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
  padding: var(--wc-esp-3);
  border: 1px solid;
  border-radius: var(--wc-radio-md);
}
.v-tarjeta > strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.v-campo {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 1px solid;
  border-radius: var(--wc-radio-sm);
}
.v-botones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: auto;
}
.v-botones > span {
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border-radius: var(--wc-radio-sm);
}
.bien {
  color: var(--texto-ok);
  vertical-align: -2px;
}
.pie {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.hueco {
  flex: 1;
}
.borrar-aviso {
  display: block;
  max-width: 300px;
}
</style>

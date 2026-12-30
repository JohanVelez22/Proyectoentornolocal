<script setup lang="ts">
import {
  AddOutline,
  CreateOutline,
  EyeOffOutline,
  EyeOutline,
  LockClosedOutline,
  MoonOutline,
  SearchOutline,
  Star,
  SunnyOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import {
  esTemaPropio,
  IDS_TEMAS,
  MAX_TEMAS_FAVORITOS,
  TEMAS_BASE,
  temaEsOscuro,
  type IdTema,
  type IdTemaPropio,
  type TemaPropio,
} from '@pel/core';
import {
  NButton,
  NIcon,
  NInput,
  NPopconfirm,
  NRadioButton,
  NRadioGroup,
  useNotification,
  useOsTheme,
} from 'naive-ui';
import { computed, ref } from 'vue';
import { mensajeDeError } from '../composables/useAccion';
import { textos } from '../i18n';
import { usePreferencias } from '../stores/preferencias';
import { degradadoCss } from '../tema';
import EditorTemaPropio from './EditorTemaPropio.vue';
import EstrellaTema from './EstrellaTema.vue';
import { resolverTema, type GrupoTema, type TemaResuelto } from '../temas';
import { nombreTema } from '../utilidades/nombreTema';

/**
 * Galería de temas (Ajustes › Apariencia): tarjetas con una vista previa en miniatura (barra
 * lateral, tarjeta con texto y botón) agrupadas en claros, oscuros y con degradado, con búsqueda.
 * Con «Seguir al sistema» cada tarjeta se asigna al modo de su base (un tema claro al modo claro y
 * uno oscuro al oscuro). El cambio se aplica al instante (App.vue) y se guarda en config.json.
 * «Personalizar lista» pasa las tarjetas a modo edición: cada una se marca como visible u oculta;
 * los ocultos no se ofrecen en la galería ni en los menús. Los dos temas base, el que está en uso y
 * los de «Seguir al sistema» no se pueden ocultar.
 */
const t = textos.temasUi;
const preferencias = usePreferencias();
const notification = useNotification();
const osTheme = useOsTheme();

const modo = computed(() => (preferencias.tema === 'sistema' ? 'sistema' : 'fijo'));
const activo = computed(() => preferencias.temaActivo(osTheme.value === 'dark'));
const busqueda = ref('');
const editando = ref(false);

/** «Sus temas» (los creados por la persona) va primero y solo se ve cuando hay alguno. */
type Seccion = 'propios' | GrupoTema;
const GRUPOS: Seccion[] = ['propios', 'claro', 'oscuro', 'degradado'];
const tituloDe = (g: Seccion): string => (g === 'propios' ? textos.r19.temas.propios : t.grupos[g]);

/** Editor de temas propios: abierto para crear (`tema` null) o para editar uno. */
const editor = ref<{ abierto: boolean; tema: TemaPropio | null }>({ abierto: false, tema: null });
function editarPropio(id: IdTema | null): void {
  const tema = preferencias.temasPropios.find((p) => p.id === id) ?? null;
  editor.value = { abierto: true, tema };
}

interface Tarjeta {
  id: IdTema;
  nombre: string;
  r: TemaResuelto;
  fondo: string;
}

const tarjetas = computed<Tarjeta[]>(() =>
  [...preferencias.temasPropios.map((p) => p.id), ...IDS_TEMAS].map((id: IdTema) => {
    const r = resolverTema(id, preferencias.acento);
    return { id, nombre: nombreTema(id), r, fondo: r.degradado ? degradadoCss(r) : r.pagina };
  }),
);

const normalizar = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** ¿Por qué no se puede ocultar este tema? null = se puede. */
function motivoFijo(id: IdTema): string | null {
  if ((TEMAS_BASE as readonly string[]).includes(id)) return t.fijoBase;
  if (preferencias.tema === id) return t.fijoActivo;
  if (preferencias.temaSistemaClaro === id || preferencias.temaSistemaOscuro === id)
    return t.fijoSistema;
  return null;
}
const oculto = (id: IdTema): boolean =>
  !esTemaPropio(id) && !preferencias.protegidos.has(id) && preferencias.temasOcultos.includes(id);
const visibles = computed(() => preferencias.integradosVisibles.length);

const grupos = computed(() => {
  const q = normalizar(busqueda.value.trim());
  return GRUPOS.map((g) => ({
    id: g,
    tarjetas: tarjetas.value.filter(
      (c) =>
        // «Personalizar lista» es para los que vienen con la app: los propios se borran.
        (esTemaPropio(c.id) ? g === 'propios' && !editando.value : c.r.grupo === g) &&
        (editando.value || !oculto(c.id)) &&
        (q === '' ||
          normalizar(`${c.nombre} ${c.r.origen?.nombre ?? ''} ${tituloDe(g)}`).includes(q)),
    ),
  })).filter((g) => g.tarjetas.length > 0);
});

const elegido = (id: IdTema): boolean =>
  modo.value === 'fijo'
    ? preferencias.tema === id
    : preferencias.temaSistemaClaro === id || preferencias.temaSistemaOscuro === id;

const borrarPropio = (id: IdTemaPropio): Promise<void> =>
  guardar(() => preferencias.borrarTemaPropio(id));
async function guardar(f: () => Promise<void>): Promise<void> {
  try {
    await f();
  } catch (e) {
    notification.error({
      title: textos.preferencias.errorGuardar,
      content: mensajeDeError(e),
      duration: 6000,
    });
  }
}

function elegir(id: IdTema): void {
  if (modo.value === 'fijo') void guardar(() => preferencias.cambiarTema(id));
  else
    void guardar(() => preferencias.cambiarTemaSistema(temaEsOscuro(id) ? 'oscuro' : 'claro', id));
}

function alternarVisible(id: IdTema): void {
  if (esTemaPropio(id) || motivoFijo(id)) return;
  const ocultos = preferencias.temasOcultos;
  void guardar(() =>
    preferencias.cambiarTemasOcultos(
      ocultos.includes(id) ? ocultos.filter((x) => x !== id) : [...ocultos, id],
    ),
  );
}

function mostrarTodos(): void {
  void guardar(() => preferencias.cambiarTemasOcultos([]));
}

/** En modo edición pulsar una tarjeta la oculta o la muestra; fuera de él, la elige. */
function pulsar(id: IdTema): void {
  if (editando.value) alternarVisible(id);
  else elegir(id);
}

function cambiarModo(m: 'fijo' | 'sistema'): void {
  // Al dejar de seguir al sistema se queda el tema que se está viendo.
  void guardar(() => preferencias.cambiarTema(m === 'sistema' ? 'sistema' : activo.value));
}
</script>

<template>
  <div class="galeria-temas" data-galeria-temas>
    <div class="cabecera">
      <NRadioGroup :value="modo" size="small" :aria-label="t.modo" @update:value="cambiarModo">
        <NRadioButton value="fijo" data-modo-tema="fijo">{{ t.modoFijo }}</NRadioButton>
        <NRadioButton value="sistema" data-modo-tema="sistema" data-tono="info">{{
          t.modoSistema
        }}</NRadioButton>
      </NRadioGroup>
      <div class="acciones-cabecera">
        <NButton
          v-if="!editando"
          size="small"
          type="success"
          ghost
          data-crear-tema
          @click="editarPropio(null)"
        >
          <template #icon>
            <NIcon><AddOutline /></NIcon>
          </template>
          {{ textos.r19.temas.crear }}
        </NButton>
        <NButton
          v-if="!editando"
          type="info"
          size="small"
          ghost
          data-personalizar-temas
          @click="editando = true"
        >
          {{ t.personalizar }}
        </NButton>
        <NButton
          v-else
          size="small"
          type="primary"
          data-terminar-personalizar
          @click="editando = false"
        >
          {{ t.listo }}
        </NButton>
      </div>
      <NInput
        v-model:value="busqueda"
        size="small"
        clearable
        class="buscar"
        :placeholder="t.buscar"
        :aria-label="t.buscar"
        data-buscar-tema
      >
        <template #prefix>
          <NIcon><SearchOutline /></NIcon>
        </template>
      </NInput>
    </div>
    <div v-if="editando" class="edicion" data-edicion-temas>
      <p class="wc-ayuda edicion-ayuda">{{ t.personalizarAyuda }}</p>
      <span class="conteo" data-conteo-temas aria-live="polite">
        {{ t.conteo(visibles, IDS_TEMAS.length) }}
      </span>
      <NButton
        size="small"
        type="info"
        ghost
        :disabled="preferencias.temasOcultos.length === 0"
        data-mostrar-todos-temas
        @click="mostrarTodos"
      >
        {{ t.mostrarTodos }}
      </NButton>
    </div>
    <p v-else class="wc-ayuda favoritos" data-ayuda-favoritos>
      <NIcon :size="14" aria-hidden="true"><Star /></NIcon>
      <span>{{ textos.r18.temas.ayuda }}</span>
      <strong aria-live="polite">{{
        textos.r18.temas.conteo(preferencias.temasFavoritos.length, MAX_TEMAS_FAVORITOS)
      }}</strong>
    </p>
    <p v-if="modo === 'sistema'" class="wc-ayuda sistema" data-ayuda-sistema>
      {{ t.modoSistemaAyuda }}
      <span class="asignados">
        <span class="asignado">
          <NIcon :size="14" aria-hidden="true"><SunnyOutline /></NIcon>
          {{ t.paraClaro }}: <strong>{{ nombreTema(preferencias.temaSistemaClaro) }}</strong>
        </span>
        <span class="asignado">
          <NIcon :size="14" aria-hidden="true"><MoonOutline /></NIcon>
          {{ t.paraOscuro }}: <strong>{{ nombreTema(preferencias.temaSistemaOscuro) }}</strong>
        </span>
      </span>
    </p>

    <p v-if="grupos.length === 0" class="wc-ayuda vacio" data-sin-temas>{{ t.sinResultados }}</p>

    <section
      v-for="g in grupos"
      :key="g.id"
      class="grupo"
      :aria-labelledby="`grupo-tema-${g.id}`"
      :data-grupo-tema="g.id"
    >
      <h4 :id="`grupo-tema-${g.id}`" class="titulo-grupo">
        {{ tituloDe(g.id) }}
        <small v-if="g.id === 'degradado'" class="wc-ayuda">{{ t.grupoDegradadoAyuda }}</small>
      </h4>
      <div class="rejilla">
        <div v-for="c in g.tarjetas" :key="c.id" class="celda">
          <button
            type="button"
            class="tema"
            :class="{
              elegido: !editando && elegido(c.id),
              activo: activo === c.id,
              'en-edicion': editando,
              'oculto-tema': editando && oculto(c.id),
            }"
            :role="editando ? 'checkbox' : undefined"
            :aria-pressed="editando ? undefined : elegido(c.id)"
            :aria-checked="editando ? !oculto(c.id) : undefined"
            :aria-disabled="editando && motivoFijo(c.id) ? true : undefined"
            :aria-label="editando ? t.enLista(c.nombre) : t.elegir(c.nombre)"
            :title="editando ? (motivoFijo(c.id) ?? undefined) : undefined"
            :data-tema-tarjeta="c.id"
            @click="pulsar(c.id)"
          >
            <span
              class="muestra"
              aria-hidden="true"
              :style="{ background: c.fondo, borderColor: c.r.borde }"
            >
              <span class="m-lateral" :style="{ background: c.r.lateral }">
                <i class="m-punto" :style="{ background: c.r.primario }" />
                <i class="m-raya" :style="{ background: c.r.texto3 }" />
                <i class="m-raya" :style="{ background: c.r.texto3 }" />
              </span>
              <span class="m-tarjeta" :style="{ background: c.r.tarjeta, borderColor: c.r.borde }">
                <i class="m-linea" :style="{ background: c.r.texto }" />
                <i class="m-linea corta" :style="{ background: c.r.texto3 }" />
                <span class="m-pie">
                  <i class="m-estado" :style="{ background: c.r.estado.ok }" />
                  <i class="m-boton" :style="{ background: c.r.primario }" />
                </span>
              </span>
            </span>
            <span v-if="editando" class="marca-visible" :class="{ apagada: oculto(c.id) }">
              <NIcon :size="12">
                <LockClosedOutline v-if="motivoFijo(c.id)" />
                <EyeOffOutline v-else-if="oculto(c.id)" />
                <EyeOutline v-else />
              </NIcon>
            </span>
            <span class="pie">
              <span class="nombre">{{ c.nombre }}</span>
              <small v-if="c.r.origen" class="origen">
                {{ t.origen(c.r.origen.nombre, c.r.origen.licencia) }}
              </small>
              <small v-else class="origen">{{
                esTemaPropio(c.id) ? textos.r19.temas.creado : t.propio
              }}</small>
              <span v-if="editando && oculto(c.id)" class="insignia" data-tema-oculto>
                {{ t.oculto }}
              </span>
              <span v-else-if="modo === 'sistema' && elegido(c.id)" class="insignia">
                <NIcon :size="12" aria-hidden="true">
                  <component :is="temaEsOscuro(c.id) ? MoonOutline : SunnyOutline" />
                </NIcon>
                {{ temaEsOscuro(c.id) ? t.paraOscuro : t.paraClaro }}
              </span>
              <span v-else-if="activo === c.id" class="insignia" data-tema-en-uso>
                <NIcon v-if="editando" :size="12" aria-hidden="true"><LockClosedOutline /></NIcon>
                {{ t.activo }}
              </span>
              <span v-else-if="editando && motivoFijo(c.id)" class="insignia" data-tema-fijo>
                <NIcon :size="12" aria-hidden="true"><LockClosedOutline /></NIcon>
                {{ t.fijo }}
              </span>
            </span>
          </button>
          <NButton
            v-if="esTemaPropio(c.id)"
            text
            class="editar-tema wc-boton-herramienta"
            :aria-label="textos.r19.temas.editar(c.nombre)"
            :title="textos.r19.temas.editar(c.nombre)"
            :data-editar-tema="c.id"
            @click="editarPropio(c.id)"
          >
            <NIcon :size="16"><CreateOutline /></NIcon>
          </NButton>
          <!-- Borrar un tema propio, a la vista (antes solo dentro del editor). -->
          <NPopconfirm
            v-if="esTemaPropio(c.id) && !editando"
            :positive-text="textos.r19.temas.borrar"
            :negative-text="textos.acciones.cancelar"
            :positive-button-props="{ type: 'error' }"
            @positive-click="borrarPropio(c.id as IdTemaPropio)"
          >
            <template #trigger>
              <NButton
                text
                type="error"
                class="borrar-tema"
                :aria-label="`${textos.r19.temas.borrar}: ${c.nombre}`"
                :title="`${textos.r19.temas.borrar}: ${c.nombre}`"
                :data-borrar-tema="c.id"
              >
                <NIcon :size="16"><TrashOutline /></NIcon>
              </NButton>
            </template>
            {{ textos.r19.temas.borrarAviso(c.nombre) }}
          </NPopconfirm>
          <EstrellaTema v-if="!editando" :tema="c.id" class="estrella-tema" />
        </div>
      </div>
    </section>
    <EditorTemaPropio :show="editor.abierto" :tema="editor.tema" @cerrar="editor.abierto = false" />
  </div>
</template>

<style scoped>
.galeria-temas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  width: 100%;
}
.cabecera {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.buscar {
  flex: 1 1 260px;
  min-width: 180px;
}
.sistema,
.vacio {
  margin: 0;
}
.asignados {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  margin-top: var(--wc-esp-1);
}
.asignado {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  color: var(--wc-texto-principal);
}
.grupo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.titulo-grupo {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  color: var(--wc-texto-principal);
}
.titulo-grupo .wc-ayuda {
  display: inline;
  font-weight: 400;
}
.rejilla {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
  gap: var(--wc-esp-3);
}
.favoritos {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
}
.favoritos > :first-child,
.favoritos strong {
  flex: none;
}
.favoritos strong {
  margin-left: auto;
  color: var(--wc-texto-principal);
}
.celda {
  position: relative;
  display: flex;
}
.celda .tema {
  flex: 1;
  min-width: 0;
}
/* En la esquina de abajo, junto al nombre: no tapa la miniatura. */
.estrella-tema {
  position: absolute;
  right: var(--wc-esp-1);
  top: calc(72px + var(--wc-esp-4));
}
.celda .nombre {
  padding: 0 var(--wc-esp-6);
  overflow-wrap: anywhere;
}
/* Papelera en la esquina de la muestra: a la vista, sin tapar el nombre. */
.borrar-tema {
  position: absolute;
  top: var(--wc-esp-2);
  right: var(--wc-esp-2);
  padding: var(--wc-esp-1);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-tarjeta);
  opacity: 0.85;
}
.borrar-tema:hover,
.borrar-tema:focus-visible {
  opacity: 1;
}
/* Simétrico a la estrella: lápiz a la izquierda del nombre. */
.editar-tema {
  position: absolute;
  left: var(--wc-esp-1);
  top: calc(72px + var(--wc-esp-4));
  padding: var(--wc-esp-1);
}
.tema {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
  color: var(--wc-texto-principal);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    border-color var(--transicion) ease,
    box-shadow var(--transicion) ease;
}
.tema:hover {
  border-color: var(--acento);
}
.tema.elegido {
  border-color: color-mix(in srgb, var(--acento) 70%, transparent);
  background: color-mix(in srgb, var(--acento) 10%, var(--wc-superficie-tarjeta));
}
.muestra {
  display: flex;
  gap: var(--wc-esp-1);
  height: 72px;
  padding: var(--wc-esp-1);
  border: 1px solid;
  border-radius: var(--wc-radio-sm);
  overflow: hidden;
}
.m-lateral {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  width: 30%;
  padding: var(--wc-esp-1);
  border-radius: var(--wc-radio-sm);
}
.m-punto {
  width: 10px;
  height: 10px;
  border-radius: var(--wc-radio-completo);
}
.m-raya {
  height: 4px;
  border-radius: var(--wc-radio-completo);
  opacity: 0.7;
}
.m-tarjeta {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2);
  border: 1px solid;
  border-radius: var(--wc-radio-sm);
}
.m-linea {
  height: 5px;
  width: 80%;
  border-radius: var(--wc-radio-completo);
}
.m-linea.corta {
  width: 55%;
}
.m-pie {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
}
.m-estado {
  width: 8px;
  height: 8px;
  border-radius: var(--wc-radio-completo);
}
.m-boton {
  width: 40%;
  height: 10px;
  border-radius: var(--wc-radio-sm);
}
/* Nombre, origen e insignia centrados bajo la vista previa. */
.pie {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  text-align: center;
}
.nombre {
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  line-height: var(--wc-interlineado-compacto);
}
.origen {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
  line-height: var(--wc-interlineado-compacto);
}
.insignia {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  margin-top: var(--wc-esp-1);
  padding: 0 var(--wc-esp-2);
  border-radius: var(--wc-radio-completo);
  background: rgba(var(--acento-rgb), 0.12);
  color: var(--wc-texto-principal);
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado);
}
.acciones-cabecera {
  display: flex;
  gap: var(--wc-esp-2);
}
.edicion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
}
.edicion-ayuda {
  flex: 1 1 280px;
  margin: 0;
}
.conteo {
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  color: var(--wc-texto-principal);
}
.tema.en-edicion[aria-disabled='true'] {
  cursor: not-allowed;
}
.tema.oculto-tema {
  opacity: 0.5;
  filter: grayscale(0.8);
}
.tema.oculto-tema:hover {
  opacity: 0.8;
}
.marca-visible {
  position: absolute;
  top: calc(-1 * var(--wc-esp-2));
  right: calc(-1 * var(--wc-esp-2));
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: var(--wc-radio-completo);
  background: var(--wc-superficie-tarjeta);
  color: var(--wc-texto-principal);
  border: 1px solid var(--wc-borde);
  pointer-events: none;
}
.marca-visible.apagada {
  color: var(--wc-texto-secundario);
}
@media (prefers-reduced-motion: reduce) {
  .tema {
    transition: none;
  }
}
</style>

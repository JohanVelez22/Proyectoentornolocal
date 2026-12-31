<script setup lang="ts">
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import { conEj } from '../utilidades/ejemplo';
import { ArrowUndoOutline, CreateOutline, FolderOpen } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NIcon,
  NInput,
  NModal,
  NProgress,
  useDialog,
  useMessage,
} from 'naive-ui';
import { computed, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type {
  IdInstancia,
  ResultadoCrearProyecto,
  ResultadoReceta,
  Sitio,
  TipoGenerador,
  TipoSitio,
} from '../../shared/api';
import { api, plano } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useProyectos } from '../stores/proyectos';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import {
  baseSugerida,
  motorDeObjetivo,
  nombreBaseDe,
  nombreValido,
  normalizarNombre,
  opcionesBase,
  sePuedeOmitirPaso,
} from '../utilidades/nuevoProyecto';
import { REGLA_NOMBRE } from '../utilidades/bd';
import { avanceReceta, etiquetaPaso, pasoConError } from '../utilidades/proyectos';
import { sitioNoConfiable } from '../utilidades/sitios';
import { normalizarSufijo, sufijoPideConfirmacion } from '@pel/core';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';
import AperturaSitio from './AperturaSitio.vue';
import Desplegable from './Desplegable.vue';
import DialogoTunel from './DialogoTunel.vue';
import EnlaceManual from './EnlaceManual.vue';
import SelectorSufijo from './SelectorSufijo.vue';
import PasoReceta from './PasoReceta.vue';

/**
 * «Nueva copia para un cliente»: un proyecto nuevo con el código del proyecto de origen, una base
 * vacía y un `.env` nuevo. Nunca copia datos ni secretos. Una sola pantalla de datos y, después, el
 * avance de la receta (igual que «Nuevo proyecto»). La carpeta padre sale de un diálogo.
 */
const props = defineProps<{ show: boolean; origen: Sitio | null }>();
const emit = defineEmits<{ cerrar: [] }>();

const t = textos.copiaCliente;
const tn = textos.nuevoProyecto;
const router = useRouter();
const message = useMessage();
const dialog = useDialog();
const proyectos = useProyectos();
const servicios = useServicios();
const sitios = useSitios();
const { ejecutar, ocupado } = useAccion();

type Fase = 'asistente' | 'creando' | 'fin';
const fase = ref<Fase>('asistente');

interface Form {
  nombre: string;
  sufijo: string;
  dominioPublico: boolean;
  carpetaPadre: string | null;
  conBase: boolean;
  objetivoBd: string | null;
  nombreBase: string;
  instalarDependencias: boolean;
}
const form = reactive<Form>({
  nombre: '',
  sufijo: 'test',
  dominioPublico: false,
  carpetaPadre: null,
  conBase: true,
  objetivoBd: null,
  nombreBase: '',
  instalarDependencias: true,
});
const baseEditada = ref(false);

/**
 * El tipo del sitio de origen (`TipoSitio`) es más amplio que los generadores que conocen las
 * familias de base de datos: se traduce al generador equivalente para ofrecer los motores. Los tipos
 * sin base (estático, proxy, Go, Rust…) quedan fuera del mapa y la sección no aparece.
 */
const GEN_BASE: Partial<Record<TipoSitio, TipoGenerador>> = {
  laravel: 'laravel',
  codeigniter3: 'codeigniter3',
  codeigniter4: 'codeigniter4',
  fastapi: 'fastapi',
  wordpress: 'wordpress',
  rails: 'rails',
  node: 'node',
  springboot: 'rails',
  aspnet: 'rails',
};
const genBase = computed<TipoGenerador | null>(() =>
  props.origen ? (GEN_BASE[props.origen.tipo] ?? null) : null,
);
const bases = computed(() =>
  genBase.value ? opcionesBase(genBase.value, false, servicios.visibles, null) : [],
);
const usaBase = computed(() => bases.value.length > 0);
const opcionesBd = computed(() =>
  bases.value.map((b) => ({
    value: b.value,
    label: b.apagada ? `${b.label} (${tn.campos.apagada})` : b.label,
  })),
);
const baseElegida = computed(() => bases.value.find((b) => b.value === form.objetivoBd) ?? null);

const nombreNormalizado = computed(() => normalizarNombre(form.nombre));
const dominio = computed(
  () => `${nombreNormalizado.value || tn.campos.nombrePlaceholder}.${form.sufijo || 'test'}`,
);
const errorNombre = computed(() =>
  form.nombre.trim() && !nombreValido(nombreNormalizado.value) ? tn.errores.nombreInvalido : null,
);
const nombreSeNormaliza = computed(
  () =>
    form.nombre.trim() !== '' &&
    !errorNombre.value &&
    nombreNormalizado.value !== form.nombre.trim(),
);
const errorBase = computed(() => {
  if (!usaBase.value || !form.conBase || !form.objetivoBd) return null;
  const regla = REGLA_NOMBRE[motorDeObjetivo(form.objetivoBd)];
  return regla && !regla.test(form.nombreBase) ? tn.errores.baseInvalida : null;
});
const errorTotal = computed(() => {
  if (!props.origen) return t.errorSinProyecto;
  if (!form.nombre.trim() || errorNombre.value) return errorNombre.value ?? tn.errores.nombreVacio;
  if (!form.carpetaPadre) return tn.errores.sinCarpeta;
  if (usaBase.value && form.conBase) {
    if (!form.objetivoBd) return tn.errores.sinInstancia;
    if (errorBase.value) return errorBase.value;
  }
  return null;
});

function completarPorDefecto(): void {
  if (usaBase.value && form.conBase && !bases.value.some((b) => b.value === form.objetivoBd)) {
    form.objetivoBd = baseSugerida(bases.value, motorDeObjetivo(form.objetivoBd ?? 'mysql'));
  }
  if (!baseEditada.value) form.nombreBase = nombreBaseDe(nombreNormalizado.value);
}
watch([bases, () => form.nombre, () => form.conBase], completarPorDefecto);

async function elegirCarpeta(): Promise<void> {
  const c = await ejecutar('carpeta', () => api().sistema.elegirCarpeta());
  if (c) form.carpetaPadre = c;
}

/* ───── Creación y avance (igual que «Nuevo proyecto») ───── */

const resultado = ref<ResultadoCrearProyecto | null>(null);
const resultadoReceta = ref<ResultadoReceta | null>(null);
const sitioId = ref<string | null>(null);
const errorCreacion = ref<string | null>(null);
/** Diálogo opcional de túnel del sitio nuevo, para publicar con subdominio al terminar. */
const mostrarTunel = ref(false);
/** Nombre y carpeta con los que se creó la copia a medias: si no cambian, «Crear» pasa a reanudar. */
const identidadCreada = ref<{ nombre: string; carpetaPadre: string } | null>(null);
const sitioNuevo = computed<Sitio | null>(() =>
  sitioId.value ? (sitios.porId(sitioId.value) ?? null) : null,
);
/**
 * Hay una copia a medias de esta sesión y el formulario aún apunta al mismo proyecto: el botón
 * principal reanuda la receta en vez de crear otra. Si cambian el nombre o la carpeta, crea una nueva.
 */
const esReanudar = computed(
  () =>
    sitioId.value !== null &&
    identidadCreada.value !== null &&
    identidadCreada.value.nombre === nombreNormalizado.value &&
    identidadCreada.value.carpetaPadre === (form.carpetaPadre ?? ''),
);
/** Motivo por el que el sitio nuevo no se puede publicar (null si sí). Protecciones del núcleo. */
const motivoPublicar = computed<string | null>(() => {
  const s = sitioNuevo.value;
  if (!s) return null;
  if (s.datosReales) return textos.tunel.datosReales;
  if (sitioNoConfiable(s)) return textos.tunel.sinConfianza;
  return null;
});

watch(
  () => props.show,
  (v) => {
    if (!v) return;
    Object.assign(form, {
      nombre: '',
      dominioPublico: false,
      conBase: true,
      objetivoBd: null,
      nombreBase: '',
      instalarDependencias: true,
    });
    baseEditada.value = false;
    fase.value = 'asistente';
    errorCreacion.value = null;
    resultado.value = null;
    resultadoReceta.value = null;
    mostrarTunel.value = false;
    identidadCreada.value = null;
    void api()
      .sitios.sufijo()
      .then((s) => {
        if (typeof s === 'string' && s) form.sufijo = s;
      })
      .catch(() => undefined);
    completarPorDefecto();
    void Promise.resolve()
      .then(() => api().primerosPasos.carpeta())
      .then((c) => {
        if (c.existe && form.carpetaPadre === null) form.carpetaPadre = c.ruta;
      })
      .catch(() => undefined);
  },
  { immediate: true },
);

const estado = computed(() => (sitioId.value ? proyectos.receta(sitioId.value) : null));
const corriendo = computed(
  () => fase.value === 'creando' || (estado.value?.estado === 'corriendo' && fase.value === 'fin'),
);
const avance = computed(() => (estado.value ? avanceReceta(estado.value) : 0));
const pasoFallido = computed(() => (estado.value ? pasoConError(estado.value) : undefined));
const exito = computed(() => resultadoReceta.value?.estado === 'lista');

function pedido() {
  const motor = form.objetivoBd ? motorDeObjetivo(form.objetivoBd) : 'mysql';
  const base =
    usaBase.value && form.conBase && form.objetivoBd
      ? form.objetivoBd.includes('@')
        ? { instancia: form.objetivoBd as IdInstancia, nombre: form.nombreBase }
        : { instancia: null, motor, nombre: form.nombreBase }
      : null;
  const sufijo = normalizarSufijo(form.sufijo);
  return {
    origenSitioId: props.origen!.id,
    nombre: nombreNormalizado.value,
    carpetaPadre: form.carpetaPadre ?? '',
    ...(sufijo && sufijo !== 'test' ? { sufijo } : {}),
    ...(form.dominioPublico && sufijoPideConfirmacion(form.sufijo)
      ? { dominioPublico: true as const }
      : {}),
    base,
    instalarDependencias: form.instalarDependencias,
  };
}

async function crear(): Promise<void> {
  if (errorTotal.value || fase.value !== 'asistente') return;
  errorCreacion.value = null;
  // Reanudar la copia a medias de esta sesión (mismo nombre y carpeta): sigue desde el paso fallido,
  // con los pasos idempotentes, sin crear otro proyecto.
  if (esReanudar.value && sitioId.value && pasoFallido.value) {
    const id = sitioId.value;
    const pasoId = pasoFallido.value.id;
    fase.value = 'creando';
    try {
      const r = await proyectos.reintentar(id, pasoId);
      resultadoReceta.value = r;
      if (r.estado === 'lista')
        await api()
          .proyectos.confiar(id)
          .catch(() => undefined);
    } catch (e) {
      errorCreacion.value = mensajeDeError(e);
    }
    fase.value = 'fin';
    return;
  }
  sitioId.value = null;
  fase.value = 'creando';
  const pd = pedido();
  try {
    const r = await api().proyectos.copiarParaCliente(plano(pd));
    resultado.value = r;
    resultadoReceta.value = r.receta;
    sitioId.value = r.sitio.id;
    identidadCreada.value = {
      nombre: nombreNormalizado.value,
      carpetaPadre: form.carpetaPadre ?? '',
    };
    await proyectos.cargarReceta(r.sitio.id).catch(() => undefined);
    fase.value = 'fin';
  } catch (e) {
    errorCreacion.value = mensajeDeError(e);
    fase.value = 'asistente';
  }
}

/** «Corregir»: vuelve al formulario con los datos conservados; la copia a medias queda para retomar. */
function corregir(): void {
  errorCreacion.value = null;
  fase.value = 'asistente';
}

async function paraPaso(pasoId: string, omitir: boolean): Promise<void> {
  const id = sitioId.value;
  if (!id) return;
  errorCreacion.value = null;
  try {
    const r = omitir ? await proyectos.omitir(id, pasoId) : await proyectos.reintentar(id, pasoId);
    resultadoReceta.value = r;
    if (r.estado === 'lista')
      await api()
        .proyectos.confiar(id)
        .catch(() => undefined);
  } catch (e) {
    errorCreacion.value = mensajeDeError(e);
  }
}

const quedo = computed(() => {
  const c = resultado.value?.creado;
  if (!c) return '';
  const partes = [
    c.carpeta ? tn.progreso.quedoCarpeta : '',
    c.base ? tn.progreso.quedoBase(c.base) : '',
    tn.progreso.quedoSitio,
  ];
  return tn.progreso.quedo(partes.filter(Boolean).join(', '));
});

function abrirCarpeta(): void {
  const s = resultado.value?.sitio;
  if (s) void ejecutar('carpeta-proyecto', () => api().sistema.abrirCarpeta(s.carpeta));
}
function verProyecto(): void {
  const id = sitioId.value;
  emit('cerrar');
  if (id && sitios.porId(id)) {
    void router.push({ name: 'proyectos', query: { foco: `sitio:${id}` } });
  }
  message.success(tn.progreso.listo);
}
async function cancelar(): Promise<void> {
  if (sitioId.value) await proyectos.cancelar(sitioId.value).catch(() => undefined);
}

/** Borra solo lo que creó esta copia (carpeta, base y sitio nuevos). Nunca el origen. */
function confirmarDeshacer(): void {
  const id = sitioId.value;
  if (!id) return;
  const d = dialog.warning({
    title: t.deshacer.titulo,
    content: t.deshacer.texto,
    positiveText: t.deshacer.confirmar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    onPositiveClick: async () => {
      d.loading = true;
      try {
        await api().proyectos.deshacerCopia(plano({ sitioId: id }));
        message.success(t.deshacer.hecho);
        emit('cerrar');
        return true;
      } catch (e) {
        message.error(mensajeDeError(e));
        return false;
      }
    },
  });
}

function alCambiarVisible(v: boolean): void {
  if (!v && !corriendo.value) emit('cerrar');
}
</script>

<template>
  <NModal
    :show="show"
    preset="card"
    :title="t.titulo"
    :style="{ width: '640px', maxWidth: 'calc(100vw - var(--wc-esp-8))' }"
    :mask-closable="false"
    :closable="!corriendo"
    :close-on-esc="!corriendo"
    :auto-focus="false"
    @update:show="alCambiarVisible"
  >
    <template #header-extra><EnlaceManual en-modal /></template>

    <template v-if="fase === 'asistente'">
      <p class="intro">{{ t.descripcion(origen?.nombre ?? '') }}</p>
      <NAlert type="info" class="aviso-datos">{{ t.avisoDatos }}</NAlert>

      <section class="datos">
        <div class="campo">
          <span>{{ t.origen }}</span>
          <code class="ruta" data-origen>{{ origen?.dominio ?? '—' }}</code>
        </div>

        <label class="campo">
          <span>{{ tn.campos.nombre }}</span>
          <NInput
            v-model:value="form.nombre"
            size="small"
            class="mono"
            :placeholder="conEj(tn.campos.nombrePlaceholder)"
            :status="errorNombre ? 'error' : undefined"
            :input-props="{ spellcheck: false, autocomplete: 'off' }"
            data-nombre
          />
          <small v-if="errorNombre" class="nota error" role="alert">{{ errorNombre }}</small>
          <small v-else-if="nombreSeNormaliza" class="nota" role="status">{{
            tn.campos.nombreNormalizado(nombreNormalizado)
          }}</small>
          <small class="nota">{{ tn.campos.nombreAyuda(dominio) }}</small>
        </label>

        <div class="campo">
          <span>{{ textos.p10.dominio.etiqueta }}</span>
          <SelectorSufijo
            v-model="form.sufijo"
            v-model:confirmado="form.dominioPublico"
            :dominio="dominio"
          />
        </div>

        <div class="campo">
          <span>{{ tn.campos.carpeta }}</span>
          <div class="fila-carpeta">
            <code class="ruta" :title="form.carpetaPadre ?? ''">{{
              form.carpetaPadre ?? '—'
            }}</code>
            <NButton
              size="small"
              type="info"
              ghost
              :loading="ocupado('carpeta')"
              data-cambiar-carpeta
              @click="elegirCarpeta"
            >
              <template #icon
                ><NIcon><FolderOpen /></NIcon
              ></template>
              {{ form.carpetaPadre ? tn.campos.cambiarCarpeta : tn.campos.elegirCarpeta }}
            </NButton>
          </div>
        </div>

        <template v-if="usaBase">
          <NCheckbox v-model:checked="form.conBase">{{ t.conBase }}</NCheckbox>
          <template v-if="form.conBase">
            <div class="campo">
              <span>{{ tn.campos.instancia }}</span>
              <Desplegable
                v-model:value="form.objetivoBd"
                size="small"
                :options="opcionesBd"
                :aria-label="tn.campos.instancia"
              />
              <small v-if="baseElegida?.apagada" class="nota error">{{
                tn.campos.apagadaAyuda
              }}</small>
            </div>
            <label class="campo">
              <span>{{ tn.campos.nombreBase }}</span>
              <NInput
                v-model:value="form.nombreBase"
                size="small"
                class="mono"
                :status="errorBase ? 'error' : undefined"
                :input-props="{ spellcheck: false, autocomplete: 'off' }"
                data-nombre-base
                @input="baseEditada = true"
              />
              <small v-if="errorBase" class="nota error" role="alert">{{ errorBase }}</small>
            </label>
          </template>
          <small v-else class="nota" data-sin-base>{{ t.sinBase }}</small>
        </template>

        <NCheckbox v-model:checked="form.instalarDependencias" data-deps>{{
          t.instalarDependencias
        }}</NCheckbox>
      </section>

      <ErrorConAyuda
        v-if="errorCreacion"
        :mensaje="errorCreacion"
        :herramienta="t.titulo"
        class="error-creacion"
      />
    </template>

    <template v-else>
      <div class="avance">
        <strong>{{ exito ? tn.progreso.listo : tn.progreso.titulo }}</strong>
        <NProgress
          type="line"
          :percentage="exito ? 100 : avance"
          :show-indicator="false"
          :processing="corriendo"
          :status="exito ? 'success' : resultadoReceta?.estado === 'error' ? 'error' : 'default'"
        />
      </div>
      <ol v-if="estado" class="lista-pasos">
        <PasoReceta
          v-for="p in estado.pasos"
          :key="p.id"
          :paso="p"
          :acciones="fase === 'fin' && !corriendo"
          :omitible="sePuedeOmitirPaso(p)"
          :ocupado="corriendo"
          @reintentar="(id: string) => void paraPaso(id, false)"
          @omitir="(id: string) => void paraPaso(id, true)"
        />
      </ol>
      <template v-if="fase === 'fin'">
        <NAlert v-if="!exito && pasoFallido" type="error" class="error-creacion">
          <p>{{ tn.progreso.fallo(etiquetaPaso(pasoFallido)) }}</p>
          <p>{{ quedo }}</p>
        </NAlert>
        <ErrorConAyuda
          v-if="errorCreacion"
          :mensaje="errorCreacion"
          :herramienta="t.titulo"
          class="error-creacion"
        />
        <div v-if="exito && sitioId" class="final" data-final-copia>
          <AperturaSitio :sitio-id="sitioId" @ir="emit('cerrar')" />
        </div>
        <NAlert v-if="resultado?.sinUsuarioPropio" type="warning" class="aviso-resultado">
          {{ tn.progreso.sinUsuarioPropio }}
        </NAlert>
      </template>
    </template>

    <template #footer>
      <div class="pie">
        <template v-if="fase === 'asistente'">
          <NButton ghost data-cancelar @click="emit('cerrar')">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton
            type="primary"
            :disabled="!!errorTotal"
            :title="errorTotal ?? undefined"
            data-crear
            @click="crear"
          >
            {{ esReanudar ? t.reanudar : t.crear }}
          </NButton>
        </template>
        <template v-else-if="fase === 'creando' || corriendo">
          <NButton ghost @click="cancelar">{{ textos.acciones.cancelar }}</NButton>
          <NButton type="primary" loading disabled>{{ t.creando }}</NButton>
        </template>
        <template v-else>
          <NButton
            v-if="sitioId"
            type="error"
            ghost
            class="deshacer"
            data-deshacer
            @click="confirmarDeshacer"
          >
            <template #icon
              ><NIcon><ArrowUndoOutline /></NIcon
            ></template>
            {{ t.deshacer.boton }}
          </NButton>
          <NButton ghost data-cerrar @click="emit('cerrar')">{{ tn.botones.cerrar }}</NButton>
          <NButton
            v-if="!exito && pasoFallido"
            type="primary"
            ghost
            data-corregir
            @click="corregir"
          >
            <template #icon
              ><NIcon><CreateOutline /></NIcon
            ></template>
            {{ t.corregir }}
          </NButton>
          <template v-if="exito">
            <NButton
              type="warning"
              ghost
              data-publicar-subdominio
              :disabled="!!motivoPublicar"
              :title="motivoPublicar ?? undefined"
              @click="mostrarTunel = true"
              >{{ t.publicarSubdominio }}</NButton
            >
            <NButton type="info" ghost data-abrir-carpeta @click="abrirCarpeta">{{
              tn.final.abrirCarpeta
            }}</NButton>
            <NButton type="primary" ghost data-ver-proyecto @click="verProyecto">{{
              tn.botones.verProyecto
            }}</NButton>
          </template>
        </template>
      </div>
    </template>
  </NModal>

  <DialogoTunel v-if="sitioNuevo && mostrarTunel" v-model:show="mostrarTunel" :sitio="sitioNuevo" />
</template>

<style scoped>
.intro {
  margin: 0 0 var(--wc-esp-2);
  color: var(--wc-texto-secundario);
}
.aviso-datos {
  margin-bottom: var(--wc-esp-3);
}
.datos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
}
.campo > span {
  color: var(--wc-texto-secundario);
}
.mono,
.ruta {
  font-family: var(--fuente-mono);
}
.nota {
  margin: 0;
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.nota.error {
  color: var(--texto-error);
}
.fila-carpeta {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.ruta {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-xs);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--wc-tinte-rgb), 0.08);
}
.error-creacion,
.aviso-resultado,
.final {
  margin-top: var(--wc-esp-3);
}
.avance {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-3);
}
.lista-pasos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  max-height: 340px;
  overflow: auto;
}
.pie {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
/* «Deshacer lo creado» queda a la izquierda; si los demás no caben, pasan a otra línea a la derecha. */
.pie .deshacer {
  margin-right: auto;
}
</style>

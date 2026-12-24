<script setup lang="ts">
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import { nombreDeRuta, normalizarSufijo, sufijoPideConfirmacion } from '@pel/core';
import {
  NAlert,
  NButton,
  NCheckbox,
  NInput,
  NModal,
  NRadio,
  NRadioGroup,
  NSpin,
  NStep,
  NSteps,
  NTag,
} from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type {
  ResultadoAplicar,
  ResultadoImportarProyecto,
  VistaImportarProyecto,
} from '../../shared/api';
import { api, plano } from '../api';
import { useRequisitosProyecto } from '../composables/requisitosProyecto';
import { textos } from '../i18n';
import { rellenar } from '../utilidades/equipo';
import { mensajeDeError } from '../utilidades/errores';
import { formatoBytes } from '../utilidades/metricas';
import {
  balanceImportar,
  bloqueoArchivos,
  bloqueoDominio,
  bloqueoOpciones,
  claveNecesaria,
  dominioDe,
  nombreDeDominio,
  opcionesImportarProyecto,
  rutaDestino,
  traeBase,
  traeEnv,
  type EstadoImportarProyecto,
} from '../utilidades/proyectoPortable';
import { todoListo } from '../utilidades/requisitosProyecto';
import RequisitosProyecto from './RequisitosProyecto.vue';
import SelectorSufijo from './SelectorSufijo.vue';

/**
 * Asistente «Importar proyecto WolfCore»: archivo (de un diálogo o soltado) → de dónde salen los
 * archivos → dominio → requisitos («Instalar lo que falta») → opciones y confirmación → resumen.
 * El archivo es NO confiable: el núcleo lo valida entero antes de escribir y nunca ejecuta nada de
 * lo que trae. Las rutas solo salen de diálogos. La contraseña solo vive aquí y se suelta al
 * terminar o al cerrar.
 */
const props = defineProps<{
  show: boolean;
  /** Un `.wolfcore` ya elegido (soltado en Proyectos): salta el diálogo de archivo. */
  archivoInicial?: string | null;
}>();
const emit = defineEmits<{ cerrar: []; aplicado: [r: ResultadoAplicar] }>();

type Paso = 'archivo' | 'archivos' | 'dominio' | 'requisitos' | 'opciones' | 'importando' | 'fin';

const t = textos.exportarProyecto.importar;
const router = useRouter();

const paso = ref<Paso>('archivo');
const archivo = ref<string | null>(null);
const vista = ref<VistaImportarProyecto | null>(null);
const cargando = ref(false);
const error = ref<string | null>(null);
const fase = ref<keyof typeof t.progreso.fases | null>(null);
const linea = ref('');
const resultado = ref<ResultadoImportarProyecto | null>(null);

const form = reactive({
  origen: 'paquete' as EstadoImportarProyecto['origen'],
  carpeta: null as string | null,
  nombreCarpeta: '',
  nombreDominio: '',
  sufijo: 'test',
  dominioPublico: false,
  restaurarBase: false,
  nombreBase: '',
  usarEnv: false,
  clave: '',
  instalarComposer: false,
  instalarNpm: false,
  confirmado: false,
});

const estado = computed<EstadoImportarProyecto | null>(() =>
  vista.value
    ? {
        vista: vista.value,
        ...form,
        pideConfirmarPublico: sufijoPideConfirmacion(normalizarSufijo(form.sufijo)),
      }
    : null,
);
const m = computed(() => vista.value?.manifiesto ?? null);

let baja: (() => void) | null = null;
onMounted(() => {
  baja = api().on('portable:progreso', (p) => {
    if (p.operacion !== 'importar') return;
    if (p.fase in t.progreso.fases) fase.value = p.fase as keyof typeof t.progreso.fases;
    linea.value = p.linea ?? '';
  });
});
onBeforeUnmount(() => baja?.());

function reiniciar(): void {
  paso.value = 'archivo';
  archivo.value = null;
  vista.value = null;
  error.value = null;
  resultado.value = null;
  fase.value = null;
  linea.value = '';
  Object.assign(form, {
    origen: 'paquete',
    carpeta: null,
    nombreCarpeta: '',
    nombreDominio: '',
    sufijo: 'test',
    dominioPublico: false,
    restaurarBase: false,
    nombreBase: '',
    usarEnv: false,
    clave: '',
    instalarComposer: false,
    instalarNpm: false,
    confirmado: false,
  });
}

async function leer(ruta: string): Promise<void> {
  archivo.value = ruta;
  vista.value = null;
  error.value = null;
  cargando.value = true;
  try {
    const v = await api().proyectoPortable.vistaImportar(ruta);
    vista.value = v;
    const p = v.manifiesto.proyecto;
    Object.assign(form, {
      origen: v.origenes[0] ?? 'carpeta',
      carpeta: null,
      nombreCarpeta: v.carpeta,
      nombreDominio: nombreDeDominio(v.dominio, p.extension),
      sufijo: p.extension,
      dominioPublico: false,
      restaurarBase: traeBase(v),
      nombreBase: v.manifiesto.base?.nombre ?? '',
      usarEnv: traeEnv(v),
      clave: '',
      instalarComposer: false,
      instalarNpm: false,
      confirmado: false,
    });
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    cargando.value = false;
  }
}

async function elegirArchivo(): Promise<void> {
  const ruta = await api().proyectoPortable.elegirArchivo();
  if (ruta) await leer(ruta);
}

watch(
  () => [props.show, props.archivoInicial] as const,
  ([abierto, inicial]) => {
    if (!abierto) return;
    reiniciar();
    if (inicial) void leer(inicial);
  },
  { immediate: true },
);

async function elegirCarpeta(): Promise<void> {
  const ruta = await api().sistema.elegirCarpeta();
  if (ruta) form.carpeta = ruta;
}

// Otra forma de traer los archivos pide otra carpeta (la de dentro o la del proyecto).
watch(
  () => form.origen,
  () => {
    form.carpeta = null;
  },
);

const requisitos = useRequisitosProyecto<string>(
  () => (vista.value && archivo.value ? archivo.value : null),
  (ruta) => api().proyectoPortable.requisitos(ruta),
);
const requisitosListos = computed(() => todoListo(requisitos.filas.value));

const bloqueoPasoArchivos = computed(() => (estado.value ? bloqueoArchivos(estado.value) : null));
const bloqueoPasoDominio = computed(() => (estado.value ? bloqueoDominio(estado.value) : null));
const bloqueoPasoOpciones = computed(() => (estado.value ? bloqueoOpciones(estado.value) : null));
const pideClave = computed(() => (estado.value ? claveNecesaria(estado.value) : false));
const dominio = computed(() => (estado.value ? dominioDe(estado.value) : ''));

const motivoArchivos = computed<string | undefined>(() =>
  bloqueoPasoArchivos.value === 'sin_carpeta'
    ? t.archivos.sinCarpeta
    : bloqueoPasoArchivos.value === 'nombre_invalido'
      ? t.archivos.nombreInvalido
      : undefined,
);
const motivoDominio = computed<string | undefined>(() =>
  bloqueoPasoDominio.value === 'invalido'
    ? t.dominio.invalido
    : bloqueoPasoDominio.value === 'falta_confirmar'
      ? t.dominio.faltaConfirmar
      : undefined,
);
const motivoOpciones = computed<string | undefined>(() =>
  bloqueoPasoOpciones.value === 'base_invalida'
    ? t.opciones.baseNombreInvalido
    : bloqueoPasoOpciones.value === 'falta_clave'
      ? t.opciones.faltaClave
      : bloqueoPasoOpciones.value === 'falta_confirmar'
        ? t.opciones.faltaConfirmar
        : undefined,
);

const numeroPaso = computed(
  () =>
    ({ archivo: 1, archivos: 2, dominio: 3, requisitos: 4, opciones: 5, importando: 5, fin: 6 })[
      paso.value
    ],
);

async function importar(): Promise<void> {
  if (!estado.value || !archivo.value || bloqueoPasoOpciones.value !== null) return;
  error.value = null;
  fase.value = null;
  linea.value = '';
  paso.value = 'importando';
  try {
    const r = await api().proyectoPortable.importar(
      archivo.value,
      plano(opcionesImportarProyecto(estado.value)),
    );
    resultado.value = r;
    paso.value = 'fin';
    if (r.aplicar) emit('aplicado', r.aplicar as ResultadoAplicar);
  } catch (e) {
    error.value = mensajeDeError(e);
    paso.value = 'opciones';
    form.confirmado = false;
  } finally {
    form.clave = '';
  }
}

function cerrar(): void {
  if (paso.value === 'importando') return;
  form.clave = '';
  emit('cerrar');
}

function irAVersiones(servicio: string): void {
  cerrar();
  void router.push({ name: 'servicios.versiones', params: { servicio } });
}

const fechaLegible = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
};
const balance = computed(() => (resultado.value ? balanceImportar(resultado.value) : null));
const tipoEstado = (e: 'listo' | 'omitido' | 'fallo'): 'success' | 'default' | 'error' =>
  e === 'listo' ? 'success' : e === 'fallo' ? 'error' : 'default';
function textoPendiente(p: ResultadoImportarProyecto['pendientes'][number]): string {
  const x = t.resumen.pendientes[p.codigo];
  return typeof x === 'function' ? x(p.detalle ?? '') : x;
}
function abrirSitio(): void {
  if (!resultado.value || !m.value) return;
  const esquema = m.value.proyecto.https ? 'https' : 'http';
  void api()
    .sistema.abrirUrl(`${esquema}://${resultado.value.dominio}`)
    .catch(() => undefined);
}
</script>

<template>
  <NModal
    :show="show"
    preset="card"
    :title="t.titulo"
    :style="{ width: '760px', maxWidth: 'calc(100vw - 32px)' }"
    :mask-closable="false"
    :closable="paso !== 'importando'"
    :close-on-esc="paso !== 'importando'"
    :auto-focus="false"
    @update:show="(v: boolean) => !v && cerrar()"
  >
    <div class="cuerpo" data-importar-proyecto :data-paso="paso">
      <NSteps :current="numeroPaso" size="small">
        <NStep :title="t.pasos.archivo" />
        <NStep :title="t.pasos.archivos" />
        <NStep :title="t.pasos.dominio" />
        <NStep :title="t.pasos.requisitos" />
        <NStep :title="t.pasos.opciones" />
        <NStep :title="t.pasos.resumen" />
      </NSteps>

      <!-- 1 · Archivo: leer y validar -->
      <template v-if="paso === 'archivo'">
        <p class="texto">{{ t.archivo.texto }}</p>
        <div class="fila">
          <span v-if="archivo" class="ruta" :title="archivo">{{ nombreDeRuta(archivo) }}</span>
          <span v-else class="ayuda">{{ t.archivo.ninguno }}</span>
          <NButton ghost :loading="cargando" data-elegir-archivo @click="elegirArchivo">{{
            archivo ? t.archivo.cambiar : t.archivo.elegir
          }}</NButton>
        </div>
        <p v-if="cargando" class="ayuda" aria-live="polite">
          <NSpin :size="12" /> {{ t.archivo.leyendo }}
        </p>
        <ErrorConAyuda v-if="error" :mensaje="error" :herramienta="t.titulo" data-error />
        <section v-if="vista && m" class="grupo wc-callout" data-trae>
          <strong class="wc-callout-titulo">{{ t.archivo.trae }}</strong>
          <ul class="lista">
            <li>
              {{ t.archivo.proyecto(m.proyecto.nombre, m.proyecto.framework ?? m.proyecto.tipo) }}
            </li>
            <li v-if="m.proyecto.php">
              {{ t.archivo.php(m.proyecto.phpVersion ?? m.proyecto.php) }}
            </li>
            <li v-if="m.proyecto.node">{{ t.archivo.node(m.proyecto.node) }}</li>
            <li v-if="m.base">
              {{ t.archivo.base(m.base.motor, m.base.nombre) }} —
              {{
                !m.incluye.base
                  ? t.archivo.baseSinVolcado
                  : m.incluye.baseCifrada
                    ? t.archivo.baseCifrada
                    : t.archivo.baseEnClaro
              }}
            </li>
            <li v-if="m.incluye.archivos">
              {{ t.archivo.archivos(m.archivos.total, formatoBytes(m.archivos.bytes)) }}
            </li>
            <li v-else>{{ t.archivo.sinArchivos }}</li>
            <li v-if="m.git?.remoto">{{ t.archivo.remoto(m.git.remoto) }}</li>
            <li>{{ t.archivo.env[m.incluye.env] }}</li>
          </ul>
          <p class="ayuda">
            {{ t.archivo.origen(fechaLegible(m.creado), m.origen.app) }}
            <template v-if="vista.ignoradas > 0">
              {{ t.archivo.ignoradas(vista.ignoradas) }}</template
            >
          </p>
        </section>
      </template>

      <!-- 2 · Archivos: extraer, clonar o una carpeta que ya existe -->
      <template v-else-if="paso === 'archivos' && vista && m">
        <h4 class="titulo">{{ t.archivos.titulo }}</h4>
        <NRadioGroup v-model:value="form.origen" class="grupo">
          <NRadio v-for="o in vista.origenes" :key="o" :value="o" :data-origen="o">
            {{ t.archivos.origenes[o] }}
            <span v-if="o === 'clonar' && m.git?.remoto" class="ayuda">
              — {{ t.archivos.gitClonarDetalle(m.git.remoto, m.git.rama ?? '—') }}
            </span>
          </NRadio>
        </NRadioGroup>
        <div class="campo">
          <span>{{
            form.origen === 'carpeta' ? t.archivos.carpetaExistente : t.archivos.carpetaPadre
          }}</span>
          <div class="fila">
            <span v-if="form.carpeta" class="ruta" :title="form.carpeta">{{ form.carpeta }}</span>
            <span v-else class="ayuda">{{ t.archivos.sinCarpeta }}</span>
            <NButton type="info" ghost data-elegir-carpeta @click="elegirCarpeta">{{
              t.archivos.elegirCarpeta
            }}</NButton>
          </div>
        </div>
        <label v-if="form.origen !== 'carpeta'" class="campo">
          <span>{{ t.archivos.nombre }}</span>
          <NInput v-model:value="form.nombreCarpeta" :maxlength="100" data-nombre-carpeta />
        </label>
        <p
          v-if="form.origen !== 'carpeta' && bloqueoPasoArchivos === 'nombre_invalido'"
          class="ayuda mal"
          role="alert"
        >
          {{ t.archivos.nombreInvalido }}
        </p>
        <p v-else-if="form.origen !== 'carpeta' && form.carpeta" class="ayuda" data-destino>
          {{ t.archivos.destino(rutaDestino(form.carpeta, form.nombreCarpeta)) }}
        </p>
        <p class="ayuda">{{ t.archivos.noSeToca }}</p>
      </template>

      <!-- 3 · Dominio -->
      <template v-else-if="paso === 'dominio' && vista && m">
        <h4 class="titulo">{{ t.dominio.titulo }}</h4>
        <NAlert v-if="vista.dominioOcupado" type="info" data-dominio-ocupado>
          {{ t.dominio.ocupado(m.proyecto.dominio) }}
        </NAlert>
        <label class="campo">
          <span>{{ t.dominio.nombre }}</span>
          <NInput v-model:value="form.nombreDominio" :maxlength="200" data-nombre-dominio />
        </label>
        <div class="campo">
          <span>{{ textos.p10.dominio.etiqueta }}</span>
          <SelectorSufijo
            v-model="form.sufijo"
            v-model:confirmado="form.dominioPublico"
            :dominio="dominio"
          />
        </div>
        <p v-if="bloqueoPasoDominio === 'invalido'" class="ayuda mal" role="alert">
          {{ t.dominio.invalido }}
        </p>
        <p v-else class="ayuda" data-dominio>{{ t.dominio.resultado(dominio) }}</p>
      </template>

      <!-- 4 · Requisitos -->
      <template v-else-if="paso === 'requisitos'">
        <p class="texto">{{ t.requisitos.texto }}</p>
        <RequisitosProyecto
          :filas="requisitos.filas.value"
          :cargando="requisitos.cargando.value"
          :error="requisitos.error.value"
          :instalando="requisitos.instalando.value"
          @instalar="() => void requisitos.instalarFalta()"
          @reintentar="(f) => void requisitos.reintentar(f)"
          @comprobar="requisitos.cargar"
          @versiones="irAVersiones"
        />
        <NAlert
          v-if="!requisitos.cargando.value && !requisitos.instalando.value && !requisitosListos"
          type="warning"
        >
          {{ t.requisitos.seguirSin }}
        </NAlert>
      </template>

      <!-- 5 · Opciones y confirmación -->
      <template v-else-if="paso === 'opciones' && vista && m">
        <h4 class="titulo">{{ t.opciones.titulo }}</h4>
        <ErrorConAyuda v-if="error" :mensaje="error" :herramienta="t.titulo" data-error />

        <div v-if="traeBase(vista)" class="opcion">
          <NCheckbox v-model:checked="form.restaurarBase" data-casilla="base">{{
            t.opciones.base
          }}</NCheckbox>
          <label v-if="form.restaurarBase" class="campo sangria">
            <span>{{ t.opciones.baseNombre }}</span>
            <NInput v-model:value="form.nombreBase" :maxlength="64" data-nombre-base />
          </label>
          <p class="ayuda sangria">{{ t.opciones.baseNoSePisa }}</p>
        </div>

        <div class="opcion">
          <NCheckbox v-if="traeEnv(vista)" v-model:checked="form.usarEnv" data-casilla="env">{{
            t.opciones.env
          }}</NCheckbox>
          <p class="ayuda" :class="{ sangria: traeEnv(vista) }">
            {{ form.usarEnv && traeEnv(vista) ? t.opciones.envAjuste : t.opciones.envEjemplo }}
          </p>
        </div>

        <label v-if="pideClave" class="campo">
          <span>{{ t.opciones.clave }}</span>
          <NInput
            v-model:value="form.clave"
            type="password"
            show-password-on="click"
            :input-props="{ autocomplete: 'off' }"
            data-clave
          />
          <span class="ayuda">{{ t.opciones.claveAyuda }}</span>
        </label>

        <div v-if="m.proyecto.tieneComposer || m.proyecto.tienePackageJson" class="opcion">
          <NCheckbox
            v-if="m.proyecto.tieneComposer"
            v-model:checked="form.instalarComposer"
            data-casilla="composer"
            >{{ t.opciones.composer }}</NCheckbox
          >
          <NCheckbox
            v-if="m.proyecto.tienePackageJson"
            v-model:checked="form.instalarNpm"
            data-casilla="npm"
            >{{ t.opciones.npm }}</NCheckbox
          >
          <p class="ayuda">{{ t.opciones.sinScripts }}</p>
        </div>

        <NCheckbox v-model:checked="form.confirmado" data-casilla="confirmar">{{
          t.opciones.confirmar
        }}</NCheckbox>
      </template>

      <!-- Importando -->
      <template v-else-if="paso === 'importando'">
        <p class="texto fila" aria-live="polite">
          <NSpin :size="16" /> {{ fase ? t.progreso.fases[fase] : t.progreso.titulo }}
        </p>
        <p v-if="linea" class="ruta">{{ linea }}</p>
        <p class="ayuda">{{ t.progreso.noCierre }}</p>
      </template>

      <!-- 6 · Resumen -->
      <template v-else-if="paso === 'fin' && resultado">
        <NAlert
          :type="balance === 'listo' ? 'success' : balance === 'parcial' ? 'warning' : 'error'"
          data-balance
        >
          {{
            balance === 'listo'
              ? t.resumen.listo(resultado.dominio)
              : balance === 'parcial'
                ? t.resumen.parcial
                : t.resumen.sinSitio
          }}
        </NAlert>
        <section class="grupo">
          <h4 class="titulo">{{ t.resumen.hecho }}</h4>
          <ul class="lista pasos-hechos">
            <li v-for="p in resultado.pasos" :key="p.paso" :data-paso-resultado="p.paso">
              <span>{{ t.resumen.pasos[p.paso] }}</span>
              <NTag size="small" :type="tipoEstado(p.estado)" :bordered="false">{{
                t.resumen.estados[p.estado]
              }}</NTag>
              <small v-if="p.motivo" class="ayuda">{{ t.resumen.motivos[p.motivo] }}</small>
              <small v-if="p.detalle" class="ayuda">{{ p.detalle }}</small>
            </li>
          </ul>
          <p v-if="resultado.carpeta" class="ayuda">{{ t.resumen.carpeta(resultado.carpeta) }}</p>
          <p v-if="resultado.copiaEnv" class="ayuda">
            {{ t.resumen.copiaEnv(resultado.copiaEnv) }}
          </p>
          <NAlert v-if="resultado.marcaOrigen?.sinMarcar" type="warning" data-aviso-origen>
            {{ rellenar(textos.p11a.origen.sinMarca, { n: resultado.marcaOrigen.sinMarcar }) }}
          </NAlert>
        </section>
        <section class="grupo">
          <h4 class="titulo">{{ t.resumen.falta }}</h4>
          <p v-if="resultado.pendientes.length === 0" class="ayuda">
            {{ t.resumen.nadaPendiente }}
          </p>
          <ul v-else class="lista" data-pendientes>
            <li v-for="p in resultado.pendientes" :key="p.codigo">{{ textoPendiente(p) }}</li>
          </ul>
        </section>
      </template>
    </div>

    <template #footer>
      <div class="pie">
        <template v-if="paso === 'archivo'">
          <NButton ghost @click="cerrar">{{ textos.acciones.cancelar }}</NButton>
          <NButton
            type="primary"
            :disabled="!vista || cargando"
            :title="!vista || cargando ? t.archivo.ninguno : undefined"
            data-siguiente
            @click="paso = 'archivos'"
            >{{ t.siguiente }}</NButton
          >
        </template>
        <template v-else-if="paso === 'archivos'">
          <NButton type="info" ghost @click="paso = 'archivo'">{{ t.atras }}</NButton>
          <NButton
            type="primary"
            :disabled="bloqueoPasoArchivos !== null"
            :title="motivoArchivos"
            data-siguiente
            @click="paso = 'dominio'"
            >{{ t.siguiente }}</NButton
          >
        </template>
        <template v-else-if="paso === 'dominio'">
          <NButton type="info" ghost @click="paso = 'archivos'">{{ t.atras }}</NButton>
          <NButton
            type="primary"
            :disabled="bloqueoPasoDominio !== null"
            :title="motivoDominio"
            data-siguiente
            @click="paso = 'requisitos'"
            >{{ t.siguiente }}</NButton
          >
        </template>
        <template v-else-if="paso === 'requisitos'">
          <NButton
            ghost
            :disabled="requisitos.instalando.value"
            :title="requisitos.instalando.value ? t.progreso.noCierre : undefined"
            @click="paso = 'dominio'"
            >{{ t.atras }}</NButton
          >
          <NButton
            type="primary"
            :disabled="requisitos.instalando.value"
            :title="requisitos.instalando.value ? t.progreso.noCierre : undefined"
            data-siguiente
            @click="paso = 'opciones'"
            >{{ t.siguiente }}</NButton
          >
        </template>
        <template v-else-if="paso === 'opciones'">
          <NButton type="info" ghost @click="paso = 'requisitos'">{{ t.atras }}</NButton>
          <NButton
            type="primary"
            :disabled="bloqueoPasoOpciones !== null"
            :title="motivoOpciones"
            data-importar
            @click="importar"
            >{{ t.opciones.importarBoton }}</NButton
          >
        </template>
        <template v-else-if="paso === 'fin'">
          <NButton
            v-if="resultado?.sitioId"
            type="primary"
            ghost
            data-abrir-sitio
            @click="abrirSitio"
            >{{ t.resumen.abrir }}</NButton
          >
          <NButton ghost @click="cerrar">{{ textos.acciones.cerrar }}</NButton>
        </template>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
.texto {
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-md);
}
.grupo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
}
.fila {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.ruta {
  margin: 0;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  word-break: break-all;
}
.ayuda {
  margin: 0;
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
  line-height: var(--wc-interlineado);
}
.ayuda.mal {
  color: var(--texto-error);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
}
.opcion {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.sangria {
  padding-left: var(--wc-esp-6);
}
.lista {
  margin: 0;
  padding-left: var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.pasos-hechos {
  list-style: none;
  padding-left: 0;
}
.pasos-hechos li {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>

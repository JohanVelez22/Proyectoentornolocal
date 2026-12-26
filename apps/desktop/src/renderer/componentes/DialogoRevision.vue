<script setup lang="ts">
import {
  AlertCircle,
  BulbOutline,
  ChatbubbleEllipsesOutline,
  CheckmarkCircle,
  Construct,
  MedkitOutline,
  CopyOutline,
  DocumentText,
  OpenOutline,
  Search,
  Sparkles,
  StopCircleOutline,
  TrashOutline,
  Warning,
  WarningOutline,
} from '@vicons/ionicons5';
import { PAGINAS_REVISION } from '@pel/core';
import {
  NAlert,
  NButton,
  NCheckbox,
  NIcon,
  NModal,
  NProgress,
  NRadioButton,
  NRadioGroup,
  NSpin,
  useDialog,
} from 'naive-ui';
import { computed, h as crear, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { routerKey } from 'vue-router';
import type {
  ArregloPropuesto,
  HallazgoRevision,
  ProgresoRevision,
  ResultadoRevision,
  Sitio,
} from '../../shared/api';
import { api } from '../api';
import { solucionarConIa } from '../composables/solucionar';
import { useAccion } from '../composables/useAccion';
import { localeIntl, textos } from '../i18n';
import { useLobo } from '../stores/lobo';
import { prepararPregunta } from '../utilidades/ayudaError';
import { irADoctor } from '../utilidades/irADoctor';
import { crearPlantillaReutilizable } from '../utilidades/reutilizarPlantilla';
import {
  ayudaHallazgo,
  informeTexto,
  preguntaConTodo,
  textoCaso,
  tituloHallazgo,
} from '../utilidades/revision';
import AperturaSitio from './AperturaSitio.vue';
import BotonIcono from './BotonIcono.vue';
import SolucionesAplicadas from './SolucionesAplicadas.vue';

/**
 * «Revisar mi proyecto»: lo recorre como un visitante y dice, en palabras sencillas, qué falla,
 * dónde y cómo se arregla. Cerrar el diálogo no detiene la revisión: al volver sigue aquí.
 */
const props = defineProps<{ sitio: Sitio | null; embebido?: boolean }>();
const emit = defineEmits<{ cerrar: []; verRegistros: [sitio: Sitio] }>();

// El contenido se escribe una vez y se usa suelto (en un NModal) o embebido en el paraguas.
const [DefCuerpo, UsaCuerpo] = crearPlantillaReutilizable();

const t = textos.r19.revision;
const ts = textos.r27.solucionar;
const { ejecutar, ocupado } = useAccion();
const router = inject(routerKey, null);
const lobo = useLobo();
const dialogo = useDialog();

/** Casos que se ven sin desplegar. */
const CASOS_VISTOS = 3;

const maxPaginas = ref<number>(PAGINAS_REVISION[1]);
const externos = ref(false);
const conSesion = ref(false);
const capturas = ref(false);
const progreso = ref<ProgresoRevision | null>(null);
const resultado = ref<ResultadoRevision | null>(null);
const arreglos = ref<ArregloPropuesto[]>([]);
const arreglando = ref(false);
/** Cómo terminó el último arreglo (la copia que se guardó, o por qué se detuvo). */
const parte = ref<{ ok: boolean; mensaje: string; copia: string } | null>(null);
const desplegados = ref(new Set<string>());
const verPaginas = ref(false);

const corriendo = computed(() => progreso.value !== null);
const avance = computed(() => {
  const p = progreso.value;
  return p && p.total > 0 ? Math.min(100, Math.round((p.hechas / p.total) * 100)) : 0;
});
const fecha = computed(() =>
  resultado.value
    ? new Date(resultado.value.inicio).toLocaleString(localeIntl.value, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '',
);
const niveles = computed(() =>
  (['grave', 'aviso', 'sugerencia'] as const)
    .map((nivel) => ({
      nivel,
      hallazgos: (resultado.value?.hallazgos ?? []).filter((h) => h.nivel === nivel),
    }))
    .filter((n) => n.hallazgos.length > 0),
);
const ICONO = { grave: AlertCircle, aviso: Warning, sugerencia: BulbOutline } as const;

async function cargar(): Promise<void> {
  const id = props.sitio?.id;
  progreso.value = null;
  resultado.value = null;
  arreglos.value = [];
  parte.value = null;
  desplegados.value = new Set();
  verPaginas.value = false;
  if (!id) return;
  const e = await ejecutar('cargar', () => api().revision.estado(id));
  if (!e || props.sitio?.id !== id) return;
  // Un avance que llegó mientras tanto es más nuevo que lo leído.
  progreso.value ??= e.enCurso;
  resultado.value = e.ultimo;
  arreglos.value = e.arreglos;
}
/** Tras revisar: qué se puede arreglar de lo nuevo. */
async function cargarArreglos(): Promise<void> {
  const id = props.sitio?.id;
  if (!id) return;
  const e = await ejecutar('arreglos', () => api().revision.estado(id));
  if (e && props.sitio?.id === id) arreglos.value = e.arreglos;
}
watch(() => props.sitio?.id, cargar, { immediate: true });

let baja: (() => void) | null = null;
onMounted(() => {
  baja = api().on('revision:evento', (e) => {
    if (e.sitioId !== props.sitio?.id) return;
    if (e.tipo === 'progreso') progreso.value = e.progreso;
    else {
      progreso.value = null;
      resultado.value = e.resultado;
      if (e.resultado.estado !== 'cancelada') void cargarArreglos();
    }
  });
});
onBeforeUnmount(() => baja?.());

async function revisar(): Promise<void> {
  const s = props.sitio;
  if (!s || corriendo.value) return;
  progreso.value = {
    fase: conSesion.value ? 'sesion' : 'paginas',
    hechas: 0,
    total: 1,
    actual: '/',
  };
  desplegados.value = new Set();
  arreglos.value = [];
  const r = await ejecutar('revisar', async () => {
    // Con «Encender al abrir», lo que el proyecto necesita se enciende como al abrirlo.
    await api()
      .sitios.alAbrir(s.id)
      .catch(() => null);
    return api().revision.iniciar(
      s.id,
      {
        maxPaginas: maxPaginas.value,
        externos: externos.value,
        conSesion: conSesion.value,
        capturas: capturas.value,
      },
      t.ventanaSesion,
    );
  });
  if (props.sitio?.id !== s.id) return;
  progreso.value = null;
  if (r) resultado.value = r;
}
function detener(): void {
  const id = props.sitio?.id;
  if (id) void ejecutar('detener', () => api().revision.cancelar(id));
}
function continuar(): void {
  void ejecutar('continuar', () => api().revision.continuar());
}

function alternar(tipo: string): void {
  const s = new Set(desplegados.value);
  if (!s.delete(tipo)) s.add(tipo);
  desplegados.value = s;
}
const casosDe = (h: HallazgoRevision): HallazgoRevision['casos'] =>
  desplegados.value.has(h.tipo) ? h.casos : h.casos.slice(0, CASOS_VISTOS);

function abrir(pagina: string): void {
  const base = resultado.value?.url;
  if (!base) return;
  void ejecutar('abrir', () => api().sistema.abrirUrl(new URL(pagina, base).href));
}
function pedirAyuda(h: HallazgoRevision): void {
  lobo.borrador = prepararPregunta(textos.p11a.ayuda.pregunta, {
    herramienta: `${t.menu} · ${props.sitio?.dominio ?? ''}`,
    error: `${tituloHallazgo(h.tipo)}. ${h.casos.slice(0, CASOS_VISTOS).map(textoCaso).join('; ')}`,
  }).texto;
}
function copiar(): void {
  const r = resultado.value;
  if (!r) return;
  void ejecutar('copiar', () => api().sistema.copiar(informeTexto(r, fecha.value)), {
    exito: t.copiado,
  });
}
async function borrarCapturas(): Promise<void> {
  const id = props.sitio?.id;
  if (!id) return;
  await ejecutar('borrar-capturas', () => api().revision.borrarCapturas(id), {
    exito: t.capturasBorradas,
  });
  if (resultado.value) resultado.value = { ...resultado.value, capturas: [] };
}

const arreglosDe = (h: HallazgoRevision): ArregloPropuesto[] =>
  arreglos.value.filter((a) => a.tipos.includes(h.tipo));

/** Enseña lo que se va a ejecutar y, solo con el sí, lo hace y revisa otra vez. */
function pedirArreglo(lista: ArregloPropuesto[]): void {
  const s = props.sitio;
  if (!s || !lista.length) return;
  dialogo.warning({
    title: t.confirmar(s.nombre || s.dominio),
    content: () =>
      crear('div', { class: 'revision-arreglos' }, [
        crear('p', t.seHara),
        crear(
          'ul',
          lista.map((a) =>
            crear('li', { key: a.arreglo }, [
              crear('strong', t.arreglo[a.arreglo]),
              ...a.comandos.map((c) => crear('code', c.replace(/^\[[\w-]+\] /, ''))),
            ]),
          ),
        ),
        ...(lista.some((a) => a.copia) ? [crear('p', t.conCopia)] : []),
      ]),
    positiveText: t.arreglar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: () => void arreglar(s.id, lista),
  });
}
async function arreglar(id: string, lista: ArregloPropuesto[]): Promise<void> {
  arreglando.value = true;
  parte.value = null;
  const r = await ejecutar('arreglar', () =>
    api().revision.arreglar(
      id,
      lista.map((a) => a.arreglo),
      true,
    ),
  );
  arreglando.value = false;
  if (!r || props.sitio?.id !== id) return;
  parte.value = { ok: r.ok, mensaje: r.mensaje ?? '', copia: r.copia ?? '' };
  // Lo que se llegó a arreglar se comprueba siempre mirándolo otra vez.
  if (r.hechos.length) await revisar();
}
function preguntarTodo(): void {
  const r = resultado.value;
  const s = props.sitio;
  if (r && s) lobo.borrador = preguntaConTodo(r, s.nombre || s.dominio);
}
/**
 * Lo que está en el código del proyecto se lleva a «Editar con IA» con los hallazgos ya escritos
 * (todos, o uno solo): allí se ve cada cambio antes de guardarlo.
 */
function corregirConIa(solo?: HallazgoRevision): void {
  const s = props.sitio;
  if (!resultado.value || !s) return;
  const r = solo ? { ...resultado.value, hallazgos: [solo] } : resultado.value;
  const nombre = s.nombre || s.dominio;
  // Un encargo («corrija»), no la pregunta de Zen-Pas: con una pregunta la IA solo daría consejos.
  const deCodigo = r.hallazgos.filter((h) => !DEL_ENTORNO.includes(h.tipo));
  // Uno solo va con todos sus casos y su explicación; varios, resumidos.
  const texto = solo
    ? [
        ts.encargo(nombre),
        `${tituloHallazgo(solo.tipo)}: ${ayudaHallazgo(solo.tipo)}`,
        ...solo.casos.slice(0, 12).map((c) => `- ${textoCaso(c)}`),
      ].join('\n')
    : preguntaConTodo({ ...r, hallazgos: deCodigo }, nombre, ts.encargo(nombre));
  emit('cerrar');
  solucionarConIa(router, {
    sitioId: s.id,
    texto,
    origen: {
      seccion: 'funcionamiento',
      clave: deCodigo.map((h) => h.tipo).join(','),
      titulo: deCodigo.map((h) => tituloHallazgo(h.tipo)).join(' · '),
    },
  });
}
/** No se corrigen en el código: son del entorno (servicios, certificado). */
const DEL_ENTORNO: readonly HallazgoRevision['tipo'][] = ['no_abre', 'certificado'];
/** Aquí la causa puede estar en el entorno: el Doctor lo comprueba y lo repara. */
const PARA_DOCTOR: readonly HallazgoRevision['tipo'][] = [
  'no_abre',
  'error_servidor',
  'error_visible',
  'certificado',
  'archivo_expuesto',
  'pagina_vacia',
  'contenido_mixto',
];
const hayDeCodigo = computed(() =>
  (resultado.value?.hallazgos ?? []).some((h) => !DEL_ENTORNO.includes(h.tipo)),
);
function verRegistros(): void {
  const s = props.sitio;
  if (!s) return;
  emit('cerrar');
  emit('verRegistros', s);
}
function buscarCausa(): void {
  emit('cerrar');
  irADoctor();
}
function instalarCertificado(): void {
  void ejecutar('certificado', () => api().https.instalarCA());
}
</script>

<template>
  <DefCuerpo>
    <div v-if="sitio" class="revision">
      <p class="intro">{{ t.intro }} {{ t.limite }}</p>

      <NAlert v-if="parte" :type="parte.ok ? 'success' : 'error'" data-testid="revision-parte">
        {{ parte.ok ? (corriendo ? t.hecho : t.aplicado) : t.sinArreglar }}
        <span v-if="parte.mensaje" class="parte">{{ parte.mensaje }}</span>
        <span v-if="parte.copia" class="parte">{{ t.copiaEn(parte.copia) }}</span>
      </NAlert>

      <p v-if="arreglando" class="arreglando" role="status" data-testid="revision-arreglando">
        <NSpin :size="14" /> {{ t.arreglando }}
      </p>
      <div v-else-if="!corriendo" class="opciones">
        <div class="opcion">
          <span id="revision-paginas" class="rotulo">{{ t.paginas }}</span>
          <NRadioGroup v-model:value="maxPaginas" size="small" aria-labelledby="revision-paginas">
            <NRadioButton v-for="n in PAGINAS_REVISION" :key="n" :value="n">{{
              t.hasta(n)
            }}</NRadioButton>
          </NRadioGroup>
        </div>
        <div class="casilla">
          <NCheckbox v-model:checked="conSesion" data-testid="revision-sesion">{{
            t.sesion
          }}</NCheckbox>
          <small>{{ t.sesionAyuda }}</small>
        </div>
        <div class="casilla">
          <NCheckbox v-model:checked="externos">{{ t.externos }}</NCheckbox>
          <small>{{ t.externosAyuda }}</small>
        </div>
        <div class="casilla">
          <NCheckbox v-model:checked="capturas" data-testid="revision-capturas">{{
            t.capturas
          }}</NCheckbox>
          <small>{{ t.capturasAyuda }}</small>
        </div>
        <NAlert v-if="sitio.datosReales" type="warning">{{ t.reales }}</NAlert>
        <div class="acciones">
          <NButton type="primary" data-testid="revision-empezar" @click="revisar">
            <template #icon
              ><NIcon><Search /></NIcon
            ></template>
            {{ resultado ? t.otraVez : t.empezar }}
          </NButton>
          <NButton
            v-if="arreglos.length"
            type="warning"
            ghost
            data-testid="revision-arreglar-todo"
            @click="pedirArreglo(arreglos)"
          >
            <template #icon
              ><NIcon><Construct /></NIcon
            ></template>
            {{ t.arreglarTodo(arreglos.length) }}
          </NButton>
          <NButton v-if="resultado" type="info" ghost data-testid="revision-copiar" @click="copiar">
            <template #icon
              ><NIcon><CopyOutline /></NIcon
            ></template>
            {{ t.copiar }}
          </NButton>
          <NButton
            v-if="resultado?.hallazgos.length"
            type="primary"
            ghost
            data-testid="revision-preguntar-todo"
            @click="preguntarTodo"
          >
            <template #icon
              ><NIcon><ChatbubbleEllipsesOutline /></NIcon
            ></template>
            {{ t.preguntarTodo }}
          </NButton>
          <NButton
            v-if="hayDeCodigo"
            type="success"
            ghost
            :title="ts.queHara"
            data-testid="revision-editar-ia"
            @click="corregirConIa()"
          >
            <template #icon
              ><NIcon><Sparkles /></NIcon
            ></template>
            {{ textos.r21.revisionArreglo.conIa }}
          </NButton>
          <NButton
            v-if="resultado?.hallazgos.length"
            type="info"
            ghost
            data-testid="revision-doctor"
            @click="buscarCausa"
          >
            <template #icon
              ><NIcon><MedkitOutline /></NIcon
            ></template>
            {{ textos.r21.certificadosVista.revisar }}
          </NButton>
        </div>
      </div>

      <div v-else class="marcha" role="status" data-testid="revision-marcha">
        <template v-if="progreso?.fase === 'sesion'">
          <span>{{ t.esperandoSesion }}</span>
        </template>
        <template v-else>
          <span class="mirando">{{
            progreso?.fase === 'enlaces' ? t.comprobando : t.mirando(progreso?.actual ?? '/')
          }}</span>
          <NProgress type="line" :percentage="avance" :show-indicator="false" processing />
        </template>
        <div class="acciones">
          <NButton
            v-if="progreso?.fase === 'sesion'"
            type="primary"
            data-testid="revision-continuar"
            @click="continuar"
            >{{ t.continuar }}</NButton
          >
          <NButton
            type="error"
            ghost
            :loading="ocupado('detener')"
            data-testid="revision-detener"
            @click="detener"
          >
            <template #icon
              ><NIcon><StopCircleOutline /></NIcon
            ></template>
            {{ t.detener }}
          </NButton>
        </div>
      </div>

      <div
        v-if="resultado && !corriendo && !arreglando"
        class="resultado"
        data-testid="revision-resultado"
      >
        <p class="datos">
          <span>{{ t.ultima(fecha) }}</span>
          <span>{{ t.vistas(resultado.paginas.length) }}</span>
          <span v-if="resultado.resueltos" class="ok">{{ t.resueltos(resultado.resueltos) }}</span>
        </p>
        <div
          v-if="resultado.capturas && resultado.capturas.length"
          class="evidencia"
          data-testid="revision-evidencia"
        >
          <span>{{ t.evidenciaTitulo }}: {{ resultado.capturas.length }}</span>
          <NButton
            size="tiny"
            type="error"
            quaternary
            :loading="ocupado('borrar-capturas')"
            data-testid="revision-borrar-capturas"
            @click="borrarCapturas"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
            {{ t.borrarCapturas }}
          </NButton>
        </div>
        <NAlert v-if="resultado.estado === 'cancelada'" type="info">{{ t.cancelada }}</NAlert>
        <!-- La portada no contestó: qué lo impide y el arreglo de un clic. -->
        <AperturaSitio
          v-if="resultado.estado === 'no_abre'"
          :sitio-id="sitio.id"
          @ir="emit('cerrar')"
        />
        <p
          v-else-if="!resultado.hallazgos.length && resultado.estado === 'lista'"
          class="bien"
          data-testid="revision-bien"
        >
          <NIcon :size="20" aria-hidden="true"><CheckmarkCircle /></NIcon>
          {{ t.bien }}
        </p>

        <p v-if="resultado.hallazgos.length" class="intro" data-testid="revision-guia">
          {{ textos.r21.revisionArreglo.guia }}
        </p>
        <section v-for="n in niveles" :key="n.nivel" class="nivel" :class="n.nivel">
          <h3>
            <NIcon :size="16" aria-hidden="true"><component :is="ICONO[n.nivel]" /></NIcon>
            {{ t.nivel[n.nivel] }}
          </h3>
          <article v-for="h in n.hallazgos" :key="h.tipo" class="hallazgo" :data-hallazgo="h.tipo">
            <header>
              <strong>{{ tituloHallazgo(h.tipo) }}</strong>
              <span class="cuenta">{{ h.total }}</span>
            </header>
            <p class="ayuda">{{ ayudaHallazgo(h.tipo) }}</p>
            <ul>
              <li v-for="(c, i) in casosDe(h)" :key="i">
                <span class="caso">
                  <code>{{ c.pagina }}</code>
                  <span v-if="c.detalle" class="detalle">{{ c.detalle }}</span>
                </span>
                <BotonIcono :icono="OpenOutline" :etiqueta="t.abrir" @click="abrir(c.pagina)" />
              </li>
            </ul>
            <div class="acciones">
              <NButton
                v-if="h.total > CASOS_VISTOS && !desplegados.has(h.tipo)"
                type="info"
                size="small"
                ghost
                @click="alternar(h.tipo)"
                >{{ t.mas(h.total - CASOS_VISTOS) }}</NButton
              >
              <span v-else-if="h.total > h.casos.length" class="tenue">{{
                t.mas(h.total - h.casos.length)
              }}</span>
              <NButton
                v-for="a in arreglosDe(h)"
                :key="a.arreglo"
                size="small"
                type="warning"
                ghost
                :data-arreglo="a.arreglo"
                @click="pedirArreglo([a])"
              >
                <template #icon
                  ><NIcon><Construct /></NIcon
                ></template>
                {{ t.arreglo[a.arreglo] }}
              </NButton>
              <NButton
                v-if="h.tipo === 'error_servidor' || h.tipo === 'error_visible'"
                size="small"
                type="info"
                ghost
                @click="verRegistros"
              >
                <template #icon
                  ><NIcon><DocumentText /></NIcon
                ></template>
                {{ textos.proyectos.tarjeta.verRegistros }}
              </NButton>
              <NButton
                v-if="h.tipo === 'certificado'"
                size="small"
                type="success"
                ghost
                :loading="ocupado('certificado')"
                @click="instalarCertificado"
                >{{ textos.primerosPasos.https.instalar }}</NButton
              >
              <NButton
                v-else-if="!DEL_ENTORNO.includes(h.tipo)"
                size="small"
                type="success"
                ghost
                :title="ts.queHara"
                data-corregir-ia
                @click="corregirConIa(h)"
              >
                <template #icon
                  ><NIcon><Sparkles /></NIcon
                ></template>
                {{ ts.solucionar }}
              </NButton>
              <NButton
                v-if="PARA_DOCTOR.includes(h.tipo)"
                type="info"
                size="small"
                ghost
                data-doctor
                @click="buscarCausa"
              >
                <template #icon
                  ><NIcon><MedkitOutline /></NIcon
                ></template>
                {{ textos.r21.certificadosVista.revisar }}
              </NButton>
              <NButton
                type="primary"
                size="small"
                ghost
                data-testid="revision-ayuda"
                @click="pedirAyuda(h)"
              >
                <template #icon
                  ><NIcon><ChatbubbleEllipsesOutline /></NIcon
                ></template>
                {{ textos.p11a.ayuda.pedir }}
              </NButton>
            </div>
          </article>
        </section>

        <div class="notas">
          <span v-if="resultado.pidenSesion">{{ t.pidenSesion(resultado.pidenSesion) }}</span>
          <span v-if="resultado.pendientes">{{ t.pendientes(resultado.pendientes) }}</span>
          <span v-if="resultado.totalOmitidos" :title="resultado.omitidos.join('\n')">{{
            t.omitidos(resultado.totalOmitidos)
          }}</span>
        </div>

        <template v-if="resultado.paginas.length">
          <NButton
            size="small"
            type="info"
            ghost
            class="ver-paginas"
            :aria-expanded="verPaginas"
            @click="verPaginas = !verPaginas"
            >{{ t.verPaginas }}</NButton
          >
          <ul v-if="verPaginas" class="paginas">
            <li v-for="p in resultado.paginas" :key="p.ruta">
              <span class="caso">
                <code>{{ p.ruta }}</code>
                <span class="detalle">{{ p.titulo }}</span>
              </span>
              <span class="medida">{{
                p.ms === null
                  ? ''
                  : `${(p.ms / 1000).toLocaleString(localeIntl, { maximumFractionDigits: 1 })} s`
              }}</span>
              <span class="medida" :class="p.problemas ? 'mal' : 'ok'"
                ><template v-if="p.problemas"
                  ><NIcon class="wc-icono-texto" aria-hidden="true"><WarningOutline /></NIcon>
                  {{ p.problemas }}</template
                ><template v-else>{{ t.sinProblemas }}</template></span
              >
            </li>
          </ul>
        </template>
      </div>
      <SolucionesAplicadas
        v-if="!corriendo && !arreglando"
        :sitio-id="sitio.id"
        seccion="funcionamiento"
        :vigentes="(resultado?.hallazgos ?? []).map((h) => h.tipo)"
        :revisado="resultado?.estado === 'lista' ? resultado.inicio : null"
        @cerrar="emit('cerrar')"
      />
    </div>
  </DefCuerpo>
  <NModal
    v-if="!embebido"
    :show="sitio !== null"
    preset="card"
    :title="sitio ? t.titulo(sitio.nombre || sitio.dominio) : ''"
    :style="{ width: '780px', maxWidth: '94vw' }"
    :content-style="{ maxHeight: '72vh', overflow: 'auto' }"
    @update:show="(v: boolean) => !v && emit('cerrar')"
  >
    <UsaCuerpo />
  </NModal>
  <UsaCuerpo v-else />
</template>

<style scoped>
.revision,
.opciones,
.marcha,
.resultado,
.nivel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.revision {
  gap: var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
}
p,
ul {
  margin: 0;
  padding: 0;
}
.intro,
.datos,
.notas,
.casilla small,
.detalle,
.tenue,
.medida {
  color: var(--wc-texto-secundario);
}
.intro {
  line-height: 1.5;
}
.opcion {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.rotulo {
  font-weight: 500;
}
.casilla {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.casilla small {
  padding-left: var(--wc-esp-6);
  line-height: 1.4;
}
.acciones {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.arreglando {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.parte {
  display: block;
  overflow-wrap: anywhere;
}
.mirando {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.resultado {
  gap: var(--wc-esp-4);
  padding-top: var(--wc-esp-4);
  border-top: 1px solid var(--wc-borde-suave);
}
.datos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-4);
}
.evidencia {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.bien {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-weight: 500;
  color: var(--texto-ok);
}
.ok {
  color: var(--texto-ok);
}
.mal {
  color: var(--texto-aviso);
}
.nivel h3 {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.nivel.grave h3 {
  color: var(--texto-error);
}
.nivel.aviso h3 {
  color: var(--texto-aviso);
}
.nivel.sugerencia h3 {
  color: var(--wc-texto-secundario);
}
.hallazgo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.hallazgo header {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.cuenta {
  min-width: var(--wc-esp-6);
  padding: 0 var(--wc-esp-2);
  border-radius: 999px;
  background: rgba(var(--wc-tinte-rgb), 0.12);
  font-size: var(--wc-texto-xs);
  text-align: center;
}
.ayuda {
  line-height: 1.5;
}
ul {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  list-style: none;
}
li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: 28px;
}
.caso {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 var(--wc-esp-2);
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
code {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.detalle,
.medida {
  font-size: var(--wc-texto-xs);
}
.medida {
  flex: none;
  white-space: nowrap;
}
.medida.ok {
  color: var(--texto-ok);
}
.medida.mal {
  color: var(--texto-aviso);
}
.notas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  line-height: 1.4;
}
.ver-paginas {
  align-self: flex-start;
}
</style>

<!-- El contenido de la confirmación vive en el diálogo de Naive, fuera de este componente. -->
<style>
.revision-arreglos p,
.revision-arreglos ul {
  margin: 0 0 var(--wc-esp-3);
  padding: 0;
  list-style: none;
}
.revision-arreglos li {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin-bottom: var(--wc-esp-2);
}
.revision-arreglos code {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
</style>

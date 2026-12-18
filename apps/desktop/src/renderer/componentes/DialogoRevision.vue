<script setup lang="ts">
import {
  AlertCircle,
  BulbOutline,
  ChatbubbleEllipsesOutline,
  CheckmarkCircle,
  CopyOutline,
  DocumentText,
  OpenOutline,
  Search,
  StopCircleOutline,
  Warning,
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
} from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type {
  HallazgoRevision,
  ProgresoRevision,
  ResultadoRevision,
  Sitio,
} from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { localeIntl, textos } from '../i18n';
import { useLobo } from '../stores/lobo';
import { prepararPregunta } from '../utilidades/ayudaError';
import { irADoctor } from '../utilidades/irADoctor';
import { ayudaHallazgo, informeTexto, textoCaso, tituloHallazgo } from '../utilidades/revision';
import AperturaSitio from './AperturaSitio.vue';
import BotonIcono from './BotonIcono.vue';

/**
 * «Revisar mi proyecto»: lo recorre como un visitante y dice, en palabras sencillas, qué falla,
 * dónde y cómo se arregla. Cerrar el diálogo no detiene la revisión: al volver sigue aquí.
 */
const props = defineProps<{ sitio: Sitio | null }>();
const emit = defineEmits<{ cerrar: []; verRegistros: [sitio: Sitio] }>();

const t = textos.r19.revision;
const { ejecutar, ocupado } = useAccion();
const lobo = useLobo();

/** Casos que se ven sin desplegar. */
const CASOS_VISTOS = 3;

const maxPaginas = ref<number>(PAGINAS_REVISION[1]);
const externos = ref(false);
const conSesion = ref(false);
const progreso = ref<ProgresoRevision | null>(null);
const resultado = ref<ResultadoRevision | null>(null);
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
  desplegados.value = new Set();
  verPaginas.value = false;
  if (!id) return;
  const e = await ejecutar('cargar', () => api().revision.estado(id));
  if (!e || props.sitio?.id !== id) return;
  // Un avance que llegó mientras tanto es más nuevo que lo leído.
  progreso.value ??= e.enCurso;
  resultado.value = e.ultimo;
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
  const r = await ejecutar('revisar', async () => {
    // Con «Encender al abrir», lo que el proyecto necesita se enciende como al abrirlo.
    await api()
      .sitios.alAbrir(s.id)
      .catch(() => null);
    return api().revision.iniciar(
      s.id,
      { maxPaginas: maxPaginas.value, externos: externos.value, conSesion: conSesion.value },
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
  <NModal
    :show="sitio !== null"
    preset="card"
    :title="sitio ? t.titulo(sitio.nombre || sitio.dominio) : ''"
    :style="{ width: '780px', maxWidth: '94vw' }"
    :content-style="{ maxHeight: '72vh', overflow: 'auto' }"
    @update:show="(v: boolean) => !v && emit('cerrar')"
  >
    <div v-if="sitio" class="revision">
      <p class="intro">{{ t.intro }} {{ t.limite }}</p>

      <div v-if="!corriendo" class="opciones">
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
        <NAlert v-if="sitio.datosReales" type="warning">{{ t.reales }}</NAlert>
        <div class="acciones">
          <NButton type="primary" data-testid="revision-empezar" @click="revisar">
            <template #icon
              ><NIcon><Search /></NIcon
            ></template>
            {{ resultado ? t.otraVez : t.empezar }}
          </NButton>
          <NButton v-if="resultado" type="info" ghost data-testid="revision-copiar" @click="copiar">
            <template #icon
              ><NIcon><CopyOutline /></NIcon
            ></template>
            {{ t.copiar }}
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

      <div v-if="resultado && !corriendo" class="resultado" data-testid="revision-resultado">
        <p class="datos">
          <span>{{ t.ultima(fecha) }}</span>
          <span>{{ t.vistas(resultado.paginas.length) }}</span>
          <span v-if="resultado.resueltos" class="ok">{{ t.resueltos(resultado.resueltos) }}</span>
        </p>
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
                size="small"
                ghost
                @click="alternar(h.tipo)"
                >{{ t.mas(h.total - CASOS_VISTOS) }}</NButton
              >
              <span v-else-if="h.total > h.casos.length" class="tenue">{{
                t.mas(h.total - h.casos.length)
              }}</span>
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
                v-if="h.tipo === 'no_abre'"
                size="small"
                type="primary"
                ghost
                @click="buscarCausa"
                >{{ textos.r19.doctor.buscarCausa }}</NButton
              >
              <NButton
                size="small"
                type="info"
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
              <span class="medida" :class="p.problemas ? 'mal' : 'ok'">{{
                p.problemas ? `${p.problemas} ⚠` : t.sinProblemas
              }}</span>
            </li>
          </ul>
        </template>
      </div>
    </div>
  </NModal>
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

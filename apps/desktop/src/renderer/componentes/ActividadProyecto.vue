<script setup lang="ts">
import {
  AlertCircleOutline,
  BugOutline,
  ChatbubbleEllipsesOutline,
  CloudDownloadOutline,
  CloudUploadOutline,
  CopyOutline,
  GitCommitOutline,
  GitPullRequestOutline,
  ShieldCheckmarkOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon, NSpin, useMessage } from 'naive-ui';
import { computed, onMounted, ref, type Component } from 'vue';
import type { GrafoRepositorio, Sitio } from '../../shared/api';
import { api } from '../api';
import { mensajeDeError } from '../composables/useAccion';
import { solicitudes } from '../composables/solicitudes';
import { formatearFecha, textos } from '../i18n';
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import Segmentos from './Segmentos.vue';

/**
 * Lo que ha pasado en un proyecto en una sola lista: commits, subidas y recibidas, problemas,
 * propuestas y comentarios de GitHub, errores de sus registros y la última revisión. Solo junta lo
 * que el equipo ya sabe; si una fuente falla se dice, y las demás se muestran igual.
 */
const props = defineProps<{ sitio: Sitio; commits: GrafoRepositorio['commits'] }>();
const emit = defineEmits<{ cerrar: [] }>();

type Grupo = 'cambios' | 'github' | 'errores';
interface Suceso {
  id: string;
  grupo: Grupo;
  icono: Component;
  tono: 'ok' | 'info' | 'aviso' | 'error' | 'neutro';
  titulo: string;
  meta: string;
  momento: number;
  abrir?: () => void;
}

const t = textos.r19.gitRepo;
const tn = textos.p11d.git;
const TIPO = { issue: 'tipoIssue', pr: 'tipoPr', comentario: 'tipoComentario' } as const;
const ICONO = {
  issue: AlertCircleOutline,
  pr: GitPullRequestOutline,
  comentario: ChatbubbleEllipsesOutline,
} as const;
/** Sucesos que se pintan: más no se leen, y el informe copia los mismos. */
const MAXIMO = 300;

const message = useMessage();
const cargando = ref(true);
const error = ref<string | null>(null);
const otros = ref<Suceso[]>([]);
const filtro = ref<'todo' | Grupo>('todo');

const milis = (f: string): number => Date.parse(f) || 0;

/** Lo que enseña otra pantalla de Proyectos: se cierra este panel y se abre allí. */
function enProyectos(accion: 'registros' | 'revisar'): void {
  emit('cerrar');
  solicitudes.proyecto = { id: props.sitio.id, accion };
}

async function cargar(): Promise<void> {
  cargando.value = true;
  error.value = null;
  const id = props.sitio.id;
  const [mov, nov, err, rev] = await Promise.allSettled([
    api().git.movimientos(id),
    api().remotos.novedades(id),
    api().errores.lista({ sitioId: id }),
    api().revision.estado(id),
  ]);
  const r: Suceso[] = [];
  if (mov.status === 'fulfilled') {
    for (const [i, m] of mov.value.entries())
      r.push({
        id: `mov:${i}`,
        grupo: 'cambios',
        icono: m.tipo === 'subida' ? CloudUploadOutline : CloudDownloadOutline,
        tono: m.tipo === 'subida' ? 'ok' : 'info',
        titulo: m.tipo === 'subida' ? t.subida(m.rama) : t.recibido(m.rama),
        meta: m.corto,
        momento: milis(m.fecha),
      });
  }
  if (nov.status === 'fulfilled') {
    for (const g of nov.value.github.novedades)
      r.push({
        id: g.id,
        grupo: 'github',
        icono: ICONO[g.tipo],
        tono: g.tipo === 'issue' ? 'aviso' : 'info',
        titulo: g.titulo,
        meta: `${tn[TIPO[g.tipo]]} #${g.numero} · ${g.autor}`,
        momento: milis(g.fecha),
        abrir: () =>
          void api()
            .remotos.abrirNovedad(id, g.id)
            .catch((e: unknown) => (error.value = mensajeDeError(e))),
      });
  }
  if (err.status === 'fulfilled') {
    for (const e of err.value)
      r.push({
        id: e.huella,
        grupo: 'errores',
        icono: BugOutline,
        tono: 'error',
        titulo: e.mensaje,
        meta: `${e.tipo} · ${t.veces(e.veces)}`,
        momento: milis(e.ultima),
        abrir: () => enProyectos('registros'),
      });
  }
  if (rev.status === 'fulfilled' && rev.value.ultimo?.estado === 'lista') {
    const u = rev.value.ultimo;
    const n = u.hallazgos.length;
    r.push({
      id: 'revision',
      grupo: 'errores',
      icono: ShieldCheckmarkOutline,
      tono: n ? 'aviso' : 'ok',
      titulo: n ? t.revisionMal(n) : t.revisionBien,
      meta: textos.r19.revision.vistas(u.paginas.length),
      momento: milis(u.inicio),
      abrir: () => enProyectos('revisar'),
    });
  }
  otros.value = r;
  const mala = [mov, nov, err, rev].find((x) => x.status === 'rejected');
  if (mala?.status === 'rejected') error.value = mensajeDeError(mala.reason);
  cargando.value = false;
}
onMounted(() => void cargar());
defineExpose({ cargar });

const todos = computed<Suceso[]>(() =>
  [
    ...otros.value,
    ...props.commits.map((c): Suceso => ({
      id: c.id,
      grupo: 'cambios',
      icono: GitCommitOutline,
      tono: 'neutro',
      titulo: c.asunto,
      meta: `${c.corto} · ${c.autor}`,
      momento: milis(c.fecha),
    })),
  ].sort((a, b) => b.momento - a.momento),
);
const conteo = (g: Grupo): number => todos.value.filter((s) => s.grupo === g).length;
const opciones = computed(() => [
  { valor: 'todo' as const, etiqueta: t.filtroTodo, conteo: todos.value.length },
  { valor: 'cambios' as const, etiqueta: t.filtroCambios, conteo: conteo('cambios') },
  { valor: 'github' as const, etiqueta: 'GitHub', conteo: conteo('github') },
  { valor: 'errores' as const, etiqueta: t.filtroErrores, conteo: conteo('errores') },
]);
const visibles = computed(() =>
  todos.value.filter((s) => filtro.value === 'todo' || s.grupo === filtro.value).slice(0, MAXIMO),
);
const fecha = (m: number): string =>
  m ? formatearFecha(new Date(m).toISOString(), { dateStyle: 'medium', timeStyle: 'short' }) : '';

/** El mismo contenido que se ve, en Markdown: para un informe o para pegarlo en un correo. */
async function copiar(): Promise<void> {
  const plano = (x: string): string => x.replace(/\s+/g, ' ').trim();
  const texto = [
    `# ${t.actividad} · ${props.sitio.nombre || props.sitio.dominio}`,
    '',
    ...visibles.value.map(
      (s) => `- ${fecha(s.momento)} · ${plano(s.titulo).slice(0, 300)} (${plano(s.meta)})`,
    ),
  ].join('\n');
  try {
    await navigator.clipboard.writeText(texto);
    message.success(textos.acciones.copiado);
  } catch (e) {
    error.value = mensajeDeError(e);
  }
}
</script>

<template>
  <div class="actividad" data-testid="actividad-proyecto">
    <p class="nota">{{ t.actividadAyuda }}</p>
    <div class="barra">
      <Segmentos v-model="filtro" :opciones="opciones" :etiqueta="t.actividad" />
      <NButton v-if="visibles.length" size="small" type="info" ghost @click="copiar">
        <template #icon
          ><NIcon><CopyOutline /></NIcon
        ></template>
        {{ t.copiar }}
      </NButton>
    </div>
    <ErrorConAyuda
      v-if="error"
      :mensaje="error"
      :herramienta="t.actividad"
      closable
      @close="error = null"
    />
    <div v-if="cargando && !visibles.length" class="vacio"><NSpin :size="18" /></div>
    <p v-else-if="!visibles.length" class="vacio">{{ t.sinActividad }}</p>
    <ol v-else class="sucesos">
      <li v-for="s in visibles" :key="`${s.grupo}:${s.id}`">
        <component
          :is="s.abrir ? 'button' : 'div'"
          :type="s.abrir ? 'button' : undefined"
          class="suceso"
          :class="{ pulsable: s.abrir }"
          @click="s.abrir?.()"
        >
          <span class="punto" :class="s.tono"
            ><NIcon><component :is="s.icono" /></NIcon
          ></span>
          <span class="cuerpo">
            <span class="titulo" :title="s.titulo">{{ s.titulo }}</span>
            <span class="meta">{{ s.meta }}</span>
          </span>
          <time class="meta">{{ fecha(s.momento) }}</time>
        </component>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.actividad {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.nota {
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.barra {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.vacio {
  display: flex;
  justify-content: center;
  margin: 0;
  padding: var(--wc-esp-6) 0;
  color: var(--wc-texto-secundario);
}
.sucesos {
  list-style: none;
  margin: 0;
  padding: var(--wc-esp-1);
  max-height: 50vh;
  overflow: auto;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.suceso {
  all: unset;
  box-sizing: border-box;
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-sm, 6px);
  color: var(--wc-texto-principal);
}
.pulsable {
  cursor: pointer;
}
.pulsable:hover {
  background: rgba(var(--acento-rgb), 0.12);
}
.pulsable:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.punto {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(var(--wc-tinte-rgb), 0.08);
  font-size: 16px;
  color: var(--wc-texto-secundario);
}
.punto.ok {
  color: var(--texto-ok);
}
.punto.info {
  color: var(--texto-enlace);
}
.punto.aviso {
  color: var(--texto-aviso);
}
.punto.error {
  color: var(--texto-error);
}
.cuerpo {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.titulo {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-sm);
}
.meta {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
time.meta {
  flex: none;
}
</style>

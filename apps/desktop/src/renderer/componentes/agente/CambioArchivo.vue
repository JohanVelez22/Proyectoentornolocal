<script setup lang="ts">
import {
  ArrowUndo,
  Checkmark,
  ChevronDown,
  ChevronForward,
  Close,
  ChatbubbleEllipsesOutline,
  CodeSlashOutline,
  CreateOutline,
  Sparkles,
} from '@vicons/ionicons5';
import { NButton, NIcon, NSpin, NTag, useMessage } from 'naive-ui';
import { computed, reactive, ref, watch } from 'vue';
import type { CambioAgente, DecisionAgente, SesionPublicaAgente } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { tramosDe, type LineaCambio, type TramoCambio } from '../../utilidades/diffAgente';
import { analizarCambio, describir, type EstadoExplicacion } from '../../utilidades/explicarCambio';
import EditorPropuesta from './EditorPropuesta.vue';

/**
 * Un archivo propuesto: en rojo lo que se quita y en verde lo que se pone, con sus números de línea.
 * Se decide el archivo entero (arriba) o bloque por bloque. Además del color, cada línea lleva su
 * signo: quien no distingue rojo de verde lo ve igual.
 */
const props = defineProps<{
  /** Se puede abrir en el editor de código que lo contiene. */
  abrible?: boolean;
  cambio: CambioAgente;
  ocupado: string | null;
  trabajando: boolean;
  /** Para editarlo a mano; sin sesión (o en borrador) no se edita. */
  sesionId?: string | null;
  /** Lo está proponiendo ahora mismo: solo se mira, todavía no se decide. */
  borrador?: boolean;
  /** El bloque (su número) en el que está la revisión cambio a cambio. */
  activo?: number | null;
  /** Modo aprender: cada bloque lleva su explicación breve. */
  aprender?: boolean;
  /** Hay una IA con la que explicar; sin ella solo queda la explicación básica. */
  iaDisponible?: boolean;
  /** La explicación de la IA de un bloque (lo que se quita y lo que se pone), si ya se pidió. */
  explicacionDe?: (quita: string, pone: string) => EstadoExplicacion | null;
  /** Se pueden dejar comentarios para la IA (hay una conversación a la que mandarlos). */
  comentable?: boolean;
  /** Cuántos comentarios tiene ya cada bloque (por su número). */
  comentariosDe?: (n: number) => number;
  /** Orden de plegar o desplegar todos los archivos («vez» cambia en cada orden). */
  plegarTodo?: { valor: boolean; vez: number } | null;
}>();
const emit = defineEmits<{
  decidir: [decision: DecisionAgente, bloques?: number[]];
  sesion: [s: SesionPublicaAgente];
  explicar: [n: number, quita: string, pone: string];
  comentar: [n: number, quita: string, pone: string];
  abrir: [];
}>();

const t = textos.r19.editarIa;
const tr = textos.p8.revisionIa;
const message = useMessage();
const { ejecutar, ocupado: ocupadoEdicion } = useAccion();
const abiertos = reactive(new Set<string>());
/** Todo rechazado: no queda nada suyo en el proyecto, así que se pliega (se puede deshacer). */
const todoRechazado = computed(
  () => !props.borrador && props.cambio.pendientes === 0 && props.cambio.aceptados === 0,
);
const plegado = ref(todoRechazado.value);
watch(todoRechazado, (v) => (plegado.value = v));
watch(
  () => props.plegarTodo?.vez,
  () => {
    if (props.plegarTodo) plegado.value = props.plegarTodo.valor;
  },
);
// La revisión cambio a cambio llega a un bloque de este archivo: se abre para verlo (al abrir la
// sesión no: lo rechazado sigue plegado).
watch(
  () => props.activo,
  (n) => {
    if (n !== null && n !== undefined) plegado.value = false;
  },
);

/* ───── Editar a mano ───── */
const editando = ref(false);
const textoEdicion = ref('');
const puedeEditar = computed(
  () =>
    !props.borrador &&
    !props.trabajando &&
    !todoRechazado.value &&
    !!props.sesionId &&
    !props.cambio.ajeno &&
    props.cambio.tipo !== 'borra',
);
// Si el agente empieza a trabajar, lo que se estaba editando se cierra (su turno lo pisaría).
watch(
  () => props.trabajando,
  (si) => {
    if (si) editando.value = false;
  },
);
async function abrirEdicion(): Promise<void> {
  const id = props.sesionId;
  if (!id) return;
  const r = await ejecutar('abrir', () => api().agente.contenido(id, props.cambio.ruta));
  if (r === undefined) return;
  textoEdicion.value = r ?? '';
  plegado.value = false;
  editando.value = true;
}
async function guardarEdicion(): Promise<void> {
  const id = props.sesionId;
  if (!id || ocupadoEdicion('guardar')) return;
  const r = await ejecutar('guardar', () =>
    api().agente.editar(id, props.cambio.ruta, textoEdicion.value),
  );
  if (!r) return;
  editando.value = false;
  emit('sesion', r);
  message.success(t.editado);
}

const tramos = computed(() => tramosDe(props.cambio));
const bloques = computed(() => tramos.value.filter((x) => x.tipo === 'bloque'));
const varios = computed(() => bloques.value.length > 1);
const decididos = computed(() => bloques.value.filter((b) => b.estado !== 'pendiente').length);
const cuentas = computed(() => {
  const de = (e: string): number => bloques.value.filter((b) => b.estado === e).length;
  return tr.cuentas(de('pendiente'), de('aceptado'), de('rechazado'));
});
/** Lo que se quita y lo que se pone en cada bloque, tal cual (para explicarlo). */
const textoBloque = computed(() => {
  const m = new Map<number, { quita: string; pone: string }>();
  for (const p of props.cambio.partes)
    if (p.tipo === 'bloque') m.set(p.n, { quita: p.quita, pone: p.pone });
  return m;
});
function basica(n: number): string {
  const b = textoBloque.value.get(n);
  return b ? describir(analizarCambio(b.quita, b.pone, props.cambio.ruta), tr.heur) : '';
}
function explicacion(n: number): EstadoExplicacion | null {
  const b = textoBloque.value.get(n);
  return b && props.explicacionDe ? props.explicacionDe(b.quita, b.pone) : null;
}
function pedirExplicacion(n: number): void {
  const b = textoBloque.value.get(n);
  if (b) emit('explicar', n, b.quita, b.pone);
}
function comentar(n: number): void {
  const b = textoBloque.value.get(n);
  if (b) emit('comentar', n, b.quita, b.pone);
}
const carpeta = computed(() => props.cambio.ruta.replace(/[^/]*$/, ''));
const nombre = computed(() => props.cambio.ruta.slice(carpeta.value.length));
const quieto = computed(() => props.trabajando || props.ocupado !== null);
const cargando = (d: DecisionAgente, b?: number): boolean =>
  props.ocupado === `${props.cambio.ruta}:${d}:${b ?? ''}`;

/**
 * Lo que se ve de un tramo: con su contexto a los lados y lo demás tras un botón. De un bloque
 * aceptado solo queda lo nuevo, y de uno rechazado nada (lo dice una línea, con «Deshacer»).
 */
function visibles(x: TramoCambio): LineaCambio[][] {
  if (x.tipo === 'bloque' && x.estado === 'rechazado') return [];
  if (x.tipo === 'bloque' && x.estado === 'aceptado')
    return [x.lineas.filter((l) => l.clase !== 'quita')];
  if (!x.plegadas || abiertos.has(x.id)) return [x.lineas];
  return [x.lineas.slice(0, x.corte), x.lineas.slice(x.corte + x.plegadas)];
}
const trozos = (l: LineaCambio): [string, string, string] =>
  l.marca
    ? [l.texto.slice(0, l.marca[0]), l.texto.slice(...l.marca), l.texto.slice(l.marca[1])]
    : [l.texto, '', ''];
const signo = { igual: ' ', quita: '−', pone: '+' } as const;
</script>

<template>
  <section
    class="cambio"
    :class="{ descartado: todoRechazado, borrador }"
    :aria-label="cambio.ruta"
    :data-ruta="cambio.ruta"
    data-testid="cambio-archivo"
  >
    <header>
      <button
        type="button"
        class="nombre"
        :aria-expanded="!plegado"
        :title="cambio.ruta"
        @click="plegado = !plegado"
      >
        <NIcon aria-hidden="true"><ChevronForward v-if="plegado" /><ChevronDown v-else /></NIcon>
        <span class="ruta"
          ><span class="carpeta">{{ carpeta }}</span
          ><strong>{{ nombre }}</strong></span
        >
      </button>
      <NTag v-if="cambio.tipo === 'nuevo'" size="small" type="success" :bordered="false">{{
        t.nuevo
      }}</NTag>
      <NTag v-else-if="cambio.tipo === 'borra'" size="small" type="error" :bordered="false">{{
        t.seBorra
      }}</NTag>
      <span class="cuenta"
        ><span class="mas">+{{ cambio.mas }}</span>
        <span class="menos">−{{ cambio.menos }}</span></span
      >
      <small v-if="!borrador && !cambio.ajeno && bloques.length" class="cuentas" data-cuentas>{{
        cuentas
      }}</small>
      <span class="botones">
        <span v-if="borrador" class="proponiendo" role="status"
          ><NSpin :size="12" />{{ t.proponiendo }}</span
        >
        <NButton
          v-if="abrible && !borrador"
          size="small"
          type="primary"
          ghost
          :title="textos.r27.editorIa.abrir"
          :aria-label="textos.r27.editorIa.abrir"
          data-abrir-en-editor
          @click="emit('abrir')"
        >
          <template #icon
            ><NIcon><CodeSlashOutline /></NIcon
          ></template>
        </NButton>
        <NButton
          v-if="puedeEditar && !editando"
          size="small"
          type="info"
          ghost
          :loading="ocupadoEdicion('abrir')"
          :disabled="quieto"
          :title="t.editarAyuda"
          data-editar-propuesta
          @click="abrirEdicion"
        >
          <template #icon
            ><NIcon><CreateOutline /></NIcon
          ></template>
          {{ t.editar }}
        </NButton>
        <template v-if="borrador" />
        <template v-else-if="cambio.pendientes > 0 && !cambio.ajeno">
          <NButton
            size="small"
            type="success"
            ghost
            :loading="cargando('aceptar')"
            :disabled="quieto"
            :title="t.aceptar"
            @click="emit('decidir', 'aceptar')"
          >
            <template #icon
              ><NIcon><Checkmark /></NIcon
            ></template>
            {{ varios && decididos === 0 ? t.aceptarTodo : t.aceptar }}
          </NButton>
          <NButton
            size="small"
            type="error"
            ghost
            :loading="cargando('rechazar')"
            :disabled="quieto"
            :title="t.rechazar"
            @click="emit('decidir', 'rechazar')"
          >
            <template #icon
              ><NIcon><Close /></NIcon
            ></template>
            {{ varios && decididos === 0 ? t.rechazarTodo : t.rechazar }}
          </NButton>
        </template>
        <template v-else-if="!cambio.ajeno">
          <NTag size="small" :type="cambio.aceptados ? 'success' : 'default'" :bordered="false">{{
            cambio.aceptados ? t.aceptado : t.rechazado
          }}</NTag>
          <NButton
            size="small"
            type="warning"
            ghost
            :loading="cargando('deshacer')"
            :disabled="quieto"
            :title="t.deshacer"
            @click="emit('decidir', 'deshacer')"
          >
            <template #icon
              ><NIcon><ArrowUndo /></NIcon
            ></template>
            {{ t.deshacer }}
          </NButton>
        </template>
      </span>
    </header>
    <p v-if="cambio.ajeno" class="ajeno" role="status">{{ t.ajeno }}</p>
    <div v-if="editando" class="edicion">
      <EditorPropuesta
        v-model="textoEdicion"
        :ruta="cambio.ruta"
        :etiqueta="`${t.editar}: ${cambio.ruta}`"
        @guardar="guardarEdicion"
        @cancelar="editando = false"
      />
      <div class="pie-edicion">
        <small>{{ t.editarAyuda }}</small>
        <NButton size="small" ghost @click="editando = false">{{
          textos.acciones.cancelar
        }}</NButton>
        <NButton
          size="small"
          type="primary"
          ghost
          :loading="ocupadoEdicion('guardar')"
          data-guardar-propuesta
          @click="guardarEdicion"
          >{{ t.guardarEdicion }}</NButton
        >
      </div>
    </div>
    <div v-show="!plegado && !editando" class="codigo">
      <div
        v-for="x in tramos"
        :key="x.id"
        class="tramo"
        :class="[
          x.tipo,
          x.tipo === 'bloque' ? x.estado : '',
          { activo: x.tipo === 'bloque' && x.n === activo },
        ]"
        :data-bloque="x.tipo === 'bloque' ? `${cambio.ruta}#${x.n}` : undefined"
        :tabindex="x.tipo === 'bloque' ? -1 : undefined"
        :aria-current="x.tipo === 'bloque' && x.n === activo ? 'step' : undefined"
      >
        <p v-if="x.tipo === 'bloque' && x.estado === 'rechazado' && !varios" class="nota-bloque">
          {{ t.descartado }}
        </p>
        <div
          v-if="x.tipo === 'bloque' && (varios || comentable) && !cambio.ajeno && !borrador"
          class="decidir"
        >
          <template v-if="!varios" />
          <template v-else-if="x.estado === 'pendiente'">
            <NButton
              size="tiny"
              type="success"
              ghost
              :loading="cargando('aceptar', x.n)"
              :disabled="quieto"
              :title="t.aceptar"
              @click="emit('decidir', 'aceptar', [x.n])"
              >{{ t.aceptar }}</NButton
            >
            <NButton
              size="tiny"
              type="error"
              ghost
              :loading="cargando('rechazar', x.n)"
              :disabled="quieto"
              :title="t.rechazar"
              @click="emit('decidir', 'rechazar', [x.n])"
              >{{ t.rechazar }}</NButton
            >
          </template>
          <template v-else>
            <span class="estado">{{ x.estado === 'aceptado' ? t.aceptado : t.descartado }}</span>
            <NButton
              size="tiny"
              type="warning"
              ghost
              :loading="cargando('deshacer', x.n)"
              :disabled="quieto"
              :title="t.deshacer"
              @click="emit('decidir', 'deshacer', [x.n])"
              >{{ t.deshacer }}</NButton
            >
          </template>
          <NButton
            v-if="comentable"
            size="tiny"
            type="info"
            ghost
            :title="tr.comentarAyuda"
            data-comentar-bloque
            @click="comentar(x.n)"
          >
            <template #icon
              ><NIcon><ChatbubbleEllipsesOutline /></NIcon
            ></template>
            {{ tr.comentar
            }}<template v-if="(comentariosDe?.(x.n) ?? 0) > 0">
              · {{ comentariosDe?.(x.n) }}</template
            >
          </NButton>
        </div>
        <div v-if="aprender && x.tipo === 'bloque' && !borrador" class="aprender" data-aprender>
          <NIcon class="chispa" :size="14" aria-hidden="true"><Sparkles /></NIcon>
          <div class="textos">
            <p class="basica">{{ basica(x.n) }}</p>
            <template v-if="explicacion(x.n)?.estado === 'cargando'">
              <p class="estado-ia" role="status"><NSpin :size="12" /> {{ tr.explicando }}</p>
            </template>
            <template v-else-if="explicacion(x.n)?.estado === 'lista'">
              <p class="ia" data-explicacion-ia>
                {{ (explicacion(x.n) as { texto: string }).texto }}
              </p>
              <small>{{ tr.conIa((explicacion(x.n) as { motor: string }).motor) }}</small>
            </template>
            <small v-else-if="explicacion(x.n)?.estado === 'error'">{{ tr.falloIa }}</small>
            <small v-else-if="!iaDisponible">{{ tr.basica }}</small>
          </div>
          <NButton
            v-if="iaDisponible && !explicacion(x.n)"
            size="tiny"
            type="info"
            ghost
            data-explicar-bloque
            @click="pedirExplicacion(x.n)"
            >{{ tr.explicarIa }}</NButton
          >
        </div>
        <template v-for="(grupo, g) in visibles(x)" :key="g">
          <button v-if="g === 1" type="button" class="plegadas" @click="abiertos.add(x.id)">
            {{ x.tipo === 'igual' ? t.iguales(x.plegadas) : `+ ${x.plegadas}` }}
          </button>
          <div v-for="(l, k) in grupo" :key="k" class="linea" :class="l.clase">
            <span class="num" aria-hidden="true">{{ l.antes }}</span>
            <span class="num" aria-hidden="true">{{ l.despues }}</span>
            <span class="signo" aria-hidden="true">{{ signo[l.clase] }}</span>
            <code
              ><span v-if="l.clase !== 'igual'" class="solo-lector"
                >{{ l.clase === 'quita' ? t.seQuita : t.sePone }}: </span
              >{{ trozos(l)[0] }}<mark v-if="l.marca && trozos(l)[1]">{{ trozos(l)[1] }}</mark
              >{{ trozos(l)[2] }}</code
            >
          </div>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cambio {
  --quita: 220 38 38;
  --pone: 22 163 74;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-codigo-fondo);
  overflow: clip;
}
header {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-bottom: 1px solid var(--wc-borde-suave);
  background: var(--wc-superficie-elevada);
}
.nombre {
  flex: 1 1 160px;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.ruta {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.carpeta {
  color: var(--wc-texto-secundario);
}
.cuenta {
  display: inline-flex;
  gap: var(--wc-esp-2);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  white-space: nowrap;
}
.mas {
  color: var(--wc-etiqueta-ok, rgb(var(--pone)));
}
.menos {
  color: var(--wc-etiqueta-error, rgb(var(--quita)));
}
.botones {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.ajeno {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-bottom: 1px solid var(--wc-borde-suave);
}
.codigo {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  line-height: 1.6;
}
.tramo {
  position: relative;
}
.linea {
  display: grid;
  grid-template-columns: 44px 44px 20px minmax(0, 1fr);
}
.num {
  padding-inline-end: var(--wc-esp-2);
  color: var(--wc-texto-secundario);
  text-align: end;
  user-select: none;
}
.signo {
  text-align: center;
  user-select: none;
}
code {
  padding-inline-end: var(--wc-esp-3);
  font: inherit;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.linea.quita {
  background: rgb(var(--quita) / 0.14);
  box-shadow: inset 3px 0 rgb(var(--quita) / 0.75);
}
.linea.pone {
  background: rgb(var(--pone) / 0.14);
  box-shadow: inset 3px 0 rgb(var(--pone) / 0.75);
}
mark {
  border-radius: 4px;
  background: rgb(var(--pone) / 0.3);
  color: inherit;
}
.quita mark {
  background: rgb(var(--quita) / 0.3);
}
/* Todo rechazado: plegado y en segundo plano (se puede abrir o deshacer). */
.cambio.descartado {
  opacity: 0.72;
}
.cambio.borrador {
  border-style: dashed;
}
.proponiendo {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.nota-bloque {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  color: var(--wc-texto-secundario);
  font-family: var(--fuente);
}
.edicion {
  display: flex;
  flex-direction: column;
}
.pie-edicion {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde-suave);
  background: var(--wc-superficie-elevada);
}
.pie-edicion small {
  flex: 1;
  color: var(--wc-texto-secundario);
}
.decidir {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde-suave);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente);
}
.estado {
  color: var(--wc-texto-secundario);
}
.plegadas {
  display: block;
  width: 100%;
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border: 0;
  background: color-mix(in srgb, var(--acento) 8%, transparent);
  color: var(--wc-texto-secundario);
  font: inherit;
  font-family: var(--fuente);
  cursor: pointer;
}
.plegadas:hover {
  color: var(--wc-texto-principal);
}
.cuentas {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  white-space: nowrap;
}
/* El bloque en el que está la revisión cambio a cambio. */
.tramo.activo {
  box-shadow: inset 0 0 0 2px var(--acento);
}
.tramo:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -2px;
}
.aprender {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde-suave);
  background: color-mix(in srgb, var(--acento) 8%, var(--wc-superficie-hundida));
  font-family: var(--fuente);
}
.aprender .chispa {
  flex: none;
  margin-top: var(--wc-esp-1);
  color: var(--acento);
}
.aprender .textos {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.aprender p {
  margin: 0;
}
.aprender .basica,
.aprender small {
  color: var(--wc-texto-secundario);
}
.estado-ia {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.solo-lector {
  user-select: none;
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>

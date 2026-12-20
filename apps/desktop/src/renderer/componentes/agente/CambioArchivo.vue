<script setup lang="ts">
import { ArrowUndo, Checkmark, ChevronDown, ChevronForward, Close } from '@vicons/ionicons5';
import { NButton, NIcon, NTag } from 'naive-ui';
import { computed, reactive, ref } from 'vue';
import type { CambioAgente, DecisionAgente } from '../../../shared/api';
import { textos } from '../../i18n';
import { tramosDe, type LineaCambio, type TramoCambio } from '../../utilidades/diffAgente';

/**
 * Un archivo propuesto: en rojo lo que se quita y en verde lo que se pone, con sus números de línea.
 * Se decide el archivo entero (arriba) o bloque por bloque. Además del color, cada línea lleva su
 * signo: quien no distingue rojo de verde lo ve igual.
 */
const props = defineProps<{ cambio: CambioAgente; ocupado: string | null; trabajando: boolean }>();
const emit = defineEmits<{ decidir: [decision: DecisionAgente, bloques?: number[]] }>();

const t = textos.r19.editarIa;
const plegado = ref(false);
const abiertos = reactive(new Set<string>());

const tramos = computed(() => tramosDe(props.cambio));
const bloques = computed(() => tramos.value.filter((x) => x.tipo === 'bloque'));
const varios = computed(() => bloques.value.length > 1);
const decididos = computed(() => bloques.value.filter((b) => b.estado !== 'pendiente').length);
const carpeta = computed(() => props.cambio.ruta.replace(/[^/]*$/, ''));
const nombre = computed(() => props.cambio.ruta.slice(carpeta.value.length));
const quieto = computed(() => props.trabajando || props.ocupado !== null);
const cargando = (d: DecisionAgente, b?: number): boolean =>
  props.ocupado === `${props.cambio.ruta}:${d}:${b ?? ''}`;

/** Lo que se ve de un tramo: con su contexto a los lados y lo demás tras un botón. */
function visibles(x: TramoCambio): LineaCambio[][] {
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
  <section class="cambio" :aria-label="cambio.ruta" data-testid="cambio-archivo">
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
      <span class="botones">
        <template v-if="cambio.pendientes > 0 && !cambio.ajeno">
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
    <div v-show="!plegado" class="codigo">
      <div
        v-for="x in tramos"
        :key="x.id"
        class="tramo"
        :class="[x.tipo, x.tipo === 'bloque' ? x.estado : '']"
      >
        <div v-if="x.tipo === 'bloque' && varios && !cambio.ajeno" class="decidir">
          <template v-if="x.estado === 'pendiente'">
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
            <span class="estado">{{ x.estado === 'aceptado' ? t.aceptado : t.rechazado }}</span>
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
/* Ya decidido: lo que no quedó en el proyecto se apaga. */
.aceptado .linea.quita,
.rechazado .linea.pone {
  opacity: 0.5;
}
.aceptado .linea.quita code,
.rechazado .linea.pone code {
  text-decoration: line-through;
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
.solo-lector {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>

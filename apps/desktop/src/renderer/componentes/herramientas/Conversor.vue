<script setup lang="ts">
import {
  ArrowDown,
  ArrowUp,
  CodeSlashOutline,
  DocumentOutline,
  DocumentTextOutline,
  EaselOutline,
  GridOutline,
  ImageOutline,
  CloseOutline,
} from '@vicons/ionicons5';
import { nombreDeRuta } from '@pel/core';
import AvisoPlegable from '../AvisoPlegable.vue';
import IconoPdf from '../iconos/IconoPdf.vue';
import { NButton, NIcon, NInput, NRadioButton, NRadioGroup, useDialog, useMessage } from 'naive-ui';
import { computed, onMounted, ref, type Component } from 'vue';
import type { ConversionOfrecida, EstadoConversor, Formato } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { solicitudes } from '../../composables/solicitudes';
import { textos } from '../../i18n';
import {
  destinosDe,
  faltaMotor,
  formatoDeRuta,
  mover,
  sinExtension,
  tipoDeFormato,
  type TipoArchivo,
} from '../../utilidades/conversor';
import { formatoBytes } from '../../utilidades/metricas';
import BotonAbrirCarpeta from '../BotonAbrirCarpeta.vue';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

/**
 * Conversor de documentos y operaciones de PDF (D34, G1d), al estilo de las webs de PDF pero todo
 * en este equipo. Al elegir un archivo se ofrecen TODOS sus destinos; los que necesitan LibreOffice
 * se marcan y piden el motor opcional (descarga oficial con huella). El original nunca se toca: el
 * resultado es siempre un archivo nuevo.
 */
const t = textos.herramientas.conversor;
const tc = textos.herramientas.comprimir;
const message = useMessage();
const dialog = useDialog();
const { ejecutar, ocupado } = useAccion();

const ICONOS: Record<TipoArchivo, Component> = {
  documento: DocumentTextOutline,
  hoja: GridOutline,
  presentacion: EaselOutline,
  pdf: DocumentOutline,
  imagen: ImageOutline,
  texto: CodeSlashOutline,
};

const estado = ref<EstadoConversor | null>(null);
// La ruta sale del diálogo «Abrir»: el núcleo solo acepta esa.
const origen = ref<string | null>(null);
const de = ref<Formato | null>(null);
const a = ref<Formato | null>(null);
const resultado = ref<{ destino: string; bytes: number } | null>(null);
const tipoNoSoportado = ref(false);

const nombreDe = (ruta: string): string => nombreDeRuta(ruta) || ruta;
const todas = computed(() => estado.value?.conversiones ?? []);
const destinos = computed(() => (de.value ? destinosDe(todas.value, de.value) : []));
const elegida = computed<ConversionOfrecida | null>(
  () => destinos.value.find((c) => c.a === a.value) ?? null,
);
const sinMotor = computed(() => (elegida.value ? faltaMotor(elegida.value) : false));
const motor = computed(() => estado.value?.motor ?? null);
const mb = computed(() => Math.round((motor.value?.bytes ?? 0) / 1_000_000));

async function cargar(): Promise<void> {
  const r = await ejecutar('listar', () => api().herramientas.conversionesDocumento());
  if (r) estado.value = r;
}
/** La primera lectura de la lista: quien elige un archivo antes de que llegue, la espera. */
let listaPedida: Promise<void> = Promise.resolve();
onMounted(() => {
  listaPedida = cargar();
  // El Editor de PDF (P7) pide abrir de una vez «Unir» o «Dividir».
  const pedida = solicitudes.pdfOperacion;
  if (pedida) {
    solicitudes.pdfOperacion = null;
    abrirOp(pedida);
  }
});

async function elegir(): Promise<void> {
  const ruta = await ejecutar('elegir', () => api().sistema.elegirArchivo());
  if (!ruta) return;
  origen.value = ruta;
  resultado.value = null;
  de.value = null;
  a.value = null;
  tipoNoSoportado.value = false;
  // Sin la lista aún, todo saldría como «no hay conversiones para ese tipo».
  await listaPedida;
  if (origen.value !== ruta) return;
  const f = formatoDeRuta(ruta);
  const posibles = f ? destinosDe(todas.value, f) : [];
  if (!f || posibles.length === 0) {
    tipoNoSoportado.value = true;
    return;
  }
  de.value = f;
  // Lo primero que se puede hacer ya; si nada, la primera (para explicar qué falta).
  a.value = (posibles.find((c) => c.disponible) ?? posibles[0]!).a;
}

async function convertir(): Promise<void> {
  const o = origen.value;
  const destinoFormato = a.value;
  if (!o || !destinoFormato || sinMotor.value) return;
  resultado.value = null;
  const base = sinExtension(nombreDe(o));
  const destino = await ejecutar('convertir', () =>
    api().sistema.guardarArchivo(`${base}.${destinoFormato}`),
  );
  if (!destino) return;
  const r = await ejecutar('convertir', () =>
    api().herramientas.convertirDocumento(o, destinoFormato, destino),
  );
  if (r) resultado.value = r;
}

const cancelar = (): void => void api().herramientas.cancelarConversion();

/* ───── Operaciones de PDF ───── */
type OpPdf = 'unir' | 'dividir' | 'comprimir' | 'rotar';
const OPERACIONES: readonly OpPdf[] = ['unir', 'dividir', 'comprimir', 'rotar'];
const op = ref<OpPdf | null>(null);
const pdfs = ref<string[]>([]);
const paginas = ref('');
const grados = ref<90 | 180 | 270>(90);
const resPdf = ref<string | null>(null);
const resComprimido = ref<{ antes: number; despues: number; mejoro: boolean } | null>(null);

function abrirOp(o: OpPdf): void {
  op.value = op.value === o ? null : o;
  pdfs.value = [];
  paginas.value = '';
  resPdf.value = null;
  resComprimido.value = null;
}

async function agregarPdf(): Promise<void> {
  if (op.value === 'unir') {
    const r = await ejecutar('elegir', () => api().sistema.elegirArchivos());
    if (r?.length) pdfs.value = [...pdfs.value, ...r.filter((x) => !pdfs.value.includes(x))];
  } else {
    const r = await ejecutar('elegir', () => api().sistema.elegirArchivo());
    if (r) pdfs.value = [r];
  }
  resPdf.value = null;
  resComprimido.value = null;
}

async function ejecutarPdf(): Promise<void> {
  const o = op.value;
  if (!o || pdfs.value.length === 0) return;
  resPdf.value = null;
  resComprimido.value = null;
  const primero = pdfs.value[0]!;
  const base = sinExtension(nombreDe(primero));
  const sufijo = {
    unir: '-unido',
    dividir: '-partes',
    comprimir: tc.sufijoOptimizado,
    rotar: '-girado',
  }[o];
  const destino = await ejecutar('pdf', () => api().sistema.guardarArchivo(`${base}${sufijo}.pdf`));
  if (!destino) return;
  if (o === 'comprimir') {
    const r = await ejecutar('pdf', () => api().herramientas.optimizarPdf(primero, destino));
    if (r) resComprimido.value = r;
    return;
  }
  const r = await ejecutar('pdf', () =>
    api().herramientas.operarPdf(
      o === 'unir'
        ? { tipo: 'unir', origenes: pdfs.value, destino }
        : o === 'dividir'
          ? { tipo: 'dividir', origen: primero, rangos: paginas.value.trim(), destino }
          : {
              tipo: 'rotar',
              origen: primero,
              grados: grados.value,
              paginas: paginas.value.trim(),
              destino,
            },
    ),
  );
  if (r) resPdf.value = r.destino;
}

const BOTON_PDF: Record<OpPdf, string> = {
  unir: t.unirBoton,
  dividir: t.dividirBoton,
  comprimir: tc.optimizar,
  rotar: t.rotarBoton,
};
const TITULO_PDF: Record<OpPdf, string> = {
  unir: t.unir,
  dividir: t.dividir,
  comprimir: t.comprimir,
  rotar: t.rotar,
};
const AYUDA_PDF: Record<OpPdf, string> = {
  unir: t.unirAyuda,
  dividir: t.dividirAyuda,
  comprimir: t.comprimirAyuda,
  rotar: t.rotarAyuda,
};

/* ───── Motor LibreOffice ───── */
async function instalarMotor(): Promise<void> {
  const ok = await ejecutar('motor', async () => {
    await api().herramientas.libreOfficeInstalar();
    return true;
  });
  if (ok) message.success(t.motorListo);
  await cargar();
}

function quitarMotor(): void {
  const d = dialog.warning({
    title: t.motorQuitar,
    content: t.motorOficial,
    positiveText: tc.quitar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: async () => {
      d.loading = true;
      const ok = await ejecutar('motor', async () => {
        await api().herramientas.libreOfficeQuitar();
        return true;
      });
      d.loading = false;
      if (ok) message.success(t.motorQuitado);
      await cargar();
    },
  });
}
</script>

<template>
  <div class="herr">
    <p class="herr-tenue">{{ t.ayuda }}</p>

    <div class="herr-fila">
      <NButton
        :type="origen ? 'default' : 'primary'"
        :ghost="!!origen"
        :class="{ 'wc-boton-herramienta': origen }"
        :loading="ocupado('elegir')"
        @click="elegir"
        >{{ t.elegir }}</NButton
      >
    </div>

    <div
      v-if="origen && de"
      class="archivo"
      :data-tipo="tipoDeFormato(de)"
      data-testid="conv-archivo"
    >
      <NIcon :size="30" class="icono-tipo" aria-hidden="true"
        ><component :is="ICONOS[tipoDeFormato(de)]"
      /></NIcon>
      <div class="archivo-datos">
        <strong :title="origen">{{ nombreDe(origen) }}</strong>
        <span class="herr-tenue">.{{ de }}</span>
      </div>
    </div>
    <p v-if="tipoNoSoportado" class="herr-aviso" role="alert">{{ t.tipoNoSoportado }}</p>

    <template v-if="de && destinos.length">
      <div class="herr-etiqueta" data-foco="conversor-formato">{{ t.convertirA }}</div>
      <div class="destinos" role="radiogroup" :aria-label="t.convertirA">
        <button
          v-for="c in destinos"
          :key="c.a"
          type="button"
          role="radio"
          class="destino"
          :class="{ activo: c.a === a }"
          :aria-checked="c.a === a"
          :data-testid="`conv-destino-${c.a}`"
          @click="
            a = c.a;
            resultado = null;
          "
        >
          <NIcon :size="22" class="icono-tipo" :data-tipo="tipoDeFormato(c.a)" aria-hidden="true"
            ><component :is="ICONOS[tipoDeFormato(c.a)]"
          /></NIcon>
          <strong>.{{ c.a }}</strong>
          <small v-if="faltaMotor(c)" class="etiqueta aviso">{{ t.necesitaMotor }}</small>
          <small v-else-if="c.aproximada" class="etiqueta">{{ t.aproximada }}</small>
        </button>
      </div>
      <p v-if="de === 'pdf' && (a === 'png' || a === 'jpg')" class="herr-tenue">
        {{ t.variasPaginas }}
      </p>
      <p v-if="elegida?.aproximada" class="herr-tenue">{{ t.aproximada }}</p>
      <p v-if="sinMotor" class="herr-aviso" role="status" data-testid="conv-sin-motor">
        {{ t.avisoMotor }}
      </p>
      <div class="herr-fila">
        <NButton
          type="primary"
          :disabled="!a || sinMotor"
          :loading="ocupado('convertir')"
          @click="convertir"
        >
          {{ ocupado('convertir') ? t.convirtiendo : t.convertir }}
        </NButton>
        <NButton v-if="ocupado('convertir')" ghost @click="cancelar">{{ t.cancelar }}</NButton>
      </div>
    </template>
    <template v-if="resultado">
      <p class="herr-ok">
        {{ t.guardado(resultado.destino) }}<BotonAbrirCarpeta :ruta="resultado.destino" />
      </p>
      <p class="herr-tenue">{{ formatoBytes(resultado.bytes) }}</p>
    </template>

    <h3 class="titulo">{{ t.pdfTitulo }}</h3>
    <p class="herr-tenue">{{ t.pdfAyuda }}</p>
    <div class="cuadricula" role="group" :aria-label="t.pdfTitulo" data-foco="conversor-pdf-unir">
      <button
        v-for="o in OPERACIONES"
        :key="o"
        type="button"
        class="operacion"
        :class="{ activa: op === o }"
        :aria-pressed="op === o"
        :data-testid="`pdf-${o}`"
        @click="abrirOp(o)"
      >
        <span class="icono-op" :data-op="o"><IconoPdf :op="o" /></span>
        <strong>{{ TITULO_PDF[o] }}</strong>
        <span>{{ AYUDA_PDF[o] }}</span>
      </button>
    </div>

    <section v-if="op" class="panel-op" :aria-label="TITULO_PDF[op]">
      <div class="herr-fila">
        <NButton type="primary" ghost :loading="ocupado('elegir')" @click="agregarPdf">
          {{ op === 'unir' ? t.agregarPdf : tc.elegirPdf }}
        </NButton>
      </div>
      <ul v-if="pdfs.length" class="lista-pdf">
        <li v-for="(p, i) in pdfs" :key="p">
          <span :title="p">{{ nombreDe(p) }}</span>
          <span v-if="op === 'unir'" class="mini">
            <NButton
              class="wc-boton-herramienta"
              text
              size="tiny"
              :disabled="i === 0"
              :aria-label="t.subir"
              @click="pdfs = mover(pdfs, i, -1)"
            >
              <template #icon
                ><NIcon><ArrowUp /></NIcon
              ></template>
            </NButton>
            <NButton
              class="wc-boton-herramienta"
              text
              size="tiny"
              :disabled="i === pdfs.length - 1"
              :aria-label="t.bajar"
              @click="pdfs = mover(pdfs, i, 1)"
            >
              <template #icon
                ><NIcon><ArrowDown /></NIcon
              ></template>
            </NButton>
            <NButton type="error" text size="tiny" @click="pdfs = pdfs.filter((x) => x !== p)"
              ><template #icon
                ><NIcon><CloseOutline /></NIcon></template
              >{{ tc.quitar }}</NButton
            >
          </span>
        </li>
      </ul>
      <label v-if="op === 'dividir' || op === 'rotar'" class="campo">
        <span>{{ t.paginas }}</span>
        <NInput
          v-model:value="paginas"
          size="small"
          :input-props="{ spellcheck: false }"
          placeholder="1-3, 5"
        />
        <small class="herr-tenue">{{ t.paginasAyuda }}</small>
      </label>
      <div v-if="op === 'rotar'" class="herr-fila">
        <span>{{ t.grados }}</span>
        <NRadioGroup v-model:value="grados" size="small">
          <NRadioButton :value="90">{{ t.cuadriculaGrados90 }}</NRadioButton>
          <NRadioButton :value="180">{{ t.cuadriculaGrados180 }}</NRadioButton>
          <NRadioButton :value="270">{{ t.cuadriculaGrados270 }}</NRadioButton>
        </NRadioGroup>
      </div>
      <div class="herr-fila">
        <NButton
          type="primary"
          :disabled="op === 'unir' ? pdfs.length < 2 : pdfs.length === 0"
          :loading="ocupado('pdf')"
          @click="ejecutarPdf"
        >
          {{ BOTON_PDF[op] }}
        </NButton>
        <NButton v-if="ocupado('pdf') && op !== 'comprimir'" ghost @click="cancelar">{{
          t.cancelar
        }}</NButton>
      </div>
      <p v-if="resPdf" class="herr-ok">
        {{ tc.guardado(resPdf) }}<BotonAbrirCarpeta :ruta="resPdf" />
      </p>
      <template v-if="resComprimido">
        <dl class="herr-datos">
          <dt>{{ tc.antes }}</dt>
          <dd>{{ formatoBytes(resComprimido.antes) }}</dd>
          <dt>{{ tc.despues }}</dt>
          <dd>{{ formatoBytes(resComprimido.despues) }}</dd>
        </dl>
        <p v-if="!resComprimido.mejoro" class="herr-tenue">{{ tc.sinMejora }}</p>
      </template>
    </section>

    <h3 class="titulo">{{ t.motorTitulo }}</h3>
    <p class="herr-tenue" data-testid="conv-motor-estado">
      {{
        motor?.instalado === 'sistema'
          ? t.motorSistema
          : motor?.instalado === 'propio'
            ? t.motorPropio(motor.version ?? '')
            : t.motorNinguno
      }}
    </p>
    <AvisoPlegable :titulo="t.motorAyudaResumen">{{ t.motorAyuda }}</AvisoPlegable>
    <div class="herr-fila">
      <NButton
        v-if="motor && motor.instalado === null"
        type="success"
        ghost
        :disabled="!motor.instalable"
        :loading="ocupado('motor')"
        data-testid="conv-motor-descargar"
        @click="instalarMotor"
      >
        {{ ocupado('motor') ? t.motorDescargando : t.motorDescargar(mb) }}
      </NButton>
      <NButton v-if="ocupado('motor')" ghost @click="cancelar">{{ t.cancelar }}</NButton>
      <NButton
        v-else-if="motor?.instalado === 'propio'"
        type="error"
        ghost
        :disabled="ocupado('motor')"
        @click="quitarMotor"
      >
        <template #icon
          ><NIcon><CloseOutline /></NIcon
        ></template>
        {{ t.motorQuitar }}
      </NButton>
    </div>
    <p class="herr-tenue">{{ t.motorOficial }}</p>
    <p class="herr-tenue">{{ t.limites }}</p>
  </div>
</template>

<style scoped>
.titulo {
  margin: var(--wc-esp-6) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.archivo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: var(--wc-radio-md);
}
.archivo-datos {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.archivo-datos strong {
  overflow-wrap: anywhere;
}
.destinos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: var(--wc-esp-2);
}
.destino {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  align-items: flex-start;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
  background: rgba(var(--wc-tinte-rgb), 0.045);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: var(--wc-radio-md);
}
.destino:hover {
  border-color: rgba(var(--wc-tinte-rgb), 0.5);
}
.destino.activo {
  border-color: var(--acento);
  background: color-mix(in srgb, var(--acento) 10%, var(--wc-superficie-tarjeta));
}
.destino:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.etiqueta {
  padding: 0 var(--wc-esp-2);
  line-height: 1.5;
  border: 1px solid currentColor;
  border-radius: var(--wc-radio-completo);
  font-size: var(--wc-texto-xs);
  opacity: 0.85;
}
.etiqueta.aviso {
  color: var(--texto-aviso);
  opacity: 1;
}
/* Colores de cada familia de archivo: los de contraste AA de cada tema. */
[data-tipo='pdf'] {
  color: var(--texto-peligro);
}
[data-tipo='documento'],
[data-tipo='texto'],
[data-tipo='imagen'] {
  color: var(--texto-enlace);
}
[data-tipo='hoja'] {
  color: var(--texto-ok);
}
[data-tipo='presentacion'] {
  color: var(--texto-aviso);
}
.cuadricula {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--wc-esp-2);
}
.operacion {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  align-items: flex-start;
  padding: var(--wc-esp-3);
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
  background: rgba(var(--wc-tinte-rgb), 0.045);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: var(--wc-radio-md);
}
.operacion:hover {
  border-color: rgba(var(--wc-tinte-rgb), 0.5);
}
.operacion.activa {
  border-color: var(--acento);
  background: color-mix(in srgb, var(--acento) 10%, var(--wc-superficie-tarjeta));
}
.operacion:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
/* Cada acción, su dibujo y su color, para reconocerla sin leer. */
.operacion .icono-op {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin-bottom: var(--wc-esp-1);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--tono-op) 14%, transparent);
  color: var(--tono-op);
  opacity: 1;
}
.icono-op svg {
  width: 26px;
  height: 26px;
}
.icono-op[data-op='unir'] {
  --tono-op: var(--acento);
}
.icono-op[data-op='dividir'] {
  --tono-op: var(--texto-ok);
}
.icono-op[data-op='comprimir'] {
  --tono-op: var(--texto-peligro);
}
.icono-op[data-op='rotar'] {
  --tono-op: var(--texto-aviso);
}
.operacion > span:not(.icono-op) {
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.panel-op {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-3);
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
  border-radius: var(--wc-radio-md);
}
.lista-pdf {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: 0;
  padding: 0;
  list-style: none;
}
.lista-pdf li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.mini {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
</style>

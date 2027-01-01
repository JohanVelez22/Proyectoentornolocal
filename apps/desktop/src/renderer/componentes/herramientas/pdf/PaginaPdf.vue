<script setup lang="ts">
import type * as PdfJs from 'pdfjs-dist';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { textos } from '../../../i18n';
import type { EnlaceVisible } from '../../../utilidades/pdfEditor/carga';
import {
  altoDeTexto,
  crearAnotacion,
  crearImagen,
  TAMANOS_INICIALES,
  type Perfil,
} from '../../../utilidades/pdfEditor/fabrica';
import {
  aBase,
  CURSOR_MANIJA,
  cajaDeImagen,
  cajaDeTrazo,
  cajaEntre,
  extremosLinea,
  MANIJAS,
  POSICION_MANIJA,
  redimensionar,
  tamanoGirado,
  transformacionCss,
  type Manija,
  type Punto,
} from '../../../utilidades/pdfEditor/geometria';
import { tamanoInicial, type ImagenLista } from '../../../utilidades/pdfEditor/imagenes';
import { idNuevo } from '../../../utilidades/pdfEditor/paginas';
import {
  datosDePagina,
  dibujarPagina,
  type TareaDibujo,
} from '../../../utilidades/pdfEditor/render';
import type {
  Anotacion,
  AnotacionImagen,
  CampoForm,
  Herramienta,
  PaginaDoc,
  ValorCampo,
} from '../../../utilidades/pdfEditor/tipos';

/**
 * Una página del Editor de PDF: el lienzo de pdf.js, las anotaciones (cada una se selecciona, se
 * mueve, se redimensiona con manijas y se borra), los campos de formulario y los enlaces (que solo
 * se muestran, jamás se siguen). Todo se coloca en el plano base de la página y el plano se gira y
 * se escala con CSS; el ratón se convierte de vuelta al plano base con `aBase`.
 */
const props = defineProps<{
  pagina: PaginaDoc;
  doc: PdfJs.PDFDocumentProxy | null;
  zoom: number;
  anotaciones: Anotacion[];
  herramienta: Herramienta;
  seleccionId: string | null;
  editandoId: string | null;
  valoresCampos: Record<string, ValorCampo>;
  perfil: Perfil;
  /** Imagen o firma lista para colocar con un clic (la pide la herramienta). */
  imagenPendiente: ImagenLista | null;
  numero: number;
}>();

const emit = defineEmits<{
  seleccionar: [id: string | null];
  crear: [a: Anotacion];
  actualizar: [id: string, cambios: Partial<Anotacion>, clave: string | null];
  editar: [id: string | null];
  campo: [nombre: string, valor: ValorCampo];
  fin: [];
  activa: [];
}>();

const t = textos.editorPdf;
const tr = textos.r11.pdf;

const envoltorio = ref<HTMLElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const visible = ref(false);
let observador: IntersectionObserver | null = null;
let tarea: TareaDibujo | null = null;
let generacion = 0;
const campos = ref<CampoForm[]>([]);
const enlaces = ref<EnlaceVisible[]>([]);
const errorDibujo = ref(false);

const girada = computed(() =>
  tamanoGirado(props.pagina.ancho, props.pagina.alto, props.pagina.giro),
);
const estiloPlano = computed(() => {
  const g = transformacionCss(props.pagina.giro, props.pagina.ancho, props.pagina.alto);
  return {
    width: `${props.pagina.ancho}px`,
    height: `${props.pagina.alto}px`,
    transform: `scale(${props.zoom}) ${g === 'none' ? '' : g}`.trim(),
    '--inv-zoom': String(1 / props.zoom),
  };
});

async function pintar(): Promise<void> {
  const c = canvas.value;
  if (!props.doc || !c || !visible.value) return;
  const mi = ++generacion;
  tarea?.cancelar();
  errorDibujo.value = false;
  try {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nueva = await dibujarPagina(props.doc, props.pagina.indice, c, props.zoom * dpr);
    if (mi !== generacion) {
      nueva.cancelar();
      return;
    }
    tarea = nueva;
    await nueva.terminada;
  } catch {
    if (mi === generacion) errorDibujo.value = true;
  }
}

async function cargarDatos(): Promise<void> {
  if (!props.doc) return;
  try {
    const d = await datosDePagina(props.doc, props.pagina.indice);
    campos.value = d.campos;
    enlaces.value = d.enlaces;
  } catch {
    campos.value = [];
    enlaces.value = [];
  }
}

let temporizador: ReturnType<typeof setTimeout> | null = null;
watch(
  () => props.zoom,
  () => {
    if (temporizador) clearTimeout(temporizador);
    temporizador = setTimeout(() => void pintar(), 120);
  },
);
watch(visible, (v) => {
  if (v) {
    void pintar();
    void cargarDatos();
  } else {
    // Fuera de la vista se suelta el lienzo: con cientos de páginas la memoria no alcanzaría.
    generacion += 1;
    tarea?.cancelar();
    if (canvas.value) {
      canvas.value.width = 1;
      canvas.value.height = 1;
    }
  }
});
watch(
  () => props.doc,
  () => {
    if (visible.value) {
      void pintar();
      void cargarDatos();
    }
  },
);

onMounted(() => {
  if (!envoltorio.value) return;
  observador = new IntersectionObserver(
    (entradas) => {
      visible.value = entradas.some((e) => e.isIntersecting);
    },
    { rootMargin: '900px 0px' },
  );
  observador.observe(envoltorio.value);
});
onBeforeUnmount(() => {
  observador?.disconnect();
  tarea?.cancelar();
  if (temporizador) clearTimeout(temporizador);
});

/* ───── Ratón: del cliente al plano base ───── */
function puntoBase(ev: { clientX: number; clientY: number }): Punto {
  const r = envoltorio.value?.getBoundingClientRect();
  if (!r) return { x: 0, y: 0 };
  const lx = (ev.clientX - r.left) / props.zoom;
  const ly = (ev.clientY - r.top) / props.zoom;
  return aBase(props.pagina.giro, props.pagina.ancho, props.pagina.alto, lx, ly);
}

const delPagina = computed(() => props.anotaciones.filter((a) => a.pagina === props.pagina.id));

/**
 * Una imagen o firma colocada en una página girada lleva su propio giro (queda derecha tal como se
 * ve): se pinta centrada en su caja con los lados que le tocan y girada.
 */
function estiloImagen(a: AnotacionImagen): Record<string, string> | undefined {
  const r = a.rotacion ?? 0;
  if (r === 0) return undefined;
  const tumbada = r === 90 || r === 270;
  return {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: `${tumbada ? a.alto : a.ancho}px`,
    height: `${tumbada ? a.ancho : a.alto}px`,
    transform: `translate(-50%, -50%) rotate(${r}deg)`,
  };
}
const seleccionada = computed(
  () => delPagina.value.find((a) => a.id === props.seleccionId) ?? null,
);

type Arrastre =
  | {
      tipo: 'mover';
      id: string;
      inicio: Punto;
      x: number;
      y: number;
      /** Ya estaba elegida antes de este clic: un clic sin arrastrar la abre para editar. */
      yaElegida: boolean;
      movido: boolean;
    }
  | { tipo: 'redim'; id: string; manija: Manija; inicio: Punto; origen: Anotacion }
  | { tipo: 'dibujar'; herramienta: Herramienta; inicio: Punto; actual: Punto }
  | { tipo: 'trazo'; puntos: Punto[] };
const arrastre = ref<Arrastre | null>(null);

const HERRAMIENTAS_ARRASTRE: readonly Herramienta[] = [
  'resaltar',
  'rectangulo',
  'elipse',
  'linea',
  'flecha',
];

/** Solo el texto y la nota tienen un cuadro donde escribir (el sello es un texto fijo). */
const esEditable = (a: Anotacion | null | undefined): boolean =>
  a?.tipo === 'texto' || a?.tipo === 'nota';
/** Distancia (en el plano base) por debajo de la cual soltar cuenta como clic, no como arrastre. */
const UMBRAL_ARRASTRE = 3;

function esControl(el: EventTarget | null): boolean {
  return (
    el instanceof HTMLElement && el.closest('input, textarea, select, [data-no-arrastre]') !== null
  );
}

/**
 * El clic que crea un texto o una nota abre su cuadro de edición y le da el foco durante el
 * `pointerdown`; la acción por defecto del `mousedown` que viene después llevaría el foco al visor
 * (`tabindex="0"`), el cuadro lo perdería y su `blur` cerraría la edición antes de teclear nada.
 * Solo en ese clic se cancela el `mousedown`; los demás siguen enfocando el visor (atajos).
 */
let retenerFoco = false;
function alMousedownPlano(ev: MouseEvent): void {
  if (!retenerFoco) return;
  retenerFoco = false;
  ev.preventDefault();
}

function alPulsarPlano(ev: PointerEvent): void {
  retenerFoco = false;
  emit('activa');
  if (ev.button !== 0 || esControl(ev.target)) return;
  const p = puntoBase(ev);
  const h = props.herramienta;
  (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  if (h === 'seleccionar') {
    emit('seleccionar', null);
    emit('editar', null);
    return;
  }
  if (HERRAMIENTAS_ARRASTRE.includes(h)) {
    arrastre.value = { tipo: 'dibujar', herramienta: h, inicio: p, actual: p };
    return;
  }
  if (h === 'lapiz') {
    arrastre.value = { tipo: 'trazo', puntos: [p] };
    return;
  }
  // Herramientas de un clic: texto, nota, sello, imagen y firma.
  if (h === 'imagen' || h === 'firma') {
    const img = props.imagenPendiente;
    if (!img) return;
    // El tamaño es el que se VE (con la proporción de la imagen); en una página girada la caja del
    // plano base lleva los lados cambiados y la imagen su giro, para que quede derecha.
    const { ancho, alto } = tamanoInicial(img.ancho, img.alto, h === 'firma' ? 160 : 280);
    const c = cajaDeImagen(props.pagina.giro, p, ancho, alto);
    const a = crearImagen(h, props.pagina.id, c.x, c.y, img, c.ancho, c.alto, c.rotacion);
    emit('crear', a);
    emit('seleccionar', a.id);
    return;
  }
  const tam = TAMANOS_INICIALES[h === 'texto' ? 'texto' : h === 'nota' ? 'nota' : 'sello'];
  const alto = h === 'texto' ? altoDeTexto(1, props.perfil.tamano) : tam.alto;
  const a = crearAnotacion(
    h,
    props.pagina.id,
    { x: p.x, y: p.y, ancho: tam.ancho, alto },
    props.perfil,
  );
  if (a) {
    emit('crear', a);
    emit('seleccionar', a.id);
    if (a.tipo === 'texto' || a.tipo === 'nota') {
      retenerFoco = true;
      emit('editar', a.id);
    }
  }
}

function alMoverPlano(ev: PointerEvent): void {
  const a = arrastre.value;
  if (!a) return;
  const p = puntoBase(ev);
  if (a.tipo === 'mover') {
    const dx = p.x - a.inicio.x;
    const dy = p.y - a.inicio.y;
    if (!a.movido && Math.hypot(dx, dy) < UMBRAL_ARRASTRE) return;
    a.movido = true;
    emit('actualizar', a.id, { x: a.x + dx, y: a.y + dy }, `mover:${a.id}`);
  } else if (a.tipo === 'redim') {
    const o = a.origen;
    const r = redimensionar(
      { x: o.x, y: o.y, ancho: o.ancho, alto: o.alto },
      a.manija,
      p.x - a.inicio.x,
      p.y - a.inicio.y,
      { proporcional: o.tipo === 'imagen' || o.tipo === 'firma' || ev.shiftKey },
    );
    const cambios: Partial<Anotacion> = { x: r.x, y: r.y, ancho: r.ancho, alto: r.alto };
    if (o.tipo === 'linea' || o.tipo === 'flecha') {
      Object.assign(cambios, { invX: o.invX !== r.voltearX, invY: o.invY !== r.voltearY });
    } else if (o.tipo === 'lapiz' && (r.voltearX || r.voltearY)) {
      const pts = o.puntos.map((v, i) => ((i % 2 === 0 ? r.voltearX : r.voltearY) ? 1 - v : v));
      Object.assign(cambios, { puntos: pts });
    }
    emit('actualizar', a.id, cambios, `tamano:${a.id}`);
  } else if (a.tipo === 'dibujar') {
    a.actual = p;
  } else if (a.tipo === 'trazo') {
    const ultimo = a.puntos[a.puntos.length - 1] as Punto;
    // Se omiten los puntos casi iguales: el PDF no necesita miles de segmentos por trazo.
    if (Math.hypot(p.x - ultimo.x, p.y - ultimo.y) >= 1.2) a.puntos.push(p);
  }
}

function alSoltarPlano(): void {
  const a = arrastre.value;
  arrastre.value = null;
  if (!a) return;
  if (a.tipo === 'mover' && !a.movido && a.yaElegida) {
    // Un clic (sin arrastrar) sobre un texto o una nota ya elegidos: a escribir. Se hace al
    // soltar, después del mousedown, para que su acción de foco no cierre el cuadro.
    const anot = delPagina.value.find((x) => x.id === a.id);
    if (esEditable(anot)) emit('editar', a.id);
  }
  if (a.tipo === 'dibujar') {
    const caja = cajaEntre(a.inicio, a.actual);
    const clic = caja.ancho < 4 && caja.alto < 4;
    const lineal = a.herramienta === 'linea' || a.herramienta === 'flecha';
    const fin = clic
      ? {
          x: a.inicio.x - 40,
          y: a.inicio.y - (lineal ? 0 : 15),
          ancho: 80,
          alto: lineal ? 0 : TAMANOS_INICIALES.caja.alto / 2,
        }
      : caja;
    const resultado = crearAnotacion(
      a.herramienta,
      props.pagina.id,
      { ...fin, alto: Math.max(fin.alto, lineal ? 0 : 6), ancho: Math.max(fin.ancho, 6) },
      props.perfil,
      {
        invX: !clic && a.actual.x < a.inicio.x,
        invY: !clic && a.actual.y < a.inicio.y,
      },
    );
    if (resultado) {
      emit('crear', resultado);
      emit('seleccionar', resultado.id);
    }
  } else if (a.tipo === 'trazo') {
    const { caja, normalizados } = cajaDeTrazo(a.puntos, props.perfil.grosor);
    emit('crear', {
      id: idNuevo('a'),
      pagina: props.pagina.id,
      tipo: 'lapiz',
      ...caja,
      color: props.perfil.color,
      grosor: props.perfil.grosor,
      puntos: normalizados,
    });
  }
  emit('fin');
}

function alPulsarAnotacion(ev: PointerEvent, a: Anotacion): void {
  emit('activa');
  if (ev.button !== 0 || props.herramienta !== 'seleccionar' || esControl(ev.target)) return;
  ev.stopPropagation();
  (envoltorio.value?.querySelector('.plano') as HTMLElement | null)?.setPointerCapture(
    ev.pointerId,
  );
  const yaElegida = props.seleccionId === a.id;
  ultimaPulsada = a.id;
  emit('seleccionar', a.id);
  if (props.editandoId === a.id) return;
  arrastre.value = {
    tipo: 'mover',
    id: a.id,
    inicio: puntoBase(ev),
    x: a.x,
    y: a.y,
    yaElegida,
    movido: false,
  };
}

function alPulsarManija(ev: PointerEvent, m: Manija): void {
  const a = seleccionada.value;
  if (!a || ev.button !== 0) return;
  ev.stopPropagation();
  (envoltorio.value?.querySelector('.plano') as HTMLElement | null)?.setPointerCapture(
    ev.pointerId,
  );
  arrastre.value = { tipo: 'redim', id: a.id, manija: m, inicio: puntoBase(ev), origen: { ...a } };
}

/**
 * Doble clic: como la página captura el puntero al pulsar una anotación, Chromium manda el
 * `dblclick` al plano (el que capturó), no a la anotación; por eso se escucha en el plano y se usa
 * la última anotación pulsada. En la anotación también se escucha (sin captura llega allí).
 */
let ultimaPulsada: string | null = null;
function alDobleClic(a: Anotacion | null | undefined): void {
  if (props.herramienta !== 'seleccionar' || !a || !esEditable(a)) return;
  emit('seleccionar', a.id);
  emit('editar', a.id);
}
function alDobleClicPlano(): void {
  const id = ultimaPulsada;
  if (id) alDobleClic(delPagina.value.find((x) => x.id === id));
}

/** Sale de la edición con Esc y devuelve el foco al visor: así Enter o Supr siguen funcionando. */
function salirConEsc(): void {
  emit('editar', null);
  const visor = envoltorio.value?.closest<HTMLElement>('[tabindex]');
  void nextTick(() => visor?.focus());
}

const refEdicion = ref<HTMLTextAreaElement | null>(null);
watch(
  () => props.editandoId,
  async (id) => {
    if (!id) return;
    await nextTick();
    refEdicion.value?.focus();
  },
);

function alEscribir(a: Anotacion, ev: Event): void {
  const ta = ev.target as HTMLTextAreaElement;
  const cambios: Partial<Anotacion> = { texto: ta.value } as Partial<Anotacion>;
  if (a.tipo === 'texto') {
    const lineas = Math.max(1, Math.round(ta.scrollHeight / props.zoom / (a.tamano * 1.25)));
    Object.assign(cambios, { alto: altoDeTexto(lineas, a.tamano) });
  }
  emit('actualizar', a.id, cambios, `texto:${a.id}`);
}

function valorCampo(c: CampoForm): ValorCampo {
  const v = props.valoresCampos[c.nombre];
  return v === undefined ? c.valor : v;
}
function alCambiarCampo(c: CampoForm, ev: Event): void {
  const el = ev.target as HTMLInputElement | HTMLSelectElement;
  if (c.tipo === 'casilla') emit('campo', c.nombre, (el as HTMLInputElement).checked);
  else if (c.tipo === 'radio') emit('campo', c.nombre, c.valorBoton);
  else emit('campo', c.nombre, el.value);
  emit('fin');
}

const lineaDe = (a: Anotacion & { tipo: 'linea' | 'flecha' }) => extremosLinea(a);
function puntosLapiz(a: Anotacion & { tipo: 'lapiz' }): string {
  const p: string[] = [];
  for (let i = 0; i + 1 < a.puntos.length; i += 2) {
    p.push(`${(a.puntos[i] as number) * a.ancho},${(a.puntos[i + 1] as number) * a.alto}`);
  }
  return p.join(' ');
}
function puntaFlecha(a: Anotacion & { tipo: 'linea' | 'flecha' }): string {
  const { desde, hasta } = lineaDe(a);
  const ang = Math.atan2(hasta.y - desde.y, hasta.x - desde.x);
  const l = Math.max(9, a.grosor * 4.5);
  const pt = (d: number): string =>
    `${hasta.x - a.x - l * Math.cos(ang + d)},${hasta.y - a.y - l * Math.sin(ang + d)}`;
  return `${pt(-Math.PI / 7)} ${hasta.x - a.x},${hasta.y - a.y} ${pt(Math.PI / 7)}`;
}

const borrador = computed(() => {
  const a = arrastre.value;
  if (a?.tipo === 'dibujar')
    return {
      caja: cajaEntre(a.inicio, a.actual),
      herramienta: a.herramienta,
      desde: a.inicio,
      hasta: a.actual,
    };
  return null;
});
const trazoEnCurso = computed(() => {
  const a = arrastre.value;
  return a?.tipo === 'trazo' ? a.puntos.map((p) => `${p.x},${p.y}`).join(' ') : '';
});

const cursor = computed(() => {
  if (props.herramienta === 'seleccionar') return 'default';
  if (props.herramienta === 'texto') return 'text';
  return 'crosshair';
});
</script>

<template>
  <div
    ref="envoltorio"
    class="pagina"
    :style="{ width: `${girada.ancho * zoom}px`, height: `${girada.alto * zoom}px` }"
    :data-pagina="pagina.id"
    :aria-label="t.paginaN(numero)"
    role="group"
  >
    <div
      class="plano"
      :style="{ ...estiloPlano, cursor }"
      @pointerdown="alPulsarPlano"
      @mousedown="alMousedownPlano"
      @pointermove="alMoverPlano"
      @pointerup="alSoltarPlano"
      @pointercancel="alSoltarPlano"
      @dblclick="alDobleClicPlano"
    >
      <canvas
        ref="canvas"
        class="lienzo"
        :style="{ width: `${pagina.ancho}px`, height: `${pagina.alto}px` }"
        aria-hidden="true"
      ></canvas>
      <p v-if="errorDibujo" class="error-dibujo">{{ t.errorPagina }}</p>

      <!-- Enlaces del PDF: se ven, pero nunca se siguen. -->
      <div
        v-for="(e, i) in enlaces"
        :key="`e${i}`"
        class="enlace"
        data-no-arrastre
        :style="{ left: `${e.x}px`, top: `${e.y}px`, width: `${e.ancho}px`, height: `${e.alto}px` }"
        :title="e.url ? t.enlaceTitulo(e.url) : t.enlaceInterno"
        @click.prevent.stop
        @auxclick.prevent.stop
      ></div>

      <!-- Campos de formulario (AcroForm). -->
      <template v-for="c in campos" :key="`${c.nombre}${c.x}${c.y}`">
        <input
          v-if="c.tipo === 'texto' && !c.multilinea"
          class="campo"
          data-no-arrastre
          type="text"
          :disabled="c.soloLectura"
          :value="String(valorCampo(c))"
          :aria-label="c.nombre"
          :style="{
            left: `${c.x}px`,
            top: `${c.y}px`,
            width: `${c.ancho}px`,
            height: `${c.alto}px`,
            fontSize: `${Math.max(7, c.alto * 0.65)}px`,
          }"
          @input="emit('campo', c.nombre, ($event.target as HTMLInputElement).value)"
          @change="emit('fin')"
        />
        <textarea
          v-else-if="c.tipo === 'texto'"
          class="campo"
          data-no-arrastre
          :disabled="c.soloLectura"
          :value="String(valorCampo(c))"
          :aria-label="c.nombre"
          :style="{
            left: `${c.x}px`,
            top: `${c.y}px`,
            width: `${c.ancho}px`,
            height: `${c.alto}px`,
            fontSize: '10px',
          }"
          @input="emit('campo', c.nombre, ($event.target as HTMLTextAreaElement).value)"
          @change="emit('fin')"
        ></textarea>
        <input
          v-else-if="c.tipo === 'casilla'"
          class="campo campo-marca"
          data-no-arrastre
          type="checkbox"
          :disabled="c.soloLectura"
          :checked="valorCampo(c) === true"
          :aria-label="c.nombre"
          :style="{
            left: `${c.x}px`,
            top: `${c.y}px`,
            width: `${c.ancho}px`,
            height: `${c.alto}px`,
          }"
          @change="alCambiarCampo(c, $event)"
        />
        <input
          v-else-if="c.tipo === 'radio'"
          class="campo campo-marca"
          data-no-arrastre
          type="radio"
          :name="`${pagina.id}-${c.nombre}`"
          :disabled="c.soloLectura"
          :checked="valorCampo(c) === c.valorBoton"
          :aria-label="`${c.nombre}: ${c.valorBoton}`"
          :style="{
            left: `${c.x}px`,
            top: `${c.y}px`,
            width: `${c.ancho}px`,
            height: `${c.alto}px`,
          }"
          @change="alCambiarCampo(c, $event)"
        />
        <select
          v-else
          class="campo"
          data-no-arrastre
          :disabled="c.soloLectura"
          :value="String(valorCampo(c))"
          :aria-label="c.nombre"
          :style="{
            left: `${c.x}px`,
            top: `${c.y}px`,
            width: `${c.ancho}px`,
            height: `${c.alto}px`,
            fontSize: `${Math.max(7, c.alto * 0.6)}px`,
          }"
          @change="alCambiarCampo(c, $event)"
        >
          <option value=""></option>
          <option v-for="o in c.opciones" :key="o.valor" :value="o.valor">{{ o.texto }}</option>
        </select>
      </template>

      <!-- Anotaciones. -->
      <div
        v-for="a in delPagina"
        :key="a.id"
        class="anot"
        :class="[`anot-${a.tipo}`, { elegida: a.id === seleccionId, editable: esEditable(a) }]"
        :data-anotacion="a.id"
        :title="esEditable(a) && editandoId !== a.id ? tr.pistaEditar : undefined"
        :style="{ left: `${a.x}px`, top: `${a.y}px`, width: `${a.ancho}px`, height: `${a.alto}px` }"
        @pointerdown="alPulsarAnotacion($event, a)"
        @dblclick.stop="alDobleClic(a)"
      >
        <template v-if="a.tipo === 'texto'">
          <textarea
            v-if="editandoId === a.id"
            :ref="(el) => (refEdicion = el as HTMLTextAreaElement)"
            class="edicion"
            data-no-arrastre
            :value="a.texto"
            :aria-label="t.editarTexto"
            :style="{
              fontSize: `${a.tamano}px`,
              color: a.color,
              fontWeight: a.negrita ? '700' : '400',
            }"
            @input="alEscribir(a, $event)"
            @blur="emit('editar', null)"
            @keydown.esc.stop="salirConEsc"
          ></textarea>
          <div
            v-else
            class="texto"
            :style="{
              fontSize: `${a.tamano}px`,
              color: a.color,
              fontWeight: a.negrita ? '700' : '400',
            }"
          >
            {{ a.texto || t.textoVacio }}
          </div>
        </template>
        <template v-else-if="a.tipo === 'nota'">
          <textarea
            v-if="editandoId === a.id"
            :ref="(el) => (refEdicion = el as HTMLTextAreaElement)"
            class="edicion nota-edicion"
            data-no-arrastre
            :value="a.texto"
            :aria-label="t.editarNota"
            @input="alEscribir(a, $event)"
            @blur="emit('editar', null)"
            @keydown.esc.stop="salirConEsc"
          ></textarea>
          <div v-else class="nota" :style="{ background: a.color }">
            {{ a.texto || t.notaVacia }}
          </div>
        </template>
        <div
          v-else-if="a.tipo === 'sello'"
          class="sello"
          :style="{ color: a.color, borderColor: a.color }"
        >
          {{ a.texto }}
        </div>
        <img
          v-else-if="a.tipo === 'imagen' || a.tipo === 'firma'"
          :src="a.url"
          alt=""
          draggable="false"
          class="imagen"
          :style="estiloImagen(a)"
        />
        <div
          v-else-if="a.tipo === 'resaltado'"
          class="resaltado"
          :style="{ background: a.color }"
        ></div>
        <svg
          v-else
          class="forma"
          :viewBox="`0 0 ${a.ancho} ${a.alto}`"
          :width="a.ancho"
          :height="a.alto"
          overflow="visible"
        >
          <rect
            v-if="a.tipo === 'rectangulo'"
            :x="a.grosor / 2"
            :y="a.grosor / 2"
            :width="Math.max(0, a.ancho - a.grosor)"
            :height="Math.max(0, a.alto - a.grosor)"
            :fill="a.relleno ?? 'none'"
            :stroke="a.color"
            :stroke-width="a.grosor"
          />
          <ellipse
            v-else-if="a.tipo === 'elipse'"
            :cx="a.ancho / 2"
            :cy="a.alto / 2"
            :rx="Math.max(0.5, (a.ancho - a.grosor) / 2)"
            :ry="Math.max(0.5, (a.alto - a.grosor) / 2)"
            :fill="a.relleno ?? 'none'"
            :stroke="a.color"
            :stroke-width="a.grosor"
          />
          <template v-else-if="a.tipo === 'linea' || a.tipo === 'flecha'">
            <line
              :x1="lineaDe(a).desde.x - a.x"
              :y1="lineaDe(a).desde.y - a.y"
              :x2="lineaDe(a).hasta.x - a.x"
              :y2="lineaDe(a).hasta.y - a.y"
              :stroke="a.color"
              :stroke-width="a.grosor"
              stroke-linecap="round"
            />
            <polyline
              v-if="a.tipo === 'flecha'"
              :points="puntaFlecha(a)"
              fill="none"
              :stroke="a.color"
              :stroke-width="a.grosor"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </template>
          <polyline
            v-else-if="a.tipo === 'lapiz'"
            :points="puntosLapiz(a)"
            fill="none"
            :stroke="a.color"
            :stroke-width="a.grosor"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>

      <!-- Lo que se está dibujando. -->
      <div
        v-if="borrador && borrador.herramienta !== 'linea' && borrador.herramienta !== 'flecha'"
        class="borrador"
        :class="{ 'borrador-elipse': borrador.herramienta === 'elipse' }"
        :style="{
          left: `${borrador.caja.x}px`,
          top: `${borrador.caja.y}px`,
          width: `${borrador.caja.ancho}px`,
          height: `${borrador.caja.alto}px`,
        }"
      ></div>
      <svg
        v-if="borrador && (borrador.herramienta === 'linea' || borrador.herramienta === 'flecha')"
        class="borrador-svg"
        :width="pagina.ancho"
        :height="pagina.alto"
      >
        <line
          :x1="borrador.desde.x"
          :y1="borrador.desde.y"
          :x2="borrador.hasta.x"
          :y2="borrador.hasta.y"
          :stroke="perfil.color"
          :stroke-width="perfil.grosor"
          stroke-linecap="round"
        />
      </svg>
      <svg v-if="trazoEnCurso" class="borrador-svg" :width="pagina.ancho" :height="pagina.alto">
        <polyline
          :points="trazoEnCurso"
          fill="none"
          :stroke="perfil.color"
          :stroke-width="perfil.grosor"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>

      <!-- Manijas de la anotación elegida. -->
      <div
        v-if="seleccionada && editandoId !== seleccionada.id"
        class="marco"
        data-no-arrastre
        :style="{
          left: `${seleccionada.x}px`,
          top: `${seleccionada.y}px`,
          width: `${seleccionada.ancho}px`,
          height: `${seleccionada.alto}px`,
        }"
      >
        <span
          v-for="m in MANIJAS"
          :key="m"
          class="manija"
          :data-manija="m"
          :style="{
            left: `${POSICION_MANIJA[m].x * 100}%`,
            top: `${POSICION_MANIJA[m].y * 100}%`,
            cursor: CURSOR_MANIJA[m],
          }"
          @pointerdown="alPulsarManija($event, m)"
        ></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pagina {
  position: relative;
  flex: none;
  margin: 0 auto;
  background: #fff;
  box-shadow: var(--wc-sombra-2);
  border-radius: 2px;
  overflow: hidden;
}
.plano {
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0 0;
  touch-action: none;
  user-select: none;
}
.lienzo {
  position: absolute;
  left: 0;
  top: 0;
  display: block;
}
.error-dibujo {
  position: absolute;
  inset: 40% 10% auto;
  margin: 0;
  color: #b0243f;
  font-size: 13px;
  text-align: center;
}
.enlace {
  position: absolute;
  outline: 1px dashed rgba(46, 144, 250, 0.7);
  outline-offset: 0;
  background: rgba(46, 144, 250, 0.06);
  cursor: help;
}
.campo {
  position: absolute;
  box-sizing: border-box;
  margin: 0;
  padding: 0 2px;
  border: 1px solid rgba(46, 144, 250, 0.55);
  border-radius: 1px;
  background: rgba(46, 144, 250, 0.1);
  color: #101828;
  font-family: Helvetica, Arial, sans-serif;
  user-select: text;
}
.campo:focus {
  outline: 2px solid var(--acento);
  outline-offset: 0;
  background: rgba(255, 255, 255, 0.92);
}
.campo-marca {
  padding: 0;
  accent-color: var(--acento);
}
.anot {
  position: absolute;
  box-sizing: border-box;
  cursor: move;
}
/* Texto y nota: cursor de texto (doble clic, Enter o un clic si ya están elegidos para escribir). */
.anot.editable {
  cursor: text;
}
.anot.elegida {
  outline: calc(1px * var(--inv-zoom)) dashed var(--acento);
  outline-offset: calc(2px * var(--inv-zoom));
}
.texto,
.edicion {
  width: 100%;
  min-height: 100%;
  margin: 0;
  padding: 0;
  font-family: Helvetica, Arial, sans-serif;
  line-height: 1.25;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.edicion {
  height: 100%;
  /* `.plano` quita la selección para arrastrar; en lo que se escribe se devuelve. */
  user-select: text;
  box-sizing: border-box;
  border: none;
  outline: 1px solid var(--acento);
  background: rgba(255, 255, 255, 0.85);
  resize: none;
  overflow: hidden;
}
.nota {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: var(--wc-esp-1);
  border: 0.75px solid #8c731a;
  color: #33260a;
  font:
    9px/1.25 Helvetica,
    Arial,
    sans-serif;
  white-space: pre-wrap;
  overflow: hidden;
  box-shadow: 1px 2px 3px rgba(0, 0, 0, 0.18);
}
.nota-edicion {
  background: #fff4a3;
  font:
    9px/1.25 Helvetica,
    Arial,
    sans-serif;
  padding: var(--wc-esp-1);
}
.sello {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  border: 2.5px solid;
  font:
    700 18px/1 Helvetica,
    Arial,
    sans-serif;
  text-transform: uppercase;
  white-space: nowrap;
  opacity: 0.9;
}
.imagen {
  display: block;
  width: 100%;
  height: 100%;
  /* Entera y con su proporción, aunque la caja no la tuviera: igual que en el PDF guardado. */
  object-fit: contain;
  pointer-events: none;
}
.resaltado {
  width: 100%;
  height: 100%;
  mix-blend-mode: multiply;
  opacity: 0.4;
}
.forma {
  display: block;
  pointer-events: none;
  overflow: visible;
}
.borrador {
  position: absolute;
  border: calc(1.5px * var(--inv-zoom)) dashed var(--acento);
  background: rgba(var(--acento-rgb), 0.08);
  pointer-events: none;
}
.borrador-elipse {
  border-radius: 50%;
}
.borrador-svg {
  position: absolute;
  left: 0;
  top: 0;
  pointer-events: none;
  overflow: visible;
}
.marco {
  position: absolute;
  pointer-events: none;
}
.manija {
  position: absolute;
  box-sizing: border-box;
  width: calc(9px * var(--inv-zoom));
  height: calc(9px * var(--inv-zoom));
  margin: calc(-4.5px * var(--inv-zoom)) 0 0 calc(-4.5px * var(--inv-zoom));
  border: calc(1.5px * var(--inv-zoom)) solid var(--acento);
  border-radius: 2px;
  background: #fff;
  pointer-events: auto;
}
</style>

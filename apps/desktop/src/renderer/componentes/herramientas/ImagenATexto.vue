<script setup lang="ts">
import { useSoltarEnCajon } from '../../composables/useSoltarEnCajon';
import {
  ATAJO_TEXTO_POR_DEFECTO,
  CONFIANZA_DUDOSA,
  enlaceAbrible,
  LISTA_BLANCA_MAX,
  type CodigoOcr,
  type EnlaceOcr,
  type EstadoOcr,
  type ModoOcr,
  type PalabraOcr,
  type PatronOcr,
  type ResultadoOcr,
} from '@pel/core';
import {
  NButton,
  NCheckbox,
  NInput,
  NRadioButton,
  NRadioGroup,
  NSwitch,
  NTooltip,
  useMessage,
  NIcon,
} from 'naive-ui';
import { TrashOutline } from '@vicons/ionicons5';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { InfoPreprocesado } from '../../../shared/ocrPreprocesado';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { formatearDecimal, textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';
import { abrirBitmapVerificado } from '../../utilidades/imagenCanvas';
import { nombreIdioma, tesseractDeInterfaz } from '../../utilidades/nombresIdioma';
import {
  agregarHistorialOcr,
  borrarHistorialOcr,
  guardarPreferenciasOcr,
  historialOcr,
  leerPreferenciasOcr,
  resumenOcr,
  type EntradaHistorialOcr,
} from '../../utilidades/ocrHistorial';
import { prepararImagenOcr, type ImagenPreparada } from '../../utilidades/ocrImagen';
import { ATRIBUTO_ZONA } from '../../utilidades/soltarGlobal';
import Desplegable from '../Desplegable.vue';
import MotorLocal from './MotorLocal.vue';
import { useAvisoGuardado } from '../../composables/useAvisoGuardado';

/**
 * Imagen a texto (OCR, G2d) con Tesseract, todo LOCAL: la imagen nunca sale del equipo. Al estilo
 * de Frog: se captura un área de la pantalla, se suelta, se elige o se pega (Ctrl+V) una imagen;
 * la imagen se mejora antes de leer (se puede ver y apagar); hay modos para texto, códigos y
 * seriales (sin diccionario, con lista blanca y corrección de confundibles), tablas y una línea;
 * las palabras dudosas se resaltan; se leen QR y códigos de barras; los enlaces, correos y
 * teléfonos se pueden abrir o copiar; el resultado se puede corregir, copiar (también solo) o
 * guardar; las últimas lecturas quedan en un historial en memoria. Los datos de cada idioma son
 * descargas opcionales con huella oficial y la lectura corre en un proceso aparte cancelable.
 */
const t = textos.herramientas.imagenATexto;
const tq = textos.qa022.ocr;
const { ejecutar, ocupado } = useAccion();
const message = useMessage();
const { avisarGuardado } = useAvisoGuardado();

interface Imagen {
  nombre: string;
  tipo: string;
  ancho: number;
  alto: number;
  bytes: Uint8Array;
}

const prefs = ref(leerPreferenciasOcr());
watch(prefs, (p) => guardarPreferenciasOcr(p), { deep: true });

const estado = ref<EstadoOcr | null>(null);
const imagen = ref<Imagen | null>(null);
const miniatura = ref<HTMLCanvasElement | null>(null);
const lienzoProcesada = ref<HTMLCanvasElement | null>(null);
const sobre = ref(false);
const elegidos = ref<string[]>([]);
const resultado = ref<ResultadoOcr | null>(null);
const texto = ref('');
const preparada = ref<ImagenPreparada | null>(null);
const verProcesada = ref(false);
const resaltar = ref(true);
const preparando = ref(false);
/** Atajo global de «capturar y leer»: lo que dice el proceso principal. */
const atajoTexto = ref<{ activo: boolean; atajo: string | null } | null>(null);
/** Tras una captura con el atajo o el botón, se lee sola si se puede. */
let leerAlLlegar = false;
const interfaz = computed(() => document.documentElement.lang || 'es');

const instalados = computed(() => estado.value?.idiomas.filter((i) => i.instalado) ?? []);
const puedeLeer = computed(
  () =>
    !!imagen.value &&
    elegidos.value.length > 0 &&
    estado.value?.disponible === true &&
    !ocupado('leer') &&
    !preparando.value,
);

/** Por qué «Leer texto» está apagado (tooltip, QA 0.2.2 H-15); null si no está apagado por el usuario. */
const motivoNoLee = computed((): string | null => {
  if (puedeLeer.value || ocupado('leer') || preparando.value) return null;
  if (estado.value && instalados.value.length === 0) return t.sinIdiomas;
  if (!imagen.value) return tq.sinImagen;
  if (elegidos.value.length === 0) return tq.sinIdiomaElegido;
  return null;
});

/**
 * Sin ningún idioma instalado se recomienda uno solo, el de la interfaz (o inglés), y los demás
 * quedan plegados en «Más idiomas…»: lo que se vino a hacer (la imagen) sigue a la vista (H-15).
 */
const recomendado = computed(() => {
  const e = estado.value;
  if (!e || instalados.value.length > 0) return null;
  const id = tesseractDeInterfaz(interfaz.value);
  return e.idiomas.find((i) => i.id === id) ?? e.idiomas[0] ?? null;
});
const otrosIdiomas = computed(
  () => estado.value?.idiomas.filter((i) => i.id !== recomendado.value?.id) ?? [],
);

const MODOS: ModoOcr[] = ['texto', 'codigo', 'tabla', 'linea'];
const opcionesPatron = computed(() =>
  (['alfanumerico', 'digitos', 'letras'] as PatronOcr[]).map((p) => ({
    label: t.patrones[p],
    value: p,
  })),
);

const palabras = computed<PalabraOcr[]>(() => resultado.value?.palabras ?? []);
const codigos = computed<CodigoOcr[]>(() => resultado.value?.codigos ?? []);
const enlaces = computed<EnlaceOcr[]>(() => resultado.value?.enlaces ?? []);
const dudosas = computed(() => palabras.value.filter((p) => p.confianza < CONFIANZA_DUDOSA));
/** La vista con las palabras resaltadas solo vale mientras el texto no se ha corregido a mano. */
const sinEditar = computed(() => !!resultado.value && texto.value === resultado.value.texto);
const lineasPalabras = computed(() => {
  const r: PalabraOcr[][] = [];
  for (const p of palabras.value) (r[p.linea] ??= []).push(p);
  return r.filter((l) => l.length > 0);
});

/** «Ampliada ×3 · invertida · enderezada 4°» */
function describirProcesado(i: InfoPreprocesado): string {
  const partes: string[] = [];
  partes.push(i.escala > 1 ? rellenar(t.procesado.escala, { n: i.escala }) : t.procesado.sinEscala);
  if (i.invertida) partes.push(t.procesado.invertida);
  if (i.angulo !== 0) partes.push(rellenar(t.procesado.girada, { grados: i.angulo }));
  if (i.sinRuido) partes.push(t.procesado.sinRuido);
  return partes.join(' · ');
}

async function cargar(): Promise<void> {
  const e = await ejecutar('estado', () => api().herramientas.ocrEstado());
  if (!e) return;
  estado.value = e;
  const ids = e.idiomas.filter((i) => i.instalado).map((i) => i.id);
  // Lo elegido que ya no existe se quita; si no queda nada, se propone el primero instalado.
  const vigentes = elegidos.value.filter((i) => ids.includes(i));
  elegidos.value = vigentes.length > 0 ? vigentes : ids.slice(0, 1);
}

async function dibujar(
  lienzo: HTMLCanvasElement | null,
  bytes: Uint8Array,
  tipo: string,
  dim: { ancho: number; alto: number },
  lado: number,
): Promise<void> {
  if (!lienzo) return;
  try {
    // La política de contenido no admite blob: en las imágenes: se dibuja en un canvas.
    const b = await abrirBitmapVerificado(bytes, tipo, dim);
    try {
      const f = Math.min(1, lado / Math.max(b.width, b.height));
      lienzo.width = Math.max(1, Math.round(b.width * f));
      lienzo.height = Math.max(1, Math.round(b.height * f));
      lienzo.getContext('2d')?.drawImage(b, 0, 0, lienzo.width, lienzo.height);
    } finally {
      b.close();
    }
  } catch {
    // Sin vista previa se puede leer igual: el proceso aparte decodifica por su cuenta.
  }
}

/** Cambia con cada imagen: lo que termine de leerse de una anterior ya no se muestra. */
let turnoImagen = 0;

async function mostrar(i: Imagen): Promise<void> {
  turnoImagen += 1;
  imagen.value = i;
  resultado.value = null;
  preparada.value = null;
  texto.value = '';
  await nextTick();
  await dibujar(miniatura.value, i.bytes, i.tipo, i, 260);
  if (leerAlLlegar) {
    leerAlLlegar = false;
    if (puedeLeer.value) await leer();
  }
}

async function abrirRuta(ruta: string): Promise<void> {
  const leida = await ejecutar('abrir', () => api().herramientas.leerImagen(ruta));
  if (leida) {
    await mostrar({
      nombre: leida.nombre,
      tipo: leida.tipo,
      ancho: leida.ancho,
      alto: leida.alto,
      bytes: leida.bytes,
    });
  }
}

async function elegir(): Promise<void> {
  const ruta = await ejecutar('abrir', () => api().sistema.elegirArchivo());
  if (ruta) await abrirRuta(ruta);
}

async function alSoltar(e: DragEvent): Promise<void> {
  e.preventDefault();
  sobre.value = false;
  const archivo = e.dataTransfer?.files?.[0];
  if (archivo) await usarArchivo(archivo);
}

async function usarArchivo(archivo: File): Promise<void> {
  const info = await ejecutar('abrir', () => api().infoArchivo.elegir(archivo));
  if (info && info.tipo === 'archivo') await abrirRuta(info.ruta);
}
// Todo el cajón recibe lo soltado, no solo la zona (H-11).
useSoltarEnCajon((archivos) => {
  if (archivos[0]) void usarArchivo(archivos[0]);
});

const TIPOS_PEGADO: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpeg',
  'image/webp': 'webp',
  'image/bmp': 'bmp',
};

/** Una imagen pegada llega como bytes: se mide con el decodificador de la ventana. */
async function desdeArchivo(f: File): Promise<boolean> {
  const tipo = TIPOS_PEGADO[f.type];
  if (!tipo) return false;
  const bytes = new Uint8Array(await f.arrayBuffer());
  try {
    const b = await createImageBitmap(f);
    const ancho = b.width;
    const alto = b.height;
    b.close();
    await mostrar({ nombre: t.nombrePegada, tipo, ancho, alto, bytes });
    return true;
  } catch {
    return false;
  }
}

async function alPegar(e: ClipboardEvent): Promise<void> {
  const archivo = Array.from(e.clipboardData?.files ?? []).find((f) => f.type in TIPOS_PEGADO);
  if (!archivo) return;
  e.preventDefault();
  if (!(await desdeArchivo(archivo))) message.warning(t.sinImagenPortapapeles);
}

/** Ctrl+V en cualquier parte de la herramienta (salvo dentro de un campo de texto). */
function alPegarGlobal(e: ClipboardEvent): void {
  const destino = e.target as HTMLElement | null;
  if (destino?.closest('input, textarea, [contenteditable="true"]')) return;
  void alPegar(e);
}

async function pegarBoton(): Promise<void> {
  try {
    for (const item of await navigator.clipboard.read()) {
      const mime = item.types.find((m) => m in TIPOS_PEGADO);
      if (!mime) continue;
      const blob = await item.getType(mime);
      if (await desdeArchivo(new File([blob], 'pegada', { type: mime }))) return;
    }
  } catch {
    // sin permiso o vacío
  }
  message.warning(t.sinImagenPortapapeles);
}

/** «Capturar un área»: el selector de región de la captura; lo elegido llega por `captura:imagen-ocr`. */
async function capturar(): Promise<void> {
  const r = await ejecutar('capturar', () => api().captura.iniciar('texto'));
  if (!r) return;
  if (r.ok) {
    leerAlLlegar = true;
    return;
  }
  if (r.codigo === 'captura.permiso_denegado') message.warning(t.capturaPermiso);
  else if (r.codigo === 'captura.ocupada') message.info(t.capturaOcupada);
  else message.error(t.capturaNoDisponible);
}

/** La región capturada espera en memoria (no en disco) y se entrega una sola vez. */
async function recogerCaptura(): Promise<void> {
  let p;
  try {
    p = await api().captura.tomarPendiente('ocr');
  } catch {
    return;
  }
  if (!p) return;
  leerAlLlegar = true;
  await mostrar({
    nombre: t.nombreCaptura,
    tipo: 'png',
    ancho: p.ancho,
    alto: p.alto,
    bytes: p.bytes,
  });
}

async function leer(): Promise<void> {
  const i = imagen.value;
  if (!i || !puedeLeer.value) return;
  resultado.value = null;
  const mio = turnoImagen;
  const p = { ...prefs.value };
  // La imagen procesada se prepara una vez por imagen (y otra si cambia a modo código).
  if (p.preprocesar && (!preparada.value || (p.modo === 'codigo' && !preparada.value.gris))) {
    preparando.value = true;
    try {
      const lista = await prepararImagenOcr(i.bytes, i.tipo, i, p.modo === 'codigo');
      // Llegó otra imagen mientras se preparaba esta: no se guarda como si fuera la suya.
      if (mio !== turnoImagen) return;
      preparada.value = lista;
    } finally {
      preparando.value = false;
    }
  }
  const prep = p.preprocesar ? preparada.value : null;
  // Copias simples: un objeto reactivo de Vue (un Proxy) no cruza el puente de Electron.
  const idiomas = [...elegidos.value];
  const opciones = {
    modo: p.modo,
    codigos: p.codigos,
    ...(prep ? { procesada: prep.procesada } : {}),
    ...(prep?.gris && p.modo === 'codigo' ? { gris: prep.gris } : {}),
    ...(p.modo === 'codigo'
      ? { listaBlanca: p.listaBlanca, patron: p.patron, corregir: p.corregir }
      : {}),
  };
  const r = await ejecutar('leer', () =>
    api().herramientas.ocrReconocer(i.bytes, idiomas, opciones),
  );
  if (!r || mio !== turnoImagen) return;
  resultado.value = r;
  texto.value = r.texto;
  agregarHistorialOcr({
    nombre: i.nombre,
    texto: r.texto,
    confianza: r.confianza,
    modo: r.modo ?? p.modo,
  });
  if (p.copiarAuto && r.texto !== '') {
    const ok = await ejecutar('copiar', async () => {
      await api().sistema.copiar(r.texto);
      return true;
    });
    if (ok) message.success(t.copiadoAuto);
  }
}

watch(verProcesada, async (v) => {
  const p = preparada.value;
  if (!v || !p) return;
  await nextTick();
  await dibujar(lienzoProcesada.value, p.procesada, 'png', p, 520);
});
watch(preparada, async (p) => {
  if (!p || !verProcesada.value) return;
  await nextTick();
  await dibujar(lienzoProcesada.value, p.procesada, 'png', p, 520);
});
// Otra imagen o apagar la mejora: la procesada anterior ya no vale.
watch(
  () => prefs.value.preprocesar,
  (v) => {
    if (!v) verProcesada.value = false;
  },
);

/** Prepara la imagen procesada sin leer (para «Ver imagen procesada»). */
async function alternarProcesada(): Promise<void> {
  const i = imagen.value;
  if (!verProcesada.value && i && !preparada.value) {
    preparando.value = true;
    try {
      preparada.value = await prepararImagenOcr(i.bytes, i.tipo, i, prefs.value.modo === 'codigo');
    } finally {
      preparando.value = false;
    }
    if (!preparada.value) {
      message.warning(t.procesado.noDisponible);
      return;
    }
  }
  verProcesada.value = !verProcesada.value;
}

const cancelar = (): void => void api().herramientas.ocrCancelar();

async function copiar(valor = texto.value): Promise<void> {
  await ejecutar('copiar', () => api().sistema.copiar(valor), { exito: t.copiado });
}

async function abrir(e: EnlaceOcr): Promise<void> {
  const url = enlaceAbrible(e);
  if (!url) return;
  await ejecutar('abrir-enlace', () => api().sistema.abrirUrl(url));
}

/** Un código leído que es una URL se puede abrir. */
const urlDeCodigo = (c: CodigoOcr): string | null => enlaceAbrible({ tipo: 'url', valor: c.texto });

async function guardar(): Promise<void> {
  const destino = await ejecutar('guardar', () => api().sistema.guardarArchivo('texto.txt'));
  if (!destino) return;
  const r = await ejecutar('guardar', () =>
    api().herramientas.guardarSalidaVoz(destino, texto.value, 'txt'),
  );
  if (r) avisarGuardado(r.archivo, rellenar(t.guardado, { ruta: r.archivo }));
}

function restaurar(h: EntradaHistorialOcr): void {
  resultado.value = null;
  texto.value = h.texto;
  void copiar(h.texto);
}

async function instalar(id: string): Promise<void> {
  const ok = await ejecutar('inst-' + id, async () => {
    await api().herramientas.ocrInstalarIdioma(id, true);
    return true;
  });
  if (ok)
    message.success(
      rellenar(textos.herramientas.motoresLocales.listo, {
        nombre: nombreIdioma(id, interfaz.value),
      }),
    );
  await cargar();
}

async function quitar(id: string): Promise<void> {
  const ok = await ejecutar('inst-' + id, async () => {
    await api().herramientas.ocrQuitarIdioma(id, true);
    return true;
  });
  if (ok)
    message.success(
      rellenar(textos.herramientas.motoresLocales.quitado, {
        nombre: nombreIdioma(id, interfaz.value),
      }),
    );
  await cargar();
}

async function leerAtajo(): Promise<void> {
  try {
    const e = await api().captura.leer();
    atajoTexto.value = { activo: e.atajoTextoActivo, atajo: e.config.atajoTexto };
  } catch {
    atajoTexto.value = null;
  }
}

/** El atajo global solo se registra si el usuario lo activa aquí; si otro programa lo usa, no se pisa. */
async function alternarAtajo(activo: boolean): Promise<void> {
  const atajo = activo ? ATAJO_TEXTO_POR_DEFECTO : null;
  const r = await ejecutar('atajo', () => api().captura.guardarConfig({ atajoTexto: atajo }));
  if (!r) return;
  if (!r.atajo.ok) message.warning(rellenar(t.atajoOcupado, { atajo: ATAJO_TEXTO_POR_DEFECTO }));
  else message.success(activo ? t.atajoActivado : t.atajoDesactivado);
  await leerAtajo();
}

let bajaCaptura: (() => void) | null = null;
onMounted(async () => {
  document.addEventListener('paste', alPegarGlobal);
  bajaCaptura = api().on('captura:imagen-ocr', () => void recogerCaptura());
  await cargar();
  void leerAtajo();
  // Una captura con el atajo global abre esta herramienta: se recoge al montar.
  await recogerCaptura();
});
onBeforeUnmount(() => {
  document.removeEventListener('paste', alPegarGlobal);
  bajaCaptura?.();
  if (ocupado('leer')) cancelar();
});
</script>

<template>
  <div class="herr" data-foco="imagen-a-texto">
    <p class="herr-tenue ayuda">{{ t.ayuda }}</p>

    <div
      class="zona"
      :class="{ sobre, 'con-imagen': !!imagen }"
      :data-zona-arrastre="ATRIBUTO_ZONA"
      data-testid="zona-ocr"
      @dragover.prevent="sobre = true"
      @dragleave="sobre = false"
      @drop="alSoltar"
    >
      <canvas v-show="imagen" ref="miniatura" class="miniatura" aria-hidden="true"></canvas>
      <div class="zona-texto">
        <strong v-if="imagen" :title="imagen.nombre">{{ imagen.nombre }}</strong>
        <span v-else>{{ t.zona }}</span>
        <span v-if="imagen" class="herr-tenue">{{ imagen.ancho }}×{{ imagen.alto }} px</span>
        <div class="herr-fila">
          <NButton
            type="info"
            ghost
            :loading="ocupado('capturar')"
            data-testid="ocr-capturar"
            @click="capturar"
          >
            {{ t.capturar }}
          </NButton>
          <NButton type="primary" ghost :loading="ocupado('abrir')" @click="elegir">
            {{ imagen ? t.cambiar : t.elegir }}
          </NButton>
          <NButton type="info" ghost @click="pegarBoton">{{ t.pegar }}</NButton>
        </div>
      </div>
    </div>

    <div class="herr-etiqueta">{{ t.modo }}</div>
    <NRadioGroup v-model:value="prefs.modo" :aria-label="t.modo" data-testid="ocr-modo">
      <NRadioButton v-for="m in MODOS" :key="m" :value="m" :data-modo="m">
        {{ t.modos[m] }}
      </NRadioButton>
    </NRadioGroup>
    <p class="herr-tenue">{{ t.modosAyuda[prefs.modo] }}</p>

    <div v-if="prefs.modo === 'codigo'" class="opciones-codigo" data-testid="ocr-opciones-codigo">
      <label class="campo">
        <span class="herr-etiqueta">{{ t.listaBlanca }}</span>
        <NInput
          v-model:value="prefs.listaBlanca"
          :maxlength="LISTA_BLANCA_MAX"
          :placeholder="'A-Z0-9-'"
          class="herr-mono"
          :aria-label="t.listaBlanca"
        />
        <small class="herr-tenue">{{ t.listaBlancaAyuda }}</small>
      </label>
      <label class="campo">
        <span class="herr-etiqueta">{{ t.patron }}</span>
        <Desplegable
          v-model:value="prefs.patron"
          :options="opcionesPatron"
          :aria-label="t.patron"
        />
      </label>
      <NCheckbox v-model:checked="prefs.corregir">{{ t.corregir }}</NCheckbox>
    </div>

    <div class="herr-etiqueta">{{ t.idiomas }}</div>
    <div v-if="instalados.length" class="herr-fila idiomas" role="group" :aria-label="t.idiomas">
      <NCheckbox
        v-for="i in instalados"
        :key="i.id"
        :checked="elegidos.includes(i.id)"
        :disabled="!elegidos.includes(i.id) && elegidos.length >= 3"
        @update:checked="
          (v: boolean) => (elegidos = v ? [...elegidos, i.id] : elegidos.filter((x) => x !== i.id))
        "
      >
        {{ nombreIdioma(i.id, interfaz) }}
      </NCheckbox>
    </div>
    <p v-else-if="estado" class="aviso-local" data-testid="ocr-sin-idiomas">{{ t.sinIdiomas }}</p>

    <div class="opciones">
      <NCheckbox v-model:checked="prefs.preprocesar" data-testid="ocr-preprocesar">
        {{ t.preprocesar }}
      </NCheckbox>
      <small class="herr-tenue ayuda-opcion">{{ t.preprocesarAyuda }}</small>
      <NCheckbox v-model:checked="prefs.codigos">{{ t.codigos }}</NCheckbox>
      <NCheckbox v-model:checked="prefs.copiarAuto">{{ t.copiarAuto }}</NCheckbox>
    </div>

    <div class="herr-fila">
      <NTooltip :disabled="!motivoNoLee">
        <template #trigger>
          <span class="envoltura-motivo">
            <NButton
              type="primary"
              :disabled="!puedeLeer"
              :loading="ocupado('leer') || preparando"
              data-testid="ocr-leer"
              @click="leer"
            >
              {{ preparando ? t.preparando : ocupado('leer') ? t.leyendo : t.leer }}
            </NButton>
          </span>
        </template>
        {{ motivoNoLee }}
      </NTooltip>
      <NButton v-if="ocupado('leer')" ghost @click="cancelar">{{ t.cancelar }}</NButton>
      <NButton
        v-if="imagen && prefs.preprocesar"
        type="info"
        ghost
        :disabled="preparando"
        data-testid="ocr-ver-procesada"
        @click="alternarProcesada"
      >
        {{ verProcesada ? t.ocultarProcesada : t.verProcesada }}
      </NButton>
    </div>
    <p class="herr-tenue">{{ t.consejo }}</p>

    <figure v-if="verProcesada && preparada" class="procesada" data-testid="ocr-procesada">
      <canvas ref="lienzoProcesada" class="lienzo-procesada" :aria-label="t.verProcesada"></canvas>
      <figcaption class="herr-tenue">{{ describirProcesado(preparada.info) }}</figcaption>
    </figure>

    <template v-if="resultado || texto">
      <div class="herr-etiqueta">{{ t.resultado }}</div>
      <p v-if="resultado && resultado.texto === ''" class="aviso-local" data-testid="ocr-vacio">
        {{ t.vacio }}
      </p>
      <template v-if="resultado && sinEditar && dudosas.length > 0">
        <NCheckbox v-model:checked="resaltar">
          {{ rellenar(t.dudosas, { n: dudosas.length }) }}
        </NCheckbox>
        <div
          v-if="resaltar"
          class="vista-confianza herr-mono"
          data-testid="ocr-confianza"
          :aria-label="t.resaltar"
        >
          <p v-for="(linea, n) in lineasPalabras" :key="n" class="linea-confianza">
            <template v-for="(p, k) in linea" :key="k">
              <mark
                v-if="p.confianza < CONFIANZA_DUDOSA"
                class="dudosa"
                :title="rellenar(t.confianzaPalabra, { confianza: p.confianza })"
                >{{ p.texto }}</mark><span v-else>{{ p.texto }}</span
              >{{ ' ' }}
            </template>
          </p>
        </div>
      </template>
      <NInput
        v-model:value="texto"
        type="textarea"
        :autosize="{ minRows: 6, maxRows: 18 }"
        :aria-label="t.resultado"
        data-testid="ocr-texto"
        :class="{ 'herr-mono': prefs.modo !== 'texto' }"
      />
      <p v-if="resultado" class="herr-tenue">
        {{
          rellenar(t.info, {
            confianza: Math.round(resultado.confianza),
            segundos: formatearDecimal(resultado.segundos, 1),
          })
        }}
        <template v-if="resultado.corregido"> · {{ t.corregido }}</template>
      </p>
      <div class="herr-fila">
        <NButton type="info" ghost :disabled="texto === ''" @click="copiar()">{{
          t.copiar
        }}</NButton>
        <NButton type="success" ghost :disabled="texto === ''" @click="guardar">{{
          t.guardar
        }}</NButton>
      </div>
    </template>

    <template v-if="codigos.length > 0">
      <div class="herr-etiqueta">{{ t.codigosTitulo }}</div>
      <ul class="lista" data-testid="ocr-codigos">
        <li v-for="(c, i) in codigos" :key="i" class="elemento">
          <span class="etiqueta-tipo">{{ c.formato }}</span>
          <span class="valor herr-mono" :title="c.texto">{{ c.texto }}</span>
          <span class="acciones">
            <NButton size="small" type="info" ghost @click="copiar(c.texto)">{{
              t.copiar
            }}</NButton>
            <NButton
              v-if="urlDeCodigo(c)"
              type="primary"
              size="small"
              ghost
              @click="abrir({ tipo: 'url', valor: c.texto })"
              >{{ t.abrir }}</NButton
            >
          </span>
        </li>
      </ul>
    </template>

    <template v-if="enlaces.length > 0">
      <div class="herr-etiqueta">{{ t.enlacesTitulo }}</div>
      <ul class="lista" data-testid="ocr-enlaces">
        <li v-for="(e, i) in enlaces" :key="i" class="elemento" :data-tipo="e.tipo">
          <span class="etiqueta-tipo">{{ t.tipos[e.tipo] }}</span>
          <span class="valor" :title="e.valor">{{ e.valor }}</span>
          <span class="acciones">
            <NButton size="small" type="info" ghost @click="copiar(e.valor)">{{
              t.copiar
            }}</NButton>
            <NButton v-if="enlaceAbrible(e)" type="primary" size="small" ghost @click="abrir(e)">{{
              t.abrir
            }}</NButton>
          </span>
        </li>
      </ul>
    </template>

    <template v-if="historialOcr.length > 0">
      <div class="cabeza-historial">
        <span class="herr-etiqueta">{{ t.historial }}</span>
        <NButton
          type="error"
          size="small"
          ghost
          data-testid="ocr-borrar-historial"
          @click="borrarHistorialOcr"
        >
          <template #icon
            ><NIcon><TrashOutline /></NIcon
          ></template>
          {{ t.borrarHistorial }}
        </NButton>
      </div>
      <small class="herr-tenue">{{ t.historialAyuda }}</small>
      <ul class="lista" data-testid="ocr-historial">
        <li v-for="h in historialOcr" :key="h.id" class="elemento">
          <span class="etiqueta-tipo">{{ h.fecha.toLocaleTimeString(interfaz) }}</span>
          <span class="valor" :title="h.texto">{{ resumenOcr(h.texto) }}</span>
          <span class="acciones">
            <NButton size="small" type="warning" ghost @click="restaurar(h)">{{
              t.restaurar
            }}</NButton>
          </span>
        </li>
      </ul>
    </template>

    <div v-if="atajoTexto" class="fila-atajo">
      <span class="texto-atajo">
        <strong>{{ t.atajo }}</strong>
        <small class="herr-tenue">{{
          rellenar(t.atajoAyuda, { atajo: atajoTexto.atajo ?? ATAJO_TEXTO_POR_DEFECTO })
        }}</small>
      </span>
      <NSwitch
        :value="atajoTexto.activo"
        :loading="ocupado('atajo')"
        :aria-label="t.atajo"
        data-testid="ocr-atajo"
        @update:value="alternarAtajo"
      />
    </div>

    <!-- Sin ningún idioma no se puede leer: este paso va primero (como en Voz a texto). -->
    <section
      class="datos-idioma"
      :class="{ primero: estado && !instalados.length }"
      data-testid="ocr-datos-idioma"
    >
      <h3 class="titulo">{{ t.datosTitulo }}</h3>
      <p class="herr-tenue">{{ t.datosAyuda }}</p>
      <!-- Sin ninguno: solo el recomendado a la vista y el resto plegado (H-15). -->
      <div v-if="estado && recomendado" class="lista-motores" data-testid="ocr-recomendado">
        <MotorLocal
          servicio="ocrdatos"
          :nombre="nombreIdioma(recomendado.id, interfaz)"
          :bytes="recomendado.bytes"
          :instalado="recomendado.instalado"
          :ocupado="ocupado('inst-' + recomendado.id)"
          @instalar="instalar(recomendado.id)"
          @quitar="quitar(recomendado.id)"
        />
        <details v-if="otrosIdiomas.length" class="mas-idiomas" data-testid="ocr-mas-idiomas">
          <summary>{{ tq.masIdiomas }}</summary>
          <div class="lista-motores">
            <MotorLocal
              v-for="i in otrosIdiomas"
              :key="i.id"
              servicio="ocrdatos"
              :nombre="nombreIdioma(i.id, interfaz)"
              :bytes="i.bytes"
              :instalado="i.instalado"
              :ocupado="ocupado('inst-' + i.id)"
              @instalar="instalar(i.id)"
              @quitar="quitar(i.id)"
            />
          </div>
        </details>
      </div>
      <div v-else-if="estado" class="lista-motores">
        <MotorLocal
          v-for="i in estado.idiomas"
          :key="i.id"
          servicio="ocrdatos"
          :nombre="nombreIdioma(i.id, interfaz)"
          :bytes="i.bytes"
          :instalado="i.instalado"
          :ocupado="ocupado('inst-' + i.id)"
          @instalar="instalar(i.id)"
          @quitar="quitar(i.id)"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.ayuda {
  order: -2;
}
.datos-idioma {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.datos-idioma.primero {
  order: -1;
}
.mas-idiomas summary {
  cursor: pointer;
  font-size: var(--wc-texto-sm);
}
.mas-idiomas .lista-motores {
  margin-top: var(--wc-esp-2);
}
.envoltura-motivo {
  display: inline-flex;
}
.zona {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  margin: var(--wc-esp-2) 0;
  padding: var(--wc-esp-4) var(--wc-esp-3);
  border: 2px dashed rgba(var(--acento-rgb), 0.45);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--acento-rgb), 0.05);
  font-size: var(--wc-texto-sm);
}
.zona.sobre {
  background: rgba(var(--acento-rgb), 0.14);
  border-color: var(--acento);
}
.zona.con-imagen {
  border-style: solid;
}
.zona-texto {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.miniatura {
  max-width: 260px;
  max-height: 180px;
  border-radius: var(--wc-radio-sm);
  border: 1px solid var(--wc-borde);
}
.idiomas {
  flex-wrap: wrap;
}
.opciones,
.opciones-codigo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-3) 0;
}
.opciones-codigo {
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.ayuda-opcion {
  margin-top: calc(var(--wc-esp-1) * -1);
  padding-left: var(--wc-esp-6);
}
.procesada {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: var(--wc-esp-2) 0 var(--wc-esp-3);
}
.lienzo-procesada {
  max-width: 100%;
  align-self: flex-start;
  border-radius: var(--wc-radio-sm);
  border: 1px solid var(--wc-borde);
  background: #ffffff;
}
.vista-confianza {
  margin: var(--wc-esp-2) 0;
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.linea-confianza {
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.dudosa {
  padding: 0 var(--wc-esp-1);
  border-radius: var(--wc-radio-sm);
  /* El color de aviso del tema (claro u oscuro), suave de fondo: se lee igual en los dos. */
  background: color-mix(in srgb, var(--texto-aviso) 22%, transparent);
  color: inherit;
  text-decoration: underline dotted var(--texto-aviso);
}
.lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-2) 0 var(--wc-esp-3);
  padding: 0;
  list-style: none;
}
.elemento {
  display: grid;
  grid-template-columns: minmax(80px, auto) minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.etiqueta-tipo {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.valor {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.acciones {
  display: inline-flex;
  gap: var(--wc-esp-2);
}
.cabeza-historial {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  margin-top: var(--wc-esp-4);
}
.fila-atajo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-4);
  margin-top: var(--wc-esp-6);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.texto-atajo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.lista-motores {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.aviso-local {
  margin: 0;
  color: var(--texto-aviso);
  font-size: var(--wc-texto-xs);
}
.titulo {
  margin: var(--wc-esp-6) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
</style>

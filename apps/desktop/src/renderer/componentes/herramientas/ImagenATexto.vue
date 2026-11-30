<script setup lang="ts">
import type { EstadoOcr, ResultadoOcr } from '@pel/core';
import { NButton, NCheckbox, NInput, useMessage } from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';
import { abrirBitmapVerificado } from '../../utilidades/imagenCanvas';
import { nombreIdioma } from '../../utilidades/nombresIdioma';
import { ATRIBUTO_ZONA } from '../../utilidades/soltarGlobal';
import MotorLocal from './MotorLocal.vue';

/**
 * Imagen a texto (OCR, G2d) con Tesseract, todo LOCAL: la imagen nunca sale del equipo. Se elige,
 * se suelta o se pega una imagen (también llega desde la captura de pantalla); el texto leído se
 * puede corregir, copiar o guardar. Los datos de cada idioma son descargas opcionales con huella
 * oficial. La lectura corre en un proceso aparte que se puede cancelar.
 */
const t = textos.herramientas.imagenATexto;
const { ejecutar, ocupado } = useAccion();
const message = useMessage();

interface Imagen {
  nombre: string;
  tipo: string;
  ancho: number;
  alto: number;
  bytes: Uint8Array;
}

const estado = ref<EstadoOcr | null>(null);
const imagen = ref<Imagen | null>(null);
const miniatura = ref<HTMLCanvasElement | null>(null);
const sobre = ref(false);
const elegidos = ref<string[]>([]);
const resultado = ref<ResultadoOcr | null>(null);
const texto = ref('');
const interfaz = computed(() => document.documentElement.lang || 'es');

const instalados = computed(() => estado.value?.idiomas.filter((i) => i.instalado) ?? []);
const puedeLeer = computed(
  () =>
    !!imagen.value &&
    elegidos.value.length > 0 &&
    estado.value?.disponible === true &&
    !ocupado('leer'),
);

async function cargar(): Promise<void> {
  const e = await ejecutar('estado', () => api().herramientas.ocrEstado());
  if (!e) return;
  estado.value = e;
  const ids = e.idiomas.filter((i) => i.instalado).map((i) => i.id);
  // Lo elegido que ya no existe se quita; si no queda nada, se propone el primero instalado.
  const vigentes = elegidos.value.filter((i) => ids.includes(i));
  elegidos.value = vigentes.length > 0 ? vigentes : ids.slice(0, 1);
}

async function mostrar(i: Imagen): Promise<void> {
  imagen.value = i;
  resultado.value = null;
  texto.value = '';
  await nextTick();
  const lienzo = miniatura.value;
  if (!lienzo) return;
  try {
    // La política de contenido no admite blob: en las imágenes: se dibuja en un canvas.
    const b = await abrirBitmapVerificado(i.bytes, i.tipo, i);
    try {
      const f = Math.min(1, 260 / Math.max(b.width, b.height));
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
  if (!archivo) return;
  const info = await ejecutar('abrir', () => api().infoArchivo.elegir(archivo));
  if (info && info.tipo === 'archivo') await abrirRuta(info.ruta);
}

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

async function leer(): Promise<void> {
  const i = imagen.value;
  if (!i || !puedeLeer.value) return;
  resultado.value = null;
  const r = await ejecutar('leer', () => api().herramientas.ocrReconocer(i.bytes, elegidos.value));
  if (r) {
    resultado.value = r;
    texto.value = r.texto;
  }
}

const cancelar = (): void => void api().herramientas.ocrCancelar();

async function copiar(): Promise<void> {
  await ejecutar('copiar', () => api().sistema.copiar(texto.value), { exito: t.copiado });
}

async function guardar(): Promise<void> {
  const destino = await ejecutar('guardar', () => api().sistema.guardarArchivo('texto.txt'));
  if (!destino) return;
  const r = await ejecutar('guardar', () =>
    api().herramientas.guardarSalidaVoz(destino, texto.value, 'txt'),
  );
  if (r) message.success(rellenar(t.guardado, { ruta: r.archivo }));
}

/** Una captura de pantalla enviada desde el editor de captura llega en memoria, una sola vez. */
async function recogerCaptura(): Promise<void> {
  let pendiente;
  try {
    pendiente = await api().captura.tomarPendiente();
  } catch {
    return;
  }
  if (pendiente) {
    await mostrar({
      nombre: t.nombreCaptura,
      tipo: 'png',
      ancho: pendiente.ancho,
      alto: pendiente.alto,
      bytes: pendiente.bytes,
    });
  }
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

onMounted(async () => {
  await cargar();
  await recogerCaptura();
});
onBeforeUnmount(() => {
  if (ocupado('leer')) cancelar();
});
</script>

<template>
  <div class="herr" @paste="alPegar">
    <p class="herr-tenue">{{ t.ayuda }}</p>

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
          <NButton secondary :loading="ocupado('abrir')" @click="elegir">
            {{ imagen ? t.cambiar : t.elegir }}
          </NButton>
          <NButton secondary @click="pegarBoton">{{ t.pegar }}</NButton>
        </div>
      </div>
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
    <p v-else class="aviso-local" data-testid="ocr-sin-idiomas">{{ t.sinIdiomas }}</p>

    <div class="herr-fila">
      <NButton type="primary" :disabled="!puedeLeer" :loading="ocupado('leer')" @click="leer">
        {{ ocupado('leer') ? t.leyendo : t.leer }}
      </NButton>
      <NButton v-if="ocupado('leer')" secondary @click="cancelar">{{ t.cancelar }}</NButton>
    </div>
    <p class="herr-tenue">{{ t.consejo }}</p>

    <template v-if="resultado">
      <div class="herr-etiqueta">{{ t.resultado }}</div>
      <p v-if="resultado.texto === ''" class="aviso-local" data-testid="ocr-vacio">{{ t.vacio }}</p>
      <NInput
        v-model:value="texto"
        type="textarea"
        :autosize="{ minRows: 6, maxRows: 18 }"
        :aria-label="t.resultado"
        data-testid="ocr-texto"
      />
      <p class="herr-tenue">
        {{
          rellenar(t.info, {
            confianza: Math.round(resultado.confianza),
            segundos: resultado.segundos.toFixed(1),
          })
        }}
      </p>
      <div class="herr-fila">
        <NButton secondary :disabled="texto === ''" @click="copiar">{{ t.copiar }}</NButton>
        <NButton secondary :disabled="texto === ''" @click="guardar">{{ t.guardar }}</NButton>
      </div>
    </template>

    <h3 class="titulo">{{ t.datosTitulo }}</h3>
    <p class="herr-tenue">{{ t.datosAyuda }}</p>
    <div v-if="estado" class="lista-motores">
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
  </div>
</template>

<style scoped>
.zona {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  margin: var(--wc-esp-2) 0;
  padding: var(--wc-esp-4) var(--wc-esp-3);
  border: 2px dashed rgba(var(--acento-rgb), 0.45);
  border-radius: 10px;
  background: rgba(var(--acento-rgb), 0.05);
  font-size: 13px;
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
  border-radius: 6px;
  border: 1px solid var(--borde, rgba(128, 128, 128, 0.25));
}
.idiomas {
  flex-wrap: wrap;
}
.lista-motores {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.aviso-local {
  margin: 0;
  color: var(--texto-aviso);
  font-size: 12.5px;
}
.titulo {
  margin: var(--wc-esp-6) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
</style>

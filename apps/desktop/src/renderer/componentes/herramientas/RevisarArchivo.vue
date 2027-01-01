<script setup lang="ts">
import {
  CloudUploadOutline,
  Copy,
  DocumentOutline,
  FolderOpenOutline,
  KeyOutline,
  Open,
  Refresh,
  SaveOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import { combinarVeredicto, MAX_BYTES_REVISAR } from '@pel/core';
import { NButton, NIcon, NInput, useDialog } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type {
  ArchivoRevisado,
  CategoriaAmenaza,
  EstadoRevisarArchivo,
  MotivoVeredictoArchivo,
  ResultadoAntivirusLocal,
  ResultadoPrepararRevision,
  ResultadoVirusTotal,
  SenalRevision,
} from '../../../shared/api';
import { api } from '../../api';
import { useCopiar } from '../../composables/useHerramienta';
import { formatearFecha, formatearNumero, textos } from '../../i18n';
import { mensajeDeError } from '../../utilidades/errores';
import { tamanoLegible } from '../../utilidades/herramientas';
import AvisoPlegable from '../AvisoPlegable.vue';
import BotonPedirAyuda from '../comun/BotonPedirAyuda.vue';

/**
 * Revisar archivo: se arrastra o se elige un archivo y la herramienta junta la huella, el
 * antivirus del equipo, VirusTotal y unas señales en un veredicto explicado. Aquí nunca llega la
 * ruta: el proceso principal la recibe del diálogo o del arrastre y la ventana solo maneja el id
 * de la revisión. El archivo nunca se abre, se ejecuta ni se borra (solo va a la papelera, con
 * confirmación).
 */
const t = textos.p8.revisarArchivo;
const nombreHerramienta = computed(() => textos.herramientas.lista.revisarArchivo.nombre);
const copiar = useCopiar();
const dialogo = useDialog();
const MAX_MB = Math.round(MAX_BYTES_REVISAR / (1024 * 1024));
const URL_CLAVE_VT = 'https://www.virustotal.com/gui/my-apikey';
/** Cada cuánto se pregunta por el análisis de una subida, y cuántas veces como mucho. */
const ESPERA_ANALISIS_MS = 20_000;
const MAX_CONSULTAS_ANALISIS = 30;

type Estado = EstadoRevisarArchivo & {
  clave: { configurada: boolean; final: string | null };
  cifrado: boolean;
};

const estado = ref<Estado | null>(null);
const archivo = ref<ArchivoRevisado | null>(null);
const leyendo = ref(false);
const errorPreparar = ref<string | null>(null);
const errorInesperado = ref<string | null>(null);
const encima = ref(false);

const av = ref<ResultadoAntivirusLocal | null>(null);
const avCargando = ref(false);
const vt = ref<ResultadoVirusTotal | null>(null);
const vtCargando = ref(false);

const claveTexto = ref('');
const guardandoClave = ref(false);
const errorClave = ref<string | null>(null);

const subida = ref<'subiendo' | 'enCola' | 'analizando' | null>(null);
const avisoSubida = ref<string | null>(null);
let temporizador: ReturnType<typeof setTimeout> | null = null;
let consultasAnalisis = 0;

const papeleraHecha = ref(false);
const avisoAccion = ref<string | null>(null);

const motorNombre = computed(() => (estado.value ? t.motores[estado.value.motor] : ''));
const hayClave = computed(() => estado.value?.clave.configurada === true);

async function cargarEstado(): Promise<void> {
  try {
    estado.value = await api().revisarArchivo.estado();
  } catch (e) {
    errorInesperado.value = mensajeDeError(e);
  }
}

/* ───── Elegir o soltar ───── */

/** Una respuesta que llega tarde es del archivo anterior: no se enseña sobre el de ahora. */
const sigue = (a: { id: string }): boolean => archivo.value?.id === a.id;

function limpiar(): void {
  // Se corta lo que quedara del archivo anterior: su resultado ya no interesa.
  if (avCargando.value || vtCargando.value || subida.value) cancelar();
  avCargando.value = false;
  vtCargando.value = false;
  pararEspera();
  archivo.value = null;
  av.value = null;
  vt.value = null;
  errorPreparar.value = null;
  errorInesperado.value = null;
  avisoAccion.value = null;
  avisoSubida.value = null;
  papeleraHecha.value = false;
}

async function recibir(pedir: () => Promise<ResultadoPrepararRevision | null>): Promise<void> {
  if (leyendo.value) return;
  limpiar();
  leyendo.value = true;
  try {
    const r = await pedir();
    if (!r) return;
    if (!r.ok) {
      errorPreparar.value = r.motivo === 'grande' ? t.errores.grande(MAX_MB) : t.errores[r.motivo];
      return;
    }
    archivo.value = r.archivo;
    void revisarAntivirus();
    if (hayClave.value) void consultarVt();
  } catch (e) {
    errorInesperado.value = mensajeDeError(e);
  } finally {
    leyendo.value = false;
  }
}

const elegir = (): Promise<void> => recibir(() => api().revisarArchivo.elegir());

function alSoltar(e: DragEvent): void {
  encima.value = false;
  const archivos = e.dataTransfer?.files;
  if (!archivos || archivos.length === 0) return;
  if (archivos.length > 1) {
    limpiar();
    errorPreparar.value = t.errores.varios;
    return;
  }
  const f = archivos[0]!;
  void recibir(() => api().revisarArchivo.soltado(f));
}

function cancelar(): void {
  void api().revisarArchivo.cancelar();
}

/* ───── Antivirus del equipo ───── */

async function revisarAntivirus(): Promise<void> {
  const a = archivo.value;
  if (!a || avCargando.value) return;
  avCargando.value = true;
  av.value = null;
  try {
    const r = await api().revisarArchivo.antivirus(a.id);
    if (sigue(a)) av.value = r;
  } catch (e) {
    if (sigue(a)) errorInesperado.value = mensajeDeError(e);
  } finally {
    if (sigue(a)) avCargando.value = false;
  }
}

const textoAntivirus = computed((): string | null => {
  const r = av.value;
  if (!r) return null;
  switch (r.estado) {
    case 'limpio':
      return t.antivirus.limpio(t.motores[r.motor]);
    case 'amenaza':
      return t.antivirus.amenaza(t.motores[r.motor]);
    case 'noDisponible':
      if (r.motivo === 'desactivado') return t.antivirus.desactivado(t.motores[r.motor]);
      return r.motor === 'defender' ? t.antivirus.noHayDefender : t.antivirus.noInstalado;
    case 'error':
      return t.antivirus.error(r.codigo);
    default:
      return t.antivirus[r.estado];
  }
});

/* ───── VirusTotal ───── */

async function consultarVt(): Promise<void> {
  const a = archivo.value;
  if (!a || vtCargando.value) return;
  vtCargando.value = true;
  try {
    const r = await api().revisarArchivo.virusTotal(a.id);
    if (sigue(a)) vt.value = r;
  } catch (e) {
    if (sigue(a)) errorInesperado.value = mensajeDeError(e);
  } finally {
    if (sigue(a)) vtCargando.value = false;
  }
}

const datosVt = computed(() => (vt.value?.ok && vt.value.conocido ? vt.value.datos : null));
const vtDesconocido = computed(() => vt.value?.ok === true && !vt.value.conocido);
const falloVt = computed(() => (vt.value && !vt.value.ok ? t.vt.fallos[vt.value.motivo] : null));

async function guardarClave(): Promise<void> {
  if (guardandoClave.value) return;
  errorClave.value = null;
  guardandoClave.value = true;
  try {
    const r = await api().revisarArchivo.guardarClave(claveTexto.value);
    if (!r.ok) {
      errorClave.value = r.motivo === 'formato' ? t.vt.claveFormato : t.vt.sinCifrado;
      return;
    }
    claveTexto.value = '';
    if (estado.value) estado.value = { ...estado.value, clave: r.clave };
    if (archivo.value) void consultarVt();
  } catch (e) {
    errorClave.value = mensajeDeError(e);
  } finally {
    guardandoClave.value = false;
  }
}

async function quitarClave(): Promise<void> {
  try {
    const c = await api().revisarArchivo.borrarClave();
    if (estado.value) estado.value = { ...estado.value, clave: c };
    vt.value = null;
  } catch (e) {
    errorClave.value = mensajeDeError(e);
  }
}

function conseguirClave(): void {
  void api().sistema.abrirUrl(URL_CLAVE_VT);
}

function verEnVirusTotal(): void {
  if (archivo.value) void api().revisarArchivo.verEnVirusTotal(archivo.value.id);
}

/* ───── Subir a VirusTotal (con confirmación) ───── */

// La confirmación la pide un diálogo nativo del proceso principal (explica que lo subido lo
// pueden ver los clientes de VirusTotal): la ventana no puede saltársela.
function pedirSubir(): void {
  if (!archivo.value || subida.value) return;
  void subir();
}

async function subir(): Promise<void> {
  const a = archivo.value;
  if (!a) return;
  avisoSubida.value = null;
  subida.value = 'subiendo';
  try {
    const r = await api().revisarArchivo.subir(a.id, true);
    if (!sigue(a)) return;
    if (!r.ok) {
      subida.value = null;
      if (r.motivo === 'cancelado') return;
      avisoSubida.value =
        r.motivo in t.subir.fallos
          ? t.subir.fallos[r.motivo as keyof typeof t.subir.fallos]
          : t.vt.fallos[r.motivo as keyof typeof t.vt.fallos];
      return;
    }
    subida.value = 'enCola';
    consultasAnalisis = 0;
    esperarAnalisis(r.analisis, a);
  } catch (e) {
    if (!sigue(a)) return;
    subida.value = null;
    errorInesperado.value = mensajeDeError(e);
  }
}

function esperarAnalisis(id: string, a: { id: string }): void {
  temporizador = setTimeout(() => {
    void (async () => {
      temporizador = null;
      consultasAnalisis++;
      try {
        const r = await api().revisarArchivo.analisis(id);
        if (subida.value === null || !sigue(a)) return;
        if (r.ok) {
          if (r.estado === 'terminado') {
            subida.value = null;
            await consultarVt();
            return;
          }
          subida.value = r.estado;
        } else if (r.motivo !== 'cuota') {
          subida.value = null;
          avisoSubida.value =
            r.motivo === 'argumento' ? t.vt.fallos.respuestaRara : t.vt.fallos[r.motivo];
          return;
        }
      } catch (e) {
        if (!sigue(a)) return;
        subida.value = null;
        errorInesperado.value = mensajeDeError(e);
        return;
      }
      if (consultasAnalisis >= MAX_CONSULTAS_ANALISIS) {
        subida.value = null;
        avisoSubida.value = t.subir.tarda;
        return;
      }
      esperarAnalisis(id, a);
    })();
  }, ESPERA_ANALISIS_MS);
}

function pararEspera(): void {
  if (temporizador) clearTimeout(temporizador);
  temporizador = null;
  if (subida.value !== null && subida.value !== 'subiendo') avisoSubida.value = t.subir.tarda;
  subida.value = null;
}

/* ───── Veredicto ───── */

const veredicto = computed(() => {
  const r = av.value;
  return combinarVeredicto({
    antivirus: r && (r.estado === 'limpio' || r.estado === 'amenaza') ? r : null,
    virusTotal: vt.value,
    senales: archivo.value?.senales ?? [],
  });
});
const comprobando = computed(() => avCargando.value || vtCargando.value);

function textoMotivo(m: MotivoVeredictoArchivo): string {
  const motor = m.motor ? t.motores[m.motor] : '';
  const n = m.n ?? 0;
  const total = m.total ?? 0;
  switch (m.codigo) {
    case 'antivirusAmenaza':
      return m.nombre
        ? t.motivos.antivirusAmenaza(motor, m.nombre)
        : t.motivos.antivirusAmenazaSinNombre(motor);
    case 'antivirusLimpio':
      return t.motivos.antivirusLimpio(motor);
    case 'vtMuchos':
      return t.motivos.vtMuchos(n, total);
    case 'vtPocos':
      return t.motivos.vtPocos(n, total);
    case 'vtSospechoso':
      return t.motivos.vtSospechoso(n, total);
    case 'vtLimpio':
      return t.motivos.vtLimpio(total);
    case 'senalAlta':
      return t.motivos.senalAlta(n);
    case 'firmado':
      return m.nombre ? t.motivos.firmado(m.nombre) : t.motivos.firmadoSinNombre;
    default:
      return t.motivos[m.codigo];
  }
}

function textoSenal(s: SenalRevision): string {
  const x = t.senales.textos[s.codigo];
  return typeof x === 'function' ? x(s.dato ?? '') : x;
}

const categoria = (c: CategoriaAmenaza) => t.categorias[c];

/* ───── Acciones ───── */

function pedirPapelera(): void {
  const a = archivo.value;
  if (!a) return;
  dialogo.warning({
    title: t.acciones.confirmarTitulo,
    content: t.acciones.confirmarTexto(a.nombre),
    positiveText: t.acciones.confirmar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: () => {
      void aPapelera(a.id);
    },
  });
}

async function aPapelera(id: string): Promise<void> {
  avisoAccion.value = null;
  try {
    const r = await api().revisarArchivo.papelera(id, true);
    if (r.ok) {
      papeleraHecha.value = true;
      avisoAccion.value = t.acciones.enPapelera;
    } else {
      avisoAccion.value = t.acciones.fallos[r.motivo];
    }
  } catch (e) {
    errorInesperado.value = mensajeDeError(e);
  }
}

function abrirCarpeta(): void {
  if (archivo.value) void api().revisarArchivo.abrirCarpeta(archivo.value.id);
}

const fecha = (ms: number | null): string => (ms === null ? '' : formatearFecha(ms));

onMounted(cargarEstado);
onBeforeUnmount(() => {
  if (temporizador) clearTimeout(temporizador);
  if (leyendo.value || avCargando.value || vtCargando.value || subida.value) cancelar();
});
</script>

<template>
  <div class="herr revisar">
    <p class="herr-tenue parrafo">{{ t.intro }}</p>
    <AvisoPlegable :titulo="t.honestidad.titulo">{{ t.honestidad.texto }}</AvisoPlegable>

    <!-- Elegir o soltar -->
    <section
      v-if="!archivo"
      class="soltar"
      data-zona-arrastre
      :class="{ encima }"
      data-testid="revisar-soltar"
      @dragover.prevent="encima = true"
      @dragleave="encima = false"
      @drop.prevent="alSoltar"
    >
      <NIcon :size="28" aria-hidden="true"><DocumentOutline /></NIcon>
      <strong class="titulo">{{ encima ? t.soltar.suelte : t.soltar.titulo }}</strong>
      <span class="herr-tenue">{{ t.soltar.o }}</span>
      <div class="fila">
        <NButton type="primary" :loading="leyendo" data-testid="revisar-elegir" @click="elegir">
          <template #icon
            ><NIcon><FolderOpenOutline /></NIcon
          ></template>
          {{ t.soltar.elegir }}
        </NButton>
        <NButton v-if="leyendo" ghost data-testid="revisar-cancelar" @click="cancelar">
          {{ textos.acciones.cancelar }}
        </NButton>
      </div>
      <span class="herr-tenue dato">{{ leyendo ? t.leyendo : t.soltar.limite(MAX_MB) }}</span>
    </section>

    <p v-if="errorPreparar" class="herr-error" role="alert" data-testid="revisar-error">
      {{ errorPreparar }}
    </p>
    <div v-if="errorInesperado" class="fila">
      <p class="herr-error" role="alert" data-testid="revisar-error-inesperado">
        {{ errorInesperado }}
      </p>
      <BotonPedirAyuda :error="errorInesperado" :herramienta="nombreHerramienta" size="small" />
    </div>

    <template v-if="archivo">
      <!-- Veredicto -->
      <section
        class="veredicto"
        :data-veredicto="veredicto.veredicto"
        role="status"
        aria-live="polite"
        data-testid="revisar-veredicto"
      >
        <div class="veredicto-cabeza">
          <strong class="veredicto-titulo">{{ t.veredicto.titulos[veredicto.veredicto] }}</strong>
          <span v-if="comprobando" class="herr-tenue dato">{{ t.veredicto.comprobando }}</span>
        </div>
        <p class="parrafo">{{ t.veredicto.resumen[veredicto.veredicto] }}</p>
        <div class="bloque-interno">
          <span class="herr-etiqueta">{{ t.veredicto.porQue }}</span>
          <ul class="lista" data-testid="revisar-motivos">
            <li v-for="(m, i) in veredicto.motivos" :key="i">{{ textoMotivo(m) }}</li>
          </ul>
        </div>
        <div v-if="veredicto.categorias.length" class="bloque-interno">
          <span class="herr-etiqueta">{{ t.veredicto.tipoAmenaza }}</span>
          <ul class="lista" data-testid="revisar-categorias">
            <li v-for="c in veredicto.categorias" :key="c">
              <strong>{{ categoria(c).nombre }}</strong>: {{ categoria(c).texto }}
            </li>
          </ul>
        </div>
      </section>

      <!-- Contadores de VirusTotal -->
      <section v-if="datosVt" class="bloque" aria-labelledby="revisar-contadores">
        <h3 id="revisar-contadores" class="titulo">{{ t.contadores.titulo }}</h3>
        <div class="contadores" data-testid="revisar-contadores">
          <div
            class="contador"
            :data-tono="datosVt.estadisticas.malicioso > 0 ? 'error' : 'neutro'"
          >
            <strong class="cifra">{{ datosVt.estadisticas.malicioso }}</strong>
            <span>{{ t.contadores.malicioso }}</span>
          </div>
          <div
            class="contador"
            :data-tono="datosVt.estadisticas.sospechoso > 0 ? 'aviso' : 'neutro'"
          >
            <strong class="cifra">{{ datosVt.estadisticas.sospechoso }}</strong>
            <span>{{ t.contadores.sospechoso }}</span>
          </div>
          <div class="contador" :data-tono="datosVt.estadisticas.inofensivo > 0 ? 'ok' : 'neutro'">
            <strong class="cifra">{{ datosVt.estadisticas.inofensivo }}</strong>
            <span>{{ t.contadores.inofensivo }}</span>
          </div>
          <div class="contador" data-tono="neutro">
            <strong class="cifra">{{ datosVt.estadisticas.sinDetectar }}</strong>
            <span>{{ t.contadores.sinDetectar }}</span>
          </div>
        </div>
        <span class="herr-tenue dato">{{ t.contadores.deTotal(datosVt.estadisticas.total) }}</span>
      </section>

      <!-- El archivo -->
      <section class="bloque" aria-labelledby="revisar-archivo">
        <h3 id="revisar-archivo" class="titulo">{{ t.archivo.titulo }}</h3>
        <strong class="herr-mono nombre" data-testid="revisar-nombre">{{ archivo.nombre }}</strong>
        <dl class="datos">
          <dt>{{ t.archivo.tamano }}</dt>
          <dd>{{ tamanoLegible(archivo.tamano) }}</dd>
          <dt>{{ t.archivo.tipo }}</dt>
          <dd data-testid="revisar-tipo">{{ t.tipos[archivo.tipo] }}</dd>
          <dt>{{ t.archivo.extension }}</dt>
          <dd>{{ archivo.extension ? `.${archivo.extension}` : t.archivo.sinExtension }}</dd>
          <dt>{{ t.archivo.huella }}</dt>
          <dd class="huella">
            <code class="herr-mono" data-testid="revisar-huella">{{ archivo.sha256 }}</code>
            <NButton
              class="wc-boton-herramienta"
              quaternary
              circle
              size="tiny"
              :aria-label="t.archivo.copiarHuella"
              data-testid="revisar-copiar-huella"
              @click="copiar(archivo.sha256)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
            </NButton>
          </dd>
          <dt>{{ t.archivo.ruta }}</dt>
          <dd class="huella">
            <code class="herr-mono ruta" data-testid="revisar-ruta">{{ archivo.ruta }}</code>
            <NButton
              class="wc-boton-herramienta"
              quaternary
              circle
              size="tiny"
              :aria-label="t.archivo.copiarRuta"
              data-testid="revisar-copiar-ruta"
              @click="copiar(archivo.ruta)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
            </NButton>
          </dd>
        </dl>
        <span v-if="archivo.origen" class="herr-tenue dato" data-testid="revisar-origen">{{
          archivo.origen.sitio
            ? t.archivo.descargado(archivo.origen.sitio)
            : t.archivo.descargadoSinSitio
        }}</span>
      </section>

      <!-- Antivirus del equipo -->
      <section class="bloque" aria-labelledby="revisar-av" data-testid="revisar-antivirus">
        <h3 id="revisar-av" class="titulo">{{ t.antivirus.titulo }}</h3>
        <p v-if="avCargando" class="parrafo">{{ t.antivirus.revisando(motorNombre) }}</p>
        <p v-else-if="textoAntivirus" class="parrafo" data-testid="revisar-antivirus-texto">
          {{ textoAntivirus }}
        </p>
        <ul v-if="av?.estado === 'amenaza'" class="lista">
          <li v-for="a in av.amenazas.length ? av.amenazas : [t.antivirus.sinNombre]" :key="a">
            <code class="herr-mono">{{ a }}</code>
          </li>
        </ul>
        <ul
          v-if="av?.estado === 'noDisponible' && av.instalar.length"
          class="lista ordenes"
          data-testid="revisar-instalar"
        >
          <li v-for="o in av.instalar" :key="o" class="orden">
            <code class="herr-mono">{{ o }}</code>
            <NButton
              class="wc-boton-herramienta"
              quaternary
              circle
              size="tiny"
              :aria-label="textos.p8.colores.copiarValor(o)"
              @click="copiar(o)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
            </NButton>
          </li>
        </ul>
        <div v-if="estado?.antivirus" class="fila">
          <NButton
            type="info"
            ghost
            size="small"
            :loading="avCargando"
            data-testid="revisar-antivirus-repetir"
            @click="revisarAntivirus"
          >
            <template #icon
              ><NIcon><Refresh /></NIcon
            ></template>
            {{ t.antivirus.repetir }}
          </NButton>
        </div>
        <span class="herr-tenue dato">{{ t.antivirus.nota }}</span>
      </section>

      <!-- VirusTotal -->
      <section class="bloque" aria-labelledby="revisar-vt" data-testid="revisar-vt">
        <h3 id="revisar-vt" class="titulo">{{ t.vt.titulo }}</h3>
        <p class="herr-tenue parrafo">{{ t.vt.explicacion }}</p>

        <template v-if="hayClave">
          <p v-if="vtCargando" class="parrafo">{{ t.vt.consultando }}</p>
          <p v-else-if="falloVt" class="herr-error" role="alert" data-testid="revisar-vt-fallo">
            {{ falloVt }}
          </p>
          <p v-else-if="vtDesconocido" class="parrafo" data-testid="revisar-vt-desconocido">
            {{ t.vt.desconocido }}
          </p>
          <template v-if="datosVt">
            <dl class="datos" data-testid="revisar-vt-detalle">
              <template v-if="datosVt.etiqueta">
                <dt>{{ t.vt.detalle.etiqueta }}</dt>
                <dd class="herr-mono">{{ datosVt.etiqueta }}</dd>
              </template>
              <template v-if="datosVt.familias.length">
                <dt>{{ t.vt.detalle.familias }}</dt>
                <dd>{{ datosVt.familias.join(', ') }}</dd>
              </template>
              <template v-if="datosVt.nombre">
                <dt>{{ t.vt.detalle.nombre }}</dt>
                <dd>{{ datosVt.nombre }}</dd>
              </template>
              <template v-if="datosVt.tipo">
                <dt>{{ t.vt.detalle.tipo }}</dt>
                <dd>{{ datosVt.tipo }}</dd>
              </template>
              <template v-if="datosVt.primeraVez">
                <dt>{{ t.vt.detalle.primeraVez }}</dt>
                <dd>{{ fecha(datosVt.primeraVez) }}</dd>
              </template>
              <template v-if="datosVt.ultimoAnalisis">
                <dt>{{ t.vt.detalle.ultimo }}</dt>
                <dd>{{ fecha(datosVt.ultimoAnalisis) }}</dd>
              </template>
              <template v-if="datosVt.reputacion !== null">
                <dt>{{ t.vt.detalle.reputacion }}</dt>
                <dd>{{ formatearNumero(datosVt.reputacion) }}</dd>
              </template>
              <dt>{{ t.vt.detalle.firma }}</dt>
              <dd>
                {{
                  datosVt.firma
                    ? [datosVt.firma.verificado, datosVt.firma.firmante, datosVt.firma.producto]
                        .filter(Boolean)
                        .join(' · ')
                    : t.vt.detalle.sinFirma
                }}
              </dd>
            </dl>
            <span class="herr-tenue dato">{{ t.vt.firmaNota }}</span>
            <details
              v-if="datosVt.detecciones.length"
              class="motores"
              data-testid="revisar-motores"
            >
              <summary>{{ t.vt.detalle.motores(datosVt.detecciones.length) }}</summary>
              <ul class="lista">
                <li v-for="d in datosVt.detecciones" :key="d.motor" class="motor">
                  <strong>{{ d.motor }}</strong>
                  <span class="herr-mono">{{ d.resultado ?? t.vt.detalle.sinNombre }}</span>
                  <span v-if="d.categoria === 'suspicious'" class="herr-tenue">
                    ({{ t.vt.detalle.sospechoso }})</span
                  >
                </li>
              </ul>
            </details>
          </template>

          <p v-if="subida" class="parrafo" role="status" data-testid="revisar-subida">
            {{ t.subir[subida] }}
          </p>
          <p v-if="avisoSubida" class="herr-tenue parrafo" data-testid="revisar-subida-aviso">
            {{ avisoSubida }}
          </p>
          <div class="fila">
            <NButton
              type="info"
              ghost
              size="small"
              :loading="vtCargando"
              data-testid="revisar-vt-consultar"
              @click="consultarVt"
            >
              <template #icon
                ><NIcon><Refresh /></NIcon
              ></template>
              {{ t.vt.consultar }}
            </NButton>
            <NButton
              v-if="!subida"
              type="warning"
              ghost
              size="small"
              data-testid="revisar-subir"
              @click="pedirSubir"
            >
              <template #icon
                ><NIcon><CloudUploadOutline /></NIcon
              ></template>
              {{ t.subir.boton }}
            </NButton>
            <NButton
              v-else
              ghost
              class="wc-boton-neutro"
              size="small"
              data-testid="revisar-esperar"
              @click="pararEspera"
            >
              {{ t.subir.esperar }}
            </NButton>
            <NButton
              type="error"
              ghost
              size="small"
              data-testid="revisar-quitar-clave"
              @click="quitarClave"
            >
              <template #icon
                ><NIcon><KeyOutline /></NIcon
              ></template>
              {{ t.vt.quitarClave }}
            </NButton>
          </div>
          <span v-if="estado?.clave.final" class="herr-tenue dato">{{
            t.vt.claveGuardada(estado.clave.final)
          }}</span>
        </template>

        <template v-else>
          <p class="parrafo">{{ t.vt.sinClave }}</p>
          <div class="campo">
            <label class="herr-etiqueta" for="revisar-clave-vt">{{ t.vt.clave }}</label>
            <NInput
              v-model:value="claveTexto"
              type="password"
              show-password-on="click"
              :maxlength="128"
              :placeholder="t.vt.claveMarcador"
              :input-props="{ id: 'revisar-clave-vt', autocomplete: 'off', spellcheck: false }"
              @keydown.enter.prevent="guardarClave"
            />
          </div>
          <p v-if="errorClave" class="herr-error" role="alert" data-testid="revisar-clave-error">
            {{ errorClave }}
          </p>
          <div class="fila">
            <NButton
              type="success"
              ghost
              size="small"
              :loading="guardandoClave"
              data-testid="revisar-guardar-clave"
              @click="guardarClave"
            >
              <template #icon
                ><NIcon><SaveOutline /></NIcon
              ></template>
              {{ t.vt.guardarClave }}
            </NButton>
            <NButton
              type="primary"
              ghost
              size="small"
              data-testid="revisar-conseguir-clave"
              @click="conseguirClave"
            >
              <template #icon
                ><NIcon><Open /></NIcon
              ></template>
              {{ t.vt.conseguirClave }}
            </NButton>
          </div>
          <span class="herr-tenue dato">{{ t.vt.claveNota }}</span>
          <span class="herr-tenue dato" data-testid="revisar-uso-personal">{{
            textos.p8.revisionIa.vtUsoPersonal
          }}</span>
        </template>
      </section>

      <!-- Señales -->
      <section class="bloque" aria-labelledby="revisar-senales" data-testid="revisar-senales">
        <h3 id="revisar-senales" class="titulo">{{ t.senales.titulo }}</h3>
        <span class="herr-tenue dato">{{ t.senales.nota }}</span>
        <p v-if="!archivo.senales.length" class="parrafo">{{ t.senales.ninguna }}</p>
        <ul v-else class="lista senales">
          <li
            v-for="s in archivo.senales"
            :key="s.codigo"
            class="senal"
            :data-nivel="s.nivel"
            data-testid="revisar-senal"
          >
            <span class="nivel">{{ t.senales.niveles[s.nivel] }}</span>
            <span>{{ textoSenal(s) }}</span>
          </li>
        </ul>
      </section>

      <!-- Qué hacer -->
      <section class="bloque" aria-labelledby="revisar-acciones">
        <h3 id="revisar-acciones" class="titulo">{{ t.acciones.titulo }}</h3>
        <p v-if="avisoAccion" class="parrafo" role="status" data-testid="revisar-aviso-accion">
          {{ avisoAccion }}
        </p>
        <div class="fila" data-testid="revisar-acciones">
          <NButton
            v-if="!papeleraHecha"
            type="error"
            ghost
            data-testid="revisar-papelera"
            @click="pedirPapelera"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
            {{ t.acciones.papelera }}
          </NButton>
          <NButton type="info" ghost data-testid="revisar-ver-vt" @click="verEnVirusTotal">
            <template #icon
              ><NIcon><Open /></NIcon
            ></template>
            {{ t.vt.ver }}
          </NButton>
          <NButton
            v-if="!papeleraHecha"
            type="primary"
            ghost
            data-testid="revisar-abrir-carpeta"
            @click="abrirCarpeta"
          >
            <template #icon
              ><NIcon><FolderOpenOutline /></NIcon
            ></template>
            {{ t.acciones.abrirCarpeta }}
          </NButton>
          <NButton type="success" ghost data-testid="revisar-otro" @click="limpiar">
            {{ t.acciones.otro }}
          </NButton>
        </div>
        <span class="herr-tenue dato">{{ t.acciones.nunca }}</span>
      </section>
    </template>
  </div>
</template>

<style scoped>
.revisar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
.parrafo {
  margin: 0;
}
.fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.soltar {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-6);
  border: 1px dashed var(--wc-borde);
  border-radius: var(--wc-radio-md);
  text-align: center;
}
.soltar.encima {
  border-color: var(--wc-marca);
  background: rgba(var(--wc-marca-rgb), 0.06);
}
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding-top: var(--wc-esp-4);
  border-top: 1px solid var(--wc-borde);
}
.titulo {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}
.dato {
  font-size: 12px;
  overflow-wrap: anywhere;
}
.nombre {
  font-size: 13px;
  overflow-wrap: anywhere;
}
.veredicto {
  --tono: var(--wc-texto-secundario);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4);
  border: 1px solid color-mix(in srgb, var(--tono) 45%, transparent);
  border-left-width: 4px;
  border-left-color: var(--tono);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--tono) 10%, transparent);
}
.veredicto[data-veredicto='limpio'] {
  --tono: var(--wc-etiqueta-ok);
}
.veredicto[data-veredicto='sospechoso'] {
  --tono: var(--wc-etiqueta-aviso);
}
.veredicto[data-veredicto='malicioso'] {
  --tono: var(--wc-etiqueta-error);
}
.veredicto-cabeza {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.veredicto-titulo {
  font-size: 20px;
  color: var(--tono);
}
.bloque-interno {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: 0;
  padding-left: var(--wc-esp-4);
}
.contadores {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--wc-esp-3);
}
.contador {
  --tono: var(--wc-texto-secundario);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-3);
  border: 1px solid color-mix(in srgb, var(--tono) 40%, transparent);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--tono) 8%, transparent);
  font-size: 13px;
}
.contador[data-tono='error'] {
  --tono: var(--wc-etiqueta-error);
}
.contador[data-tono='aviso'] {
  --tono: var(--wc-etiqueta-aviso);
}
.contador[data-tono='ok'] {
  --tono: var(--wc-etiqueta-ok);
}
.cifra {
  font-size: 28px;
  color: var(--tono);
}
.datos {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  margin: 0;
  font-size: 13px;
}
.datos dt {
  color: var(--wc-texto-secundario);
}
.datos dd {
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
}
.huella {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.huella code {
  font-size: 12px;
  overflow-wrap: anywhere;
}
.ordenes {
  list-style: none;
  padding-left: 0;
}
.orden {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.orden code {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
  font-size: 13px;
}
.campo {
  display: flex;
  flex-direction: column;
  max-width: 360px;
}
.motores summary {
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
}
.motores .lista {
  margin-top: var(--wc-esp-2);
}
.motor {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  font-size: 13px;
}
.senales {
  list-style: none;
  padding-left: 0;
  gap: var(--wc-esp-2);
}
.senal {
  --tono: var(--wc-texto-secundario);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-left: 4px solid var(--tono);
  border-radius: var(--wc-radio-sm);
  background: color-mix(in srgb, var(--tono) 8%, transparent);
  font-size: 13px;
}
.senal[data-nivel='alta'] {
  --tono: var(--wc-etiqueta-error);
}
.senal[data-nivel='media'] {
  --tono: var(--wc-etiqueta-aviso);
}
.nivel {
  font-size: 12px;
  font-weight: 600;
  color: var(--tono);
}
</style>

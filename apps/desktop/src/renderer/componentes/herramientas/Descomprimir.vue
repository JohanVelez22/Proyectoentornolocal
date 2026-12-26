<script setup lang="ts">
import Desplegable from '../Desplegable.vue';
import { useSoltarEnCajon } from '../../composables/useSoltarEnCajon';
import { nombreDeRuta } from '@pel/core';
import {
  NAlert,
  NButton,
  NCheckbox,
  NInput,
  NInputNumber,
  NProgress,
  NStep,
  NSteps,
  type SelectOption,
} from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type {
  ListaArchivo,
  PoliticaConflictos,
  ProgresoDescompresion,
  ResultadoDescompresion,
  ResultadoPrueba,
} from '../../../shared/api';
import { api } from '../../api';
import { solicitudes } from '../../composables/solicitudes';
import { mensajeDeError, useAccion } from '../../composables/useAccion';
import { localeIntl, textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';
import { formatoBytes } from '../../utilidades/metricas';
import { contar } from '../../utilidades/plurales';
import { ATRIBUTO_ZONA } from '../../utilidades/soltarGlobal';
import BotonConMotivo from '../comun/BotonConMotivo.vue';
import ErrorConAyuda from '../comun/ErrorConAyuda.vue';

/**
 * Descomprimir (G2h, ampliado en P11a). Se ve el contenido con tamaños ANTES de extraer, se puede
 * marcar qué sacar, probar la integridad sin escribir nada y decidir qué pasa con los nombres que
 * ya existen. La carpeta destino es una nueva junto al archivo (o la que se elija). La ventana no
 * escribe rutas: salen de un diálogo, de soltar el archivo o de un resultado de Buscar. La
 * contraseña (solo ZIP) vive en esta pantalla mientras se usa y viaja una vez al núcleo. Los topes
 * los vuelve a acotar el núcleo.
 */
const t = textos.herramientas.descomprimir;
const td = textos.p11a.descomprimir;
/** «1 archivo», «1 carpeta»: plural según el idioma (QA 0.2.2, H-13). */
const tq = textos.qa022.descomprimir;
const archivosTxt = (n: number): string => contar(tq.archivos, n, localeIntl.value);
const carpetasTxt = (n: number): string => contar(tq.carpetas, n, localeIntl.value);
const { ejecutar, ocupado } = useAccion();

const MAX_FILAS = 200;
const MiB = 1024 * 1024;

const ruta = ref<string | null>(null);
const lista = ref<ListaArchivo | null>(null);
/** null = carpeta nueva junto al archivo. */
const destino = ref<string | null>(null);
const sobrescribir = ref(false);
const politica = ref<PoliticaConflictos>('preguntar');
const contrasena = ref('');
const soloMarcado = ref(false);
const marcados = ref<Set<string>>(new Set());
const sobre = ref(false);
const progreso = ref<ProgresoDescompresion | null>(null);
/** Qué está en marcha (las llamadas van con su try/catch para mostrar el error en la pantalla). */
const tarea = ref<'extraer' | 'probar' | null>(null);
const resultado = ref<ResultadoDescompresion | null>(null);
const prueba = ref<ResultadoPrueba | null>(null);
const error = ref<string | null>(null);

const limiteMb = ref<number | null>(null);
const limiteEntradas = ref<number | null>(null);
const limiteProporcion = ref<number | null>(null);

const nombre = computed(() => (ruta.value ? nombreDeRuta(ruta.value) || ruta.value : ''));
/** «paquete.tar.gz» y «paquete.zip.001» dan la carpeta «paquete». */
const nombreNueva = computed(
  () =>
    nombre.value
      .replace(/\.\d{3}$/, '')
      .replace(/\.tar\.[^.]+$/i, '')
      .replace(/\.[^.]*$/, '') || nombre.value,
);

const limitesPedidos = computed(() => ({
  ...(limiteMb.value ? { bytes: Math.round(limiteMb.value * MiB) } : {}),
  ...(limiteEntradas.value ? { entradas: Math.round(limiteEntradas.value) } : {}),
  ...(limiteProporcion.value ? { proporcion: Math.round(limiteProporcion.value) } : {}),
}));

const filas = computed(() => lista.value?.entradas.slice(0, MAX_FILAS) ?? []);
const sinMostrar = computed(() =>
  lista.value ? Math.max(0, lista.value.entradasTotal - MAX_FILAS) : 0,
);
const bloqueado = computed(() => (lista.value?.bloqueos.length ?? 0) > 0);
const hayConflictos = computed(() => (lista.value?.conflictosTotal ?? 0) > 0);
const hayCifradas = computed(() => (lista.value?.cifradas ?? 0) > 0);
const paso = computed(() => (!lista.value ? 1 : tarea.value || resultado.value ? 3 : 2));

const opcionesPolitica = computed<SelectOption[]>(() =>
  (['preguntar', 'sobrescribir', 'renombrar', 'omitir'] as const).map((p) => ({
    value: p,
    label: td.politica[p],
  })),
);

/** Por qué no se puede extraer todavía (null = se puede). */
const motivoExtraer = computed<string | null>(() => {
  const l = lista.value;
  if (!l || bloqueado.value || l.archivos + l.carpetas === 0) return '';
  if (hayCifradas.value && !contrasena.value) return td.faltaContrasena;
  if (soloMarcado.value && marcados.value.size === 0) return td.faltaSeleccion;
  if (hayConflictos.value) {
    if (politica.value === 'preguntar') return t.pisaTexto;
    if (politica.value === 'sobrescribir' && !sobrescribir.value) return t.pisaTexto;
  }
  return null;
});
const motivoProbar = computed<string | null>(() => {
  if (!lista.value || bloqueado.value) return '';
  if (hayCifradas.value && !contrasena.value) return td.faltaContrasena;
  return null;
});

function limpiarSalida(): void {
  resultado.value = null;
  prueba.value = null;
  error.value = null;
}

async function cargar(nueva: string): Promise<void> {
  limpiarSalida();
  sobrescribir.value = false;
  const cambia = nueva !== ruta.value;
  let l: ListaArchivo;
  try {
    l = await api().herramientas.descomprimirListar(nueva, destino.value, limitesPedidos.value);
  } catch (e) {
    error.value = mensajeDeError(e);
    if (cambia) {
      ruta.value = null;
      lista.value = null;
    }
    return;
  }
  if (cambia) {
    contrasena.value = '';
    politica.value = 'preguntar';
    soloMarcado.value = false;
    marcados.value = new Set();
  }
  ruta.value = nueva;
  lista.value = l;
  limiteMb.value ??= Math.round(l.limites.bytes / MiB);
  limiteEntradas.value ??= l.limites.entradas;
  limiteProporcion.value ??= l.limites.proporcion;
}

async function elegir(): Promise<void> {
  const r = await ejecutar('elegir', () => api().sistema.elegirArchivo());
  if (r) {
    destino.value = null;
    await cargar(r);
  }
}

async function elegirCarpeta(): Promise<void> {
  const r = await ejecutar('elegir', () => api().sistema.elegirCarpeta());
  if (r && ruta.value) {
    destino.value = r;
    await cargar(ruta.value);
  }
}

async function usarNueva(): Promise<void> {
  destino.value = null;
  if (ruta.value) await cargar(ruta.value);
}

async function alSoltar(e: DragEvent): Promise<void> {
  e.preventDefault();
  sobre.value = false;
  const archivo = e.dataTransfer?.files?.[0];
  if (archivo) await usarArchivo(archivo);
}

async function usarArchivo(archivo: File): Promise<void> {
  const info = await ejecutar('elegir', () => api().infoArchivo.elegir(archivo));
  if (info && info.tipo === 'archivo') {
    destino.value = null;
    await cargar(info.ruta);
  }
}
// Todo el cajón recibe lo soltado, no solo la zona (H-11).
useSoltarEnCajon((archivos) => {
  if (archivos[0]) void usarArchivo(archivos[0]);
});

/** Buscar manda aquí un archivo comprimido (ya registrado en el proceso principal). */
function tomarSolicitud(): void {
  const pedido = solicitudes.descomprimir;
  if (!pedido) return;
  solicitudes.descomprimir = null;
  destino.value = null;
  void cargar(pedido);
}
watch(() => solicitudes.descomprimir, tomarSolicitud);

function marcar(nombreEntrada: string, valor: boolean): void {
  const s = new Set(marcados.value);
  if (valor) s.add(nombreEntrada);
  else s.delete(nombreEntrada);
  marcados.value = s;
}
const marcarTodo = (): void => {
  marcados.value = new Set(filas.value.filter((e) => e.estado === 'ok').map((e) => e.nombre));
};
const desmarcarTodo = (): void => {
  marcados.value = new Set();
};

async function extraer(): Promise<void> {
  const origen = ruta.value;
  if (!origen || motivoExtraer.value !== null) return;
  limpiarSalida();
  progreso.value = null;
  tarea.value = 'extraer';
  try {
    resultado.value = await api().herramientas.descomprimirExtraer(origen, destino.value, {
      confirmado: true,
      ...(hayConflictos.value
        ? {
            conflictos: politica.value,
            sobrescribir: politica.value === 'sobrescribir' && sobrescribir.value,
          }
        : {}),
      ...(contrasena.value ? { contrasena: contrasena.value } : {}),
      ...(soloMarcado.value ? { seleccion: [...marcados.value] } : {}),
      limites: limitesPedidos.value,
    });
    if (!resultado.value.cancelado) contrasena.value = '';
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    tarea.value = null;
    progreso.value = null;
  }
}

async function probar(): Promise<void> {
  const origen = ruta.value;
  if (!origen || motivoProbar.value !== null) return;
  limpiarSalida();
  progreso.value = null;
  tarea.value = 'probar';
  try {
    prueba.value = await api().herramientas.descomprimirProbar(origen, {
      ...(contrasena.value ? { contrasena: contrasena.value } : {}),
      limites: limitesPedidos.value,
    });
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    tarea.value = null;
    progreso.value = null;
  }
}

const cancelar = (): void => void api().herramientas.descomprimirCancelar();

function abrirCarpeta(): void {
  const carpeta = resultado.value?.destino;
  if (carpeta) void ejecutar('abrir', () => api().sistema.abrirCarpeta(carpeta));
}

const porcentaje = computed(() => {
  const p = progreso.value;
  if (!p) return 0;
  return p.bytesTotal > 0
    ? Math.min(100, Math.round((p.bytesHechos / p.bytesTotal) * 100))
    : Math.min(100, Math.round((p.archivosHechos / Math.max(1, p.archivosTotal)) * 100));
});

let baja: (() => void) | null = null;
onMounted(() => {
  baja = api().on('descomprimir:progreso', (p) => {
    if (tarea.value) progreso.value = p;
  });
  tomarSolicitud();
});
onBeforeUnmount(() => {
  baja?.();
  if (tarea.value) cancelar();
  contrasena.value = '';
});

const MOTIVO: Record<string, string> = {
  ruta: t.bloqueos.ruta,
  duplicada: t.bloqueos.duplicada,
  cifrada: t.bloqueos.cifrada,
  metodo: t.bloqueos.metodo,
  entradas: t.bloqueos.entradas,
  bytes: t.bloqueos.bytes,
  proporcion: t.bloqueos.proporcion,
};
</script>

<template>
  <div class="herr">
    <p class="herr-tenue">{{ td.ayuda }}</p>
    <NSteps :current="paso" size="small" class="pasos">
      <NStep :title="td.pasos.archivo" />
      <NStep :title="td.pasos.contenido" />
      <NStep :title="td.pasos.extraer" />
    </NSteps>

    <div
      class="zona"
      :class="{ sobre, 'con-archivo': !!ruta }"
      :data-zona-arrastre="ATRIBUTO_ZONA"
      data-testid="zona-descomprimir"
      @dragover.prevent="sobre = true"
      @dragleave="sobre = false"
      @drop="alSoltar"
    >
      <template v-if="!ruta">
        <span>{{ t.zona }}</span>
      </template>
      <template v-else>
        <div class="ficha">
          <strong class="ficha-nombre" :title="ruta">{{ nombre }}</strong>
          <span v-if="lista" class="herr-tenue">{{ formatoBytes(lista.tamArchivo) }}</span>
        </div>
      </template>
      <NButton
        :type="ruta ? 'default' : 'primary'"
        :ghost="!!ruta"
        :class="{ 'wc-boton-herramienta': ruta }"
        :loading="ocupado('elegir')"
        @click="elegir"
      >
        {{ ruta ? t.cambiar : t.elegir }}
      </NButton>
    </div>

    <div v-if="lista" class="cuerpo">
      <div class="herr-fila destino">
        <span class="herr-tenue">{{ t.destino }}</span>
        <strong class="ruta" :title="destino ?? ''">{{
          destino ? destino : rellenar(t.destinoNueva, { nombre: nombreNueva })
        }}</strong>
        <NButton type="info" size="small" ghost @click="elegirCarpeta">{{
          t.elegirCarpeta
        }}</NButton>
        <NButton v-if="destino" size="small" type="primary" ghost @click="usarNueva">{{
          t.usarNueva
        }}</NButton>
      </div>

      <dl class="herr-datos">
        <dt>{{ t.contenido }}</dt>
        <dd>
          {{
            rellenar(tq.resumen, {
              archivos: archivosTxt(lista.archivos),
              carpetas: carpetasTxt(lista.carpetas),
            })
          }}
          · {{ formatoBytes(lista.bytes) }}
        </dd>
      </dl>

      <div v-if="lista.bloqueos.length" class="avisos">
        <NAlert v-for="b in lista.bloqueos" :key="b" type="error">
          {{ MOTIVO[b] ?? b }}
          <template v-if="(b === 'ruta' || b === 'duplicada') && lista.primerProblema">
            <code class="problema">{{ lista.primerProblema }}</code>
          </template>
        </NAlert>
      </div>
      <p v-if="lista.omitidos" class="herr-tenue">
        {{ rellenar(t.omitidos, { n: lista.omitidos }) }}
      </p>

      <div v-if="hayCifradas" class="clave" data-testid="descomprimir-clave">
        <p class="herr-tenue">{{ td.cifradas }}</p>
        <label class="campo">
          <span class="etiqueta">{{ td.contrasena }}</span>
          <NInput
            v-model:value="contrasena"
            type="password"
            show-password-on="click"
            :maxlength="256"
            :input-props="{ autocomplete: 'off' }"
            data-testid="descomprimir-contrasena"
          />
        </label>
      </div>

      <div class="herr-fila">
        <NCheckbox v-model:checked="soloMarcado" data-testid="descomprimir-solo-marcado">{{
          td.soloMarcado
        }}</NCheckbox>
        <template v-if="soloMarcado">
          <span class="herr-tenue">{{ rellenar(td.marcados, { n: marcados.size }) }}</span>
          <NButton type="info" size="tiny" ghost @click="marcarTodo">{{ td.marcarTodo }}</NButton>
          <NButton type="warning" size="tiny" ghost @click="desmarcarTodo">{{
            td.desmarcarTodo
          }}</NButton>
        </template>
      </div>

      <div class="tabla-caja">
        <table class="wc-tabla tabla" :aria-label="t.contenido">
          <thead>
            <tr>
              <th v-if="soloMarcado" class="marca">{{ td.colMarca }}</th>
              <th class="larga">{{ t.colNombre }}</th>
              <th class="num">{{ t.colTam }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(e, i) in filas" :key="i" :class="{ mala: e.estado !== 'ok' }">
              <td v-if="soloMarcado" class="marca">
                <NCheckbox
                  v-if="e.estado === 'ok'"
                  :checked="marcados.has(e.nombre)"
                  :aria-label="e.nombre"
                  @update:checked="(v: boolean) => marcar(e.nombre, v)"
                />
              </td>
              <td class="larga" :title="e.nombre">
                {{ e.nombre }}{{ e.carpeta ? '/' : '' }}
                <em v-if="e.estado !== 'ok'" class="estado">{{ t.estados[e.estado] }}</em>
                <em v-else-if="e.cifrada" class="estado candado">{{ td.conCandado }}</em>
              </td>
              <td class="num">{{ e.carpeta ? '' : formatoBytes(e.tam) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="sinMostrar" class="herr-tenue">{{ rellenar(t.mas, { n: sinMostrar }) }}</p>
      <p v-if="lista.formato !== 'zip'" class="herr-tenue">{{ td.nombresTar }}</p>

      <NAlert
        v-if="hayConflictos"
        type="warning"
        :title="rellenar(t.pisaTitulo, { n: lista.conflictosTotal })"
      >
        <p class="herr-tenue">{{ t.pisaTexto }}</p>
        <ul class="pisa" data-testid="lista-pisa">
          <li v-for="c in lista.conflictos.slice(0, 20)" :key="c">{{ c }}</li>
        </ul>
        <p v-if="lista.conflictosTotal > 20" class="herr-tenue">
          {{ rellenar(t.mas, { n: lista.conflictosTotal - 20 }) }}
        </p>
        <label class="campo politica">
          <span class="etiqueta">{{ td.conflictos }}</span>
          <Desplegable
            v-model:value="politica"
            :options="opcionesPolitica"
            size="small"
            data-testid="descomprimir-politica"
          />
        </label>
        <NCheckbox v-if="politica === 'sobrescribir'" v-model:checked="sobrescribir">{{
          rellenar(t.pisaConfirmar, { n: lista.conflictosTotal })
        }}</NCheckbox>
      </NAlert>

      <details class="avanzado">
        <summary>{{ t.avanzado }}</summary>
        <p class="herr-tenue">{{ t.limitesAyuda }}</p>
        <div class="limites">
          <label>
            <span>{{ t.limiteMb }}</span>
            <NInputNumber v-model:value="limiteMb" :min="1" size="small" @blur="cargar(ruta!)" />
          </label>
          <label>
            <span>{{ t.limiteEntradas }}</span>
            <NInputNumber
              v-model:value="limiteEntradas"
              :min="1"
              size="small"
              @blur="cargar(ruta!)"
            />
          </label>
          <label>
            <span>{{ t.limiteProporcion }}</span>
            <NInputNumber
              v-model:value="limiteProporcion"
              :min="1"
              size="small"
              @blur="cargar(ruta!)"
            />
          </label>
        </div>
      </details>

      <div class="herr-fila">
        <template v-if="!tarea">
          <BotonConMotivo :motivo="motivoExtraer">
            <NButton
              type="primary"
              :disabled="motivoExtraer !== null"
              data-testid="descomprimir-extraer"
              @click="extraer"
            >
              {{ t.extraer }}
            </NButton>
          </BotonConMotivo>
          <BotonConMotivo :motivo="motivoProbar">
            <NButton
              type="info"
              ghost
              :disabled="motivoProbar !== null"
              data-testid="descomprimir-probar"
              @click="probar"
            >
              {{ td.probar }}
            </NButton>
          </BotonConMotivo>
        </template>
        <template v-else>
          <span class="herr-tenue">{{ tarea === 'probar' ? td.probando : t.extrayendo }}</span>
          <NButton ghost data-testid="descomprimir-cancelar" @click="cancelar">{{
            t.cancelar
          }}</NButton>
        </template>
      </div>
      <div v-if="tarea && progreso" class="progreso">
        <NProgress type="line" :percentage="porcentaje" :show-indicator="true" />
        <span class="herr-tenue">{{
          rellenar(t.progreso, {
            hechos: progreso.archivosHechos,
            total: progreso.archivosTotal,
            bytes: formatoBytes(progreso.bytesHechos),
          })
        }}</span>
        <span v-if="progreso.actual" class="herr-tenue actual" :title="progreso.actual">{{
          progreso.actual
        }}</span>
      </div>
    </div>

    <div
      v-if="resultado"
      class="hecho"
      :class="{ neutro: resultado.cancelado }"
      data-testid="resultado-descomprimir"
    >
      <strong class="hecho-titulo">{{
        rellenar(resultado.cancelado ? tq.cancelado : tq.listo, {
          ruta: resultado.destino,
          archivos: archivosTxt(resultado.archivos),
          bytes: formatoBytes(resultado.bytes),
        })
      }}</strong>
      <span v-if="resultado.renombrados" class="herr-tenue">{{
        rellenar(td.renombrados, { n: resultado.renombrados })
      }}</span>
      <span v-if="resultado.saltados" class="herr-tenue">{{
        rellenar(td.saltados, { n: resultado.saltados })
      }}</span>
      <NAlert v-if="resultado.marcaOrigen?.sinMarcar" type="warning" data-testid="aviso-origen">
        {{ rellenar(textos.p11a.origen.sinMarca, { n: resultado.marcaOrigen.sinMarcar }) }}
      </NAlert>
      <div class="herr-fila">
        <NButton type="primary" ghost size="small" @click="abrirCarpeta">{{
          td.abrirCarpeta
        }}</NButton>
      </div>
    </div>
    <div v-else-if="prueba && prueba.correcto" class="hecho" data-testid="prueba-descomprimir">
      <strong class="hecho-titulo">{{
        rellenar(td.pruebaOk, {
          archivos: archivosTxt(prueba.archivos),
          bytes: formatoBytes(prueba.bytes),
        })
      }}</strong>
    </div>
    <NAlert v-else-if="prueba && prueba.cancelado" type="info">{{ td.pruebaCancelada }}</NAlert>
    <NAlert v-else-if="prueba" type="error" data-testid="prueba-descomprimir">
      {{ rellenar(td.pruebaMal, { n: prueba.fallosTotal }) }}
      <ul v-if="prueba.fallos.length" class="pisa">
        <li v-for="f in prueba.fallos.slice(0, 20)" :key="f">{{ f }}</li>
      </ul>
    </NAlert>
    <ErrorConAyuda
      v-else-if="error"
      :mensaje="error"
      :herramienta="textos.herramientas.lista.descomprimir.nombre"
    />

    <p class="herr-tenue">{{ td.formatos }}</p>
  </div>
</template>

<style scoped>
.pasos {
  margin: var(--wc-esp-1) 0;
}
.cuerpo,
.avisos,
.clave {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.zona {
  display: flex;
  align-items: center;
  justify-content: space-between;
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
.zona.con-archivo {
  border-style: solid;
}
.ficha {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.ficha-nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.destino {
  flex-wrap: wrap;
}
.ruta {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  max-width: 320px;
}
.politica {
  margin: var(--wc-esp-2) 0;
}
.etiqueta {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.tabla-caja {
  max-height: 240px;
  overflow: auto;
}
.tabla {
  width: 100%;
  border-collapse: collapse;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.tabla th,
.tabla td {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  text-align: start;
  border-bottom: 1px solid var(--borde, rgba(var(--wc-tinte-rgb), 0.25));
}
.tabla .num {
  text-align: end;
  white-space: nowrap;
}
.tabla .marca {
  width: 1%;
  white-space: nowrap;
}
.tabla tr.mala td {
  color: var(--peligro, #c0392b);
}
.estado {
  margin-inline-start: var(--wc-esp-2);
  font-style: normal;
  font-size: var(--wc-texto-xs);
}
.candado {
  color: var(--wc-texto-secundario);
}
.pisa {
  margin: var(--wc-esp-1) 0 var(--wc-esp-2);
  padding-inline-start: var(--wc-esp-4);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  max-height: 140px;
  overflow: auto;
}
.problema {
  display: block;
  margin-top: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
.avanzado summary {
  cursor: pointer;
  font-size: var(--wc-texto-sm);
}
.limites {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.limites label {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
}
.progreso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.actual {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
/* Operación bien terminada: verde esmeralda (el del tema, con contraste AA en claro y oscuro). */
.hecho {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid var(--texto-ok);
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--texto-ok) 10%, transparent);
}
.hecho-titulo {
  color: var(--texto-ok);
  font-size: var(--wc-texto-sm);
  overflow-wrap: anywhere;
}
.hecho.neutro {
  border-color: var(--wc-borde);
  background: transparent;
}
.hecho.neutro .hecho-titulo {
  color: inherit;
}
</style>

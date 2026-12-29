<script setup lang="ts">
import {
  AddCircleOutline,
  ChevronDown,
  CloudDownloadOutline,
  FlaskOutline,
  Play,
  ShieldCheckmarkOutline,
  Sparkles,
  StopCircleOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { EjecutorPruebas, EstadoPruebas, ResultadoPruebas, Sitio } from '../../shared/api';
import { api } from '../api';
import { solucionarConIa } from '../composables/solucionar';
import { useAccion } from '../composables/useAccion';
import { useDesplazamientoPegado } from '../composables/useDesplazamientoPegado';
import BotonIrAlFinal from './BotonIrAlFinal.vue';
import { localeIntl, textos } from '../i18n';
import { mensajeDeError } from '../utilidades/errores';
import { destinoVersion } from '../utilidades/foco';
import { comandoATexto, duracionCorta } from '../utilidades/tareas';
import ConfiarProyecto from './ConfiarProyecto.vue';
import Desplegable from './Desplegable.vue';

/**
 * Pruebas del proyecto (G5b): cuenta los archivos de prueba, detecta con qué se ejecutan, muestra
 * el comando exacto y solo lo lanza al pulsar «Ejecutar pruebas». La salida llega en vivo; queda el
 * último resultado con el nombre de las que fallaron. Sin pruebas, ofrece crear la primera.
 */
const props = defineProps<{ sitio: Sitio }>();
const emit = defineEmits<{ preparar: [sitio: Sitio] }>();

const t = textos.pruebasSitio;
const tp = textos.r21.pruebasProyecto;
const router = useRouter() as ReturnType<typeof useRouter> | undefined;
const { ejecutar, ocupado } = useAccion();

/** Líneas que se muestran como mucho (las más recientes). */
const MAX_LINEAS = 2000;

const abierto = ref(false);
const estado = ref<EstadoPruebas | null>(null);
const elegido = ref<EjecutorPruebas | null>(null);
const corriendo = ref(false);
const lineas = ref<string[]>([]);
const ultimo = ref<ResultadoPruebas | null>(null);
const salida = ref<HTMLElement | null>(null);
const idPanel = computed(() => `pruebas-${props.sitio.id}`);

/** Nombres propios: iguales en todos los idiomas. */
const NOMBRES: Partial<Record<EjecutorPruebas, string>> = {
  node: 'Node.js (node --test)',
  bun: 'Bun',
  deno: 'Deno',
  django: 'Django',
  unittest: 'unittest',
  go: 'Go',
  cargo: 'Cargo (Rust)',
  dotnet: '.NET',
  maven: 'Maven',
  gradle: 'Gradle',
  rails: 'Rails',
};
/** «npm:test:e2e» → «npm · test:e2e». */
const nombreEjecutor = (id: EjecutorPruebas): string =>
  NOMBRES[id] ??
  (t.ejecutores as Partial<Record<EjecutorPruebas, string>>)[id] ??
  id.replace(':', ' · ');

/** Lo que falta instalar para poder ejecutarlas, con su pantalla de Versiones. */
const SERVICIO_DE: Record<string, string> = {
  'Node.js': 'node',
  Python: 'python',
  Go: 'go',
  Rust: 'rust',
  Bun: 'bun',
  Deno: 'deno',
  Ruby: 'ruby',
  '.NET': 'dotnet',
};
const programaQueFalta = computed(() => SERVICIO_DE[ultimo.value?.faltaPrograma ?? ''] ?? null);
const mensajeUltimo = computed(() =>
  ultimo.value?.faltaPrograma
    ? mensajeDeError({
        codigo: 'runtimes.falta_runtime',
        datos: { nombre: ultimo.value.faltaPrograma },
      })
    : (ultimo.value?.mensaje ?? ''),
);

const fallidas = computed(() => (corriendo.value ? [] : (ultimo.value?.nombresFallidas ?? [])));
/** Parte de la barra que ocupan las que pasaron, si se saben las dos cifras. */
const proporcion = computed(() => {
  const r = ultimo.value;
  const total = (r?.pasadas ?? 0) + (r?.fallidas ?? 0);
  return !corriendo.value && total > 0 ? Math.round(((r?.pasadas ?? 0) / total) * 100) : null;
});
const bloqueada = computed(
  () => estado.value?.base === 'bloqueada' && detectado.value?.comando[0] === 'php',
);

/** Lleva el encargo escrito a «Editar con IA»: allí se ve cada cambio antes de guardarlo. */
function conIa(texto: string): void {
  solucionarConIa(router, {
    sitioId: props.sitio.id,
    texto,
    origen: { seccion: 'pruebas', clave: 'pruebas', titulo: t.etiqueta },
  });
}
function corregirConIa(): void {
  conIa([tp.encargoCorregir, ...fallidas.value.map((n) => `- ${n}`)].join('\n').slice(0, 3500));
}
async function crearEjemplo(): Promise<void> {
  await ejecutar('crear', () => api().pruebas.crearEjemplo(props.sitio.id, true), {
    exito: tp.creada(estado.value?.ejemplo ?? ''),
  });
  await cargar();
}

const detectado = computed(
  () => estado.value?.ejecutores.find((e) => e.id === elegido.value) ?? null,
);
const opciones = computed(() =>
  (estado.value?.ejecutores ?? []).map((e) => ({ label: nombreEjecutor(e.id), value: e.id })),
);

const fecha = (iso: string): string =>
  new Date(iso).toLocaleString(localeIntl.value, { dateStyle: 'medium', timeStyle: 'short' });

const resumen = computed(() => {
  if (corriendo.value) return t.enCurso;
  const r = ultimo.value;
  if (!r)
    return estado.value && estado.value.ejecutores.length === 0 ? t.sinPruebas : t.sinEjecutar;
  const partes = [t.estado[r.estado]];
  if (r.pasadas !== null) partes.push(t.pasadas(r.pasadas));
  if (r.fallidas !== null && r.fallidas > 0) partes.push(t.fallidas(r.fallidas));
  return partes.join(' · ');
});

async function cargar(): Promise<void> {
  const sitioId = props.sitio.id;
  const e = await ejecutar('cargar', () => api().pruebas.estado(sitioId), {
    tituloError: t.errorCargar,
  });
  if (!e || props.sitio.id !== sitioId) return;
  estado.value = e;
  ultimo.value = e.ultimo;
  if (!e.ejecutores.some((x) => x.id === elegido.value)) {
    elegido.value =
      e.ultimo?.ejecutor && e.ejecutores.some((x) => x.id === e.ultimo?.ejecutor)
        ? e.ultimo.ejecutor
        : (e.ejecutores[0]?.id ?? null);
  }
  if (e.enCurso) {
    corriendo.value = true;
    lineas.value = e.enCurso.salida;
  } else if (!corriendo.value) {
    lineas.value = e.ultimo?.salida ?? [];
  }
}

watch(abierto, (v) => {
  if (v) void cargar();
});
// Confiar desde otra sección de la tarjeta (Git, Tareas, Pruebas): esta no se queda con el aviso viejo.
watch(
  () => props.sitio.confiado,
  () => {
    if (abierto.value) void cargar();
  },
);

/** La salida sigue al final solo si la persona no subió a leer (subir suelta siempre). */
const desplazamiento = useDesplazamientoPegado(salida, { umbral: 24 });
async function bajarAlFinal(): Promise<void> {
  await desplazamiento.seguir();
}

let baja: (() => void) | null = null;
onMounted(() => {
  // El último resultado se lee sin desplegar: el resumen de la cabecera lo muestra.
  void api()
    .pruebas.estado(props.sitio.id)
    .then((e) => {
      ultimo.value = e.ultimo;
      estado.value ??= e;
      if (e.enCurso) corriendo.value = true;
    })
    .catch(() => undefined);
  baja = api().on('pruebas:evento', (e) => {
    if (e.sitioId !== props.sitio.id) return;
    if (e.tipo === 'lineas') {
      lineas.value.push(...e.lineas);
      if (lineas.value.length > MAX_LINEAS)
        lineas.value.splice(0, lineas.value.length - MAX_LINEAS);
      void bajarAlFinal();
    } else {
      corriendo.value = false;
      ultimo.value = e.resultado;
    }
  });
});
onBeforeUnmount(() => baja?.());

async function correr(): Promise<void> {
  const d = detectado.value;
  if (!d || corriendo.value) return;
  corriendo.value = true;
  lineas.value = [];
  const r = await ejecutar('ejecutar', () =>
    api().pruebas.ejecutar(props.sitio.id, d.id, [...d.comando], d.huella, true),
  );
  corriendo.value = false;
  if (r) {
    ultimo.value = r;
    if (lineas.value.length === 0) lineas.value = r.salida;
  } else {
    // El comando cambió o no se pudo: se vuelve a detectar lo que hay.
    void cargar();
  }
}

function cancelar(): void {
  void ejecutar('cancelar', () => api().pruebas.cancelar(props.sitio.id));
}
</script>

<template>
  <div class="pruebas">
    <div class="cabeza">
      <span class="etiqueta">{{ t.etiqueta }}</span>
      <div class="detalle">
        <span
          class="tenue"
          :class="{
            ok: !corriendo && ultimo?.estado === 'ok',
            mal: !corriendo && (ultimo?.estado === 'fallo' || ultimo?.estado === 'error'),
          }"
          data-testid="pruebas-resumen"
          >{{ resumen }}</span
        >
        <NButton
          text
          size="tiny"
          type="primary"
          class="desplegar"
          :aria-expanded="abierto"
          :aria-controls="idPanel"
          @click="abierto = !abierto"
        >
          {{ abierto ? t.ocultar : t.mostrar }}
          <NIcon class="chevron" :class="{ girado: abierto }" aria-hidden="true"
            ><ChevronDown
          /></NIcon>
        </NButton>
      </div>
    </div>

    <div v-if="abierto" :id="idPanel" class="panel">
      <p class="intro">{{ tp.que }}</p>
      <!-- Dependencias sin instalar: sin ellas las pruebas no arrancan (o no se ven). -->
      <div v-if="estado?.falta" class="nota" role="note" data-testid="pruebas-falta">
        <span>{{ estado.falta === 'composer' ? tp.faltaComposer : tp.faltaNode }}</span>
        <NButton size="small" type="success" ghost @click="emit('preparar', sitio)">
          <template #icon
            ><NIcon><CloudDownloadOutline /></NIcon
          ></template>
          {{ tp.instalar }}
        </NButton>
      </div>
      <div
        v-if="estado && estado.ejecutores.length === 0"
        class="vacio"
        data-testid="pruebas-vacio"
      >
        <NIcon :size="24" aria-hidden="true"><FlaskOutline /></NIcon>
        <strong>{{ tp.vacioTitulo }}</strong>
        <span class="tenue">{{ tp.vacio }}</span>
        <ConfiarProyecto
          v-if="estado.ejemplo && !estado.confiado && !sitio.pendiente"
          :sitio-id="sitio.id"
          :texto="t.noConfiado"
          @confiado="cargar"
        />
        <div class="acciones">
          <NButton
            v-if="estado.ejemplo && estado.confiado"
            size="small"
            type="success"
            ghost
            :loading="ocupado('crear')"
            :title="estado.ejemplo"
            data-testid="pruebas-crear"
            @click="crearEjemplo"
          >
            <template #icon
              ><NIcon><AddCircleOutline /></NIcon
            ></template>
            {{ tp.crear }}
          </NButton>
          <NButton
            size="small"
            type="primary"
            ghost
            data-testid="pruebas-crear-ia"
            @click="conIa(tp.encargoCrear)"
          >
            <template #icon
              ><NIcon><Sparkles /></NIcon
            ></template>
            {{ tp.crearIa }}
          </NButton>
        </div>
      </div>
      <template v-else-if="estado">
        <div v-if="estado.archivos.total" class="fila" data-testid="pruebas-archivos">
          <span class="nombre">{{ tp.archivosTxt(estado.archivos.total) }}</span>
          <code v-for="a in estado.archivos.muestra.slice(0, 3)" :key="a" class="comando">{{
            a
          }}</code>
          <small v-if="estado.archivos.total > 3" class="tenue">{{
            tp.verMas(estado.archivos.total - 3)
          }}</small>
        </div>
        <div class="fila">
          <span class="nombre">{{ t.ejecutor }}</span>
          <Desplegable
            v-model:value="elegido"
            size="small"
            class="ejecutor"
            :options="opciones"
            :disabled="corriendo"
            :aria-label="t.ejecutor"
          />
        </div>
        <div v-if="detectado" class="fila">
          <span class="nombre">{{ t.comando }}</span>
          <code class="comando" data-testid="pruebas-comando">{{
            comandoATexto(detectado.comando)
          }}</code>
        </div>
        <div v-if="detectado?.scripts" class="scripts" data-testid="pruebas-scripts">
          <span class="nombre">{{ t.scripts }}</span>
          <dl>
            <template v-for="k in ['pretest', 'test', 'posttest'] as const" :key="k">
              <template v-if="detectado.scripts[k] !== undefined">
                <dt>{{ k }}</dt>
                <dd>
                  <code class="comando">{{ detectado.scripts[k] }}</code>
                </dd>
              </template>
            </template>
          </dl>
        </div>
        <p
          v-if="detectado?.comando[0] === 'php' && estado.base !== 'propia'"
          class="base"
          :class="bloqueada ? 'mal' : 'ok'"
          role="note"
          data-testid="pruebas-base"
        >
          <NIcon :size="16" aria-hidden="true"><ShieldCheckmarkOutline /></NIcon>
          {{ bloqueada ? tp.bloqueada : tp.memoria }}
        </p>
        <small class="tenue">{{ t.ayuda }}</small>
        <small v-if="detectado" class="aviso" role="note" data-testid="pruebas-codigo-repo">{{
          detectado.id === 'pnpm' || detectado.id === 'yarn'
            ? `${t.codigoRepo} ${t.corepack}`
            : t.codigoRepo
        }}</small>
        <!-- No confiado: se dice y el botón «Confiar en este proyecto» está aquí mismo. -->
        <ConfiarProyecto
          v-if="!estado.confiado && !sitio.pendiente"
          :sitio-id="sitio.id"
          :texto="t.noConfiado"
          @confiado="cargar"
        />
        <small
          v-else-if="!estado.confiado"
          class="mal"
          role="note"
          data-testid="pruebas-no-confiado"
          >{{ t.noConfiado }}</small
        >

        <div class="acciones">
          <NButton
            v-if="!corriendo"
            size="small"
            type="success"
            ghost
            :disabled="!detectado || !estado.confiado || bloqueada"
            data-testid="pruebas-ejecutar"
            @click="correr"
          >
            <template #icon
              ><NIcon><Play /></NIcon
            ></template>
            {{ t.ejecutar }}
          </NButton>
          <NButton
            v-else
            size="small"
            type="error"
            ghost
            :loading="ocupado('cancelar')"
            data-testid="pruebas-cancelar"
            @click="cancelar"
          >
            <template #icon
              ><NIcon><StopCircleOutline /></NIcon
            ></template>
            {{ t.cancelar }}
          </NButton>
          <span v-if="!corriendo && ultimo" class="tenue metricas" data-testid="pruebas-metricas">
            <span v-if="ultimo.pasadas !== null" class="ok">{{ t.pasadas(ultimo.pasadas) }}</span>
            <span v-if="ultimo.fallidas !== null" :class="{ mal: ultimo.fallidas > 0 }">{{
              t.fallidas(ultimo.fallidas)
            }}</span>
            <span>{{ t.duracion(duracionCorta(ultimo.duracionMs)) }}</span>
            <span>{{ t.ultimo(fecha(ultimo.inicio)) }}</span>
          </span>
        </div>
        <div
          v-if="proporcion !== null"
          class="barra"
          role="img"
          :aria-label="resumen"
          data-testid="pruebas-barra"
        >
          <span :style="{ width: `${proporcion}%` }" />
        </div>
        <!-- Qué falló, por su nombre, y quién lo puede corregir. -->
        <section v-if="fallidas.length" class="fallidas" data-testid="pruebas-fallidas">
          <strong>{{ tp.fallaron }}</strong>
          <ul>
            <li v-for="n in fallidas" :key="n">{{ n }}</li>
          </ul>
          <NButton
            size="small"
            type="primary"
            ghost
            data-testid="pruebas-corregir"
            @click="corregirConIa"
          >
            <template #icon
              ><NIcon><Sparkles /></NIcon
            ></template>
            {{ tp.corregirIa }}
          </NButton>
        </section>
        <div v-if="!corriendo && ultimo?.mensaje" class="nota" role="alert">
          <span class="mal">{{ mensajeUltimo }}</span>
          <NButton
            v-if="programaQueFalta"
            size="small"
            type="success"
            ghost
            data-testid="pruebas-instalar-programa"
            @click="router?.push(destinoVersion(programaQueFalta))"
          >
            <template #icon
              ><NIcon><CloudDownloadOutline /></NIcon
            ></template>
            {{ textos.acciones.instalar }}
          </NButton>
        </div>

        <div v-if="lineas.length || corriendo" class="zona-salida">
          <pre
            ref="salida"
            class="salida"
            tabindex="0"
            :aria-label="t.salida"
            :aria-busy="corriendo"
            data-testid="pruebas-salida"
            @scroll.passive="desplazamiento.alDesplazar"
            @wheel.passive="desplazamiento.alRueda"
            >{{ lineas.length ? lineas.join('\n') : t.sinSalida }}</pre>
          <BotonIrAlFinal
            :visible="desplazamiento.mostrarBoton.value"
            @ir="desplazamiento.irAlFinal"
          />
        </div>
        <small class="tenue">{{ t.enmascarado }}</small>
      </template>
    </div>
  </div>
</template>

<style scoped>
.zona-salida {
  position: relative;
}
.pruebas {
  font-size: var(--wc-texto-sm);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: calc(var(--wc-esp-6) + var(--wc-esp-1));
}
.etiqueta {
  font-weight: 500;
  color: var(--wc-texto-secundario);
  flex: none;
}
.detalle {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  min-width: 0;
  flex: 1;
}
.tenue {
  color: var(--wc-texto-secundario);
}
.ok {
  color: var(--texto-ok);
}
.mal {
  color: var(--texto-error);
}
.desplegar {
  font-size: var(--wc-texto-xs);
}
.chevron {
  margin-left: var(--wc-esp-1);
  transition: transform 0.15s ease;
}
.chevron.girado {
  transform: rotate(180deg);
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-2) 0 var(--wc-esp-1);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  /* El mismo fondo que los paneles de PHP y Nginx de la tarjeta. */
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.intro {
  margin: 0;
  color: var(--wc-texto-secundario);
}
.nota {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  color: var(--texto-aviso);
}
.vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  text-align: center;
}
.vacio .acciones {
  justify-content: center;
}
.base {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  margin: 0;
}
.base .n-icon {
  flex: none;
  margin-top: 1px;
}
.barra {
  height: 6px;
  overflow: hidden;
  border-radius: 3px;
  background: var(--texto-error);
}
.barra span {
  display: block;
  height: 100%;
  background: var(--texto-ok);
}
.fallidas {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
}
.fallidas ul {
  max-height: 160px;
  margin: 0;
  padding-left: var(--wc-esp-4);
  overflow: auto;
}
.fallidas li {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
.fila {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.nombre {
  font-weight: 500;
  min-width: 9ch;
}
.ejecutor {
  width: calc(var(--wc-esp-8) * 8);
  max-width: 100%;
}
.comando {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm, 4px);
  background: var(--wc-superficie-hundida);
  overflow-wrap: anywhere;
}
.scripts {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.scripts dl {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-2);
  margin: 0;
  min-width: 0;
  flex: 1;
}
.scripts dt {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.scripts dd {
  margin: 0;
  min-width: 0;
}
.aviso {
  color: var(--texto-aviso);
  font-weight: 500;
}
.acciones {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  margin-top: var(--wc-esp-1);
}
.metricas {
  display: inline-flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  font-size: var(--wc-texto-xs);
}
.salida {
  margin: 0;
  min-height: calc(var(--wc-esp-8) * 2);
  max-height: 280px;
  overflow: auto;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid var(--wc-borde-suave);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>

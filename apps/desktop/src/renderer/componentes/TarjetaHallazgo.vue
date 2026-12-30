<script setup lang="ts">
import {
  ChatbubbleEllipsesOutline,
  Copy,
  OpenOutline,
  Refresh,
  ShieldCheckmark,
} from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NTag } from 'naive-ui';
import { computed } from 'vue';
import type { Hallazgo } from '../../shared/api';
import { textos } from '../i18n';
import { useDoctor, type EstadoReparacion } from '../stores/doctor';
import { useLobo } from '../stores/lobo';
import { accesosDe, type AccesoDoctor } from '../utilidades/accesosDoctor';
import { prepararPregunta } from '../utilidades/ayudaError';
import { guiaDe, textoEvidencia, textoReparacion } from '../utilidades/doctor';
import { traducirError } from '../utilidades/errores';
import { textoPerfilesFirewall } from '../utilidades/perfilesFirewall';
import { nombreVisibleDeId } from '../utilidades/nombreServicio';
import ErrorConAyuda from './comun/ErrorConAyuda.vue';

/**
 * Un hallazgo del Doctor: qué pasa, lo que se vio (evidencia: solo en esta pantalla) y su
 * reparación. El botón no repara: pide a la pantalla el diálogo que muestra qué se hará.
 */
const props = defineProps<{ hallazgo: Hallazgo; reparacion?: EstadoReparacion }>();
const emit = defineEmits<{
  pedir: [alternativa: boolean];
  copiar: [comando: string];
  /** Vuelve a mirar si el problema sigue ahí. */
  comprobar: [];
  /** Abre las exclusiones del antivirus del sistema. */
  antivirus: [];
  /** Un acceso a la pantalla, herramienta o ajuste exactos (la pantalla del Doctor navega y guarda el retorno). */
  ir: [acceso: AccesoDoctor];
}>();

const t = textos.doctor;
const tp = textos.avisoPlegable;
const doctor = useDoctor();
/** El detalle va plegado: «Ver detalles» lo abre. Su estado vive en el store para sobrevivir a una salida y vuelta. */
const detalles = computed(() => doctor.abiertos[props.hallazgo.id] === true);
const TONO = { error: 'error', aviso: 'warning', info: 'info' } as const;

/** El servicio se nombra como producto («Nginx», «MySQL»), no con su identificador. */
const datosVisibles = computed(() => {
  const d = props.hallazgo.datos;
  if (!d) return d;
  return {
    ...d,
    ...(typeof d['servicio'] === 'string' ? { servicio: nombreVisibleDeId(d['servicio']) } : {}),
    // «Private, Public» → «privado y público».
    ...(typeof d['perfiles'] === 'string'
      ? { perfiles: textoPerfilesFirewall(d['perfiles']) }
      : {}),
  };
});
const titulo = computed(() =>
  traducirError({ codigo: props.hallazgo.codigo, datos: datosVisibles.value }),
);
const evidencia = computed(() => textoEvidencia(props.hallazgo.evidencia));
const rep = computed(() => props.hallazgo.reparacion);
/** `doctor.reparaciones.<clave>` del núcleo → texto de lo que hará la reparación. */
const queHara = computed(() => textoReparacion(rep.value?.codigo));
/** Dónde se ve o se arregla en la aplicación (herramienta, servicio, ajuste…). */
const accesos = computed(() => accesosDe(props.hallazgo));
/** Qué significa y cómo arreglarlo (null si el código no tiene guía). */
const guia = computed(() => guiaDe(props.hallazgo.codigo));
/** Con «Reparar» a la vista, esa es la acción principal de la tarjeta. */
const conReparar = computed(() => !!rep.value && !rep.value.soloInforma);
const ta = textos.r21.doctorAyuda;
/** Hallazgo del antivirus: con la ventana exacta de Windows y la carpeta que hay que excluir. */
const carpetaAntivirus = computed(() => {
  if (props.hallazgo.revision !== 'antivirus') return null;
  return /-ExclusionPath\s+'((?:[^']|'')+)'/.exec(rep.value?.comandoManual ?? '')?.[1] ?? null;
});
const aplicando = computed(() => props.reparacion?.estado === 'aplicando');
const resultado = computed(() => {
  const r = props.reparacion;
  if (!r || r.estado === 'aplicando') return null;
  const codigo = r.estado === 'hecha' ? (r.aviso ?? r.codigo) : r.codigo;
  return {
    tipo: r.estado === 'hecha' ? ('success' as const) : ('error' as const),
    texto: codigo
      ? traducirError({ codigo })
      : r.estado === 'hecha'
        ? t.estados.hecha
        : t.estados.fallida,
  };
});

/**
 * «Pedir ayuda a Zen-Pas» en cada hallazgo: deja ESCRITA la pregunta con lo que
 * encontró el Doctor, sin enviarla y sin claves ni nombre de usuario (`prepararPregunta`).
 */
const lobo = useLobo();
/** Si la reparación ya falló, el aviso de error trae su propio botón de ayuda: no se repite. */
const pedirVisible = computed(() => resultado.value?.tipo !== 'error');
function pedirAyuda(): void {
  const error = [titulo.value, evidencia.value].filter(Boolean).join(' — ');
  lobo.borrador = prepararPregunta(textos.p11a.ayuda.pregunta, {
    herramienta: textos.nav.doctor,
    error,
  }).texto;
}
</script>

<template>
  <article
    class="hallazgo wc-tarjeta-tema wc-tarjeta-tema--fija"
    :class="hallazgo.gravedad"
    :data-foco="`hallazgo:${hallazgo.id}`"
  >
    <header class="cabeza">
      <NTag size="small" :type="TONO[hallazgo.gravedad]" :bordered="false">
        {{ t.revisiones[hallazgo.revision] }}
      </NTag>
      <strong>{{ titulo }}</strong>
    </header>
    <!--
      Mismo orden en todos los hallazgos: qué pasa (arriba), qué significa, qué hacer y, solo
      después, los botones: la acción principal, los accesos y, al final, la ayuda de Zen-Pas.
    -->
    <div v-if="guia || rep" class="reparacion">
      <template v-if="guia">
        <h4>{{ t.detalle.significa }}</h4>
        <p data-testid="hallazgo-significa">{{ guia.significa }}</p>
        <h4>{{ t.detalle.arreglo }}</h4>
        <p data-testid="hallazgo-arreglo">{{ guia.arreglo }}</p>
      </template>
      <template v-if="rep">
        <!-- Si solo informa y la guía ya dice qué hacer, no se repite con otras palabras. -->
        <p v-if="queHara && !(guia && rep.soloInforma)">{{ queHara }}</p>
        <template v-if="carpetaAntivirus">
          <p data-testid="antivirus-nota">{{ ta.antivirusNota }}</p>
          <p>{{ ta.antivirusPasos }}</p>
          <pre class="comando">{{ carpetaAntivirus }}</pre>
        </template>
        <template v-if="rep.comandoManual">
          <p class="etiqueta">{{ t.comandoManual }}</p>
          <pre class="comando">{{ rep.comandoManual }}</pre>
        </template>
      </template>
    </div>
    <div
      v-if="rep || accesos.length || pedirVisible"
      class="acciones"
      role="group"
      :aria-label="t.detalle.accesos"
    >
      <template v-if="carpetaAntivirus">
        <NButton
          type="primary"
          ghost
          size="small"
          data-testid="antivirus-abrir"
          @click="emit('antivirus')"
        >
          <template #icon
            ><NIcon><OpenOutline /></NIcon
          ></template>
          {{ ta.antivirusAbrir }}
        </NButton>
        <NButton
          type="success"
          ghost
          size="small"
          data-testid="antivirus-carpeta"
          @click="emit('copiar', carpetaAntivirus)"
        >
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
          {{ ta.antivirusCarpeta }}
        </NButton>
      </template>
      <template v-if="rep">
        <NButton
          v-if="!rep.soloInforma"
          type="primary"
          ghost
          size="small"
          :loading="aplicando"
          @click="emit('pedir', false)"
        >
          <template v-if="rep.requiereAdmin" #icon
            ><NIcon><ShieldCheckmark /></NIcon
          ></template>
          {{ t.reparar }}
        </NButton>
        <NButton
          v-if="hallazgo.alternativa && !hallazgo.alternativa.soloInforma"
          type="warning"
          ghost
          size="small"
          :disabled="aplicando"
          @click="emit('pedir', true)"
        >
          {{ t.alternativa }}
        </NButton>
        <NButton
          v-if="rep.comandoManual"
          type="info"
          ghost
          size="small"
          @click="emit('copiar', rep.comandoManual)"
        >
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
          {{ t.copiar }}
        </NButton>
      </template>
      <!-- Sin «Reparar», el primer acceso es la acción principal (con color, sin relleno). -->
      <NButton
        v-for="(a, i) in accesos"
        :key="a.id"
        size="small"
        ghost
        :type="i === 0 && !conReparar ? 'primary' : 'default'"
        :class="{ 'wc-boton-herramienta': !(i === 0 && !conReparar) }"
        :data-acceso="a.id"
        @click="emit('ir', a)"
      >
        {{ textos.acciones.irA(a.ruta) }}
      </NButton>
      <!-- Siempre la última: primero lo que resuelve, después pedir ayuda. Junto a «Copiar» (azul) toma
           el acento, para que no haya dos seguidos del mismo color. -->
      <NButton
        v-if="pedirVisible"
        :type="rep?.comandoManual && !accesos.length ? 'primary' : 'info'"
        size="small"
        ghost
        data-testid="hallazgo-pedir-ayuda"
        @click="pedirAyuda"
      >
        <template #icon
          ><NIcon><ChatbubbleEllipsesOutline /></NIcon
        ></template>
        {{ textos.p11a.ayuda.pedir }}
      </NButton>
    </div>
    <p v-if="rep?.soloInforma" class="nota">{{ t.soloInforma }}</p>
    <p v-else-if="rep?.requiereAdmin" class="nota">{{ t.requiereAdmin }}</p>
    <!-- Detalles técnicos al final: primero qué pasa y cómo se corrige (F53). -->
    <div class="detalles">
      <div class="fila-enlaces">
        <NButton
          ghost
          size="tiny"
          type="primary"
          data-testid="ver-detalles"
          :aria-expanded="detalles"
          @click="doctor.alternarAbierto(hallazgo.id)"
        >
          {{ detalles ? tp.ocultarDetalles : tp.verDetalles }}
        </NButton>
        <NButton
          ghost
          size="tiny"
          type="info"
          :loading="doctor.comprobando[hallazgo.id] === true"
          data-testid="hallazgo-comprobar"
          @click="emit('comprobar')"
        >
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ ta.recomprobar }}
        </NButton>
      </div>
      <div v-if="detalles" class="guia" data-testid="detalle-hallazgo">
        <h4>{{ t.detalle.encontrado }}</h4>
        <p class="evidencia">
          <code v-if="evidencia">{{ evidencia }}</code>
          <span v-else>{{ t.detalle.sinDetalle }}</span>
        </p>
      </div>
    </div>
    <!-- Una reparación que falla no deja a la persona sola: reintentar o preguntar a Zen-Pas. -->
    <ErrorConAyuda
      v-if="resultado?.tipo === 'error'"
      class="resultado"
      :mensaje="resultado.texto"
      :herramienta="textos.nav.doctor"
      :reintentar="!!rep && !rep.soloInforma"
      @reintentar="emit('pedir', false)"
    />
    <NAlert v-else-if="resultado" :type="resultado.tipo" class="resultado">
      {{ resultado.texto }}
    </NAlert>
  </article>
</template>

<style scoped>
.hallazgo {
  border-left-width: 4px;
}
.hallazgo.error {
  border-left-color: #dc2626;
}
.hallazgo.aviso {
  border-left-color: #d97706;
}
.hallazgo.info {
  border-left-color: #2563eb;
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-3);
}
.guia h4,
.reparacion h4 {
  margin: var(--wc-esp-3) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
}
.guia p,
.reparacion p {
  margin: 0;
  font-size: var(--wc-texto-sm);
  line-height: 1.5;
}
.reparacion p + p,
.reparacion .comando {
  margin-top: var(--wc-esp-2);
}
.guia .evidencia {
  font-size: var(--wc-texto-xs);
}
.detalles {
  margin-top: var(--wc-esp-2);
}
.fila-enlaces {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-4);
}
.evidencia {
  margin: var(--wc-esp-1) 0 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
  overflow-wrap: anywhere;
}
.evidencia code {
  white-space: pre-wrap;
}
.etiqueta {
  opacity: 0.9;
  font-size: var(--wc-texto-xs);
}
.comando {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-2);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.12);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.nota {
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.resultado {
  margin-top: var(--wc-esp-2);
}
</style>

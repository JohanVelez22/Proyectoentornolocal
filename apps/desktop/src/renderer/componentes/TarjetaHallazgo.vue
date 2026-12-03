<script setup lang="ts">
import { Copy, ShieldCheckmark } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NSpace, NTag } from 'naive-ui';
import { computed } from 'vue';
import type { Hallazgo } from '../../shared/api';
import { textos } from '../i18n';
import { useDoctor, type EstadoReparacion } from '../stores/doctor';
import { accesosDe, type AccesoDoctor } from '../utilidades/accesosDoctor';
import { guiaDe, textoEvidencia, textoReparacion } from '../utilidades/doctor';
import { traducirError } from '../utilidades/errores';
import { textoPerfilesFirewall } from '../utilidades/perfilesFirewall';
import { nombreVisibleDeId } from '../utilidades/nombreServicio';

/**
 * Un hallazgo del Doctor: qué pasa, lo que se vio (evidencia: solo en esta pantalla) y su
 * reparación. El botón no repara: pide a la pantalla el diálogo que muestra qué se hará.
 */
const props = defineProps<{ hallazgo: Hallazgo; reparacion?: EstadoReparacion }>();
const emit = defineEmits<{
  pedir: [alternativa: boolean];
  copiar: [comando: string];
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
</script>

<template>
  <article class="hallazgo" :class="hallazgo.gravedad" :data-foco="`hallazgo:${hallazgo.id}`">
    <header class="cabeza">
      <NTag size="small" :type="TONO[hallazgo.gravedad]" :bordered="false">
        {{ t.revisiones[hallazgo.revision] }}
      </NTag>
      <strong>{{ titulo }}</strong>
    </header>
    <div v-if="accesos.length" class="accesos" role="group" :aria-label="t.detalle.accesos">
      <NButton
        v-for="a in accesos"
        :key="a.id"
        size="small"
        secondary
        :data-acceso="a.id"
        @click="emit('ir', a)"
      >
        {{ textos.acciones.irA(a.ruta) }}
      </NButton>
    </div>
    <div v-if="rep" class="reparacion">
      <p>{{ queHara }}</p>
      <template v-if="rep.comandoManual">
        <p class="etiqueta">{{ t.comandoManual }}</p>
        <pre class="comando">{{ rep.comandoManual }}</pre>
      </template>
      <NSpace size="small" align="center">
        <NButton
          v-if="!rep.soloInforma"
          type="primary"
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
          secondary
          size="small"
          :disabled="aplicando"
          @click="emit('pedir', true)"
        >
          {{ t.alternativa }}
        </NButton>
        <NButton
          v-if="rep.comandoManual"
          quaternary
          size="small"
          @click="emit('copiar', rep.comandoManual)"
        >
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
          {{ t.copiar }}
        </NButton>
        <span v-if="rep.soloInforma" class="nota">{{ t.soloInforma }}</span>
        <span v-else-if="rep.requiereAdmin" class="nota">{{ t.requiereAdmin }}</span>
      </NSpace>
    </div>
    <!-- Detalles técnicos al final: primero qué pasa y cómo se corrige (F53). -->
    <div class="detalles">
      <div class="fila-enlaces">
        <NButton
          text
          size="small"
          type="primary"
          data-testid="ver-detalles"
          :aria-expanded="detalles"
          @click="doctor.alternarAbierto(hallazgo.id)"
        >
          {{ detalles ? tp.ocultarDetalles : tp.verDetalles }}
        </NButton>
      </div>
      <div v-if="detalles" class="guia" data-testid="detalle-hallazgo">
        <h4>{{ t.detalle.encontrado }}</h4>
        <p class="evidencia">
          <code v-if="evidencia">{{ evidencia }}</code>
          <span v-else>{{ t.detalle.sinDetalle }}</span>
        </p>
        <template v-if="guia">
          <h4>{{ t.detalle.significa }}</h4>
          <p>{{ guia.significa }}</p>
          <h4>{{ t.detalle.arreglo }}</h4>
          <p>{{ guia.arreglo }}</p>
        </template>
      </div>
    </div>
    <NAlert v-if="resultado" :type="resultado.tipo" :show-icon="false" class="resultado">
      {{ resultado.texto }}
    </NAlert>
  </article>
</template>

<style scoped>
.hallazgo {
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-lg);
  border: 1px solid rgba(128, 128, 128, 0.2);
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
.accesos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
.guia h4 {
  margin: var(--wc-esp-3) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
}
.guia p {
  margin: 0;
  font-size: var(--wc-texto-sm);
  line-height: 1.5;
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
.reparacion p {
  margin: var(--wc-esp-2) 0 var(--wc-esp-2);
  line-height: 1.5;
}
.comando {
  margin: 0 0 var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-2);
  border-radius: var(--wc-radio-md);
  background: rgba(128, 128, 128, 0.12);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.nota {
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.resultado {
  margin-top: var(--wc-esp-2);
}
</style>

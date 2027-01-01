<script setup lang="ts">
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';
import MenuDesplegable from './MenuDesplegable.vue';
import {
  CloudDownloadOutline,
  EllipsisHorizontal,
  LockClosed,
  ShieldCheckmark,
  Star,
  StarOutline,
  Warning,
  TrashOutline,
} from '@vicons/ionicons5';
import {
  NButton,
  NIcon,
  NInputNumber,
  NProgress,
  NSwitch,
  NTooltip,
  type DropdownOption,
} from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { TablaVersiones } from '../../shared/api';
import { textos } from '../i18n';
import { useServicios } from '../stores/servicios';
import type { FilaVersion } from '../stores/versiones';

/**
 * Una versión en la pestaña "Versiones". Disponible: tarjeta compacta (versión, firma e Instalar en
 * una línea). Instalada: fila destacada con su estado (instalada, encendida, predeterminada…) y,
 * a la derecha y siempre en el mismo orden, sus acciones: puerto, Actualizar, interruptor,
 * estrella y Desinstalar. Todos los botones son pequeños y secundarios; Actualizar usa el color de
 * acento (no el amarillo de aviso).
 */
const props = defineProps<{
  fila: FilaVersion;
  /** Servicio de la tarjeta: arma el destino de `?foco=`. */
  servicio: string;
  interruptor: TablaVersiones['interruptor'];
  /** Se puede encender (ver `conInterruptor`). */
  conInterruptor: boolean;
  /** Otra versión de la misma serie ya tiene la instancia: se ofrece "Usar esta versión". */
  instanciaDeRama: string | null;
  resaltada: boolean;
  ocupada: boolean;
  /** Se puede instalar esta versión (Composer solo instala la última). */
  instalable: boolean;
  /** PHP con TS y NTS en la misma serie: cuál es esta (null si no hace falta decirlo). */
  compilacion?: 'ts' | 'nts' | null;
}>();
const emit = defineEmits<{
  instalar: [];
  desinstalar: [];
  encender: [valor: boolean];
  predeterminar: [];
  actualizar: [];
  usar: [];
  puerto: [puerto: number];
  resolver: [];
}>();

const t = textos.versiones;
const f = computed(() => props.fila);

const puerto = ref<number | null>(props.fila.puerto);
watch(
  () => props.fila.puerto,
  (p) => (puerto.value = p),
);
const puertoCambiado = computed(
  () => puerto.value !== null && puerto.value !== props.fila.puerto && puerto.value >= 1024,
);

/**
 * Avance de la instalación de esta versión (ronda usuario): la misma barra con porcentaje que en
 * Servicios, con la fase (descargando, verificando, extrayendo…). Llega por `instalacion:progreso`
 * al almacén de servicios; al terminar bien se oculta, y si falla queda el motivo.
 */
const servicios = useServicios();
const avance = computed(() => {
  const p = servicios.progreso[`${props.servicio}@${props.fila.version}`];
  return p && p.fase !== 'listo' ? p : null;
});
const porcentaje = computed(() =>
  Math.max(0, Math.min(100, Math.round(avance.value?.porcentaje ?? 0))),
);

const huellaTexto = computed(() =>
  f.value.huella === 'ninguna'
    ? t.marcas.sinHuella
    : f.value.huella === 'debil'
      ? t.marcas.huellaDebil
      : null,
);

/**
 * Acciones secundarias de la fila, en el menú «⋯» (un botón de icono neutro): resolver un bloqueo,
 * usar esta versión para la instancia de su serie y confirmar el cambio de puerto. Solo aparecen
 * las que tienen sentido ahora; si ninguna, no se muestra el «⋯». Cada opción dice su verbo.
 */
const opcionesMas = computed<DropdownOption[]>(() => {
  const o: DropdownOption[] = [];
  if (f.value.bloqueada) o.push({ key: 'resolver', label: t.resolver });
  if (!f.value.instancia && props.instanciaDeRama) o.push({ key: 'usar', label: t.usarEsta });
  if (puertoCambiado.value) o.push({ key: 'puerto', label: t.cambiarPuerto });
  return o;
});
function onMas(k: string | number): void {
  if (k === 'resolver') emit('resolver');
  else if (k === 'usar') emit('usar');
  else if (k === 'puerto' && puerto.value !== null) emit('puerto', puerto.value);
}
</script>

<template>
  <article
    class="tarjeta"
    :class="{ resaltada, instalada: f.instalada }"
    role="listitem"
    :data-foco="`version:${servicio}:${f.version}`"
  >
    <!-- Una sola línea: versión, firma, estado y, a la derecha, Instalar o las acciones de lo instalado. -->
    <div class="linea">
      <span class="numero" :title="f.version">{{
        compilacion ? f.version.replace(/-ts$/, '') : f.version
      }}</span>
      <NTooltip v-if="compilacion">
        <template #trigger>
          <span class="marca compilacion" tabindex="0" :data-compilacion="compilacion">{{
            textos.versionesAntiguas.compilacion[compilacion]
          }}</span>
        </template>
        {{ textos.versionesAntiguas.compilacion.ayuda[compilacion] }}
      </NTooltip>
      <NTooltip v-if="f.huella === 'firmada'">
        <template #trigger>
          <span class="firma ok" role="img" :aria-label="t.marcas.firmada" tabindex="0">
            <NIcon :size="16"><ShieldCheckmark /></NIcon>
          </span>
        </template>
        {{ t.ayudaFirmada }}
      </NTooltip>
      <NTooltip v-else-if="huellaTexto && !f.instalada">
        <template #trigger>
          <span class="firma aviso" role="img" :aria-label="huellaTexto" tabindex="0">
            <NIcon :size="16"><Warning /></NIcon>
          </span>
        </template>
        {{ t.ayudaSinHuella }}
      </NTooltip>
      <template v-if="f.instalada">
        <span class="marca ok">{{ t.marcas.instalada }}</span>
        <span v-if="f.encendida" class="marca info">{{ t.marcas.encendida }}</span>
        <span v-if="f.predeterminada" class="marca info">{{ t.predeterminada }}</span>
        <span v-if="f.actualizacion" class="marca aviso">
          {{ t.marcas.actualizacion(f.actualizacion) }}
        </span>
        <span v-if="f.bloqueada" class="marca peligro">
          <NIcon :size="12"><LockClosed /></NIcon>
          {{ t.marcas.bloqueada }}
        </span>
      </template>
      <span class="espacio" />

      <!-- Acciones de lo instalado: siempre en el mismo orden y pegadas a la derecha. -->
      <div v-if="f.instalada" class="acciones">
        <template v-if="f.instancia && interruptor === 'instancias'">
          <span class="etiqueta-puerto">{{ t.puerto }}</span>
          <NInputNumber
            v-model:value="puerto"
            size="small"
            class="puerto"
            :min="1024"
            :max="65535"
            :show-button="false"
            :disabled="ocupada"
            :aria-label="t.puertoDe(f.instancia)"
          />
        </template>

        <!-- Lo que casi nunca hace falta (resolver, usar esta versión, cambiar el puerto) va en «⋯». -->
        <MenuDesplegable
          v-if="opcionesMas.length"
          alinear-fin
          trigger="click"
          :options="opcionesMas"
          @select="onMas"
        >
          <NButton
            class="wc-boton-herramienta"
            size="small"
            quaternary
            circle
            :disabled="ocupada"
            :aria-label="textos.acciones.masAcciones"
            :title="textos.acciones.masAcciones"
          >
            <template #icon
              ><NIcon><EllipsisHorizontal /></NIcon
            ></template>
          </NButton>
        </MenuDesplegable>

        <NButton
          v-if="f.actualizacion"
          size="small"
          ghost
          type="primary"
          :disabled="ocupada || f.bloqueada"
          @click="emit('actualizar')"
        >
          {{ t.actualizar }}
        </NButton>

        <NSwitch
          v-if="conInterruptor"
          size="small"
          :value="f.encendida"
          :disabled="ocupada || f.bloqueada"
          :aria-label="f.encendida ? t.apagar : t.encender"
          @update:value="(v: boolean) => emit('encender', v)"
        />

        <NTooltip v-if="interruptor !== 'instancias' || f.instancia">
          <template #trigger>
            <NButton
              size="small"
              quaternary
              circle
              :type="f.predeterminada ? 'warning' : 'default'"
              :disabled="ocupada || f.predeterminada"
              :aria-label="f.predeterminada ? t.predeterminada : t.hacerPredeterminada"
              :aria-pressed="f.predeterminada"
              @click="emit('predeterminar')"
            >
              <template #icon>
                <NIcon><Star v-if="f.predeterminada" /><StarOutline v-else /></NIcon>
              </template>
            </NButton>
          </template>
          {{ f.predeterminada ? t.predeterminada : t.hacerPredeterminada }}
        </NTooltip>

        <NButton
          type="error"
          size="small"
          ghost
          class="desinstalar"
          :disabled="ocupada || f.encendida"
          :aria-label="`${t.desinstalar} ${f.version}`"
          @click="emit('desinstalar')"
        >
          <template #icon
            ><NIcon><TrashOutline /></NIcon
          ></template>
          {{ t.desinstalar }}
        </NButton>
      </div>
      <NButton
        v-else
        type="success"
        size="small"
        ghost
        :disabled="ocupada || !instalable"
        :title="instalable ? undefined : t.soloUltima"
        :aria-label="`${t.instalar} ${f.version}`"
        @click="emit('instalar')"
      >
        <template #icon
          ><NIcon><CloudDownloadOutline /></NIcon
        ></template>
        {{ t.instalar }}
      </NButton>
    </div>
    <div v-if="avance" class="avance" data-testid="avance-instalacion">
      <div class="avance-texto">
        <span>{{ textos.instalar.fases[avance.fase] }}</span>
        <span v-if="avance.fase !== 'error'" class="porcentaje">{{ porcentaje }}%</span>
      </div>
      <NProgress
        type="line"
        :percentage="porcentaje"
        :status="avance.fase === 'error' ? 'error' : 'default'"
        :show-indicator="false"
        :height="6"
        :processing="avance.fase !== 'error'"
        :aria-label="`${t.instalar} ${f.version}`"
      />
      <p v-if="avance.fase === 'error' && avance.mensaje" class="error" role="alert">
        {{ avance.mensaje }}
        <BotonPedirAyuda :error="avance.mensaje" :herramienta="`${servicio} ${f.version}`" />
      </p>
    </div>
  </article>
</template>

<style scoped>
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
  padding: var(--wc-esp-2) var(--wc-esp-2);
  /* Sin borde: ya va dentro de la tarjeta de su rama, y dos contornos seguidos se ven dobles. */
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.07);
}
.tarjeta.resaltada {
  background: rgba(var(--acento-rgb), 0.12);
}
.linea {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.numero {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.tarjeta:not(.instalada) .numero {
  opacity: 0.85;
}
.espacio {
  flex: 1;
}
.firma {
  display: inline-flex;
  flex: none;
  border-radius: 4px;
  cursor: help;
}
.firma:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 1px;
}
/* Lo instalado va destacado: fondo de acento; lo disponible, discreto. */
.tarjeta.instalada {
  background: rgba(var(--acento-rgb), 0.12);
}
.linea {
  flex-wrap: wrap;
}
.acciones {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
  min-width: 0;
}
/* Marcas: texto con los colores de contraste AA de cada tema y un borde del mismo color. */
.marca {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  padding: 0 var(--wc-esp-2);
  border: 1px solid currentColor;
  border-radius: var(--wc-radio-completo);
  font-size: var(--wc-texto-xs);
  line-height: 18px;
  white-space: nowrap;
}
.ok {
  color: var(--texto-ok);
}
.info {
  color: var(--texto-enlace);
}
.aviso {
  color: var(--texto-aviso);
}
.peligro {
  color: var(--texto-peligro);
}
.etiqueta-puerto {
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.puerto {
  width: 70px;
}
.avance-texto {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.porcentaje {
  font-variant-numeric: tabular-nums;
}
.error {
  margin: var(--wc-esp-1) 0 0;
  font-size: var(--wc-texto-xs);
  color: var(--texto-error);
}
</style>

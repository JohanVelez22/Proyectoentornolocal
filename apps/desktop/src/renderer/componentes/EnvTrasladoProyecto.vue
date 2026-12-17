<script setup lang="ts">
import { ArrowForward } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NSpin } from 'naive-ui';
import { computed, ref } from 'vue';
import type { PlanEnvTraslado, ProyectoEnOrigen, ResultadoEnvTraslado } from '../../shared/api';
import { api } from '../api';
import { localeIntl, textos } from '../i18n';
import { rellenar, textoMotivoEnv } from '../utilidades/avisosTraslado';
import { mensajeDeError } from '../utilidades/errores';
import { contar } from '../utilidades/plurales';
import ConfiarProyecto from './ConfiarProyecto.vue';
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import EstadoHecho from './comun/EstadoHecho.vue';

/**
 * Un proyecto que sigue conectado a la instancia anterior tras un cambio de versión de su motor de
 * base de datos. Ofrece apuntarlo a la nueva en tres pasos, sin atajos:
 *  1. «Apuntar a…» pide al núcleo la vista previa (no escribe nada);
 *  2. se ve qué archivo y qué líneas cambian, con el valor anterior y el nuevo (la clave de una
 *     DATABASE_URL llega ya tapada desde el núcleo);
 *  3. «Escribir el cambio» lo confirma: solo entonces se escribe, con la huella de esa vista previa.
 *
 * Si no se puede cambiar solo (proyecto sin confianza, sin `.env`, puerto ya distinto…) la fila no
 * se oculta: dice por qué y qué hacer a mano. `php artisan config:clear` se muestra, nunca se ejecuta.
 */
const props = defineProps<{ proyecto: ProyectoEnOrigen }>();

const t = textos.traslado.env;
const plan = ref<PlanEnvTraslado | null>(null);
const hecho = ref<ResultadoEnvTraslado | null>(null);
const error = ref<string | null>(null);
const leyendo = ref(false);
const escribiendo = ref(false);

const COMANDO_CACHE = 'php artisan config:clear';

const datos = computed(() => ({
  base: props.proyecto.base,
  origen: props.proyecto.origen,
  destino: props.proyecto.destino,
  puertoOrigen: props.proyecto.puertoOrigen,
  puertoDestino: props.proyecto.puertoDestino,
}));
const manual = computed(() => (plan.value?.motivo ? textoMotivoEnv(plan.value) : null));
const textoHecho = computed(() =>
  hecho.value
    ? rellenar(contar(t.hecho, hecho.value.cambios.length, localeIntl.value), {
        proyecto: props.proyecto.nombre,
        destino: props.proyecto.destino,
      })
    : '',
);

async function verCambios(): Promise<void> {
  leyendo.value = true;
  error.value = null;
  try {
    const p = props.proyecto;
    plan.value = await api().servicios.planEnvTraslado(p.sitioId, p.origen, p.destino);
  } catch (e) {
    plan.value = null;
    error.value = mensajeDeError(e);
  } finally {
    leyendo.value = false;
  }
}

async function escribir(): Promise<void> {
  const actual = plan.value;
  if (!actual?.huella || actual.motivo) return;
  escribiendo.value = true;
  error.value = null;
  try {
    const p = props.proyecto;
    hecho.value = await api().servicios.aplicarEnvTraslado(p.sitioId, p.origen, p.destino, {
      confirmado: true,
      huella: actual.huella,
    });
    plan.value = null;
  } catch (e) {
    // La vista previa ya no vale (el archivo pudo cambiar): hay que volver a pedirla.
    plan.value = null;
    error.value = mensajeDeError(e);
  } finally {
    escribiendo.value = false;
  }
}

function cancelar(): void {
  plan.value = null;
}
</script>

<template>
  <li class="proyecto" :data-testid="`env-traslado-${proyecto.sitioId}`">
    <div class="cabeza">
      <div class="quien">
        <strong class="nombre">{{ proyecto.nombre }}</strong>
        <span class="detalle">{{ rellenar(t.detalle, datos) }}</span>
      </div>
      <NButton
        v-if="!plan && !hecho"
        size="small"
        type="primary"
        ghost
        :loading="leyendo"
        data-testid="env-traslado-apuntar"
        @click="verCambios"
      >
        {{ rellenar(t.apuntar, datos) }}
      </NButton>
    </div>

    <p v-if="leyendo" class="estado" role="status">
      <NSpin :size="14" aria-hidden="true" />
      {{ t.leyendo }}
    </p>

    <ErrorConAyuda
      v-if="error"
      :mensaje="error"
      :herramienta="t.herramienta"
      :titulo="t.falloTitulo"
      :que-hacer="t.falloQueHacer"
      reintentar
      :reintentando="leyendo"
      @reintentar="verCambios"
    />

    <div v-if="plan && manual" class="manual" data-testid="env-traslado-manual">
      <strong v-if="plan.motivo !== 'no_confiado'" class="manual-titulo">{{
        t.manualTitulo
      }}</strong>
      <ConfiarProyecto
        v-if="plan.motivo === 'no_confiado'"
        :sitio-id="proyecto.sitioId"
        :texto="manual.motivo"
        @confiado="verCambios"
      />
      <p v-else class="parrafo">{{ manual.motivo }}</p>
      <p class="parrafo">{{ manual.pasos }}</p>
    </div>

    <div v-else-if="plan" class="previa" data-testid="env-traslado-previa">
      <p class="parrafo">
        {{ t.archivo }} <code class="ruta">{{ plan.archivo }}</code>
      </p>
      <ul class="cambios" :aria-label="t.archivo">
        <li v-for="c in plan.cambios" :key="`${c.linea}-${c.variable}`" class="cambio">
          <span class="cambio-donde">
            {{ rellenar(t.linea, { n: c.linea }) }} · <code>{{ c.variable }}</code>
          </span>
          <span class="cambio-valores">
            <span class="cambio-valor">
              <span class="etiqueta">{{ t.antes }}</span>
              <code class="valor valor-antes" data-testid="env-traslado-antes">{{ c.antes }}</code>
            </span>
            <span class="cambio-valor">
              <NIcon :size="14" aria-hidden="true"><ArrowForward /></NIcon>
              <span class="etiqueta">{{ t.despues }}</span>
              <code class="valor valor-despues" data-testid="env-traslado-despues">{{
                c.despues
              }}</code>
            </span>
          </span>
        </li>
      </ul>
      <p class="parrafo nota">{{ t.nota }}</p>
      <div class="acciones">
        <NButton v-if="!escribiendo" size="small" ghost @click="cancelar">
          {{ textos.acciones.cancelar }}
        </NButton>
        <NButton
          size="small"
          type="primary"
          :loading="escribiendo"
          data-testid="env-traslado-escribir"
          @click="escribir"
        >
          {{ t.confirmar }}
        </NButton>
      </div>
      <p v-if="escribiendo" class="estado" role="status">{{ t.escribiendo }}</p>
    </div>

    <div v-if="hecho" class="hecho" data-testid="env-traslado-hecho">
      <EstadoHecho hecho variante="linea" :texto="textoHecho" />
      <p v-if="hecho.respaldo" class="parrafo nota">{{ t.copiaGuardada }}</p>
      <NAlert v-if="hecho.cacheLaravel" type="warning" data-testid="env-traslado-cache">
        <p class="parrafo">{{ t.cacheLaravel }}</p>
        <code class="comando">{{ COMANDO_CACHE }}</code>
      </NAlert>
    </div>
  </li>
</template>

<style scoped>
.proyecto {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  list-style: none;
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  min-width: 0;
}
.quien {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.nombre {
  font-size: var(--wc-texto-md);
  overflow-wrap: anywhere;
}
.detalle,
.nota,
.etiqueta,
.cambio-donde {
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.parrafo {
  margin: 0;
  line-height: var(--wc-interlineado);
  overflow-wrap: anywhere;
}
.estado {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.manual,
.previa,
.hecho {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.manual-titulo {
  font-size: var(--wc-texto-sm);
}
.ruta,
.valor,
.comando {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
  user-select: text;
}
.cambios {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  list-style: none;
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
}
.cambio {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.cambio-valores {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
}
/* La etiqueta y su valor bajan juntos de renglón. */
.cambio-valor {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.valor-despues {
  font-weight: 600;
}
.acciones {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
.comando {
  display: block;
  margin-top: var(--wc-esp-2);
}
</style>

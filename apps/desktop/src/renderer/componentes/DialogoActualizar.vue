<script setup lang="ts">
import { ArrowForward, Copy, Warning } from '@vicons/ionicons5';
import { NAlert, NButton, NCheckbox, NIcon, NModal, NRadio, NRadioGroup, NSpace } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { AvisoTraslado, IdInstancia, ProyectoEnOrigen } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { rellenar, textoAvisoTraslado } from '../utilidades/avisosTraslado';
import { formatearTamano } from '../utilidades/bd';
import { useVersiones, type DialogoVersiones } from '../stores/versiones';
import EstadoHecho from './comun/EstadoHecho.vue';
import EnvTrasladoProyecto from './EnvTrasladoProyecto.vue';

/**
 * Confirmación de una actualización (el único camino que actualiza): versión actual y nueva, qué
 * se respalda y dónde (copia en frío y volcados), el espacio libre, y que los datos anteriores no
 * se borran. Para una rama nueva de un servicio de datos ofrece crear la instancia nueva con
 * "Copiar datos desde…". Sin huella fuerte exige marcar la casilla de riesgo.
 *
 * Tras crear la instancia se queda abierto con el resultado por partes: lo creado, lo copiado, lo que
 * no se copió y los avisos de las herramientas, que pueden ser varios y largos: van en una lista con
 * desplazamiento propio, se pueden seleccionar y hay un botón que los copia todos. Los avisos
 * propios llegan como dato y se escriben aquí en el idioma de la interfaz (`textoAvisoTraslado`);
 * lo que dijo una herramienta va tal cual. Los proyectos que siguen en la instancia anterior
 * tienen cada uno su fila para apuntarlos a la nueva (`EnvTrasladoProyecto`).
 */
const props = defineProps<{
  dialogo: Extract<DialogoVersiones, { tipo: 'actualizar' | 'nuevaRama' }>;
  nombre: string;
}>();
const mostrar = defineModel<boolean>('show', { required: true });

const t = textos.versiones.dialogoActualizar;
const versiones = useVersiones();
const { ejecutar, ocupado } = useAccion();

const entiendo = ref(false);
const copiarDesde = ref<IdInstancia | 'ninguna'>('ninguna');
const resultado = ref<{
  id: string;
  restauradas: string[];
  fallidas: { base: string; motivo: string }[];
  /** Los avisos ya escritos en el idioma de la interfaz. */
  advertencias: string[];
  /** Todos, también los de los proyectos que abajo tienen su propia fila: es lo que se copia. */
  paraCopiar: string[];
  proyectos: ProyectoEnOrigen[];
} | null>(null);
const tr = textos.bd.resultado;
const tt = textos.traslado.env;

/**
 * Los avisos en el idioma activo. De un núcleo que todavía no los manda como dato quedan los
 * textos que traiga.
 */
function avisosTraducidos(
  r: { advertencias: string[]; avisos?: AvisoTraslado[] },
  sinProyectos: boolean,
): string[] {
  if (!r.avisos) return [...r.advertencias];
  return r.avisos
    .filter((a) => !sinProyectos || a.codigo !== 'traslado.proyecto_en_origen')
    .map((a) => textoAvisoTraslado(a));
}

/** Todo el resultado en texto, para pegarlo en una nota o en la pregunta al asistente. */
function copiarAvisos(): void {
  const r = resultado.value;
  if (!r) return;
  const lineas = [...r.fallidas.map((f) => t.noCopiada(f.base, f.motivo)), ...r.paraCopiar];
  void ejecutar('copiar', () => api().sistema.copiar(lineas.join('\n')), {
    exito: textos.acciones.copiado,
  });
}

watch(
  () => [mostrar.value, props.dialogo] as const,
  ([v]) => {
    if (!v) return;
    entiendo.value = false;
    resultado.value = null;
    copiarDesde.value =
      props.dialogo.tipo === 'nuevaRama' ? (props.dialogo.origenes[0] ?? 'ninguna') : 'ninguna';
  },
  { immediate: true },
);

const plan = computed(() => (props.dialogo.tipo === 'actualizar' ? props.dialogo.plan : null));
const sinEspacio = computed(() => !!plan.value && plan.value.libres < plan.value.necesarios);
const puede = computed(() => (!props.dialogo.sinHuella || entiendo.value) && !sinEspacio.value);
const titulo = computed(() =>
  props.dialogo.tipo === 'nuevaRama'
    ? t.tituloRama(`${props.nombre} ${props.dialogo.nueva}`)
    : t.titulo(props.nombre),
);

async function confirmar(): Promise<void> {
  if (!puede.value) return;
  const d = props.dialogo;
  if (d.tipo === 'actualizar') {
    const ok = await ejecutar(
      'actualizar',
      async () => {
        await versiones.confirmarActualizar(entiendo.value);
        return true;
      },
      { exito: t.hecho(`${props.nombre} ${d.nueva}`), tituloError: t.fallo },
    );
    if (ok) mostrar.value = false;
    return;
  }
  const r = await ejecutar(
    'actualizar',
    () =>
      versiones.confirmarNuevaRama(
        copiarDesde.value === 'ninguna' ? null : copiarDesde.value,
        entiendo.value,
      ),
    { tituloError: t.fallo },
  );
  if (!r) return;
  // Se queda abierto para mostrar qué bases se copiaron y cuáles no.
  resultado.value = {
    id: r.id,
    restauradas: [...r.restauradas],
    fallidas: r.fallidas.map((f) => ({ base: f.base, motivo: f.motivo })),
    // Cada proyecto tiene abajo su fila con la acción: su aviso no se repite en la lista.
    advertencias: avisosTraducidos(r, (r.proyectos ?? []).length > 0),
    paraCopiar: avisosTraducidos(r, false),
    proyectos: [...(r.proyectos ?? [])],
  };
}
</script>

<template>
  <NModal
    :show="mostrar"
    preset="card"
    :title="titulo"
    size="small"
    :bordered="false"
    :style="{ width: '580px', maxWidth: 'calc(100vw - 32px)' }"
    :closable="!ocupado('actualizar')"
    :mask-closable="!ocupado('actualizar')"
    @update:show="(v: boolean) => (mostrar = v)"
  >
    <div v-if="resultado" class="resultado" data-testid="rama-resultado">
      <EstadoHecho hecho variante="linea" :texto="t.ramaCreada(resultado.id)" />
      <p v-if="resultado.restauradas.length" class="copiadas">
        {{ t.copiadas(resultado.restauradas.join(', ')) }}
      </p>
      <ul v-if="resultado.fallidas.length" class="fallidas" data-testid="rama-fallidas">
        <li v-for="f in resultado.fallidas" :key="f.base">
          <NIcon :size="16" aria-hidden="true"><Warning /></NIcon>
          <span>{{ t.noCopiada(f.base, f.motivo) }}</span>
        </li>
      </ul>
      <section v-if="resultado.advertencias.length" class="avisos" data-testid="rama-avisos">
        <div class="avisos-cabeza">
          <strong class="avisos-titulo">
            <NIcon :size="16" aria-hidden="true"><Warning /></NIcon>
            {{ tr.advertencias(resultado.advertencias.length) }}
          </strong>
          <NButton
            size="tiny"
            type="info"
            ghost
            :loading="ocupado('copiar')"
            data-testid="rama-copiar-avisos"
            @click="copiarAvisos"
          >
            <template #icon
              ><NIcon><Copy /></NIcon
            ></template>
            {{ textos.acciones.copiar }}
          </NButton>
        </div>
        <p class="texto nota avisos-ayuda">{{ tr.advertenciasAyuda }}</p>
        <ol
          class="avisos-lista"
          tabindex="0"
          :aria-label="tr.advertencias(resultado.advertencias.length)"
        >
          <li v-for="(a, i) in resultado.advertencias" :key="i">{{ a }}</li>
        </ol>
      </section>
      <section v-if="resultado.proyectos.length" class="avisos" data-testid="rama-proyectos">
        <strong class="proyectos-titulo">{{ tt.titulo }}</strong>
        <p class="texto nota avisos-ayuda">
          {{
            rellenar(tt.ayuda, {
              origen: resultado.proyectos[0]!.origen,
              destino: resultado.proyectos[0]!.destino,
            })
          }}
        </p>
        <ul class="proyectos-lista">
          <EnvTrasladoProyecto v-for="p in resultado.proyectos" :key="p.sitioId" :proyecto="p" />
        </ul>
      </section>
    </div>
    <template v-else>
      <div class="versiones">
        <code>{{ dialogo.tipo === 'actualizar' ? (dialogo.actual ?? '—') : t.ninguna }}</code>
        <NIcon :size="16"><ArrowForward /></NIcon>
        <code class="nueva">{{ dialogo.nueva }}</code>
      </div>

      <template v-if="dialogo.tipo === 'actualizar' && dialogo.instancia">
        <p class="texto">{{ t.instancia(dialogo.instancia) }}</p>
        <ul class="pasos">
          <li>{{ t.pasoInstalar(dialogo.nueva) }}</li>
          <li v-if="plan?.volcados">{{ t.pasoVolcados }}</li>
          <li v-if="plan?.hayDatos">{{ t.pasoCopia }}</li>
          <li>{{ t.pasoArrancar }}</li>
          <li>{{ t.pasoVuelta }}</li>
        </ul>
        <div v-if="plan" class="plan">
          <div>
            <span class="etiqueta">{{ t.datos }}</span><code>{{ plan.carpeta }}</code>
            <span class="tam">{{ formatearTamano(plan.bytes) }}</span>
          </div>
          <div v-if="plan.hayDatos">
            <span class="etiqueta">{{ t.respaldo }}</span><code>{{ plan.respaldo }}</code>
          </div>
          <div>
            <span class="etiqueta">{{ t.espacio }}</span>
            <span :class="{ falta: sinEspacio }">{{
              t.espacioLibre(formatearTamano(plan.libres), formatearTamano(plan.necesarios))
            }}</span>
          </div>
        </div>
        <p class="texto nota">{{ t.datosQuedan }}</p>
        <NAlert v-if="sinEspacio" type="error">{{ t.sinEspacio }}</NAlert>
      </template>

      <template v-else-if="dialogo.tipo === 'actualizar'">
        <p class="texto">{{ t.alLado(dialogo.nueva) }}</p>
      </template>

      <template v-else>
        <p class="texto">{{ t.ramaExplicacion }}</p>
        <NRadioGroup v-model:value="copiarDesde" class="origen" :aria-label="t.copiarDesdeTitulo">
          <NSpace vertical size="small">
            <NRadio v-for="o in dialogo.origenes" :key="o" :value="o">{{
              t.copiarDesde(o)
            }}</NRadio>
            <NRadio value="ninguna">{{ t.vacia }}</NRadio>
          </NSpace>
        </NRadioGroup>
        <p class="texto nota">{{ t.ramaNota }}</p>
      </template>

      <template v-if="dialogo.sinHuella">
        <NAlert type="warning" class="aviso">
          <template #icon
            ><NIcon><Warning /></NIcon
          ></template>
          {{ textos.versiones.dialogoSinHuella.riesgo }}
        </NAlert>
        <NCheckbox v-model:checked="entiendo" class="casilla">{{
          textos.versiones.dialogoSinHuella.casilla
        }}</NCheckbox>
      </template>
    </template>

    <template #footer>
      <div class="pie">
        <NButton v-if="resultado" size="small" ghost @click="mostrar = false">
          {{ textos.acciones.cerrar }}
        </NButton>
        <template v-else>
          <NButton ghost size="small" :disabled="ocupado('actualizar')" @click="mostrar = false">
            {{ textos.acciones.cancelar }}
          </NButton>
          <NButton
            size="small"
            type="primary"
            :disabled="!puede"
            :loading="ocupado('actualizar')"
            @click="confirmar"
          >
            {{ dialogo.tipo === 'nuevaRama' ? t.crearInstancia : t.confirmar }}
          </NButton>
        </template>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.versiones {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
}
.versiones .nueva {
  font-weight: 600;
}
.texto {
  margin: var(--wc-esp-3) 0 0;
  line-height: 1.5;
}
.nota {
  opacity: 0.75;
  font-size: 13px;
}
.pasos {
  margin: var(--wc-esp-2) 0 0;
  padding-left: 20px;
  line-height: 1.6;
}
.plan {
  margin-top: 10px;
  display: grid;
  gap: var(--wc-esp-1);
  font-size: 13px;
}
.plan code {
  word-break: break-all;
}
.etiqueta {
  opacity: 0.75;
  margin-right: 6px;
}
.tam {
  margin-left: 6px;
  opacity: 0.75;
}
.falta {
  color: var(--texto-error);
  font-weight: 600;
}
.origen {
  margin-top: 10px;
}
.aviso {
  margin-top: 14px;
}
.casilla {
  margin-top: 10px;
}
.resultado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-width: 0;
}
.copiadas {
  margin: 0;
  overflow-wrap: anywhere;
}
.fallidas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--texto-error);
}
.fallidas li {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  overflow-wrap: anywhere;
}
.fallidas .n-icon {
  flex: none;
  margin-top: 2px;
}
.avisos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde-suave);
}
.avisos-cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.avisos-titulo {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  color: var(--texto-aviso);
}
.avisos-ayuda {
  margin: 0;
}
.proyectos-titulo {
  font-size: var(--wc-texto-md);
}
.proyectos-lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
}
/* Varios avisos largos: la lista se desplaza dentro del diálogo y cada aviso salta de línea. */
.avisos-lista {
  max-height: min(240px, 38vh);
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3) var(--wc-esp-2) var(--wc-esp-8);
  overflow: auto;
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado);
  overflow-wrap: anywhere;
  user-select: text;
}
.avisos-lista:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.avisos-lista li + li {
  margin-top: var(--wc-esp-2);
  padding-top: var(--wc-esp-2);
  border-top: 1px dashed var(--wc-borde-suave);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>

<script setup lang="ts">
import { ChatbubbleEllipsesOutline, RefreshOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { solicitudes } from '../../composables/solicitudes';
import { textos } from '../../i18n';
import { useLobo } from '../../stores/lobo';
import { prepararPregunta } from '../../utilidades/ayudaError';
import { ofrecerDoctor } from '../../utilidades/irADoctor';
import { pasoDesdeError } from '../../utilidades/reporte';
import BotonDoctor from './BotonDoctor.vue';

/**
 * Un error con salida (P11a, ampliado el 15 dic): el mensaje claro del núcleo, qué se puede hacer
 * y, en este orden, las acciones para resolverlo:
 *  1. la solución directa de la app, si la hay (ranura `solucion`: un botón que ya lo arregla);
 *  2. «Reintentar», si tiene sentido volver a probar;
 *  3. «Pedir ayuda a Zen-Pas», que abre el asistente con la pregunta ya ESCRITA, sin enviarla:
 *     la persona la lee, la cambia si quiere y decide. Antes se le quitan las claves y el nombre
 *     de usuario de las rutas (`prepararPregunta`), y la nota de abajo lo dice.
 *  4. «Buscar la causa con Doctor», que lo abre ya revisando (si no hay un diálogo abierto).
 * Debajo, como enlace y no como un botón más: «Reportar este problema», que abre el reporte guiado
 * con el error ya escrito (y limpio) en «¿Qué pasó?». Tampoco envía nada.
 */
const props = withDefaults(
  defineProps<{
    /** Texto ya traducido del error. */
    mensaje: string;
    /** Nombre visible de la pantalla o la herramienta, para que la pregunta tenga contexto. */
    herramienta: string;
    /** Título del aviso; por omisión, «No se pudo completar». */
    titulo?: string;
    /** Qué puede hacer la persona, en una frase (va antes de las acciones). */
    queHacer?: string;
    /** Muestra «Reintentar» y emite `reintentar`. */
    reintentar?: boolean;
    /** La acción de reintentar está en marcha. */
    reintentando?: boolean;
  }>(),
  { titulo: undefined, queHacer: undefined, reintentar: false, reintentando: false },
);
const emit = defineEmits<{ reintentar: [] }>();

const t = textos.p11e.ayuda;
const ta = textos.p11a.ayuda;
const lobo = useLobo();

const pregunta = computed(() =>
  prepararPregunta(ta.pregunta, { herramienta: props.herramienta, error: props.mensaje }),
);

// Dentro de un diálogo no: salir de él perdería lo que la persona ya escribió.
const conDoctor = ref(false);
onMounted(() => (conDoctor.value = ofrecerDoctor()));

function pedir(): void {
  lobo.borrador = pregunta.value.texto;
}

function reportar(): void {
  solicitudes.reporte = { paso: pasoDesdeError(props.herramienta, props.mensaje) };
}
</script>

<template>
  <NAlert type="error" :title="titulo ?? ta.errorTitulo" data-testid="error-con-ayuda">
    <div class="cuerpo">
      <span class="mensaje">{{ mensaje }}</span>
      <p v-if="queHacer" class="que-hacer" data-testid="error-que-hacer">
        <strong>{{ t.queHacer }}:</strong> {{ queHacer }}
      </p>
      <div class="acciones">
        <slot name="solucion" />
        <NButton
          v-if="reintentar"
          size="small"
          type="info"
          ghost
          :loading="reintentando"
          data-testid="error-reintentar"
          @click="emit('reintentar')"
        >
          <template #icon
            ><NIcon><RefreshOutline /></NIcon
          ></template>
          {{ textos.acciones.reintentar }}
        </NButton>
        <NButton type="primary" size="small" ghost data-testid="pedir-ayuda-zenpas" @click="pedir">
          <template #icon
            ><NIcon><ChatbubbleEllipsesOutline /></NIcon
          ></template>
          {{ ta.pedir }}
        </NButton>
        <BotonDoctor v-if="conDoctor" />
      </div>
      <small class="nota" data-testid="error-nota-privacidad">
        {{ t.nota }}
        <template v-if="pregunta.ocultado"> {{ t.ocultado }}</template>
      </small>
      <NButton text size="tiny" type="primary" data-testid="error-reportar" @click="reportar">
        {{ textos.reporte.esteError }}
      </NButton>
    </div>
  </NAlert>
</template>

<style scoped>
.cuerpo {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-ritmo-par);
}
.mensaje {
  overflow-wrap: anywhere;
}
.que-hacer {
  margin: 0;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-ritmo-par);
  margin-top: var(--wc-ritmo-linea);
}
.nota {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-tipo-ayuda);
  line-height: var(--wc-interlineado);
}
</style>

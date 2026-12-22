<script setup lang="ts">
import {
  ChatbubbleEllipses,
  CloudDone,
  CreateOutline,
  DocumentText,
  Pulse,
  Refresh,
  TrashOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon, NSpin, NSwitch, NTag, NTooltip, type SelectOption } from 'naive-ui';
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';
import Desplegable from './Desplegable.vue';
import { computed, ref, watch } from 'vue';
import type { ProveedorIaPublico } from '../../shared/api';
import { textos } from '../i18n';
import type { EstadoMensajeIa, EstadoPruebaIa } from '../stores/ia';
import { claveEnmascarada, soloGratuitos, TIPOS_CON_CLAVE, urlEfectiva } from '../utilidades/ia';

/** Tarjeta de un proveedor en la nube: estado de la clave, pruebas y acciones. */
const props = defineProps<{
  proveedor: ProveedorIaPublico;
  prueba?: EstadoPruebaIa | undefined;
  mensaje?: EstadoMensajeIa | undefined;
  /** Modelos que listó la última prueba correcta. */
  modelos: string[];
  /** De esos, los que el proveedor publica como gratuitos. */
  modelosGratis?: string[];
}>();
const emit = defineEmits<{
  probar: [];
  /** La vista muestra el aviso de costo y, solo si se acepta, envía el mensaje. */
  probarMensaje: [modelo: string];
  usar: [];
  editar: [];
  borrar: [];
}>();

const t = textos.ia.tarjeta;
const clave = computed(() => claveEnmascarada(props.proveedor));
const necesitaClave = computed(
  () => TIPOS_CON_CLAVE.has(props.proveedor.tipo) && !props.proveedor.clave.configurada,
);
const url = computed(() => urlEfectiva(props.proveedor));
const esLocal = computed(() =>
  /^http:\/\/(?:127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/.test(url.value ?? ''),
);

const modelo = ref<string | null>(props.proveedor.modelo);
const verSoloGratis = ref(false);
const hayGratis = computed(() => (props.modelosGratis?.length ?? 0) > 0);
const modelosVisibles = computed(() =>
  soloGratuitos(props.modelos, props.modelosGratis ?? [], verSoloGratis.value && hayGratis.value),
);
const opcionesModelo = computed<SelectOption[]>(() => {
  const lista = new Set(modelosVisibles.value);
  if (props.proveedor.modelo) lista.add(props.proveedor.modelo);
  return [...lista].sort().map((m) => ({ label: m, value: m }));
});
watch(
  () => [props.proveedor.modelo, props.modelos] as const,
  ([porDefecto, lista]) => {
    if (modelo.value && (modelo.value === porDefecto || lista.includes(modelo.value))) return;
    modelo.value = porDefecto ?? lista[0] ?? null;
  },
);

const verModelos = ref(false);
const probando = computed(() => props.prueba?.estado === 'probando');
const enviando = computed(() => props.mensaje?.estado === 'enviando');

function pedirMensaje(): void {
  if (modelo.value && !enviando.value) emit('probarMensaje', modelo.value);
}
</script>

<template>
  <article class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija" :aria-busy="probando || enviando">
    <header class="cabeza">
      <span class="icono"
        ><NIcon :size="18"><CloudDone /></NIcon
      ></span>
      <div class="titulo">
        <strong>{{ proveedor.nombre }}</strong>
        <span class="tenue">{{ textos.ia.tipos[proveedor.tipo] ?? proveedor.tipo }}</span>
      </div>
      <!-- Un proveedor en 127.0.0.1 (LM Studio, Ollama…) es local: no es nube ni cuesta nada. -->
      <NTag v-if="esLocal" size="small" :bordered="false" type="info" data-local>
        {{ textos.lmStudio.local }}
      </NTag>
      <NTag v-if="clave" size="small" :bordered="false" type="success" class="mono">
        {{ clave }}
      </NTag>
      <NTag v-else size="small" :bordered="false" :type="necesitaClave ? 'warning' : 'default'">
        {{ t.sinClave }}
      </NTag>
    </header>

    <dl class="datos">
      <div>
        <dt>{{ t.url }}</dt>
        <dd class="mono">{{ url ?? '—' }}</dd>
      </div>
      <div>
        <dt>{{ t.modeloPorDefecto }}</dt>
        <dd class="mono">{{ proveedor.modelo ?? t.ninguno }}</dd>
      </div>
    </dl>

    <!-- Resultado de la prueba de conexión -->
    <div v-if="prueba" class="resultado" aria-live="polite">
      <NSpin v-if="prueba.estado === 'probando'" :size="14" :description="t.probando" />
      <template v-else-if="prueba.estado === 'ok'">
        <span class="ok">{{ t.conectado(prueba.latenciaMs, prueba.modelos.length) }}</span>
        <NButton
          v-if="prueba.modelos.length"
          text
          size="tiny"
          :aria-expanded="verModelos"
          @click="verModelos = !verModelos"
        >
          {{ t.verModelos(prueba.modelos.length) }}
        </NButton>
        <label v-if="hayGratis" class="gratis">
          <NSwitch v-model:value="verSoloGratis" size="small" :aria-label="t.soloGratuitos" />
          <span>{{ t.soloGratuitos }} ({{ modelosGratis?.length }})</span>
        </label>
        <ul v-if="verModelos" class="modelos">
          <li v-for="id in modelosVisibles" :key="id" class="mono">{{ id }}</li>
        </ul>
      </template>
      <template v-else>
        <span class="error"
          >{{ t.fallo
          }}<template v-if="prueba.latenciaMs !== undefined"> ({{ prueba.latenciaMs }} ms)</template
          >: {{ prueba.error }}</span
        >
        <div class="salidas">
          <NButton
            size="small"
            type="info"
            ghost
            data-testid="ia-reintentar-prueba"
            @click="emit('probar')"
          >
            <template #icon
              ><NIcon><Refresh /></NIcon
            ></template>
            {{ textos.acciones.reintentar }}
          </NButton>
          <BotonPedirAyuda
            :error="prueba.error ?? t.fallo"
            :herramienta="`${textos.nav.ia} · ${proveedor.nombre}`"
            size="small"
          />
        </div>
      </template>
    </div>

    <!-- Mensaje de prueba (gasta tokens: siempre con el aviso de costo) -->
    <div class="mensaje">
      <Desplegable
        v-model:value="modelo"
        :options="opcionesModelo"
        :placeholder="t.elegirModelo"
        :aria-label="t.elegirModelo"
        size="small"
        filterable
        tag
        class="mensaje-modelo"
      />
      <NTooltip>
        <template #trigger>
          <NButton
            size="small"
            type="info"
            ghost
            :disabled="!modelo || necesitaClave"
            :loading="enviando"
            @click="pedirMensaje"
          >
            <template #icon
              ><NIcon><ChatbubbleEllipses /></NIcon
            ></template>
            {{ t.probarMensaje }}
          </NButton>
        </template>
        {{ modelo ? t.probarMensajeAyuda : t.sinModelo }}
      </NTooltip>
    </div>
    <div v-if="mensaje && mensaje.estado !== 'enviando'" class="resultado" aria-live="polite">
      <template v-if="mensaje.estado === 'ok'">
        <span class="tenue"
          >{{ t.respuesta(mensaje.latenciaMs)
          }}<template v-if="mensaje.tokens">
            · {{ t.tokens(mensaje.tokens.entrada, mensaje.tokens.salida) }}</template
          ></span
        >
        <pre class="respuesta">{{ mensaje.texto || '—' }}</pre>
      </template>
      <template v-else>
        <span class="error">{{ mensaje.error }}</span>
        <div class="salidas">
          <NButton
            size="small"
            type="info"
            ghost
            data-testid="ia-reintentar-mensaje"
            @click="pedirMensaje"
          >
            <template #icon
              ><NIcon><Refresh /></NIcon
            ></template>
            {{ textos.acciones.reintentar }}
          </NButton>
          <BotonPedirAyuda
            :error="mensaje.error ?? t.fallo"
            :herramienta="`${textos.nav.ia} · ${proveedor.nombre}`"
            size="small"
          />
        </div>
      </template>
    </div>

    <footer class="acciones" role="group" :aria-label="t.acciones(proveedor.nombre)">
      <NTooltip>
        <template #trigger>
          <NButton
            size="small"
            type="info"
            ghost
            :loading="probando"
            :disabled="necesitaClave"
            @click="emit('probar')"
          >
            <template #icon
              ><NIcon><Pulse /></NIcon
            ></template>
            {{ t.probarConexion }}
          </NButton>
        </template>
        {{ t.probarConexionAyuda }}
      </NTooltip>
      <NButton size="small" type="primary" ghost :disabled="necesitaClave" @click="emit('usar')">
        <template #icon
          ><NIcon><DocumentText /></NIcon
        ></template>
        {{ t.usar }}
      </NButton>
      <span class="separador" />
      <NButton size="small" type="warning" ghost @click="emit('editar')">
        <template #icon
          ><NIcon><CreateOutline /></NIcon
        ></template>
        {{ t.editar }}
      </NButton>
      <NButton size="small" ghost type="error" @click="emit('borrar')">
        <template #icon
          ><NIcon><TrashOutline /></NIcon
        ></template>
        {{ t.borrar }}
      </NButton>
    </footer>
  </article>
</template>

<style scoped>
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.icono {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.1);
  flex: none;
}
.titulo {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.titulo strong {
  font-size: var(--wc-texto-md);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tenue {
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
.mono {
  font-family: var(--fuente-mono);
}
.datos {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--wc-esp-2) var(--wc-esp-3);
  margin: 0;
}
.datos dt {
  font-size: var(--wc-texto-xs);
  color: var(--wc-etiqueta-seccion);
}
.datos dd {
  margin: 2px 0 0;
  font-size: var(--wc-texto-sm);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.resultado {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.ok {
  color: var(--texto-ok);
}
.error {
  color: var(--texto-error);
  white-space: pre-wrap;
}
.salidas {
  display: flex;
  flex-basis: 100%;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.gratis {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.modelos {
  flex-basis: 100%;
  max-height: 160px;
  overflow: auto;
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-2);
  list-style: none;
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.08);
  font-size: var(--wc-texto-xs);
}
.mensaje {
  display: flex;
  gap: var(--wc-esp-2);
}
.mensaje-modelo {
  flex: 1;
  min-width: 0;
}
.respuesta {
  flex-basis: 100%;
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-2);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.08);
  font-family: inherit;
  white-space: pre-wrap;
  word-break: break-word;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-top: 2px;
}
.separador {
  flex: 1;
}
</style>

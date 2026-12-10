<script setup lang="ts">
import {
  CloudDownloadOutline,
  LinkOutline,
  OpenOutline,
  Play,
  Terminal,
  UnlinkOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon, NTag, NTooltip } from 'naive-ui';
import { computed } from 'vue';
import type { EstadoAgente } from '../../shared/api';
import { useCronometroSegun } from '../composables/useCronometro';
import { textos } from '../i18n';
import { claveLogoDe } from '../utilidades/logosTecnologia';
import InstalarConWinget from './InstalarConWinget.vue';
import LogoTecnologia from './LogoTecnologia.vue';
import ProgresoInstalacion from './ProgresoInstalacion.vue';
import TextoLargo from './TextoLargo.vue';

/**
 * Un agente: si está instalado (y de dónde sale), su versión, si tiene el MCP registrado y sus
 * acciones. La tarjeta solo emite: los diálogos de confirmación y las llamadas son de la vista.
 */
const props = defineProps<{
  agente: EstadoAgente;
  instalando: boolean;
  ocupadoVersion: boolean;
}>();
const emit = defineEmits<{
  instalar: [];
  guia: [];
  version: [];
  conectar: [];
  desconectar: [];
  abrir: [];
  instalado: [];
}>();

const t = textos.agentes;
const segundos = useCronometroSegun(() => props.instalando);
const a = computed(() => props.agente);
/** Un ejecutable suelto no se ejecuta solo para saber su versión. */
const versionDesconocida = computed(() => a.value.instalado && a.value.version === null);
</script>

<template>
  <article class="tarjeta wc-tarjeta-tema" :aria-label="a.nombre">
    <header class="cabeza">
      <span class="wc-icono-tarjeta" :data-agente-logo="a.id">
        <LogoTecnologia v-if="claveLogoDe(a.id)" :id="a.id" :tamano="20" />
        <NIcon v-else :size="18"><Terminal /></NIcon>
      </span>
      <div class="titulo">
        <strong>{{ a.nombre }}</strong>
        <span v-if="a.paquete" class="tenue mono" :title="a.paquete">{{ a.paquete }}</span>
      </div>
      <NTag size="small" :bordered="false" :type="a.instalado ? 'success' : 'default'">
        {{ a.instalado ? t.instalado : t.noInstalado }}
      </NTag>
    </header>

    <dl class="datos">
      <template v-if="a.instalado">
        <div>
          <dt>{{ textos.app.version }}</dt>
          <dd>
            <span v-if="!versionDesconocida" class="mono">{{ t.version(a.version!) }}</span>
            <template v-else>
              <span class="tenue">{{ t.versionDesconocida }}</span>
              <NTooltip>
                <template #trigger>
                  <NButton
                    size="small"
                    secondary
                    :loading="ocupadoVersion"
                    class="ver-version"
                    @click="emit('version')"
                  >
                    {{ t.verVersion }}
                  </NButton>
                </template>
                {{ t.verVersionAyuda }}
              </NTooltip>
            </template>
          </dd>
        </div>
        <!-- Origen a la vista; la ruta del programa, con la del archivo de configuración, en
             «Detalles» (QA 0.2.2, R-04: las rutas completas saturaban cada tarjeta). -->
        <div v-if="a.origen" class="ancho">
          <dd class="tenue">{{ t.origen[a.origen] }}</dd>
        </div>
      </template>
      <p v-else-if="!a.instalable && !a.winget" class="nota">{{ t.soloGuia }}</p>
      <p v-if="!a.mcpSoportado" class="nota">{{ t.mcpNoSoportado }}</p>
    </dl>

    <div class="mcp">
      <NTag
        size="small"
        :bordered="false"
        class="etiqueta-mcp"
        :type="a.mcpRegistrado ? 'info' : 'default'"
        :title="a.mcpSoportado ? undefined : t.mcpNoSoportado"
      >
        <!-- Registrado sin el programa: «No instalado» y «Conectado» a la vez confundía (M7). -->
        {{
          a.mcpRegistrado ? (a.instalado ? t.conectado : t.conectadoSinPrograma) : t.mcpSinRegistrar
        }}
      </NTag>
    </div>

    <details class="detalles" data-testid="agente-detalles">
      <summary>{{ textos.qa022.agentes.detalles }}</summary>
      <dl class="datos">
        <div v-if="a.instalado && a.ruta" class="ancho">
          <dt>{{ textos.qa022.agentes.programa }}</dt>
          <dd class="tenue ruta"><TextoLargo :texto="a.ruta ?? ''" mono por-inicio /></dd>
        </div>
        <div class="ancho">
          <dt>{{ textos.qa022.agentes.configuracion }}</dt>
          <dd class="tenue ruta"><TextoLargo :texto="a.archivoConfig" mono por-inicio /></dd>
        </div>
      </dl>
    </details>

    <!-- npm no da porcentaje: barra indeterminada con la fase y los segundos. -->
    <ProgresoInstalacion
      v-if="instalando"
      fase="descargando"
      :segundos="segundos"
      data-testid="agente-progreso"
    />

    <footer class="acciones" role="group" :aria-label="a.nombre">
      <NButton v-if="a.instalado" size="small" type="primary" secondary @click="emit('abrir')">
        <template #icon
          ><NIcon><Play /></NIcon
        ></template>
        {{ t.abrir }}
      </NButton>
      <NButton
        v-else-if="a.instalable"
        type="success"
        size="small"
        secondary
        :loading="instalando"
        @click="emit('instalar')"
      >
        <template #icon
          ><NIcon><CloudDownloadOutline /></NIcon
        ></template>
        {{ instalando ? t.instalando : t.instalar }}
      </NButton>
      <!-- Sin npm pero con paquete oficial de winget (Antigravity CLI): un botón, no una guía. -->
      <InstalarConWinget v-else-if="a.winget" :app="a.winget" @instalado="emit('instalado')" />
      <NButton v-else size="small" secondary @click="emit('guia')">
        <template #icon
          ><NIcon><OpenOutline /></NIcon
        ></template>
        {{ t.guia }}
      </NButton>
      <span class="separador" />
      <!-- Un solo camino de escritura: «Conectar asistentes» (vista previa y confirmación). -->
      <NButton
        v-if="a.mcpSoportado && a.mcpRegistrado"
        size="small"
        secondary
        type="error"
        data-desconectar
        @click="emit('desconectar')"
      >
        <template #icon
          ><NIcon><UnlinkOutline /></NIcon
        ></template>
        {{ t.desconectar }}
      </NButton>
      <NButton v-else-if="a.mcpSoportado" size="small" secondary @click="emit('conectar')">
        <template #icon
          ><NIcon><LinkOutline /></NIcon
        ></template>
        {{ t.conectarEn }}
      </NButton>
      <!-- Sin MCP posible: el mismo botón, apagado y con el motivo (no se omite en silencio). -->
      <span v-else class="sin-mcp" :title="t.mcpNoSoportado" data-conectar-no-aplica>
        <NButton
          size="small"
          secondary
          disabled
          :aria-label="`${t.conectarEn}: ${t.mcpNoSoportado}`"
        >
          <template #icon
            ><NIcon><LinkOutline /></NIcon
          ></template>
          {{ t.conectarEn }}
        </NButton>
      </span>
    </footer>
  </article>
</template>

<style scoped>
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
.titulo {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.titulo strong {
  font-size: var(--wc-texto-md);
}
/* El paquete en una sola línea con elipsis (D54c). */
.titulo .tenue {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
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
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.72;
}
.datos dd {
  margin: 2px 0 0;
  font-size: var(--wc-texto-sm);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px var(--wc-esp-2);
  min-width: 0;
}
.ancho {
  grid-column: 1 / -1;
}
.detalles summary {
  cursor: pointer;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.detalles .datos {
  margin-top: var(--wc-esp-2);
}
.datos dd.ruta,
.ruta {
  /* El recorte por el centro lo hace TextoLargo; aquí solo se le da el ancho disponible. */
  display: block;
  min-width: 0;
  flex: 1;
}
.nota {
  grid-column: 1 / -1;
  margin: 0;
  font-size: var(--wc-texto-sm);
  opacity: 0.75;
}
.mcp {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
}
/* Un estado largo («MCP registrado, pero el programa no está instalado…») se parte en líneas
   dentro de la tarjeta en vez de salirse por el borde; la ruta baja a la línea siguiente. */
.etiqueta-mcp {
  max-width: 100%;
  height: auto;
  min-height: 22px;
  white-space: normal;
  line-height: var(--wc-interlineado-compacto);
}
.mcp :deep(.etiqueta-mcp .n-tag__content) {
  white-space: normal;
  overflow-wrap: anywhere;
}
.mcp .ruta {
  flex: 1 1 140px;
  min-width: 0;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  /* Las acciones siempre pegadas al fondo: el hueco de una tarjeta alta queda entre el contenido y ellas. */
  margin-top: auto;
  padding-top: 2px;
}
.sin-mcp {
  display: inline-flex;
}
.separador {
  flex: 1;
}
</style>

<script setup lang="ts">
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';
import { CloudDownloadOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon } from 'naive-ui';
import { ref } from 'vue';
import type {
  AccionWinget,
  ComandoAppWinget,
  IdAppWinget,
  ResultadoInstalacionApp,
} from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { useCronometro } from '../composables/useCronometro';
import { textos } from '../i18n';
import { rellenar } from '../utilidades/avisosTraslado';
import AvisoAcuerdosWinget from './AvisoAcuerdosWinget.vue';
import ProgresoInstalacion from './ProgresoInstalacion.vue';

/**
 * Instalar con UN botón un programa del catálogo cerrado de winget (Git, LM Studio, agentes con
 * interfaz…). Pasos: 1) el núcleo da el comando EXACTO y los acuerdos de licencia; 2) la persona
 * confirma; 3) se ejecuta con el progreso a la vista; 4) se enseña el resultado y la salida.
 * Aquí solo se manda el id: el comando lo arma y lo valida el núcleo.
 * En Linux y macOS el núcleo da la orden de su gestor (Homebrew, apt, dnf o pacman): si pide la
 * contraseña se abre una terminal visible, y si no hay paquete se ofrece la página oficial.
 */
const props = withDefaults(
  defineProps<{ app: IdAppWinget; accion?: AccionWinget; etiqueta?: string }>(),
  { accion: 'install', etiqueta: undefined },
);
const emit = defineEmits<{ instalado: [r: ResultadoInstalacionApp] }>();

const t = textos.instalaciones.winget;
const tu = textos.r21.unix;
const comprobar = textos.p3.asistente.comprobar;
const { ejecutar, ocupado } = useAccion();
const { segundos, empezar, parar } = useCronometro();

const YA_INSTALADO: ResultadoInstalacionApp = { resultado: 'ya-estaba', salida: '' };
const comando = ref<ComandoAppWinget | null>(null);
const resultado = ref<ResultadoInstalacionApp | null>(null);
const fallo = ref(false);

async function pedir(): Promise<void> {
  resultado.value = null;
  fallo.value = false;
  const c = await ejecutar('comando', () =>
    api().herramientas.appWingetComando(props.app, props.accion),
  );
  if (c) comando.value = c;
}

async function confirmar(): Promise<void> {
  const c = comando.value;
  if (!c) return;
  empezar();
  const r = await ejecutar('instalar', () =>
    api().herramientas.appWingetInstalar(c.app, true, c.accion),
  );
  parar();
  if (!r) {
    fallo.value = true;
    return;
  }
  comando.value = null;
  resultado.value = r;
  // En una terminal lo termina la persona: se comprueba cuando ella lo dice.
  if (r.resultado !== 'terminal') emit('instalado', r);
}

function comprobarAhora(): void {
  const r = resultado.value;
  resultado.value = null;
  if (r) emit('instalado', r);
}

function abrirWeb(url: string): void {
  void ejecutar('web', () => api().sistema.abrirUrl(url));
}
</script>

<template>
  <div class="instalar-winget" :data-testid="`winget-${app}`">
    <NButton
      v-if="!comando && !ocupado('instalar')"
      size="small"
      type="success"
      ghost
      :loading="ocupado('comando')"
      :data-testid="`winget-${app}-pedir`"
      @click="pedir"
    >
      <template #icon
        ><NIcon><CloudDownloadOutline /></NIcon
      ></template>
      {{ etiqueta ?? (accion === 'upgrade' ? t.actualizar : t.instalar) }}
    </NButton>

    <section v-if="comando?.modo === 'web'" class="panel" :data-testid="`winget-${app}-web`">
      <p class="texto">{{ tu.sinPaquete }}</p>
      <div class="fila">
        <NButton type="info" ghost size="small" @click="abrirWeb(comando.web)">
          {{ textos.piezasTerminal.ui.paginaOficial }}
        </NButton>
        <NButton type="primary" ghost size="small" @click="emit('instalado', YA_INSTALADO)">
          {{ comprobar }}
        </NButton>
        <NButton ghost size="small" @click="comando = null">{{ textos.acciones.cerrar }}</NButton>
      </div>
    </section>

    <section v-else-if="comando" class="panel" :data-testid="`winget-${app}-comando`">
      <p class="texto">{{ t.seEjecutara }}</p>
      <pre class="pre" tabindex="0"><code>{{ comando.texto }}</code></pre>
      <AvisoAcuerdosWinget v-if="comando.acuerdos" :acuerdos="comando.acuerdos" sin-comando />
      <ProgresoInstalacion
        v-if="ocupado('instalar')"
        :clave="`winget:${app}`"
        :segundos="segundos"
        :testid="`winget-${app}-progreso`"
      />
      <div v-else class="fila">
        <NButton
          type="primary"
          size="small"
          :data-testid="`winget-${app}-confirmar`"
          @click="confirmar"
        >
          {{ t.confirmar }}
        </NButton>
        <NButton ghost size="small" @click="comando = null">{{ textos.acciones.cancelar }}</NButton>
      </div>
      <p v-if="fallo" class="error" role="alert">{{ t.fallo }}</p>
      <BotonPedirAyuda v-if="fallo" :error="t.fallo" :herramienta="app" size="small" />
    </section>

    <NAlert
      v-if="resultado?.resultado === 'terminal'"
      type="info"
      role="status"
      :data-testid="`winget-${app}-terminal`"
    >
      <p class="texto">{{ rellenar(tu.terminalAbierta, { boton: comprobar }) }}</p>
      <div class="fila fila-aviso">
        <NButton type="primary" ghost size="small" @click="comprobarAhora">{{ comprobar }}</NButton>
      </div>
    </NAlert>
    <NAlert
      v-else-if="resultado"
      type="success"
      role="status"
      :data-testid="`winget-${app}-resultado`"
    >
      {{ resultado.resultado === 'ya-estaba' ? t.yaEstaba : t.hecho }}
      <details v-if="resultado.salida.trim()" class="salida">
        <summary>{{ t.verSalida }}</summary>
        <pre class="pre" tabindex="0">{{ resultado.salida }}</pre>
      </details>
    </NAlert>
  </div>
</template>

<style scoped>
.instalar-winget {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  align-self: stretch;
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: var(--wc-radio-md);
}
.texto,
.error {
  margin: 0;
}
.fila-aviso {
  margin-top: var(--wc-esp-2);
}
.error {
  color: var(--wc-etiqueta-error);
}
.fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.pre {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  overflow: auto;
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.12);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.salida {
  margin-top: var(--wc-esp-2);
}
</style>

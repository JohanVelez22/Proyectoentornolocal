<script setup lang="ts">
import { Refresh } from '@vicons/ionicons5';
import { NButton, NIcon, NSpin, NTag, NTooltip, useMessage } from 'naive-ui';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { EstadoLmStudioLocal } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { useCronometro } from '../composables/useCronometro';
import { textos } from '../i18n';
import { destinoIa } from '../rutas';
import { useIa } from '../stores/ia';
import AjustesLocalIa from './AjustesLocalIa.vue';
import ExploradorModelos from './ExploradorModelos.vue';
import InstalarConWinget from './InstalarConWinget.vue';

/**
 * LM Studio como proveedor LOCAL (ronda IA), igual que Ollama: si no está, se instala con un botón
 * (winget, solo para el usuario); si está, su servidor se arranca con un botón SOLO en
 * 127.0.0.1:1234 (`lms server start --bind 127.0.0.1`, con el comando a la vista y confirmación).
 * Si responde se listan sus modelos, que ya se usan en el Chat y en Zen-Pas; con «Usar en combos»
 * se añade como proveedor local compatible con OpenAI. Con la CLI `lms` hay un explorador de modelos
 * GGUF de Hugging Face igual al de Ollama (tarjetas, filtros, veredicto y avance); la descarga la
 * hace `lms get` sin shell. WolfCore Dev no carga ni borra modelos de LM Studio.
 */
const t = textos.lmStudio;
const tl = textos.instalaciones.lmStudio;
const tw = textos.instalaciones.winget;
const ia = useIa();
const router = useRouter();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const { segundos, empezar, parar } = useCronometro();
const estado = ref<EstadoLmStudioLocal | null>(null);
const enProveedores = ref(false);
const confirmandoServidor = ref(false);

async function comprobar(): Promise<void> {
  const r = await ejecutar('comprobar', () => api().ia.lmStudioEstado());
  estado.value = r ?? {
    estado: 'apagado',
    puerto: 1234,
    modelos: [],
    instalado: false,
    cli: false,
    comando: '',
  };
}

/** Arranca el servidor (solo 127.0.0.1) tras ver el comando y confirmarlo. */
async function iniciarServidor(): Promise<void> {
  empezar();
  const r = await ejecutar('servidor', () => api().ia.lmStudioIniciarServidor(true), {
    exito: tl.iniciado,
  });
  parar();
  if (!r) return;
  confirmandoServidor.value = false;
  estado.value = r;
}

async function usarEnCombos(): Promise<void> {
  const r = await ejecutar('proveedor', () => api().ia.lmStudioProveedor());
  if (!r) return;
  enProveedores.value = true;
  message.success(r.creado ? t.anadido : t.yaEstaba);
  await ia.cargarProveedores();
}

onMounted(() => void comprobar());
</script>

<template>
  <section class="bloque-lm" data-testid="ia-lmstudio" :aria-busy="ocupado('comprobar')">
    <header class="cabeza">
      <h2>{{ t.titulo }}</h2>
      <NTag
        v-if="estado"
        size="small"
        round
        :bordered="false"
        :type="estado.estado === 'encendido' ? 'success' : 'default'"
        data-testid="ia-lmstudio-estado"
      >
        {{ estado.estado === 'encendido' ? t.encendido : t.apagado }}
      </NTag>
      <NTag
        v-if="estado"
        size="small"
        round
        :bordered="false"
        :type="estado.instalado ? 'success' : 'default'"
        data-testid="ia-lmstudio-instalado"
      >
        {{ estado.instalado ? tw.instalado : tw.noInstalado }}
      </NTag>
      <NTag size="small" round :bordered="false" type="info">{{ t.local }}</NTag>
      <NTooltip>
        <template #trigger>
          <NButton
            quaternary
            circle
            size="small"
            class="empuja"
            :aria-label="t.comprobar"
            :loading="ocupado('comprobar')"
            @click="comprobar"
          >
            <template #icon
              ><NIcon><Refresh /></NIcon
            ></template>
          </NButton>
        </template>
        {{ t.comprobar }}
      </NTooltip>
    </header>

    <!-- Puerto (siempre 127.0.0.1) y «Encender al iniciar», como los servicios de datos. -->
    <AjustesLocalIa id="lmstudio" @cambio="comprobar" />

    <template v-if="estado?.estado === 'encendido'">
      <p class="texto">{{ t.descripcionEncendido }}</p>
      <p v-if="!estado.modelos.length" class="tenue">{{ t.sinModelos }}</p>
      <ul v-else class="modelos" :aria-label="t.modelos(estado.modelos.length)">
        <li v-for="m in estado.modelos" :key="m.modelo" class="modelo">
          <span class="mono nombre" :title="m.modelo">{{ m.modelo }}</span>
          <NTag v-if="m.embedding" size="tiny" :bordered="false">{{ t.embedding }}</NTag>
        </li>
      </ul>
      <div class="acciones">
        <NButton
          size="small"
          type="primary"
          secondary
          :loading="ocupado('proveedor')"
          data-testid="ia-lmstudio-combos"
          @click="usarEnCombos"
        >
          {{ t.usarEnCombos }}
        </NButton>
        <NButton
          v-if="enProveedores"
          size="small"
          quaternary
          @click="router.push(destinoIa('combos'))"
        >
          {{ t.irACombos }}
        </NButton>
      </div>
      <small class="tenue">{{ t.soloLectura }}</small>
    </template>
    <template v-else-if="estado">
      <p class="tenue" data-testid="ia-lmstudio-apagado">{{ t.descripcionApagado }}</p>
      <!-- Sin instalar: con un botón, por winget (comando y acuerdos a la vista). -->
      <template v-if="!estado.instalado">
        <p class="texto">{{ tl.instalarAyuda }}</p>
        <InstalarConWinget app="lmstudio" primario @instalado="comprobar" />
      </template>
      <p v-else-if="!estado.cli" class="texto" data-testid="ia-lmstudio-sin-cli">
        {{ tl.sinCli }}
      </p>
      <template v-else>
        <div v-if="!confirmandoServidor" class="acciones">
          <NButton
            size="small"
            type="primary"
            data-testid="ia-lmstudio-iniciar"
            @click="confirmandoServidor = true"
          >
            {{ tl.iniciar }}
          </NButton>
        </div>
        <section v-else class="confirmar" data-testid="ia-lmstudio-confirmar">
          <p class="texto">{{ tl.iniciarAyuda }}</p>
          <pre class="pre mono" tabindex="0"><code>{{ estado.comando }}</code></pre>
          <div v-if="ocupado('servidor')" class="acciones" role="status" aria-live="polite">
            <NSpin size="small" />
            <span>{{ tl.iniciando(segundos) }}</span>
          </div>
          <div v-else class="acciones">
            <NButton
              size="small"
              type="primary"
              data-testid="ia-lmstudio-iniciar-confirmar"
              @click="iniciarServidor"
            >
              {{ tl.iniciar }}
            </NButton>
            <NButton size="small" @click="confirmandoServidor = false">{{
              textos.acciones.cancelar
            }}</NButton>
          </div>
        </section>
      </template>
    </template>

    <!-- Explorador de modelos (GGUF de Hugging Face, descarga con `lms get`): igual que el de Ollama. -->
    <section v-if="estado?.cli" class="explorador-lm" data-testid="ia-lmstudio-explorador">
      <h3>{{ textos.iaLocal.descargar.titulo }}</h3>
      <ExploradorModelos
        motor="lmstudio"
        :puede-descargar="true"
        :instalados="(estado?.modelos ?? []).map((m) => m.modelo)"
        @terminado="comprobar"
      />
    </section>
  </section>
</template>

<style scoped>
.bloque-lm {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4) var(--wc-esp-4);
  margin-bottom: var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  border: 1px solid rgba(128, 128, 128, 0.2);
  background: rgba(128, 128, 128, 0.03);
}
.explorador-lm {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  margin-top: var(--wc-esp-3);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde-suave);
}
.explorador-lm h3 {
  margin: 0;
  font-size: var(--wc-texto-lg);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-height: 28px;
}
.cabeza h2 {
  margin: 0 var(--wc-esp-1) 0 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.empuja {
  margin-left: auto;
}
.texto {
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.tenue {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
.modelos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.modelo {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  max-width: 100%;
  padding: 2px var(--wc-esp-2);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-sm);
}
.nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-xs);
}
.mono {
  font-family: var(--fuente-mono);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.confirmar {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.pre {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  overflow: auto;
  border-radius: var(--wc-radio-md);
  background: rgba(128, 128, 128, 0.12);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>

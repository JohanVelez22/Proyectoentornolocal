<script setup lang="ts">
import { Refresh } from '@vicons/ionicons5';
import { NButton, NIcon, NSpin, NTooltip, useMessage } from 'naive-ui';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { EstadoLmStudioLocal } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { useCronometro } from '../composables/useCronometro';
import { textos } from '../i18n';
import { destinoIa } from '../rutas';
import { useIa } from '../stores/ia';
import AjustesLocalIa from './AjustesLocalIa.vue';
import CapacidadesModelo from './CapacidadesModelo.vue';
import EstadoPunto from './EstadoPunto.vue';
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
const emit = defineEmits<{ estado: [e: EstadoLmStudioLocal] }>();

const t = textos.lmStudio;
const tl = textos.instalaciones.lmStudio;
const tw = textos.instalaciones.winget;
const ia = useIa();
const router = useRouter();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const { segundos, empezar, parar } = useCronometro();
const estado = ref<EstadoLmStudioLocal | null>(null);
// La vista de IA › Local pinta el punto de estado de la subpestaña con lo último que se supo.
watch(estado, (e) => {
  if (e) emit('estado', e);
});
const enProveedores = ref(false);
const confirmandoServidor = ref(false);

/**
 * Tras «Abrir LM Studio»: LM Studio crea su herramienta `lms` la primera vez que arranca. WolfCore
 * Dev lo comprueba solo cada pocos segundos (hasta ~1 minuto) y, al verla, sigue con «Iniciar
 * servidor». Se detiene al encontrarla, al pasar el plazo o al salir de la pantalla.
 */
const INTERVALO_ESPERA_MS = 3000;
const INTENTOS_ESPERA = 20;
const esperandoCli = ref(false);
const noAparecio = ref(false);
let reloj: ReturnType<typeof setInterval> | null = null;
function detenerEspera(): void {
  if (reloj !== null) clearInterval(reloj);
  reloj = null;
  esperandoCli.value = false;
  parar();
}
function esperarCli(): void {
  detenerEspera();
  noAparecio.value = false;
  esperandoCli.value = true;
  empezar();
  let intentos = 0;
  let consultando = false;
  reloj = setInterval(() => {
    if (consultando) return;
    consultando = true;
    intentos++;
    api()
      .ia.lmStudioEstado()
      .then((r) => {
        estado.value = r;
        if (r.cli || r.estado === 'encendido') {
          detenerEspera();
          message.success(tl.listo);
        } else if (intentos >= INTENTOS_ESPERA) {
          detenerEspera();
          noAparecio.value = true;
        }
      })
      .catch(() => {
        if (intentos >= INTENTOS_ESPERA) {
          detenerEspera();
          noAparecio.value = true;
        }
      })
      .finally(() => {
        consultando = false;
      });
  }, INTERVALO_ESPERA_MS);
}
async function abrirLmStudio(): Promise<void> {
  const ok = await ejecutar('abrir', async () => {
    await api().ia.lmStudioAbrir();
    return true;
  });
  if (ok) esperarCli();
}
onBeforeUnmount(detenerEspera);

async function comprobar(): Promise<void> {
  const r = await ejecutar('comprobar', () => api().ia.lmStudioEstado());
  // Si falló, no se afirma «no instalado»: se conserva lo que se sabía y se ofrece reintentar.
  if (r) estado.value = r;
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
  <section class="lm" data-testid="ia-lmstudio" :aria-busy="ocupado('comprobar')">
    <!-- Misma jerarquía que Ollama: título propio, tarjeta de estado y tarjeta de ajustes. -->
    <header class="cabeza-lm">
      <h2 class="titulo-lm">{{ t.titulo }}</h2>
      <NTooltip>
        <template #trigger>
          <NButton
            quaternary
            circle
            size="small"
            class="empuja wc-boton-herramienta"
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

    <div class="bloque-lm wc-tarjeta-tema wc-tarjeta-tema--fija">
      <!-- UNA sola insignia de estado (Sin instalar / Apagado / Encendido); «En este equipo» es ayuda. -->
      <div class="estado-lm">
        <EstadoPunto
          v-if="estado"
          :estado="estado.estado === 'encendido' ? 'encendido' : 'apagado'"
          :etiqueta="
            !estado.instalado && estado.estado !== 'encendido' ? tw.noInstalado : undefined
          "
          data-testid="ia-lmstudio-estado"
        />
        <small class="tenue">{{ t.local }}</small>
      </div>

      <template v-if="estado?.estado === 'encendido'">
        <p class="texto">{{ t.descripcionEncendido }}</p>
        <p v-if="!estado.modelos.length" class="tenue">{{ t.sinModelos }}</p>
        <ul v-else class="modelos" :aria-label="t.modelos(estado.modelos.length)">
          <li v-for="m in estado.modelos" :key="m.modelo" class="modelo">
            <span class="mono nombre" :title="m.modelo">{{ m.modelo }}</span>
            <CapacidadesModelo
              :capacidades="m.capacidades"
              :estimadas="m.estimadas"
              :detalle="m.detalle"
              origen="lmstudio"
            />
          </li>
        </ul>
        <div class="acciones">
          <NButton
            size="small"
            type="success"
            ghost
            :loading="ocupado('proveedor')"
            data-testid="ia-lmstudio-combos"
            @click="usarEnCombos"
          >
            {{ t.usarEnCombos }}
          </NButton>
          <NButton
            v-if="enProveedores"
            size="small"
            type="primary"
            ghost
            @click="router.push(destinoIa('combos'))"
          >
            {{ t.irACombos }}
          </NButton>
        </div>
        <small class="tenue">{{ t.soloLectura }}</small>
      </template>
      <NButton
        v-else-if="!estado && !ocupado('comprobar')"
        type="info"
        ghost
        data-reintentar
        @click="comprobar"
        >{{ textos.acciones.reintentar }}</NButton
      >
      <template v-else-if="estado">
        <p class="tenue" data-testid="ia-lmstudio-apagado">{{ t.descripcionApagado }}</p>
        <!-- Sin instalar: con un botón, por winget (comando y acuerdos a la vista). -->
        <template v-if="!estado.instalado">
          <p class="texto">{{ tl.instalarAyuda }}</p>
          <InstalarConWinget app="lmstudio" @instalado="comprobar" />
        </template>
        <template v-else-if="!estado.cli">
          <p class="texto" data-testid="ia-lmstudio-sin-cli">{{ tl.sinCli }}</p>
          <div v-if="esperandoCli" class="acciones" role="status" aria-live="polite">
            <NSpin size="small" />
            <span data-testid="ia-lmstudio-esperando">{{ tl.esperandoCli(segundos) }}</span>
          </div>
          <div v-else class="acciones">
            <NButton
              size="small"
              type="primary"
              ghost
              :loading="ocupado('abrir')"
              data-testid="ia-lmstudio-abrir"
              @click="abrirLmStudio"
            >
              {{ ocupado('abrir') ? tl.abriendo : tl.abrir }}
            </NButton>
          </div>
          <p v-if="noAparecio" class="tenue" role="status" data-testid="ia-lmstudio-no-aparecio">
            {{ tl.noAparecio }}
          </p>
        </template>
        <template v-else>
          <div v-if="!confirmandoServidor" class="acciones">
            <NButton
              size="small"
              type="primary"
              ghost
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
              <NButton ghost size="small" @click="confirmandoServidor = false">{{
                textos.acciones.cancelar
              }}</NButton>
            </div>
          </section>
        </template>
      </template>
    </div>

    <!-- Puerto (siempre 127.0.0.1) y «Encender al iniciar», como los servicios de datos. -->
    <div class="bloque-lm wc-tarjeta-tema wc-tarjeta-tema--fija">
      <AjustesLocalIa id="lmstudio" @cambio="comprobar" />
    </div>

    <!-- Explorador de modelos (GGUF de Hugging Face, descarga con `lms get`): igual que el de Ollama. -->
    <section v-if="estado?.cli" class="explorador-lm" data-testid="ia-lmstudio-explorador">
      <h3>{{ textos.iaLocal.descargar.titulo }}</h3>
      <ExploradorModelos
        motor="lmstudio"
        :puede-descargar="true"
        :instalados="(estado?.modelos ?? []).map((m) => m.modelo)"
        sin-equipo
        @terminado="comprobar"
      />
    </section>
  </section>
</template>

<style scoped>
.lm {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  margin-bottom: var(--wc-esp-4);
}
.cabeza-lm {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-height: 28px;
}
.titulo-lm {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.estado-lm {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.bloque-lm {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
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
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}
/* Una fila por modelo: nombre a la izquierda y sus etiquetas alineadas a la derecha. */
.modelo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  padding: var(--wc-esp-2) 0;
  border-bottom: 1px solid var(--wc-borde-suave);
}
.modelo:last-child {
  border-bottom: 0;
}
.nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-sm);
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
  background: rgba(var(--wc-tinte-rgb), 0.12);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>

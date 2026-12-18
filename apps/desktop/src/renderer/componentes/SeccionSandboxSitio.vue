<script lang="ts">
import type { DisponibilidadSandbox as Disponibilidad } from '../../shared/api';
import { api as apiModulo } from '../api';

/** Una sola consulta por sesión para todas las tarjetas (si falla, se vuelve a intentar). */
let consulta: Promise<Disponibilidad> | null = null;
function disponibilidad(): Promise<Disponibilidad> {
  consulta ??= apiModulo()
    .sandbox.disponibilidad()
    .catch((): Disponibilidad => {
      consulta = null;
      return { disponible: false, motivo: 'no-activada' };
    });
  return consulta;
}

/** Tras activar Windows Sandbox (o reiniciar) desde Herramientas, la próxima tarjeta pregunta de nuevo. */
export function olvidarDisponibilidadSandbox(): void {
  consulta = null;
}
</script>

<script setup lang="ts">
import { ChevronDown, CubeOutline, Warning } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NModal, NSwitch } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { DisponibilidadSandbox, Sitio, VistaSandbox } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';

/**
 * «Abrir en Windows Sandbox» (G5c): la carpeta del proyecto en SOLO LECTURA dentro de una máquina
 * desechable, sin otras carpetas y con la red apagada salvo que se active (con aviso). Si Windows
 * Sandbox no está, se explica por qué; si se puede activar (Pro/Enterprise/Education), el enlace
 * lleva a Herramientas › Windows Sandbox, que lo activa paso a paso (P1, 11-dic).
 */
const props = defineProps<{ sitio: Sitio }>();

const t = textos.sandbox;
const router = useRouter();
const { ejecutar, ocupado } = useAccion();

const estado = ref<DisponibilidadSandbox | null>(null);
onMounted(() => void disponibilidad().then((d) => (estado.value = d)));

const abierto = ref(false);
const idPanel = computed(() => `sandbox-${props.sitio.id}`);
const red = ref(false);
const vista = ref<string | null>(null);
watch(red, () => (vista.value = null));

/** Confirmación: el .wsb exacto, los enlaces hacia fuera y la huella que el núcleo compara (B3). */
const confirmacion = ref<{ vista: VistaSandbox; red: boolean } | null>(null);
const aceptaExternas = ref(false);
const puedeAbrir = computed(() => {
  const c = confirmacion.value;
  if (!c || !c.vista.completo) return false;
  return c.vista.externas.length === 0 || aceptaExternas.value;
});

const resumen = computed(() =>
  estado.value === null
    ? textos.r11.sandbox.comprobando
    : estado.value.disponible
      ? t.resumen
      : t.noDisponible,
);
const motivo = computed(() => {
  const m = estado.value?.motivo;
  return m ? textos.r11.sandbox.motivos[m] : '';
});
const activable = computed(
  () => estado.value !== null && !estado.value.disponible && estado.value.activable === true,
);
function irActivar(): void {
  solicitudes.herramienta = 'windowsSandbox';
  void router.push({ name: 'herramientas' });
}

function verConfiguracion(): void {
  if (vista.value !== null) {
    vista.value = null;
    return;
  }
  void ejecutar('vista', async () => {
    vista.value = (await api().sandbox.vistaPrevia(props.sitio.id, red.value)).wsb;
  });
}

function abrir(): void {
  const conRed = red.value;
  void ejecutar('abrir', async () => {
    const v = await api().sandbox.vistaPrevia(props.sitio.id, conRed);
    aceptaExternas.value = false;
    confirmacion.value = { vista: v, red: conRed };
  });
}

function confirmar(): void {
  const c = confirmacion.value;
  if (!c || !puedeAbrir.value) return;
  const externas = c.vista.externas.length > 0 && aceptaExternas.value;
  void ejecutar(
    'abrir',
    async () => {
      await api().sandbox.abrir(props.sitio.id, c.red, c.vista.huella, true, externas);
      confirmacion.value = null;
    },
    { exito: t.abriendo },
  );
}
</script>

<template>
  <div class="sandbox">
    <div class="cabeza">
      <span class="etiqueta">{{ t.etiqueta }}</span>
      <div class="detalle">
        <span class="tenue">{{ resumen }}</span>
        <NButton
          text
          size="tiny"
          type="primary"
          class="desplegar"
          :aria-expanded="abierto"
          :aria-controls="idPanel"
          @click="abierto = !abierto"
        >
          {{ abierto ? t.ocultar : t.mostrar }}
          <NIcon class="chevron" :class="{ girado: abierto }" aria-hidden="true"
            ><ChevronDown
          /></NIcon>
        </NButton>
      </div>
    </div>

    <div v-if="abierto" :id="idPanel" class="panel">
      <!-- Windows tarda en contestar la primera vez: el panel se abre igual y lo dice. -->
      <small v-if="estado === null" class="tenue" role="status" data-testid="sandbox-comprobando">
        {{ textos.r11.sandbox.comprobando }}
      </small>
      <template v-else-if="estado.disponible">
        <small class="tenue">{{ t.explicacion }} {{ t.dondeEsta }}</small>
        <label class="fila">
          <NSwitch v-model:value="red" size="small" :aria-label="t.red" />
          <span class="nombre">{{ t.red }}</span>
        </label>
        <small v-if="red" class="aviso" role="note" data-testid="sandbox-aviso-red">
          <NIcon aria-hidden="true"><Warning /></NIcon> {{ t.avisoRed }}
        </small>
        <small class="tenue">{{ t.avisoEnlaces }}</small>
        <pre v-if="vista !== null" class="wsb" data-testid="sandbox-vista">{{ vista }}</pre>
        <div class="acciones">
          <NButton
            size="small"
            type="primary"
            :loading="ocupado('abrir')"
            data-testid="sandbox-abrir"
            @click="abrir"
          >
            <template #icon
              ><NIcon><CubeOutline /></NIcon
            ></template>
            {{ t.abrir }}
          </NButton>
          <NButton
            size="small"
            type="info"
            ghost
            :loading="ocupado('vista')"
            @click="verConfiguracion"
          >
            {{ vista === null ? t.verConfiguracion : t.ocultarConfiguracion }}
          </NButton>
        </div>
      </template>
      <template v-else>
        <small class="tenue" role="note" data-testid="sandbox-motivo">{{ motivo }}</small>
        <div v-if="activable" class="acciones">
          <NButton
            size="small"
            type="primary"
            ghost
            data-testid="sandbox-ir-activar"
            @click="irActivar"
          >
            {{ textos.r11.sandbox.irActivar }}
          </NButton>
        </div>
      </template>
    </div>

    <NModal
      :show="confirmacion !== null"
      preset="card"
      :title="t.confirmarTitulo"
      size="small"
      :bordered="false"
      :style="{ width: '720px', maxWidth: 'calc(100vw - 32px)' }"
      :mask-closable="!ocupado('abrir')"
      :auto-focus="false"
      @update:show="(v: boolean) => !v && (confirmacion = null)"
    >
      <template v-if="confirmacion">
        <p class="texto-modal">
          {{ t.confirmarTexto(sitio.nombre || sitio.dominio) }}
          {{ confirmacion.red ? t.confirmarConRed : t.confirmarSinRed }}
        </p>
        <p class="tenue etiqueta-xml">{{ t.configuracionExacta }}</p>
        <pre class="wsb" data-testid="sandbox-confirmar-wsb">{{ confirmacion.vista.wsb }}</pre>
        <div
          v-if="!confirmacion.vista.completo"
          class="aviso bloque"
          role="alert"
          data-testid="sandbox-arbol-grande"
        >
          <NIcon aria-hidden="true"><Warning /></NIcon>
          <span>{{
            t.arbolGrande(confirmacion.vista.limiteEntradas, confirmacion.vista.limiteSegundos)
          }}</span>
        </div>
        <div
          v-else-if="confirmacion.vista.externas.length"
          class="externas"
          data-testid="sandbox-externas"
        >
          <p class="aviso bloque">
            <NIcon aria-hidden="true"><Warning /></NIcon>
            <span
              ><strong>{{ t.externasTitulo }}</strong> {{ t.externasTexto }}</span
            >
          </p>
          <ul class="lista-externas">
            <li v-for="e in confirmacion.vista.externas" :key="e.ruta">
              <code>{{ e.ruta }}</code> → <code>{{ e.destino ?? t.destinoRoto }}</code>
            </li>
          </ul>
          <NCheckbox v-model:checked="aceptaExternas" data-testid="sandbox-acepta-externas">
            {{ t.externasConfirmar }}
          </NCheckbox>
        </div>
      </template>
      <template #footer>
        <div class="pie-modal">
          <NButton ghost size="small" :disabled="ocupado('abrir')" @click="confirmacion = null">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton
            size="small"
            type="warning"
            :disabled="!puedeAbrir"
            :loading="ocupado('abrir')"
            data-testid="sandbox-confirmar"
            @click="confirmar"
          >
            <template #icon
              ><NIcon><CubeOutline /></NIcon
            ></template>
            {{ t.abrir }}
          </NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.sandbox {
  font-size: var(--wc-texto-sm);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: calc(var(--wc-esp-6) + var(--wc-esp-1));
}
.etiqueta {
  font-weight: 500;
  color: var(--wc-texto-secundario);
  flex: none;
}
.detalle {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  min-width: 0;
  flex: 1;
}
.tenue {
  color: var(--wc-texto-secundario);
}
.desplegar {
  font-size: var(--wc-texto-xs);
}
.chevron {
  margin-left: var(--wc-esp-1);
  transition: transform 0.15s ease;
}
.chevron.girado {
  transform: rotate(180deg);
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-2) 0 var(--wc-esp-1);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  /* El mismo fondo que los paneles de PHP y Nginx de la tarjeta. */
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.fila {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.nombre {
  font-weight: 500;
  cursor: pointer;
}
.aviso {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-1);
  color: var(--texto-aviso);
  font-weight: 500;
}
.aviso .n-icon {
  flex: none;
  margin-top: 2px;
}
.wsb {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  max-height: 220px;
  overflow: auto;
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre;
}
.acciones {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-1);
}
.texto-modal {
  margin: 0 0 var(--wc-esp-3);
}
.etiqueta-xml {
  margin: 0 0 var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
}
.bloque {
  margin: var(--wc-esp-3) 0 var(--wc-esp-2);
}
.lista-externas {
  margin: 0 0 var(--wc-esp-2);
  padding-left: var(--wc-esp-4);
  max-height: 160px;
  overflow: auto;
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
.pie-modal {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>

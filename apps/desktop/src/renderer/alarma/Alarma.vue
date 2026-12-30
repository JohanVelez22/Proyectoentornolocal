<script setup lang="ts">
/**
 * Ventana emergente de la alarma (P4b): el nombre y el motivo del recordatorio que venció, con
 * «Posponer 5 o 10 min», «Otra hora» y «Hecho». Suena con el tono elegido (Web Audio, sin
 * archivos) hasta que se atiende o pasan tres minutos. Cerrarla no descarta nada: el aviso sigue
 * pendiente en la Agenda.
 */
import { AlarmOutline, CloseOutline, VolumeMuteOutline } from '@vicons/ionicons5';
import { NButton, NConfigProvider, NIcon, darkTheme } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  MAX_SEGUNDOS_TONO,
  POSPONER_ALARMA_MIN,
  type AccionAlarma,
  type AlarmaVisible,
  type EstadoVentanaAlarma,
} from '../../shared/alarma';
import { cambiarFormatoHora, cambiarIdioma, localeIntl, textos } from '../i18n';
import { temaClaro, temaOscuro } from '../tema';
import { horaLocalAInstante, instanteAHoraLocal } from '../utilidades/alarma';
import { reproducir, vecesPara, type Reproduccion } from '../utilidades/sonidos';

const t = textos.p4.alarma;
const alarmas = ref<AlarmaVisible[]>([]);
const mas = ref(0);
/** Alarma con el selector de «Otra hora» abierto, y lo escrito en él. */
const aplazando = ref<string | null>(null);
const nuevaHora = ref('');
const ocupada = ref<string | null>(null);
const error = ref<string | null>(null);
const silenciada = ref(false);

const consulta = window.matchMedia?.('(prefers-color-scheme: dark)');
const oscuro = ref(consulta?.matches === true);
const alCambiarTema = (e: MediaQueryListEvent): void => void (oscuro.value = e.matches);

let tono: Reproduccion | null = null;
let sonando: string | null = null;
let baja: (() => void) | null = null;

function callar(): void {
  tono?.detener();
  tono = null;
}

/** Suena el tono de la alarma más reciente; una alarma nueva vuelve a sonar aunque se silenciara otra. */
function sonar(lista: AlarmaVisible[]): void {
  const primera = lista[0];
  if (!primera) {
    callar();
    sonando = null;
    return;
  }
  if (primera.id === sonando) return;
  sonando = primera.id;
  silenciada.value = false;
  callar();
  tono = reproducir(primera.sonido, vecesPara(primera.sonido, MAX_SEGUNDOS_TONO));
}

function aplicar(e: EstadoVentanaAlarma): void {
  cambiarIdioma(e.idioma as Parameters<typeof cambiarIdioma>[0]);
  cambiarFormatoHora(e.formatoHora ?? 'sistema');
  alarmas.value = e.alarmas;
  mas.value = e.mas;
  if (aplazando.value && !e.alarmas.some((a) => a.id === aplazando.value)) aplazando.value = null;
  sonar(e.alarmas);
}

function silenciar(): void {
  silenciada.value = true;
  callar();
}

const hora = (ms: number): string =>
  new Intl.DateTimeFormat(localeIntl.value, { dateStyle: 'medium', timeStyle: 'short' }).format(ms);

async function hacer(id: string, accion: AccionAlarma): Promise<void> {
  if (ocupada.value) return;
  ocupada.value = id;
  error.value = null;
  try {
    await window.alarma.accion(id, accion);
    if (accion.tipo !== 'abrir') aplazando.value = null;
  } catch {
    error.value = t.fallo;
  } finally {
    ocupada.value = null;
  }
}

function abrirOtraHora(a: AlarmaVisible): void {
  error.value = null;
  if (aplazando.value === a.id) {
    aplazando.value = null;
    return;
  }
  aplazando.value = a.id;
  // Propuesta: dentro de una hora, en la hora local del equipo.
  nuevaHora.value = instanteAHoraLocal(Date.now() + 3_600_000);
}

const horaElegida = computed<number | null>(() => horaLocalAInstante(nuevaHora.value));
const horaValida = computed(() => horaElegida.value !== null && horaElegida.value > Date.now());

function aplazar(id: string): void {
  const hasta = horaElegida.value;
  if (hasta === null || hasta <= Date.now()) {
    error.value = t.horaInvalida;
    return;
  }
  void hacer(id, { tipo: 'aplazar', hasta });
}

/** Cerrar la ventana no descarta la alarma: sigue pendiente en la Agenda. */
function cerrarVentana(): void {
  window.close();
}

function alTeclado(e: KeyboardEvent): void {
  const primera = alarmas.value[0];
  if (!primera || aplazando.value) return;
  // Esc nunca descarta sin querer: pospone 5 minutos.
  if (e.key === 'Escape') void hacer(primera.id, { tipo: 'posponer', minutos: 5 });
}

onMounted(async () => {
  consulta?.addEventListener('change', alCambiarTema);
  window.addEventListener('keydown', alTeclado);
  baja = window.alarma.alCambio(aplicar);
  try {
    aplicar(await window.alarma.estado());
  } catch {
    error.value = t.fallo;
  }
});
onBeforeUnmount(() => {
  consulta?.removeEventListener('change', alCambiarTema);
  window.removeEventListener('keydown', alTeclado);
  baja?.();
  callar();
});
</script>

<template>
  <NConfigProvider
    :theme="oscuro ? darkTheme : null"
    :theme-overrides="oscuro ? temaOscuro : temaClaro"
  >
    <main class="alarma" :class="{ oscuro }" data-testid="alarma">
      <header class="cabecera">
        <NIcon :size="20" class="icono" aria-hidden="true"><AlarmOutline /></NIcon>
        <h1 class="rotulo">{{ t.titulo }}</h1>
        <span v-if="mas > 0" class="mas" data-testid="alarma-mas">{{ t.mas(mas) }}</span>
        <NButton
          v-if="!silenciada && alarmas.length > 0"
          class="wc-boton-herramienta"
          quaternary
          circle
          size="small"
          :aria-label="t.silenciar"
          :title="t.silenciar"
          data-testid="alarma-silenciar"
          @click="silenciar"
        >
          <template #icon><NIcon :component="VolumeMuteOutline" /></template>
        </NButton>
        <NButton
          quaternary
          circle
          size="small"
          :aria-label="t.cerrar"
          :title="t.cerrarAyuda"
          data-testid="alarma-cerrar"
          @click="cerrarVentana"
        >
          <template #icon><NIcon :component="CloseOutline" /></template>
        </NButton>
      </header>

      <ul class="lista">
        <li v-for="a in alarmas" :key="a.id" class="item" data-testid="alarma-item">
          <div class="datos">
            <h2 class="nombre" data-testid="alarma-nombre">{{ a.titulo }}</h2>
            <span class="hora">{{ hora(a.programado) }}</span>
          </div>
          <p v-if="a.motivo" class="motivo" data-testid="alarma-motivo">{{ a.motivo }}</p>

          <div v-if="aplazando === a.id" class="otra-hora">
            <label class="etiqueta" :for="`hora-${a.id}`">{{ t.nuevaHora }}</label>
            <input
              :id="`hora-${a.id}`"
              v-model="nuevaHora"
              class="campo-hora"
              type="datetime-local"
              data-testid="alarma-campo-hora"
            />
          </div>

          <div class="acciones">
            <template v-if="aplazando === a.id">
              <NButton
                type="primary"
                size="small"
                :loading="ocupada === a.id"
                :disabled="!horaValida"
                :title="horaValida ? undefined : t.horaInvalida"
                data-testid="alarma-aplazar"
                @click="aplazar(a.id)"
              >
                {{ t.aplazar }}
              </NButton>
              <NButton ghost size="small" data-testid="alarma-volver" @click="abrirOtraHora(a)">
                {{ t.volver }}
              </NButton>
            </template>
            <template v-else>
              <NButton
                type="primary"
                size="small"
                :loading="ocupada === a.id"
                data-testid="alarma-hecho"
                @click="hacer(a.id, { tipo: 'hecho' })"
              >
                {{ t.hecho }}
              </NButton>
              <NButton
                v-for="m in POSPONER_ALARMA_MIN"
                :key="m"
                type="info"
                ghost
                size="small"
                :data-testid="`alarma-posponer-${m}`"
                @click="hacer(a.id, { tipo: 'posponer', minutos: m })"
              >
                {{ t.posponer(m) }}
              </NButton>
              <NButton
                type="warning"
                ghost
                size="small"
                data-testid="alarma-otra-hora"
                @click="abrirOtraHora(a)"
              >
                {{ t.otraHora }}
              </NButton>
            </template>
          </div>
        </li>
      </ul>

      <p v-if="error" class="error" role="alert" data-testid="alarma-error">{{ error }}</p>
    </main>
  </NConfigProvider>
</template>

<style scoped>
.alarma {
  --al-fondo: #fdfdfe;
  --al-borde: #e1e4ea;
  --al-texto: #1d2129;
  --al-secundario: #4f5661;
  --al-hundida: #f0f2f5;
  --al-error: #b42318;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  height: 100vh;
  padding: var(--wc-esp-3) var(--wc-esp-4) var(--wc-esp-4);
  overflow: hidden;
  color: var(--al-texto);
  font-family: var(--fuente);
  font-size: var(--wc-texto-md);
  background: var(--al-fondo);
  border: 1px solid var(--al-borde);
  border-radius: var(--wc-radio-md);
}
.alarma.oscuro {
  --al-fondo: #191c2f;
  --al-borde: #2b2f47;
  --al-texto: #e3e5ea;
  --al-secundario: #a9aeb8;
  --al-hundida: #131626;
  --al-error: #f97066;
}
.cabecera {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  /* La ventana no tiene marco: se arrastra por la cabecera (los botones no arrastran). */
  -webkit-app-region: drag;
}
.cabecera :deep(.n-button) {
  -webkit-app-region: no-drag;
}
.icono {
  color: var(--acento);
}
.rotulo {
  flex: 1;
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  color: var(--al-secundario);
}
.mas {
  font-size: var(--wc-texto-xs);
  color: var(--al-secundario);
}
.lista {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--wc-esp-4);
  min-height: 0;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}
.item {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.datos {
  display: flex;
  align-items: baseline;
  gap: var(--wc-esp-3);
}
.nombre {
  flex: 1;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  font-size: var(--wc-texto-lg);
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hora {
  font-size: var(--wc-texto-xs);
  color: var(--al-secundario);
  white-space: nowrap;
}
.motivo {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow-wrap: anywhere;
}
.otra-hora {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.etiqueta {
  font-size: var(--wc-texto-sm);
  color: var(--al-secundario);
}
.campo-hora {
  flex: 1;
  min-width: 0;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  color: var(--al-texto);
  font: inherit;
  background: var(--al-hundida);
  border: 1px solid var(--al-borde);
  border-radius: var(--wc-radio-sm);
  color-scheme: light dark;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.error {
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--al-error);
}
</style>

<script setup lang="ts">
import { PAISES_REGION, type EstadoRegion } from '@pel/core';
import { NAlert, NButton, NInput, NTag } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { localeIntl, textos } from '../../i18n';
import Desplegable from '../Desplegable.vue';

/**
 * Simular región (F11): abre Chrome o Edge en un perfil temporal con el idioma, la zona horaria
 * y la ubicación de un país, solo para esa ventana. El núcleo valida todo contra listas cerradas
 * y borra el perfil al cerrar la sesión. No cambia nada del sistema ni la dirección IP.
 */
const t = textos.herramientas.regionSimulada;
const { ejecutar, ocupado } = useAccion();

const estado = ref<EstadoRegion | null>(null);
const navegadorSel = ref<'chrome' | 'edge' | null>(null);
const paisSel = ref('MX');
const urlInicial = ref('');
let reloj: ReturnType<typeof setInterval> | null = null;

const nombresPais = computed(() => {
  try {
    return new Intl.DisplayNames([localeIntl.value], { type: 'region' });
  } catch {
    return null;
  }
});
const nombreDe = (id: string): string => nombresPais.value?.of(id) ?? id;
const opcionesPais = computed(() =>
  PAISES_REGION.map((p) => ({ label: `${nombreDe(p.id)} (${p.zona})`, value: p.id })),
);
const opcionesNavegador = computed(() =>
  (estado.value?.navegadores ?? []).map((n) => ({ label: n.nombre, value: n.id })),
);
const nombreNavegador = (id: string): string =>
  estado.value?.navegadores.find((n) => n.id === id)?.nombre ?? id;
const elegido = computed(() => estado.value?.navegadores.find((n) => n.id === navegadorSel.value));
const zonaDe = (id: string): string => PAISES_REGION.find((p) => p.id === id)?.zona ?? '';

async function cargar(): Promise<void> {
  try {
    const e = await api().herramientas.regionEstado();
    estado.value = e;
    if (!e.navegadores.some((n) => n.id === navegadorSel.value)) {
      navegadorSel.value = e.navegadores[0]?.id ?? null;
    }
  } catch {
    /* sin estado: la tarjeta queda vacía; el error real sale al abrir */
  }
}

onMounted(() => {
  void cargar();
  // Una sesión se cierra sola si la persona cierra el navegador: se vuelve a leer cada pocos segundos.
  reloj = setInterval(() => void cargar(), 3000);
});
onBeforeUnmount(() => {
  if (reloj) clearInterval(reloj);
});

async function abrir(): Promise<void> {
  if (!navegadorSel.value) return;
  const datos: { navegador: 'chrome' | 'edge'; pais: string; url?: string } = {
    navegador: navegadorSel.value,
    pais: paisSel.value,
  };
  if (urlInicial.value.trim() !== '') datos.url = urlInicial.value.trim();
  await ejecutar('abrir', () => api().herramientas.regionAbrir(datos));
  await cargar();
}

async function cerrar(id: string): Promise<void> {
  await ejecutar(`cerrar-${id}`, () => api().herramientas.regionCerrar(id));
  await cargar();
}
</script>

<template>
  <div class="herr reg">
    <p class="herr-tenue">{{ t.intro }}</p>

    <NAlert v-if="estado && estado.navegadores.length === 0" type="warning" :show-icon="false">
      {{ t.sinNavegadores }}
    </NAlert>

    <div class="reg-campos">
      <label class="reg-campo">
        <span class="herr-etiqueta">{{ t.navegador }}</span>
        <Desplegable
          v-model:value="navegadorSel"
          :options="opcionesNavegador"
          size="small"
          :aria-label="t.navegador"
        />
      </label>
      <label class="reg-campo">
        <span class="herr-etiqueta">{{ t.pais }}</span>
        <Desplegable
          v-model:value="paisSel"
          :options="opcionesPais"
          size="small"
          :aria-label="t.pais"
        />
      </label>
    </div>
    <p v-if="elegido" class="herr-tenue reg-ruta" data-testid="region-ruta">
      {{ elegido.ruta }}<template v-if="elegido.deUsuario"> · {{ t.instalacionUsuario }}</template>
    </p>
    <label class="reg-campo">
      <span class="herr-etiqueta">{{ t.url }}</span>
      <NInput v-model:value="urlInicial" size="small" placeholder="https:&#47;&#47;" />
      <span class="herr-tenue">{{ t.urlAyuda }}</span>
    </label>

    <div class="herr-fila">
      <NButton
        type="primary"
        :disabled="!navegadorSel"
        :loading="ocupado('abrir')"
        data-testid="region-abrir"
        @click="abrir"
      >
        {{ ocupado('abrir') ? t.abriendo : t.abrir }}
      </NButton>
    </div>

    <section class="reg-sesiones">
      <div class="herr-etiqueta">{{ t.sesiones }}</div>
      <p v-if="!estado?.sesiones.length" class="herr-tenue" data-testid="region-ninguna">
        {{ t.ninguna }}
      </p>
      <ul v-else class="reg-lista">
        <li v-for="s in estado.sesiones" :key="s.id" class="reg-sesion" data-testid="region-sesion">
          <div class="reg-sesion-texto">
            <NTag size="small">{{ nombreNavegador(s.navegador) }}</NTag>
            <span>{{ nombreDe(s.pais) }}</span>
            <span class="herr-tenue">{{ zonaDe(s.pais) }}</span>
          </div>
          <NButton
            size="small"
            secondary
            :loading="ocupado(`cerrar-${s.id}`)"
            data-testid="region-cerrar"
            @click="cerrar(s.id)"
          >
            {{ t.cerrar }}
          </NButton>
        </li>
      </ul>
    </section>

    <NAlert type="info" :show-icon="false" :bordered="false">{{ t.avisoIp }}</NAlert>
    <p class="herr-tenue">{{ t.nota }}</p>
  </div>
</template>

<style scoped>
.reg {
  max-width: 720px;
}
.reg-campos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  gap: var(--wc-esp-3);
}
.reg-ruta {
  word-break: break-all;
}
.reg-campo {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.reg-sesiones {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.reg-lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.reg-sesion {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--borde, rgba(128, 128, 128, 0.3));
  border-radius: var(--wc-radio-md);
}
.reg-sesion-texto {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
}
</style>

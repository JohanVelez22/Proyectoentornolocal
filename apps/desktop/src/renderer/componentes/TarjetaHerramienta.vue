<script setup lang="ts">
import LogoTecnologia from './LogoTecnologia.vue';
import { CloudDownloadOutline, Open, Refresh } from '@vicons/ionicons5';
import { NButton, NIcon, NProgress, NSkeleton, NTooltip, useMessage } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import {
  PUERTO_ADMINER,
  PUERTO_PHPMYADMIN,
  type DisponibilidadAdminer,
  type DisponibilidadPhpMyAdmin,
} from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { useRouter } from 'vue-router';
import { textos as tx } from '../i18n';
import { useServicios } from '../stores/servicios';
import { textoPma } from '../utilidades/phpmyadmin';
import { esNumeroVersion, textoVersionHerramienta } from '../utilidades/version';
import EstadoPunto from './EstadoPunto.vue';

/** Composer, Adminer y phpMyAdmin: no son procesos, pero se instalan y se usan desde aquí. */
const props = defineProps<{ herramienta: 'composer' | 'adminer' | 'phpmyadmin' }>();

const t = tx.servicios;
const servicios = useServicios();
const router = useRouter();
const { ejecutar, ocupado } = useAccion();
const message = useMessage();

const cargada = ref(false);
const versionComposer = ref<string | null>(null);
const versionesAdminer = ref<string[]>([]);
const disponibilidad = ref<DisponibilidadAdminer | DisponibilidadPhpMyAdmin | null>(null);

const esComposer = computed(() => props.herramienta === 'composer');
const esPma = computed(() => props.herramienta === 'phpmyadmin');
const textos = computed(() =>
  esComposer.value ? t.composer : esPma.value ? t.phpmyadmin : t.adminer,
);
const urlAdminer = `http://127.0.0.1:${PUERTO_ADMINER}/`;
const puertoWeb = computed(() => (esPma.value ? PUERTO_PHPMYADMIN : PUERTO_ADMINER));

const instalada = computed(() =>
  esComposer.value ? versionComposer.value !== null : versionesAdminer.value.length > 0,
);
const version = computed(() =>
  esComposer.value ? versionComposer.value : (versionesAdminer.value.at(-1) ?? null),
);

const estado = computed<{ punto: 'encendido' | 'apagado' | 'aviso'; etiqueta: string }>(() => {
  if (!instalada.value) return { punto: 'apagado', etiqueta: textos.value.noInstalado };
  if (esComposer.value) return { punto: 'encendido', etiqueta: t.composer.instalado };
  return disponibilidad.value?.disponible
    ? { punto: 'encendido', etiqueta: (esPma.value ? t.phpmyadmin : t.adminer).disponible }
    : { punto: 'aviso', etiqueta: (esPma.value ? t.phpmyadmin : t.adminer).sinPhp };
});

/** Composer necesita PHP para instalarse y para correr. */
const sinPhp = computed(() => esComposer.value && servicios.instalados['php']?.length === 0);

const ayuda = computed(() => {
  if (esComposer.value) {
    return instalada.value ? t.composer.ayuda : sinPhp.value ? t.composer.sinPhp : null;
  }
  const d = disponibilidad.value;
  if (esPma.value && d) return textoPma(d as DisponibilidadPhpMyAdmin);
  return instalada.value && d && !d.disponible ? d.motivo : null;
});

/**
 * Progreso de la descarga en curso (si el núcleo lo informa). Un error no se queda pegado: la
 * notificación ya lo explicó y el progreso se olvida al terminar o al reintentar.
 */
const progreso = computed(() =>
  ocupado('instalar') || ocupado('actualizar')
    ? (servicios
        .progresoDe(props.herramienta)
        .find((p) => p.fase !== 'listo' && p.fase !== 'error') ?? null)
    : null,
);

function olvidarProgreso(): void {
  for (const p of servicios.progresoDe(props.herramienta)) servicios.olvidarProgreso(p);
}

async function cargar(): Promise<void> {
  if (esComposer.value) {
    const v = await ejecutar('cargar', () => api().composer.version());
    versionComposer.value = v ?? null;
  } else {
    const r = await ejecutar('cargar', () =>
      Promise.all([
        api().instalador.instalados(esPma.value ? 'phpmyadmin' : 'adminer'),
        esPma.value ? api().phpmyadmin.disponibilidad() : api().adminer.disponibilidad(),
      ]),
    );
    if (r) [versionesAdminer.value, disponibilidad.value] = r;
  }
  cargada.value = true;
}

async function instalar(): Promise<void> {
  if (sinPhp.value) return;
  olvidarProgreso();
  const ok = await ejecutar(
    'instalar',
    async () => {
      await (esComposer.value
        ? api().composer.instalar()
        : esPma.value
          ? api().phpmyadmin.instalar()
          : api().adminer.instalar());
      return true;
    },
    { exito: textos.value.instaladoOk },
  );
  olvidarProgreso();
  if (ok) await cargar();
}

async function actualizar(): Promise<void> {
  const v = await ejecutar('actualizar', () => api().composer.actualizar());
  if (v === undefined) return;
  await cargar();
  message.success(t.composer.actualizado(versionComposer.value ?? v));
}

function abrirAdminer(): void {
  void ejecutar('abrir', () => api().sistema.abrirUrl(urlAdminer));
}

onMounted(() => {
  void cargar();
  if (esComposer.value && servicios.instalados['php'] === undefined) {
    void ejecutar('php', () => servicios.cargarInstalados('php'));
  }
});
// Adminer depende de que haya un PHP encendido: se vuelve a consultar cuando cambia.
watch(
  () => servicios.encendidos,
  () => {
    if (!esComposer.value && instalada.value) void cargar();
  },
);
</script>

<template>
  <article class="tarjeta" :class="{ 'estado-encendido': estado.punto === 'encendido' }">
    <header class="cabeza">
      <span class="icono"><LogoTecnologia :id="herramienta" :tamano="20" /></span>
      <div class="titulo">
        <h3>{{ textos.nombre }}</h3>
        <span
          v-if="textoVersionHerramienta(version)"
          class="version"
          :class="{ numero: esNumeroVersion(version) }"
          >{{ textoVersionHerramienta(version) }}</span
        >
      </div>
      <NSkeleton v-if="!cargada" text :width="70" />
      <EstadoPunto v-else :estado="estado.punto" :etiqueta="estado.etiqueta" />
    </header>

    <dl class="datos">
      <div>
        <dt>{{ esComposer ? t.composer.uso : t.adminer.direccion }}</dt>
        <dd>{{ esComposer ? t.composer.usoTexto : `127.0.0.1:${puertoWeb}` }}</dd>
      </div>
      <div>
        <dt>&nbsp;</dt>
        <dd class="detalle">{{ textos.detalle }}</dd>
      </div>
    </dl>

    <p v-if="ayuda" class="mensaje">{{ ayuda }}</p>

    <div v-if="progreso" class="progreso">
      <span>{{ tx.instalar.fases[progreso.fase] }} · {{ progreso.version }}</span>
      <NProgress
        type="line"
        :percentage="Math.round(progreso.porcentaje)"
        :status="progreso.fase === 'error' ? 'error' : 'default'"
        :show-indicator="false"
        :height="6"
      />
    </div>

    <footer class="pie">
      <template v-if="cargada">
        <!-- Sin PHP no se puede instalar: el botón lleva a donde se instala (nunca un callejón). -->
        <NButton
          v-if="!instalada && sinPhp"
          size="small"
          type="primary"
          @click="router.push({ name: 'servicios.versiones', params: { servicio: 'php' } })"
        >
          {{ tx.acciones.irA(tx.versiones.pestana) }}
        </NButton>
        <NTooltip v-if="!instalada" :disabled="!sinPhp">
          <template #trigger>
            <!-- El span recibe el puntero aunque el botón esté deshabilitado. -->
            <span tabindex="-1">
              <NButton
                size="small"
                secondary
                :disabled="sinPhp"
                :loading="ocupado('instalar')"
                @click="instalar"
              >
                <template #icon
                  ><NIcon><CloudDownloadOutline /></NIcon
                ></template>
                {{ tx.acciones.instalar }}
              </NButton>
            </span>
          </template>
          {{ t.composer.sinPhp }}
        </NTooltip>
        <NButton
          v-else-if="esComposer"
          size="small"
          secondary
          :loading="ocupado('actualizar')"
          @click="actualizar"
        >
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ tx.acciones.actualizar }}
        </NButton>
        <!-- phpMyAdmin no tiene pantalla de inicio: se entra desde la tarjeta de cada proyecto. -->
        <span v-else-if="esPma" class="aparte">{{ t.phpmyadmin.abrirDesdeProyecto }}</span>
        <NButton
          v-else
          size="small"
          secondary
          :disabled="!disponibilidad?.disponible"
          :loading="ocupado('abrir')"
          @click="abrirAdminer"
        >
          <template #icon
            ><NIcon><Open /></NIcon
          ></template>
          {{ t.adminer.abrir }}
        </NButton>
      </template>
    </footer>
  </article>
</template>

<style scoped>
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-width: 0;
  box-sizing: border-box;
  padding: var(--wc-esp-4);
  border-radius: var(--wc-radio-lg);
  border: 1px solid rgba(128, 128, 128, 0.2);
  background: rgba(128, 128, 128, 0.045);
  transition: border-color 0.2s ease;
}
.tarjeta.estado-encendido {
  border-color: rgba(22, 163, 74, 0.4);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
.icono {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--wc-radio-md);
  /* Fondo neutro, como en TarjetaServicio: el logo lleva el color de su marca. */
  background: var(--wc-superficie-hundida);
  flex: none;
}
.titulo {
  flex: 1;
  min-width: 0;
}
.titulo h3 {
  margin: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.version {
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
.version.numero {
  font-family: var(--fuente-mono);
}
.datos {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--wc-esp-2);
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
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
}
.datos dd.detalle {
  font-family: var(--fuente);
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.mensaje {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.progreso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
}
.aparte {
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
  text-align: right;
}
.pie {
  margin-top: auto;
  display: flex;
  justify-content: flex-end;
  min-height: 28px;
  align-items: center;
}
</style>

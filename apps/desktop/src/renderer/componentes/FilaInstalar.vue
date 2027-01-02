<script setup lang="ts">
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';
import { CloudDownloadOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NProgress, NTag, useMessage, type SelectOption } from 'naive-ui';
import Desplegable from './Desplegable.vue';
import LogoTecnologia from './LogoTecnologia.vue';
import PasoNgrokCuenta from './PasoNgrokCuenta.vue';
import { computed, onMounted, ref } from 'vue';
import type { ListadoVersiones, ProgresoInstalacion, VersionDisponible } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos as tx } from '../i18n';
import { conHuella } from '../stores/instalarUltima';
import { useServicios, type InstalableCatalogo } from '../stores/servicios';
import { useRouter } from 'vue-router';
import { esServicioConVersiones, origenCatalogo, useVersiones } from '../stores/versiones';
import { avisarRespaldoInstalacion } from '../utilidades/avisoInstalacion';
import { destinoVersion, focoInstalar } from '../utilidades/foco';

const props = defineProps<{
  servicio: InstalableCatalogo;
  /** En «Agregar un servicio»: para qué sirve, en lugar de las versiones ya instaladas. */
  paraQue?: string;
}>();

const t = tx.instalar;
const textos = computed(() => t.servicios[props.servicio]);
const servicios = useServicios();
const { ejecutar, ocupado } = useAccion();
const mensaje = useMessage();

const router = useRouter();
const pestanaVersiones = useVersiones();
const versiones = ref<VersionDisponible[] | null>(null);
/** De dónde salió la lista: sin conexión se avisa en el propio desplegable (M9). */
const origenLista = ref<Pick<ListadoVersiones, 'origen' | 'fecha'> | null>(null);
const avisoCatalogo = computed(() => {
  if (!origenLista.value) return '';
  const o = origenCatalogo(origenLista.value);
  if (o.tipo === 'vivo') return '';
  return o.tipo === 'cache' ? t.catalogoCache(o.horas) : t.catalogoFijo;
});

const elegida = ref<string | null>(null);

const instalados = computed(() => servicios.instalados[props.servicio] ?? []);
const yaInstalada = (v: VersionDisponible): boolean =>
  instalados.value.includes(v.version) || (!!v.rama && instalados.value.includes(v.rama));

const opciones = computed<SelectOption[]>(() =>
  (versiones.value ?? []).map((v) => ({
    value: v.version,
    label: [
      v.version,
      v.rama ? t.rama(v.rama) : '',
      yaInstalada(v) ? t.yaInstalada : '',
      conHuella(v) ? '' : tx.versiones.marcas.sinHuella,
    ]
      .filter(Boolean)
      .join(' · '),
  })),
);

const instalando = computed(() => ocupado(`instalar-${props.servicio}`));

/** Progreso visible: el de la instalación en curso o el último error. */
const progreso = computed<ProgresoInstalacion | null>(() => {
  const lista = servicios.progresoDe(props.servicio);
  return lista.find((p) => p.fase !== 'listo' && p.fase !== 'error') ?? lista.at(-1) ?? null;
});
const estadoBarra = computed(() =>
  progreso.value?.fase === 'error'
    ? 'error'
    : progreso.value?.fase === 'listo'
      ? 'success'
      : 'default',
);

async function cargarVersiones(mostrar: boolean): Promise<void> {
  if (!mostrar || versiones.value || ocupado('versiones')) return;
  const r = await ejecutar('versiones', () => api().instalador.listarVersiones(props.servicio));
  if (r) {
    versiones.value = r.versiones;
    origenLista.value = { origen: r.origen, fecha: r.fecha };
  }
}

async function instalar(): Promise<void> {
  const v = versiones.value?.find((x) => x.version === elegida.value);
  if (!v) return;
  // Sin huella fuerte solo se instala desde el diálogo que explica el riesgo (pestaña Versiones).
  if (!conHuella(v) && esServicioConVersiones(props.servicio)) {
    const s = props.servicio;
    pestanaVersiones.elegirServicio(s);
    pestanaVersiones.resaltada = v.version;
    await router.push(destinoVersion(s, v.version));
    await ejecutar('versiones', async () => {
      await pestanaVersiones.cargar();
      await pestanaVersiones.pedirInstalar(v.version);
    });
    return;
  }
  for (const p of servicios.progresoDe(props.servicio)) servicios.olvidarProgreso(p);
  const r = await ejecutar(`instalar-${props.servicio}`, () =>
    api().instalador.instalar({ servicio: v.servicio, version: v.version }),
  );
  if (r) {
    // Si conda-forge aún no tenía la versión pedida, quedó la anterior: `avisarRespaldoInstalacion`
    // lo avisa con la versión real. Si no hubo respaldo, el mensaje de éxito usa la versión que quedó.
    const respaldo = avisarRespaldoInstalacion(v.servicio, r);
    if (!respaldo) mensaje.success(t.exito(textos.value.nombre, r.version));
    servicios.olvidarProgreso(v);
    elegida.value = null;
    await ejecutar('instalados', () => servicios.cargarInstalados(props.servicio));
  } else if (servicios.progreso[`${v.servicio}@${v.version}`]?.fase !== 'error') {
    // Falló sin evento de error: la notificación ya lo explicó; no se deja una barra a medias.
    servicios.olvidarProgreso(v);
  }
}

onMounted(() => {
  void ejecutar('instalados', () => servicios.cargarInstalados(props.servicio));
});
</script>

<template>
  <div class="fila" :data-foco="focoInstalar(servicio)">
    <div class="info">
      <strong class="nombre" :title="paraQue ? textos.detalle : undefined"
        ><LogoTecnologia :id="servicio" />{{ textos.nombre }}</strong
      >
      <span v-if="!paraQue" class="detalle">{{ textos.detalle }}</span>
      <span v-if="paraQue" class="para-que" data-testid="fila-para-que">{{ paraQue }}</span>
      <div v-else class="instalados">
        <template v-if="instalados.length">
          <NTag
            v-for="v in instalados"
            :key="v"
            size="small"
            :bordered="false"
            type="success"
            class="version"
          >
            {{ v }}
          </NTag>
        </template>
        <span v-else class="ninguno">{{ t.ninguno }}</span>
      </div>
    </div>
    <div class="acciones">
      <Desplegable
        v-model:value="elegida"
        size="small"
        class="selector"
        filterable
        :options="opciones"
        :placeholder="t.elegir"
        :loading="ocupado('versiones')"
        :disabled="instalando"
        :consistent-menu-width="false"
        :fallback-option="false"
        @update:show="cargarVersiones"
      >
        <template v-if="avisoCatalogo" #header>
          <span class="aviso-catalogo" data-testid="instalar-sin-conexion">{{
            avisoCatalogo
          }}</span>
        </template>
        <template #empty>
          {{ ocupado('versiones') ? t.buscando : t.sinVersiones }}
        </template>
      </Desplegable>
      <NButton
        type="success"
        size="small"
        ghost
        :disabled="!elegida"
        :loading="instalando"
        @click="instalar"
      >
        <template #icon
          ><NIcon><CloudDownloadOutline /></NIcon
        ></template>
        {{ tx.acciones.instalar }}
      </NButton>
    </div>
    <PasoNgrokCuenta v-if="servicio === 'ngrok'" />
    <div v-if="progreso" class="progreso">
      <div class="progreso-texto">
        <span>{{ t.fases[progreso.fase] }} · {{ progreso.version }}</span>
        <span v-if="progreso.fase !== 'error'" class="porcentaje">
          {{ Math.round(progreso.porcentaje) }}%
        </span>
      </div>
      <NProgress
        type="line"
        :percentage="Math.round(progreso.porcentaje)"
        :status="estadoBarra"
        :show-indicator="false"
        :height="6"
        :processing="instalando && progreso.fase !== 'error'"
      />
      <p v-if="progreso.fase === 'error' && progreso.mensaje" class="error">
        {{ progreso.mensaje }}
        <BotonPedirAyuda :error="progreso.mensaje" :herramienta="textos.nombre" />
      </p>
    </div>
  </div>
</template>

<style scoped>
.fila {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px 20px;
  padding: 14px 0;
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.14);
}
.fila:first-child {
  border-top: 0;
  padding-top: var(--wc-esp-1);
}
.info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
/* Logo de la tecnología alineado con el nombre (el nombre siempre va en texto). */
.nombre {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.detalle {
  font-size: 12px;
  opacity: 0.72;
}
.para-que {
  margin-top: 2px;
  font-size: var(--wc-texto-sm);
}
.instalados {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}
.version {
  font-family: var(--fuente-mono);
}
.ninguno {
  font-size: 12px;
  opacity: 0.72;
}
/* Cabecera del menú sin conexión: dice que la lista es la guardada (M9). */
.aviso-catalogo {
  display: block;
  max-width: 320px;
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado-compacto);
  color: var(--texto-aviso);
}
.acciones {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
}
.selector {
  width: 240px;
}
.progreso {
  grid-column: 1 / -1;
}
.progreso-texto {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  margin-bottom: 6px;
  opacity: 0.8;
}
.porcentaje {
  font-variant-numeric: tabular-nums;
}
.error {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--texto-error);
}
</style>

<script setup lang="ts">
/**
 * Sección «Base de datos» del detalle de un proyecto (P10): qué base usa, en qué servidor, cuánto
 * ocupa y si existe, para saber cuál es de cuál sin abrir el .env. La relación la lee el núcleo
 * del .env (o wp-config.php) sin la contraseña. Acciones rápidas según el estado: abrir en el
 * gestor, respaldar, ver en Bases de datos, encender el servidor o crear la base que falta.
 */
import { NButton, NTag, useMessage } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { IdInstancia, MotorSql, ObjetivoBdIpc, Sitio } from '../../shared/api';
import { api } from '../api';
import { useAbrirBd } from '../composables/useAbrirBd';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useBd } from '../stores/bd';
import { useRelacionBases } from '../stores/relacionBases';
import { formatearTamano } from '../utilidades/bd';
import { destinoBase } from '../utilidades/foco';
import DialogoRespaldar from './DialogoRespaldar.vue';
import LogoTecnologia from './LogoTecnologia.vue';

const props = defineProps<{ sitio: Sitio }>();
const t = computed(() => textos.p10.base);
const relacion = useRelacionBases();
const bd = useBd();
const router = useRouter();
const message = useMessage();
const abrirBd = useAbrirBd();
const { ejecutar, ocupado } = useAccion();

onMounted(() => {
  if (!relacion.lista) void relacion.cargar();
});

const fila = computed(() => relacion.porSitio.get(props.sitio.id) ?? null);
const base = computed(() => fila.value?.base ?? null);
const estado = computed(() => fila.value?.estado ?? null);
/** Servicio que la sirve (MariaDB puede servir un proyecto «mysql») o, si no hay, el del .env. */
const servicio = computed(() => fila.value?.instancia?.servicio ?? base.value?.motor ?? null);
const nombreMotor = computed(() =>
  servicio.value ? (textos.bd.motores[servicio.value] ?? servicio.value) : '',
);
const puerto = computed(() => fila.value?.instancia?.puerto ?? base.value?.puerto ?? null);

const tipoEtiqueta = computed(() => {
  switch (estado.value) {
    case 'existe':
      return 'success';
    case 'no_existe':
    case 'sin_servidor':
      return 'error';
    case 'apagado':
      return 'warning';
    default:
      return 'default';
  }
});
const textoEstado = computed(() => {
  const e = t.value.estados;
  switch (estado.value) {
    case 'existe':
      return e.existe;
    case 'no_existe':
      return e.noExiste;
    case 'apagado':
      return e.apagado;
    case 'externa':
      return e.externa;
    case 'sin_servidor':
      return e.sinServidor;
    default:
      return null;
  }
});
const explicacion = computed(() => {
  const x = t.value.explicaciones;
  const b = base.value;
  switch (estado.value) {
    case 'sin_base':
      return x.sinBase;
    case 'no_existe':
      return b ? x.noExiste(b.nombre) : null;
    case 'apagado':
      return x.apagado;
    case 'externa':
      return x.externa(b?.host ?? '');
    case 'sin_servidor':
      return x.sinServidor(nombreMotor.value);
    default:
      return null;
  }
});

const instanciaId = computed(() => fila.value?.instancia?.id ?? null);

async function encender(): Promise<void> {
  const id = instanciaId.value;
  if (!id) return;
  await ejecutar('encender', () => api().servicios.iniciar(id as IdInstancia));
  await relacion.cargar();
}

async function crear(): Promise<void> {
  const id = instanciaId.value;
  const b = base.value;
  if (!id || !b) return;
  const r = await ejecutar('crear', () => api().bd.crear(id as ObjetivoBdIpc, b.nombre));
  if (r !== undefined) message.success(t.value.creada(b.nombre));
  await relacion.cargar();
}

function abrir(): void {
  void ejecutar('abrir', () => abrirBd.abrir(props.sitio.id, 'adminer'));
}

function verEnBases(): void {
  if (servicio.value && base.value)
    void router.push(destinoBase(servicio.value, base.value.nombre));
}

/* Respaldar: el diálogo de Bases de datos, sobre la instancia que sirve a este proyecto. */
const dlgRespaldar = ref(false);
const motorSql = computed<MotorSql | null>(() =>
  servicio.value === 'mysql' || servicio.value === 'mariadb' || servicio.value === 'postgresql'
    ? servicio.value
    : null,
);
function respaldar(): void {
  const m = motorSql.value;
  const inst = fila.value?.instancia;
  if (!m || !inst) return;
  // El diálogo respalda en la instancia elegida del motor: si no es la de este proyecto, pasa a
  // serlo (la predeterminada es el motor a secas, como en Bases de datos).
  const deseado = inst.predeterminada ? m : (inst.id as IdInstancia);
  if (bd.objetivo(m) !== deseado) {
    bd.elegirInstancia(m, inst.predeterminada ? null : (inst.id as IdInstancia));
  }
  dlgRespaldar.value = true;
}
</script>

<template>
  <section class="seccion-base" :aria-label="t.titulo" data-testid="seccion-base-proyecto">
    <div class="cabeza">
      <span class="etiqueta">{{ t.titulo }}</span>
      <!-- Sin base: el motivo, en la misma línea, como las demás filas de la ficha. -->
      <div v-if="!base && explicacion" class="detalle">
        <span class="tenue" data-testid="base-explicacion">{{ explicacion }}</span>
      </div>
      <div v-else-if="fila" class="detalle">
        <template v-if="base">
          <LogoTecnologia v-if="servicio" :id="servicio" :tamano="16" />
          <span class="motor">{{ nombreMotor }}</span>
          <code class="nombre" data-testid="base-nombre">{{ base.nombre }}</code>
          <span v-if="puerto" class="tenue">
            {{ t.servidor(base.host ?? '127.0.0.1', String(puerto)) }}
          </span>
          <span v-if="fila.tamanoBytes !== null" class="tenue">
            {{ t.tamano(formatearTamano(fila.tamanoBytes)) }}
          </span>
          <NTag
            v-if="textoEstado"
            size="small"
            :bordered="false"
            :type="tipoEtiqueta"
            data-testid="base-estado"
          >
            {{ textoEstado }}
          </NTag>
        </template>
      </div>
    </div>
    <p v-if="base && explicacion" class="explicacion tenue" data-testid="base-explicacion">
      {{ explicacion }}
    </p>
    <p v-if="base" class="origen tenue">{{ t.origen(base.origen) }}</p>
    <div v-if="base && estado !== 'externa'" class="acciones">
      <NButton
        v-if="estado === 'apagado'"
        size="small"
        type="primary"
        ghost
        :loading="ocupado('encender')"
        data-testid="base-encender"
        @click="encender"
      >
        {{ t.acciones.encender }}
      </NButton>
      <NButton
        v-if="estado === 'no_existe'"
        size="small"
        type="success"
        ghost
        :loading="ocupado('crear')"
        data-testid="base-crear"
        @click="crear"
      >
        {{ t.acciones.crear }}
      </NButton>
      <template v-if="estado === 'existe'">
        <NButton
          size="small"
          type="primary"
          ghost
          :loading="ocupado('abrir')"
          data-testid="base-abrir"
          @click="abrir"
        >
          {{ t.acciones.abrir }}
        </NButton>
        <NButton
          v-if="motorSql"
          size="small"
          type="success"
          ghost
          data-testid="base-respaldar"
          @click="respaldar"
        >
          {{ t.acciones.respaldar }}
        </NButton>
        <NButton size="small" type="info" ghost data-testid="base-ver" @click="verEnBases">
          {{ t.acciones.verEnBases }}
        </NButton>
      </template>
    </div>
    <DialogoRespaldar
      v-if="motorSql && base && dlgRespaldar"
      v-model:show="dlgRespaldar"
      :motor="motorSql"
      :base="base.nombre"
    />
  </section>
</template>

<style scoped>
.seccion-base {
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
.nombre {
  font-family: var(--fuente-mono);
  word-break: break-all;
}
.tenue {
  color: var(--wc-texto-secundario);
}
/* Lo que va debajo empieza donde los valores de la fila, no bajo la etiqueta. */
.explicacion,
.origen,
.acciones {
  padding-left: calc(8.5rem + var(--wc-esp-3));
}
.explicacion,
.origen {
  margin: var(--wc-esp-1) 0 0;
}
.origen {
  font-size: var(--wc-texto-xs);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
</style>

<script setup lang="ts">
import MenuDesplegable from './MenuDesplegable.vue';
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
import { useAbrirBd } from '../composables/useAbrirBd';
import { useAccion } from '../composables/useAccion';
import { useRouter } from 'vue-router';
import { textos as tx } from '../i18n';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import { textoPma } from '../utilidades/phpmyadmin';
import {
  esMotorPma,
  hayMotorMysqlEncendido,
  motivoPmaApagado,
  type ProyectoConMysql,
} from '../utilidades/phpMyAdminMenu';
import { estadoGestor } from '../utilidades/estadosTarjeta';
import { esNumeroVersion, textoVersionHerramienta } from '../utilidades/version';
import EstadoPunto from './EstadoPunto.vue';

/** Composer, Adminer y phpMyAdmin: no son procesos, pero se instalan y se usan desde aquí. */
const props = defineProps<{ herramienta: 'composer' | 'adminer' | 'phpmyadmin' }>();

const t = tx.servicios;
const servicios = useServicios();
const router = useRouter();
const { ejecutar, ocupado } = useAccion();
const message = useMessage();
const sitios = useSitios();
const abrirBd = useAbrirBd();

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
  if (esPma.value && d) return textoPma(d as DisponibilidadPhpMyAdmin) ?? motivoPma.value;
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

/* ───── phpMyAdmin: se abre eligiendo uno de los proyectos con base MySQL o MariaDB ───── */
const proyectosMysql = ref<ProyectoConMysql[] | null>(null);
const menuPma = ref(false);
const motorEncendido = computed(() => hayMotorMysqlEncendido(servicios.lista));
/** Por qué el botón está apagado (null = se puede abrir); se muestra a la vista y en el tooltip. */
const motivoPma = computed(() =>
  esPma.value
    ? motivoPmaApagado({
        disponibilidad: disponibilidad.value as DisponibilidadPhpMyAdmin | null,
        motorEncendido: motorEncendido.value,
        proyectos: proyectosMysql.value,
      })
    : null,
);
/**
 * phpMyAdmin instalado y con PHP, pero sin MySQL ni MariaDB encendidos: en vez de un «Abrir» gris,
 * «Encender MySQL» (utilidades/estadosTarjeta, P2). Se enciende el primer motor compatible.
 */
const motorParaPma = computed(() => {
  if (!esPma.value || !instalada.value) return null;
  const d = disponibilidad.value as DisponibilidadPhpMyAdmin | null;
  const v = estadoGestor({
    motorCompatible: true,
    phpInstalado: true,
    gestorInstalado: true,
    phpEncendido: d?.disponible === true,
    motorEncendido: motorEncendido.value,
  });
  if (v.principal !== 'encenderMotor') return null;
  return (
    servicios.lista.find((x) => x.id.startsWith('mysql') || x.id.startsWith('mariadb')) ?? null
  );
});
function encenderMotorPma(): void {
  const m = motorParaPma.value;
  if (m) void ejecutar('encender-motor', () => api().servicios.iniciar(m.id));
}
const opcionesPma = computed(() =>
  (proyectosMysql.value ?? []).map((p) => ({
    key: p.id,
    label: `${p.nombre} · ${p.base}`,
  })),
);

async function cargarProyectosMysql(): Promise<void> {
  const lista = sitios.lista;
  const r = await Promise.all(
    lista.map(async (s) => {
      try {
        const x = await api().adminer.proyecto(s.id);
        return x.base && esMotorPma(x.base.motor)
          ? { id: s.id, nombre: s.nombre || s.dominio, base: x.base.base }
          : null;
      } catch {
        return null;
      }
    }),
  );
  proyectosMysql.value = r.filter((x): x is ProyectoConMysql => x !== null);
}

function elegirProyectoPma(id: string | number): void {
  menuPma.value = false;
  void ejecutar('abrir', async () => {
    await abrirBd.abrir(String(id), 'phpmyadmin');
  });
}

onMounted(() => {
  void cargar();
  if (esPma.value) void cargarProyectosMysql();
  if (esComposer.value && servicios.instalados['php'] === undefined) {
    void ejecutar('php', () => servicios.cargarInstalados('php'));
  }
});
// Los proyectos con MySQL/MariaDB se vuelven a leer si cambia la lista de proyectos.
watch(
  () => sitios.lista.map((s) => s.id).join(','),
  () => {
    if (esPma.value) void cargarProyectosMysql();
  },
);
// Adminer depende de que haya un PHP encendido: se vuelve a consultar cuando cambia.
watch(
  () => servicios.encendidos,
  () => {
    if (!esComposer.value && instalada.value) void cargar();
  },
);
</script>

<template>
  <article
    :data-foco="`herramienta:${herramienta}`"
    class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija"
    :class="{ 'estado-encendido': estado.punto === 'encendido' }"
  >
    <!-- R-02: el mismo esqueleto que TarjetaServicio: nombre a todo el ancho (nunca cortado por
         el estado) y, debajo, la versión y el estado; luego una sola fila de datos y la acción al pie. -->
    <header class="cabeza">
      <span class="wc-icono-tarjeta"><LogoTecnologia :id="herramienta" :tamano="20" /></span>
      <div class="titulo">
        <h3 :title="textos.nombre">{{ textos.nombre }}</h3>
        <div class="fila-estado">
          <span class="version" :class="{ numero: esNumeroVersion(version) }">{{
            textoVersionHerramienta(version)
          }}</span>
          <NSkeleton v-if="!cargada" text :width="70" />
          <EstadoPunto v-else class="estado" :estado="estado.punto" :etiqueta="estado.etiqueta" />
        </div>
      </div>
    </header>

    <dl class="datos">
      <div>
        <dt>{{ esComposer ? t.composer.uso : t.adminer.direccion }}</dt>
        <dd>{{ esComposer ? t.composer.usoTexto : `127.0.0.1:${puertoWeb}` }}</dd>
      </div>
    </dl>
    <p class="mensaje detalle">{{ textos.detalle }}</p>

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
          ghost
          @click="router.push({ name: 'servicios.versiones', params: { servicio: 'php' } })"
        >
          {{ tx.acciones.irA(tx.versiones.pestana) }}
        </NButton>
        <!-- Con PHP, «Instalar»; sin PHP no hay segunda acción apagada: solo la que lleva a Versiones. -->
        <NButton
          v-else-if="!instalada"
          type="success"
          size="small"
          ghost
          :loading="ocupado('instalar')"
          @click="instalar"
        >
          <template #icon
            ><NIcon><CloudDownloadOutline /></NIcon
          ></template>
          {{ tx.acciones.instalar }}
        </NButton>
        <NButton
          v-else-if="esComposer"
          size="small"
          type="info"
          ghost
          :loading="ocupado('actualizar')"
          @click="actualizar"
        >
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ tx.acciones.actualizar }}
        </NButton>
        <NButton
          v-else-if="motorParaPma"
          size="small"
          type="primary"
          ghost
          :loading="ocupado('encender-motor')"
          data-testid="pma-encender-motor"
          @click="encenderMotorPma"
        >
          {{ tx.p2.gestor.encenderMotor(motorParaPma.nombre) }}
        </NButton>
        <!-- phpMyAdmin no tiene pantalla de inicio: se elige el proyecto y entra ya autenticado. -->
        <MenuDesplegable
          v-else-if="esPma"
          trigger="click"
          alinear-fin
          :show="menuPma && !motivoPma"
          :options="opcionesPma"
          @update:show="(v: boolean) => (menuPma = v && !motivoPma)"
          @select="elegirProyectoPma"
        >
          <span class="envoltorio-abrir">
            <NTooltip :disabled="!motivoPma" placement="top">
              <template #trigger>
                <span class="envoltorio-abrir">
                  <NButton
                    type="primary"
                    size="small"
                    ghost
                    :disabled="!!motivoPma"
                    :loading="ocupado('abrir')"
                    data-testid="pma-abrir"
                  >
                    <template #icon
                      ><NIcon><Open /></NIcon
                    ></template>
                    {{ tx.q5b.pma.abrir }}
                  </NButton>
                </span>
              </template>
              {{ motivoPma }}
            </NTooltip>
          </span>
        </MenuDesplegable>
        <NButton
          v-else
          type="primary"
          size="small"
          ghost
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
}
.tarjeta.estado-encendido {
  border-color: rgba(22, 163, 74, 0.4);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
.titulo {
  flex: 1 1 0;
  min-width: 0;
}
/* Como en TarjetaServicio: el nombre ocupa todo el ancho (nunca choca con el estado, que va en la
   fila de debajo) y, si aun así no cabe, se recorta a dos líneas con el nombre completo en `title`. */
.titulo h3 {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  overflow-wrap: break-word;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.fila-estado {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--wc-esp-2);
  min-width: 0;
  /* La misma altura con versión o sin ella: las tarjetas vecinas quedan a nivel. */
  min-height: var(--wc-esp-6);
}
/* Como en TarjetaServicio: el estado va primero, bajo el nombre y a la izquierda. */
.estado,
.fila-estado > .n-skeleton {
  flex: none;
  order: -1;
}
.version {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-xs);
  opacity: 0.7;
}
.version.numero {
  font-family: var(--fuente-mono);
}
.datos {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--wc-esp-2);
  margin: 0;
}
.datos dt {
  font-size: var(--wc-texto-xs);
  color: var(--wc-etiqueta-seccion);
}
.datos dd {
  display: flex;
  align-items: center;
  min-height: 32px;
  margin: 0;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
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
.envoltorio-abrir {
  display: inline-flex;
}
.pie {
  margin-top: auto;
  display: flex;
  justify-content: flex-end;
  min-height: 28px;
  align-items: center;
}
</style>

<script setup lang="ts">
/**
 * Resumen de la cabecera de Proyectos (antes vivía en la vista «Diagrama», que ya no existe): la
 * banda «Requiere atención» con los servicios en error, el recuento «N de M encendidos» con un
 * punto por servicio y el selector de «PHP por defecto». El diagrama de cada sitio está en su
 * tarjeta (sección «Diagrama»). Los datos salen de `derivarTopologia`, los mismos de ese diagrama.
 */
import { InformationCircleOutline, Warning } from '@vicons/ionicons5';
import { NButton, NIcon, useThemeVars } from 'naive-ui';
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { usePhpPorDefecto } from '../composables/usePhpPorDefecto';
import { textos } from '../i18n';
import { useHosts } from '../stores/hosts';
import { useHttps } from '../stores/https';
import { useProblemas } from '../stores/problemas';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import { useTopologia } from '../stores/topologia';
import { rellenar } from '../utilidades/equipo';
import { destinoServicio } from '../utilidades/foco';
import {
  derivarTopologia,
  fuenteRegistro,
  type EntradaTopologia,
  type NodoTopologia,
} from '../utilidades/topologia';
import Desplegable from './Desplegable.vue';

const t = textos.topologia;
const sitios = useSitios();
const servicios = useServicios();
const hosts = useHosts();
const https = useHttps();
const problemas = useProblemas();
const topologia = useTopologia();
const router = useRouter();
const tema = useThemeVars();
const php = usePhpPorDefecto();

const entrada = computed<EntradaTopologia>(() => ({
  sitios: sitios.lista,
  servicios: servicios.porId,
  usados: topologia.usados,
  problemas: problemas.lista,
  hostsPendientes: hosts.pendientes,
  puertoHttps: https.estado?.puerto ?? 443,
}));
const datos = computed(() => derivarTopologia(entrada.value));

/* ───── Estado general ───── */
const titulo = (n: NodoTopologia): string =>
  `${n.logo === 'proxy' ? t.proxyInverso : n.nombre}${n.version ? ` ${n.version}` : ''}`;
/** Servicios reales (con estado) para el resumen y los puntos de la cabecera. */
const serviciosVisibles = computed<NodoTopologia[]>(() =>
  [...datos.value.web, ...datos.value.runtimes, ...datos.value.datos].filter(
    (n) => n.servicioId !== null,
  ),
);
const encendidos = computed(
  () =>
    serviciosVisibles.value.filter((n) => n.estado === 'encendido' || n.estado === 'externo')
      .length,
);
const resumen = computed(() => {
  const m = serviciosVisibles.value.length;
  if (m > 0 && encendidos.value === m) return t.resumen.todos;
  if (encendidos.value === 0) return t.resumen.ninguno;
  return t.resumen.algunos(encendidos.value, m);
});
const claseResumen = computed(() => {
  const m = serviciosVisibles.value.length;
  if (encendidos.value === 0) return 'resumen-apagado';
  return m > 0 && encendidos.value === m ? 'resumen-ok' : 'resumen-parcial';
});
const textoPunto = (n: NodoTopologia): string => `${titulo(n)}: ${t.estados[n.estado]}`;

/* ───── Atención ───── */
function abrir(n: NodoTopologia): void {
  if (n.servicioId) void router.push(destinoServicio(n.servicioId));
}
function abrirRegistro(n: NodoTopologia): void {
  if (n.servicioId) {
    void router.push({ name: 'registros', query: { fuente: fuenteRegistro(n.servicioId) } });
  }
}
const otrosProblemas = computed(
  () =>
    problemas.lista.filter(
      // Los dominios sin registrar ya salen justo encima, con su botón «Corregir»: no se repiten.
      (p) =>
        p.clave !== 'hosts' &&
        !datos.value.atencion.some((n) => p.clave.startsWith(`conflicto-${n.servicioId}-`)),
    ).length,
);

/** Rojo solo si algo impide trabajar, igual que el bloque de Inicio; lo demás es un aviso neutro. */
const grave = computed(() => datos.value.atencion.length > 0 || problemas.hayError);

/* ───── PHP por defecto (el mismo ajuste que Ajustes › Herramientas) ───── */
const hayPhp = computed(() => datos.value.runtimes.some((n) => n.logo === 'php'));
const opcionesPhp = computed(() => [
  { value: '', label: t.phpMasReciente },
  ...php.ramas.value.map((r) => ({ value: r, label: `PHP ${r}` })),
]);

onMounted(() => {
  void topologia.cargar();
  if (!servicios.instaladosListos) void servicios.cargarInstalados('php').catch(() => undefined);
  void php.cargar();
});

const colores = computed(() => ({
  '--topo-acento': tema.value.primaryColor,
  '--topo-error': tema.value.errorColor,
  '--topo-aviso': tema.value.warningColor,
  '--topo-ok': tema.value.successColor,
}));
</script>

<template>
  <section class="resumen-proyectos" :style="colores" :aria-label="t.titulo">
    <div
      v-if="datos.atencion.length || otrosProblemas"
      class="atencion"
      :class="{ neutra: !grave }"
      role="status"
      data-testid="topologia-atencion"
    >
      <NIcon class="atencion-icono" aria-hidden="true"
        ><Warning v-if="grave" /><InformationCircleOutline v-else
      /></NIcon>
      <strong>{{
        grave ? t.atencion : rellenar(textos.p11e.inicio.avisos, { n: otrosProblemas })
      }}</strong>
      <span v-if="datos.atencion.length" class="atencion-nombres">
        {{ datos.atencion.map((n) => titulo(n)).join(', ') }}
      </span>
      <span v-else-if="grave" class="atencion-nombres">{{ t.problemas(otrosProblemas) }}</span>
      <span class="espacio" />
      <template v-for="n in datos.atencion.slice(0, 3)" :key="n.id">
        <NButton type="info" size="small" ghost data-accion="registro" @click="abrirRegistro(n)">
          {{ datos.atencion.length > 1 ? `${t.abrirRegistro} · ${n.nombre}` : t.abrirRegistro }}
        </NButton>
        <NButton type="primary" size="small" ghost data-accion="servicio" @click="abrir(n)">
          {{ t.abrirServicio(titulo(n)) }}
        </NButton>
      </template>
      <NButton
        v-if="otrosProblemas && datos.atencion.length"
        type="warning"
        size="small"
        ghost
        @click="router.push({ name: 'inicio' })"
      >
        {{ t.problemas(otrosProblemas) }} · {{ t.verProblemas }}
      </NButton>
      <NButton
        v-else-if="otrosProblemas"
        size="small"
        type="info"
        ghost
        @click="router.push({ name: 'inicio' })"
      >
        {{ t.verProblemas }}
      </NButton>
    </div>

    <header class="barra">
      <div class="estado-general" data-testid="diagrama-estado">
        <span class="resumen" :class="claseResumen" role="status">{{ resumen }}</span>
        <span class="puntos" role="group" :aria-label="t.servicios">
          <span
            v-for="n in serviciosVisibles"
            :key="n.id"
            class="punto-servicio"
            :class="`estado-${n.estado}`"
            role="img"
            :title="textoPunto(n)"
            :aria-label="textoPunto(n)"
            data-testid="diagrama-punto"
          />
        </span>
      </div>
      <label v-if="hayPhp" class="php-defecto">
        <span class="php-etiqueta">{{ t.phpPorDefecto }}</span>
        <Desplegable
          size="small"
          :value="php.elegida.value"
          :options="opcionesPhp"
          :loading="php.ocupado()"
          :disabled="!php.ramas.value.length"
          :aria-label="t.phpPorDefecto"
          @update:value="php.cambiar"
        />
      </label>
    </header>
  </section>
</template>

<style scoped>
.resumen-proyectos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  margin-bottom: var(--wc-esp-3);
}
.atencion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid color-mix(in srgb, var(--topo-error) 40%, var(--wc-borde));
  border-radius: var(--wc-radio-md);
  background: color-mix(in srgb, var(--topo-error) 8%, var(--wc-superficie-tarjeta));
  font-size: var(--wc-texto-sm);
}
.atencion-icono {
  color: var(--topo-error);
}
.atencion.neutra {
  border-color: var(--wc-borde-suave);
  background: var(--wc-superficie-tarjeta);
}
.atencion.neutra .atencion-icono {
  color: var(--wc-texto-secundario);
}
.atencion-nombres {
  color: var(--wc-texto-principal);
}
.espacio {
  flex: 1;
}

/* ───── Barra: recuento a la izquierda, PHP por defecto a la derecha ───── */
.barra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.estado-general {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
}
.resumen {
  font-size: var(--wc-texto-md);
  font-weight: 600;
  color: var(--wc-texto-principal);
}
.puntos {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.punto-servicio {
  width: 10px;
  height: 10px;
  border-radius: var(--wc-radio-completo);
  background: var(--tono, var(--wc-texto-secundario));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tono, var(--wc-texto-secundario)) 22%, transparent);
}
.php-defecto {
  display: inline-flex;
  white-space: nowrap;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.php-defecto :deep(.n-base-selection) {
  min-width: 160px;
}

/* ───── Estados ───── */
.estado-encendido {
  --tono: var(--topo-ok);
}
.estado-iniciando,
.estado-aviso {
  --tono: var(--topo-aviso);
}
.estado-error {
  --tono: var(--topo-error);
}
.estado-externo {
  --tono: var(--topo-acento);
}
</style>

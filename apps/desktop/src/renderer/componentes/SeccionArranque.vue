<script setup lang="ts">
import { PowerOutline } from '@vicons/ionicons5';
import { NCard, NSkeleton, NSwitch, useNotification } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import type {
  EstadoArranqueSistema,
  ProcesoArranque,
  ResumenArranque,
  ServicioArranque,
} from '../../shared/api';
import { api } from '../api';
import { mensajeDeError } from '../composables/useAccion';
import { textos } from '../i18n';
import { useServicios } from '../stores/servicios';
import { rellenar } from '../utilidades/equipo';
import Desplegable from './Desplegable.vue';
import LogoTecnologia from './LogoTecnologia.vue';
import TituloSeccion from './TituloSeccion.vue';

/**
 * Ajustes → Arranque (P4): qué se enciende al abrir WolfCore Dev o al encender el equipo, reunido
 * en un solo lugar. Cada interruptor es el mismo que ya vive en la tarjeta del servicio o del
 * proceso: aquí se resumen y se cambian sin ir de tarjeta en tarjeta. Todo en la sesión del
 * usuario: sin servicios de Windows ni permisos de administrador.
 */
const t = textos.ajustes.arranque;
const notification = useNotification();
const servicios = useServicios();

const resumen = ref<ResumenArranque | null>(null);
const sistema = ref<EstadoArranqueSistema | null>(null);
const guardando = ref(false);

onMounted(async () => {
  try {
    const [r, s] = await Promise.all([api().arranque.resumen(), api().arranque.sistema()]);
    resumen.value = r;
    sistema.value = s;
  } catch (e) {
    avisarError(e);
  }
});

function avisarError(e: unknown): void {
  notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
}

/** Un cambio a la vez; si el núcleo lo rechaza, se vuelve a leer lo guardado. */
async function aplicar(accion: () => Promise<unknown>): Promise<void> {
  guardando.value = true;
  try {
    await accion();
  } catch (e) {
    avisarError(e);
  } finally {
    try {
      resumen.value = await api().arranque.resumen();
      // Las tarjetas de Servicios leen la misma configuración: se mantienen al día.
      void servicios.cargarPreferencias().catch(() => undefined);
    } catch {
      // se conserva lo último que se vio
    }
    guardando.value = false;
  }
}

const grupos = computed(() => {
  const r = resumen.value;
  const por = (c: ServicioArranque['categoria'][]): ServicioArranque[] =>
    (r?.servicios ?? []).filter((s) => c.includes(s.categoria));
  return [
    { id: 'datos', titulo: t.datos, filas: por(['datos']) },
    { id: 'php', titulo: t.php, filas: por(['php']) },
    { id: 'web', titulo: t.web, filas: por(['apache', 'nginx']) },
  ].filter((g) => g.filas.length > 0);
});

const opcionesGrupo = computed(() => [
  { value: '', label: t.grupoNinguno },
  ...(resumen.value?.grupos ?? []).map((g) => ({ value: g.id, label: g.nombre })),
]);

/** El logo de cada fila: el de su servicio (`mysql@8.4` → MySQL, `php-8.4` → PHP). */
const logoDe = (s: ServicioArranque): string => s.id;

const nombreProceso = (p: ProcesoArranque): string =>
  rellenar(t.procesoDe, { proceso: p.nombre, proyecto: p.sitio });

async function fijarSistema(v: boolean): Promise<void> {
  guardando.value = true;
  try {
    sistema.value = await api().arranque.fijarSistema(v);
  } catch (e) {
    avisarError(e);
  } finally {
    guardando.value = false;
  }
}

async function fijarEnBandeja(v: boolean): Promise<void> {
  if (!resumen.value) return;
  const previo = resumen.value.abrirEnBandeja;
  resumen.value = { ...resumen.value, abrirEnBandeja: v };
  guardando.value = true;
  try {
    sistema.value = await api().arranque.fijarAbrirEnBandeja(v);
  } catch (e) {
    if (resumen.value) resumen.value = { ...resumen.value, abrirEnBandeja: previo };
    avisarError(e);
  } finally {
    guardando.value = false;
  }
}
</script>

<template>
  <section id="ajustes-arranque" class="seccion-ajustes" data-testid="seccion-arranque">
    <NCard size="small" class="tarjeta">
      <template #header><TituloSeccion :icono="PowerOutline" :texto="t.titulo" /></template>
      <p class="ayuda-tarjeta">{{ t.descripcion }}</p>
      <NSkeleton v-if="!resumen || !sistema" text :repeat="3" />
      <template v-else>
        <!-- Solo donde el sistema lo permite (Windows y macOS): en Linux no se muestra. -->
        <template v-if="sistema.soportado">
          <label class="fila-opcion" data-testid="arranque-sistema">
            <span>
              <span class="nombre">{{ t.alEncender }}</span>
              <small class="ayuda">{{ t.alEncenderAyuda }}</small>
              <small v-if="sistema.simulado" class="ayuda aviso">{{ t.simulado }}</small>
            </span>
            <NSwitch
              :value="sistema.activo"
              :disabled="guardando"
              :aria-label="t.alEncender"
              @update:value="fijarSistema"
            />
          </label>
          <label class="fila-opcion" data-testid="arranque-bandeja">
            <span>
              <span class="nombre">{{ t.enBandeja }}</span>
              <small class="ayuda">{{ t.enBandejaAyuda }}</small>
            </span>
            <NSwitch
              :value="resumen.abrirEnBandeja"
              :disabled="guardando"
              :aria-label="t.enBandeja"
              @update:value="fijarEnBandeja"
            />
          </label>
        </template>

        <p class="subtitulo" :class="{ 'sin-filete': !sistema.soportado }">{{ t.queSeEnciende }}</p>
        <small class="ayuda ayuda-grupo">{{ t.orden }}</small>

        <p v-if="grupos.length === 0" class="ayuda vacio" data-testid="arranque-sin-servicios">
          {{ t.sinServicios }}
        </p>
        <div v-for="g in grupos" :key="g.id" class="grupo" :data-grupo="g.id">
          <p class="titulo-grupo">{{ g.titulo }}</p>
          <div class="rejilla-opciones">
            <label
              v-for="s in g.filas"
              :key="s.id"
              class="fila-opcion"
              :data-servicio="s.id"
              data-testid="arranque-servicio"
            >
              <span class="nombre">
                <span class="con-logo">
                  <LogoTecnologia :id="logoDe(s)" :tamano="18" />
                  <span>{{ s.nombre }}</span>
                  <small v-if="s.version && s.categoria !== 'php'" class="version">{{
                    s.version
                  }}</small>
                </span>
              </span>
              <NSwitch
                :value="s.autoIniciar"
                :disabled="guardando"
                :aria-label="`${textos.servicios.autoIniciar}: ${s.nombre}`"
                @update:value="
                  (v: boolean) => aplicar(() => api().arranque.autoIniciarServicio(s.id, v))
                "
              />
            </label>
          </div>
        </div>

        <div class="grupo" data-grupo="procesos">
          <p class="titulo-grupo">{{ t.procesos }}</p>
          <small class="ayuda ayuda-grupo">{{ t.procesosAyuda }}</small>
          <p
            v-if="resumen.procesos.length === 0"
            class="ayuda vacio"
            data-testid="arranque-sin-procesos"
          >
            {{ t.sinProcesos }}
          </p>
          <div v-else class="rejilla-opciones">
            <label
              v-for="p in resumen.procesos"
              :key="p.id"
              class="fila-opcion"
              data-testid="arranque-proceso"
            >
              <span class="nombre">{{ nombreProceso(p) }}</span>
              <NSwitch
                :value="p.autoIniciar"
                :disabled="guardando"
                :aria-label="`${textos.servicios.autoIniciar}: ${nombreProceso(p)}`"
                @update:value="
                  (v: boolean) =>
                    aplicar(() => api().arranque.autoIniciarProceso(p.sitioId, p.procesoId, v))
                "
              />
            </label>
          </div>
        </div>

        <div class="fila-opcion" data-testid="arranque-grupo">
          <span>
            <span class="nombre">{{ t.grupo }}</span>
            <small class="ayuda">{{ resumen.grupos.length ? t.grupoAyuda : t.sinGrupos }}</small>
          </span>
          <Desplegable
            size="small"
            class="selector-grupo"
            :value="resumen.grupo ?? ''"
            :options="opcionesGrupo"
            :filterable="false"
            :disabled="guardando || resumen.grupos.length === 0"
            :aria-label="t.grupo"
            @update:value="
              (v: string) => aplicar(() => api().arranque.fijarGrupo(v === '' ? null : v))
            "
          />
        </div>
      </template>
    </NCard>
  </section>
</template>

<style scoped>
/* Tarjeta, subtítulos, ayuda y filas de opción: sistema común de Ajustes (Ajustes.vue). */
.ayuda-grupo {
  display: block;
  margin-bottom: var(--wc-esp-2);
}
.sin-filete {
  border-top: 0;
  padding-top: 0;
  margin-top: var(--wc-esp-4);
}
.grupo + .grupo {
  margin-top: var(--wc-esp-3);
}
.titulo-grupo {
  margin: var(--wc-esp-3) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--wc-texto-secundario);
}
/*
 * Cada interruptor junto a su servicio (ronda del 11 dic, P2, §2.8): columnas estrechas (240–280
 * px) pegadas a la izquierda y, en cada fila, logo + nombre + versión y el interruptor en la misma
 * línea, unidos por un filete fino debajo y un resalte al pasar el ratón. Así el ojo no tiene que
 * cruzar media pantalla para saber de qué servicio es cada interruptor.
 */
.rejilla-opciones {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 280px));
  justify-content: start;
  column-gap: var(--wc-esp-6);
}
.rejilla-opciones .fila-opcion {
  grid-template-columns: minmax(0, 1fr) auto;
  justify-content: stretch;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: 40px;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-top: 0;
  border-bottom: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-sm) var(--wc-radio-sm) 0 0;
}
.rejilla-opciones .fila-opcion:hover {
  background: color-mix(in srgb, var(--acento) 6%, transparent);
}
.fila-opcion {
  cursor: pointer;
}
.con-logo {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.version {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.vacio {
  margin: var(--wc-esp-2) 0 var(--wc-esp-3);
}
.selector-grupo {
  width: 220px;
  max-width: 100%;
}
</style>

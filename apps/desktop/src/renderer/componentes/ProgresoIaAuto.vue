<script setup lang="ts">
import { Checkmark } from '@vicons/ionicons5';
import { NButton, NIcon, NProgress, NSpin } from 'naive-ui';
import { computed } from 'vue';
import { textos } from '../i18n';
import { porcentaje, useIa } from '../stores/ia';
import { useIaAuto } from '../stores/iaAuto';
import { useServicios } from '../stores/servicios';
import { formatearTamano } from '../utilidades/bd';
import { nombreInstalado } from '../utilidades/primerArranqueIa';
import ProgresoInstalacion from './ProgresoInstalacion.vue';

/**
 * Avance de la preparación automática de la IA local, al final de los primeros pasos (P6): qué se
 * está haciendo, cada modelo con lo que ocupa y su barra, y cómo cancelarlo. Solo pinta
 * `stores/iaAuto`: cerrar el asistente no corta nada.
 */
const t = textos.prepararIa;
const auto = useIaAuto();
const ia = useIa();
const servicios = useServicios();

const instalados = computed(() => (ia.modelos ?? []).map((m) => m.nombre));
const filas = computed(() =>
  (auto.plan?.pendientes ?? []).map((m) => {
    const d = ia.descargas[m.nombre.trim().toLowerCase()];
    const listo = nombreInstalado(m.nombre, instalados.value) !== null || d?.estado === 'listo';
    const bajando = !listo && (d?.estado === 'descargando' || d?.estado === 'cancelando');
    const g = d ? (d.general ?? { completado: d.completado, total: d.total }) : null;
    return {
      nombre: m.nombre,
      estado: listo
        ? ('listo' as const)
        : bajando
          ? ('descargando' as const)
          : d?.estado === 'error'
            ? ('error' as const)
            : d?.estado === 'cancelado'
              ? ('cancelado' as const)
              : ('cola' as const),
      pct: listo ? 100 : bajando && g ? porcentaje(g) : 0,
      indeterminado: bajando && (!g || porcentaje(g) === null),
      tam:
        bajando && g && g.total > 0
          ? t.descargar.avance(formatearTamano(g.completado), formatearTamano(g.total))
          : formatearTamano(m.bytes),
    };
  }),
);
const instalandoOllama = computed(
  () => auto.fase === 'instalar' && servicios.progresoDe('ollama').length > 0,
);
</script>

<template>
  <section
    v-if="auto.fase !== 'inactivo'"
    class="ia-auto"
    data-testid="pp-ia-auto"
    :data-fase="auto.fase"
  >
    <h3 class="ia-auto-titulo">{{ t.auto.titulo }}</h3>
    <p v-if="auto.enMarcha" class="ia-auto-fase" aria-live="polite" data-testid="pp-ia-fase">
      <NSpin :size="14" />
      <span>{{ t.auto.fases[auto.fase as keyof typeof t.auto.fases] }}</span>
    </p>
    <ProgresoInstalacion
      v-if="instalandoOllama"
      servicio="ollama"
      fase="descargando"
      testid="pp-ia-instalando"
    />
    <ul v-if="filas.length" class="ia-auto-modelos">
      <li v-for="f in filas" :key="f.nombre" :data-modelo="f.nombre" :data-estado="f.estado">
        <span class="ia-auto-nombre">{{ f.nombre }}</span>
        <span class="ia-auto-dato">{{ t.descargar.estados[f.estado] }}</span>
        <NProgress
          type="line"
          :percentage="f.pct ?? 0"
          :processing="f.indeterminado"
          :status="f.estado === 'error' ? 'error' : f.estado === 'listo' ? 'success' : 'default'"
          :show-indicator="false"
          :height="6"
          :aria-label="t.descargar.progresoDe(f.nombre)"
        />
        <span class="ia-auto-dato ia-auto-tam">{{ f.tam }}</span>
      </li>
    </ul>

    <template v-if="auto.enMarcha">
      <p class="ia-auto-nota">{{ t.auto.sigue }}</p>
      <!-- Asignar es instantáneo y ya no hay nada que cortar: ahí no se ofrece cancelar. -->
      <div v-if="auto.fase !== 'asignar'" class="ia-auto-fila">
        <NButton
          size="small"
          type="error"
          ghost
          data-testid="pp-ia-cancelar"
          @click="auto.cancelar()"
        >
          {{ t.auto.cancelar }}
        </NButton>
      </div>
    </template>
    <p
      v-else-if="auto.fase === 'listo'"
      class="ia-auto-lista"
      role="status"
      data-testid="pp-ia-lista"
    >
      <NIcon :size="18"><Checkmark /></NIcon>
      <span>{{ t.auto.lista(auto.plan?.chat.nombre ?? '') }}</span>
    </p>
    <template v-else>
      <p class="wc-callout wc-callout--aviso ia-auto-aviso" role="alert" data-testid="pp-ia-aviso">
        {{ auto.fase === 'cancelado' ? t.auto.cancelada : auto.error }}
      </p>
      <p class="ia-auto-nota">{{ t.auto.despues }}</p>
      <div class="ia-auto-fila">
        <NButton
          size="small"
          type="primary"
          ghost
          data-testid="pp-ia-reintentar"
          @click="auto.reintentar()"
        >
          {{ t.auto.reintentar }}
        </NButton>
      </div>
    </template>
  </section>
</template>

<style scoped>
.ia-auto {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.ia-auto-titulo {
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.ia-auto-fase,
.ia-auto-lista,
.ia-auto-fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.ia-auto-lista {
  color: var(--wc-calidad-alta);
}
.ia-auto-modelos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.ia-auto-modelos li {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 1fr);
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.ia-auto-nombre {
  overflow: hidden;
  font-family: var(--fuente-mono);
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ia-auto-dato,
.ia-auto-nota {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.ia-auto-tam {
  text-align: end;
}
.ia-auto-aviso {
  margin: 0;
}
</style>

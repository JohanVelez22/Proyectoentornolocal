<script setup lang="ts">
import { EllipsisHorizontal, InformationCircleOutline, Warning } from '@vicons/ionicons5';
import { NButton, NIcon, useDialog } from 'naive-ui';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useFinalizarProceso } from '../composables/useFinalizarProceso';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import { rellenar } from '../utilidades/equipo';
import { useMetricas } from '../stores/metricas';
import { useProblemas } from '../stores/problemas';
import { agruparAvisos } from '../utilidades/avisosInicio';
import type { AlertaPanel } from '../utilidades/metricas';
import AvisoHosts from './AvisoHosts.vue';
import MenuDesplegable from './MenuDesplegable.vue';

/**
 * «Problemas detectados» de Inicio, en su propio bloque bajo las métricas y antes de Rendimiento
 * (D54c). La lista sale del almacén compartido con la pastilla y la campana.
 */
const t = textos.panel;
const metricas = useMetricas();
const problemas = useProblemas();
const dialog = useDialog();
const { finalizarProceso } = useFinalizarProceso();
const router = useRouter();

/** Abre Herramientas → Puertos en uso (para ver quién ocupa un puerto). */
function verPuertos(): void {
  solicitudes.herramienta = 'puertos';
  void router.push({ name: 'herramientas' });
}

const desplegado = ref(false);
/**
 * Sin nada que impida trabajar es un aviso neutro y compacto (una fila y «Ver los N»); con un
 * conflicto real conserva el rojo y las dos filas (segunda pasada del 15 dic).
 */
const grupo = computed(() =>
  agruparAvisos(problemas.lista, desplegado.value, problemas.hayError ? undefined : 1),
);
const titulo = computed(() =>
  problemas.hayError
    ? t.alertas.grupo(grupo.value.total)
    : rellenar(textos.p11e.inicio.avisos, { n: grupo.value.total }),
);
/** «Finalizar proceso» ya no es un botón rojo suelto: queda en un menú secundario. */
const opcionesFila = [{ label: t.alertas.finalizar, key: 'finalizar' }];

function finalizar(a: AlertaPanel): void {
  const p = a.proceso;
  if (!p) return;
  dialog.warning({
    title: t.alertas.finalizarTitulo,
    content: t.alertas.finalizarTexto(p.nombre, p.pid),
    positiveText: t.alertas.finalizar,
    negativeText: textos.acciones.cancelar,
    // Este diálogo se cierra ya: si Windows niega el acceso, se abre otro con la explicación.
    onPositiveClick: () => {
      void (async () => {
        const ok = await finalizarProceso(p, { exito: t.alertas.finalizado });
        if (ok) await metricas.cargarPuertos();
      })();
    },
  });
}
</script>

<template>
  <section
    v-if="problemas.total"
    class="problemas"
    :class="{ 'con-error': problemas.hayError }"
    :aria-label="titulo"
  >
    <header class="problemas-cabeza">
      <NIcon :size="18" aria-hidden="true"
        ><Warning v-if="problemas.hayError" /><InformationCircleOutline v-else
      /></NIcon>
      <h3>{{ titulo }}</h3>
      <NButton
        v-if="grupo.plegable"
        size="small"
        text
        type="primary"
        :aria-expanded="desplegado"
        @click="desplegado = !desplegado"
      >
        {{ desplegado ? t.alertas.verMenos : t.alertas.verTodos(grupo.total) }}
      </NButton>
    </header>
    <ul class="problemas-lista">
      <li v-for="p in grupo.visibles" :key="p.clave" class="problema">
        <!-- Los dominios que faltan en hosts: el mismo bloque, con su verbo «Corregir». -->
        <AvisoHosts v-if="p.clave === 'hosts'" fila />
        <span v-else class="problema-texto">{{ p.texto }}</span>
        <span v-if="p.clave !== 'hosts'" class="alerta-botones">
          <NButton
            v-if="p.alerta"
            size="small"
            quaternary
            class="wc-boton-neutro"
            @click="verPuertos"
          >
            {{ t.alertas.verPuertos }}
          </NButton>
          <MenuDesplegable
            v-if="p.alerta?.proceso"
            alinear-fin
            trigger="click"
            :options="opcionesFila"
            @select="() => p.alerta && finalizar(p.alerta)"
          >
            <NButton
              class="wc-boton-herramienta"
              size="small"
              quaternary
              :aria-label="t.alertas.masAcciones"
            >
              <template #icon
                ><NIcon><EllipsisHorizontal /></NIcon
              ></template>
            </NButton>
          </MenuDesplegable>
        </span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.problemas {
  margin-bottom: var(--wc-esp-4);
  padding: var(--wc-esp-2) var(--wc-esp-4);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
}
.problemas-cabeza > .n-icon {
  color: var(--wc-texto-secundario);
}
.problemas.con-error {
  border-color: color-mix(in srgb, var(--texto-error) 45%, transparent);
  background: color-mix(in srgb, var(--texto-error) 7%, var(--wc-superficie-tarjeta));
}
.problemas.con-error .problemas-cabeza > .n-icon {
  color: var(--texto-error);
}
.problemas-cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-height: 36px;
}
.problemas-cabeza h3 {
  flex: 1;
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.problemas-lista {
  list-style: none;
  margin: 0;
  padding: 0;
}
.problema {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  min-height: 40px;
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.16);
  font-size: var(--wc-texto-sm);
}
.problema-texto {
  flex: 1;
  min-width: 0;
}
.alerta-botones {
  display: inline-flex;
  gap: var(--wc-esp-2);
  flex: none;
}
</style>

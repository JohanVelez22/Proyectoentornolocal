<script setup lang="ts">
import { NButton, NTag } from 'naive-ui';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { formatearFecha, textos } from '../i18n';
import { GUIAS_NUBE, urlBaseDeGuia, type GuiaNubeProveedor } from '../utilidades/ia';
import TextoLargo from './TextoLargo.vue';

/**
 * Guías rápidas de los proveedores en la nube con capa gratuita: una tarjeta idéntica por
 * proveedor con el enlace oficial para crear la clave, su dirección compatible con OpenAI, el
 * modelo recomendado, sus límites en una línea y el botón que rellena el formulario. Todo el texto
 * se muestra como texto plano; el enlace se abre en el navegador externo.
 */
const emit = defineEmits<{ plantilla: [nombre: string] }>();
const t = textos.exploradorIa.nube;
const { ejecutar } = useAccion();

const abrir = (g: GuiaNubeProveedor): void => {
  void ejecutar(`guia-${g.id}`, () => api().sistema.abrirUrl(g.claveUrl));
};
</script>

<template>
  <div class="guias-gratis" data-testid="guias-nube-gratis">
    <article
      v-for="g in GUIAS_NUBE"
      :key="g.id"
      class="guia-tarjeta wc-tarjeta-tema"
      :data-testid="`guia-${g.id}`"
    >
      <header class="cab">
        <h4>{{ g.preset }}</h4>
        <NTag size="small" round :bordered="false" :type="g.tipo === 'gratis' ? 'success' : 'info'">
          {{ g.tipo === 'gratis' ? t.gratis : t.creditos }}
        </NTag>
      </header>
      <p class="limites">{{ t.limites[g.id as keyof typeof t.limites] }}</p>
      <dl class="datos">
        <dt>{{ t.urlBase }}</dt>
        <dd><TextoLargo :texto="urlBaseDeGuia(g)" mono /></dd>
        <dt>{{ t.modelo }}</dt>
        <dd class="mono">{{ g.modelo }}</dd>
      </dl>
      <small class="tenue">{{
        t.verificado(formatearFecha(g.verificado, { dateStyle: 'medium' }))
      }}</small>
      <div class="acciones">
        <NButton
          size="small"
          secondary
          :data-testid="`guia-${g.id}-plantilla`"
          @click="emit('plantilla', g.preset)"
        >
          {{ textos.ia.guia.plantilla }}
        </NButton>
        <a :href="g.claveUrl" :data-testid="`guia-${g.id}-clave`" @click.prevent="abrir(g)">{{
          t.crearClave
        }}</a>
      </div>
    </article>
  </div>
</template>

<style scoped>
.guias-gratis {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--wc-esp-3);
}
.guia-tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
}
.cab {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.cab h4,
.limites {
  margin: 0;
}
.cab h4 {
  font-size: var(--wc-texto-md);
}
.limites {
  min-height: 2.6em;
  color: var(--wc-texto-secundario);
}
.datos {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  margin: 0;
  font-size: var(--wc-texto-xs);
}
.datos dt {
  color: var(--wc-texto-secundario);
}
.datos dd {
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
}
.mono {
  font-family: var(--fuente-mono);
}
.tenue {
  color: var(--wc-texto-secundario);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
  margin-top: auto;
}
.acciones a {
  color: var(--texto-enlace);
}
</style>

<script setup lang="ts">
import { NButton, NTag } from 'naive-ui';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { formatearFecha, textos } from '../i18n';
import {
  FREE_LLM_API,
  GUIAS_NUBE,
  PRESETS_COMPATIBLES,
  urlBaseDeGuia,
  type GuiaNubeProveedor,
} from '../utilidades/ia';
import Callout from './Callout.vue';

/**
 * Guías rápidas de los proveedores en la nube con capa gratuita: una tarjeta idéntica por
 * proveedor con el enlace oficial para crear la clave, su dirección compatible con OpenAI, el
 * modelo recomendado, sus límites en una línea y el botón que rellena el formulario. Todo el texto
 * se muestra como texto plano; el enlace se abre en el navegador externo.
 */
const emit = defineEmits<{ plantilla: [nombre: string] }>();
const t = textos.exploradorIa.nube;
const tf = textos.p11d.ia;
const { ejecutar } = useAccion();

const abrir = (g: GuiaNubeProveedor): void => {
  void ejecutar(`guia-${g.id}`, () => api().sistema.abrirUrl(g.claveUrl));
};

/** «Free LLM API» (P11): la dirección sale de su plantilla, como en las demás tarjetas. */
const urlFree = PRESETS_COMPATIBLES.find((p) => p.nombre === FREE_LLM_API.preset)?.urlBase ?? '';
const abrirFree = (): void => {
  void ejecutar('guia-free-llm-api', () => api().sistema.abrirUrl(FREE_LLM_API.repositorio));
};
</script>

<template>
  <div class="guias-gratis" data-testid="guias-nube-gratis">
    <Callout nivel="aviso" class="aviso-gratis" data-testid="guias-aviso-gratis">{{
      tf.avisoGratis
    }}</Callout>
    <div class="guias-rejilla">
      <article
        v-for="g in GUIAS_NUBE"
        :key="g.id"
        class="guia-tarjeta wc-tarjeta-tema"
        :data-testid="`guia-${g.id}`"
      >
        <header class="cab">
          <h4>{{ g.preset }}</h4>
          <NTag
            size="small"
            round
            :bordered="false"
            :type="g.tipo === 'gratis' ? 'success' : 'info'"
          >
            {{ g.tipo === 'gratis' ? t.gratis : t.creditos }}
          </NTag>
        </header>
        <p class="limites">{{ t.limites[g.id as keyof typeof t.limites] }}</p>
        <dl class="datos">
          <dt>{{ t.urlBase }}</dt>
          <dd class="mono" data-testid="guia-url">{{ urlBaseDeGuia(g) }}</dd>
          <dt>{{ t.modelo }}</dt>
          <dd class="mono">{{ g.modelo }}</dd>
        </dl>
        <Callout
          v-if="urlBaseDeGuia(g).includes('ID_DE_CUENTA')"
          nivel="aviso"
          class="aviso"
          data-testid="guia-cuenta"
          >{{ t.cuenta }}</Callout
        >
        <small v-if="g.entrena" class="entrena" :data-testid="`guia-${g.id}-entrena`">{{
          tf.entrena
        }}</small>
        <small class="tenue">{{
          t.verificado(formatearFecha(`${g.verificado}T12:00:00`, { dateStyle: 'medium' }))
        }}</small>
        <div class="acciones">
          <NButton
            size="small"
            ghost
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

      <!-- P11: «Free LLM API», el enrutador local que reúne las capas gratuitas con claves propias. -->
      <article class="guia-tarjeta guia-free wc-tarjeta-tema" data-testid="guia-free-llm-api">
        <header class="cab">
          <h4>Free LLM API</h4>
          <NTag size="small" round :bordered="false" type="info">{{ tf.enSuEquipo }}</NTag>
        </header>
        <p class="limites">{{ tf.freeTexto }}</p>
        <dl class="datos">
          <dt>{{ t.urlBase }}</dt>
          <dd class="mono" data-testid="guia-free-url">{{ urlFree }}</dd>
          <dt>{{ t.modelo }}</dt>
          <dd class="mono">{{ FREE_LLM_API.modelo }}</dd>
        </dl>
        <small class="entrena">{{ tf.freeAviso }}</small>
        <small class="tenue">{{
          t.verificado(
            formatearFecha(`${FREE_LLM_API.verificado}T12:00:00`, { dateStyle: 'medium' }),
          )
        }}</small>
        <div class="acciones">
          <NButton
            size="small"
            ghost
            data-testid="guia-free-llm-api-plantilla"
            @click="emit('plantilla', FREE_LLM_API.preset)"
          >
            {{ textos.ia.guia.plantilla }}
          </NButton>
          <a
            :href="FREE_LLM_API.repositorio"
            data-testid="guia-free-llm-api-repositorio"
            @click.prevent="abrirFree"
            >{{ tf.freeRepositorio }}</a
          >
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.guias-gratis {
  /* Contenedor: las columnas dependen del ancho REAL (con o sin barra lateral), no de la ventana. */
  container-type: inline-size;
}
.aviso-gratis {
  margin: 0 0 var(--wc-esp-3);
}
/* «Free LLM API» explica más que las demás: ocupa el ancho de dos tarjetas (o la fila entera). */
.guia-free {
  grid-column: span 2;
}
.entrena {
  color: var(--texto-aviso);
}
.guias-rejilla {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--wc-esp-3);
}
@container (max-width: 1040px) {
  .guias-rejilla {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container (max-width: 560px) {
  .guias-rejilla {
    grid-template-columns: minmax(0, 1fr);
  }
  .guia-free {
    grid-column: auto;
  }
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
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: 0;
  font-size: var(--wc-texto-xs);
}
.datos dt {
  color: var(--wc-texto-secundario);
}
.datos dd {
  min-width: 0;
  margin: 0 0 var(--wc-esp-1);
  overflow-wrap: anywhere;
}
.mono {
  font-family: var(--fuente-mono);
}
.tenue {
  color: var(--wc-texto-secundario);
}
/* La llamada de aviso (Q10) va dentro de la tarjeta: el hueco lo pone el `gap` de la tarjeta. */
.aviso {
  margin: 0;
  font-size: var(--wc-texto-xs);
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

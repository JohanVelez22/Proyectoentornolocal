<script setup lang="ts">
import { NButton, NTag } from 'naive-ui';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { formatearFecha, textos } from '../i18n';
import {
  DOC_OMNIROUTE,
  FREE_LLM_API,
  GUIAS_NUBE,
  PRESETS_COMPATIBLES,
  urlBaseDeGuia,
  type GuiaNubeProveedor,
} from '../utilidades/ia';
import Callout from './Callout.vue';

/**
 * Guías rápidas de los proveedores en la nube (primero los gratuitos): una tarjeta idéntica por
 * proveedor con el enlace oficial para crear la clave, su dirección compatible con OpenAI, el
 * modelo recomendado, sus límites en una línea y el botón que rellena el formulario. Todo el texto
 * se muestra como texto plano; el enlace se abre en el navegador externo.
 */
defineProps<{
  /** OmniRoute va al lado de Free LLM API, con la misma tarjeta; sus pasos, debajo (ranura). */
  omniUrl: string;
  omniAbierto: boolean;
  omniEstado?: string | undefined;
}>();
const emit = defineEmits<{ plantilla: [nombre: string]; omni: [] }>();
const t = textos.exploradorIa.nube;
const tf = textos.p11d.ia;
const { ejecutar } = useAccion();

const TONO = { gratis: 'success', creditos: 'info', pago: 'default' } as const;

const abrir = (g: GuiaNubeProveedor): void => {
  void ejecutar(`guia-${g.id}`, () => api().sistema.abrirUrl(g.claveUrl));
};

/** «Free LLM API» (P11): la dirección sale de su plantilla, como en las demás tarjetas. */
const urlFree = PRESETS_COMPATIBLES.find((p) => p.nombre === FREE_LLM_API.preset)?.urlBase ?? '';
const abrirOmni = (): void => {
  void ejecutar('guia-omniroute-doc', () => api().sistema.abrirUrl(DOC_OMNIROUTE));
};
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
          <NTag size="small" round :bordered="false" :type="TONO[g.tipo]">
            {{ t[g.tipo] }}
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
            type="success"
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
            type="success"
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

      <article class="guia-tarjeta guia-free wc-tarjeta-tema" data-testid="guia-omniroute-tarjeta">
        <header class="cab">
          <h4>OmniRoute</h4>
          <NTag size="small" round :bordered="false" type="info">{{ tf.enSuEquipo }}</NTag>
        </header>
        <p class="limites">{{ textos.ia.guia.omniroute }}</p>
        <dl class="datos">
          <dt>{{ t.urlBase }}</dt>
          <dd class="mono">{{ omniUrl }}</dd>
        </dl>
        <small v-if="omniEstado" class="tenue" role="status">{{ omniEstado }}</small>
        <div class="acciones">
          <NButton
            size="small"
            type="info"
            ghost
            :aria-expanded="omniAbierto"
            aria-controls="omniroute-pasos"
            data-testid="omniroute-configurar"
            @click="emit('omni')"
          >
            {{ omniAbierto ? textos.r17.ia.ocultarPasos : textos.r17.ia.configurarPasos }}
          </NButton>
          <a :href="DOC_OMNIROUTE" @click.prevent="abrirOmni">{{ textos.ia.guia.documentacion }}</a>
        </div>
      </article>
      <slot />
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
/* Los dos enrutadores locales llevan la misma tarjeta, de media fila cada uno. */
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
  .guia-free {
    grid-column: auto;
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

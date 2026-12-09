<script setup lang="ts">
import { Copy, Globe } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NInput, NInputNumber, NRadioButton, NRadioGroup } from 'naive-ui';
import { computed } from 'vue';
import { abrirConPeticion } from '../../composables/clienteHttp';
import { estadoGuia } from '../../composables/estadoGuias';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import {
  CASOS_TUNEL,
  DATOS_TUNEL_INICIALES,
  HERRAMIENTAS_TUNEL,
  carpetaTunelValida,
  ordenesTunel,
  puertoTunel,
  puertoTunelValido,
  sitioTunelValido,
  type CasoTunel,
  type HerramientaTunel,
} from '../../utilidades/tunelesOrdenes';

/**
 * Túneles a mano (G2g; ampliado en la ronda de usuario): para cloudflared, ngrok, Expose y
 * Tailscale, las órdenes más útiles de cada caso (puerto, sitio .test, carpeta, contraseña, puerto
 * de prueba, estado y cerrar), comprobadas en su documentación oficial (`utilidades/tunelesOrdenes`).
 * Es solo texto para copiar: WolfCore Dev no ejecuta nada de esto. «Probar» abre el cliente HTTP con
 * la dirección local y el cajón ofrece «Volver a la guía» en el mismo punto (estado en `estadoGuias`).
 */
const t = textos.guias.tunelesManuales;
const tg = textos.guias.tuneles;
const copiar = useCopiar();

const NOMBRES: Record<HerramientaTunel, string> = {
  cloudflared: 'cloudflared',
  ngrok: 'ngrok',
  expose: 'Expose',
  tailscale: 'Tailscale',
};

const estado = estadoGuia('tunelesManuales', {
  herramienta: 'cloudflared' as HerramientaTunel,
  ...DATOS_TUNEL_INICIALES,
});

const casos = computed(() =>
  CASOS_TUNEL.map((caso) => ({
    caso,
    ordenes: ordenesTunel(estado.herramienta, caso, {
      puerto: estado.puerto,
      sitio: estado.sitio,
      carpeta: estado.carpeta,
    }),
  })),
);

/** Lo que no se puede usar tal cual: se avisa y las órdenes llevan el valor de ejemplo. */
const avisos = computed(() => [
  ...(puertoTunelValido(estado.puerto) ? [] : [t.avisoPuerto]),
  ...(sitioTunelValido(estado.sitio) ? [] : [t.avisoSitio]),
  ...(carpetaTunelValida(estado.carpeta) ? [] : [t.avisoCarpeta]),
]);

/** Casos en los que hay un servidor local al que se puede llamar desde el cliente HTTP. */
const CON_PRUEBA: readonly CasoTunel[] = ['puerto', 'prueba'];

function probarLocal(): void {
  abrirConPeticion({ metodo: 'GET', url: `http://127.0.0.1:${puertoTunel(estado.puerto)}/` });
}

const COMANDOS_FTP = { ngrokTcp: 'ngrok tcp 127.0.0.1:2121' } as const;
</script>

<template>
  <section class="manuales" data-guia-manuales aria-labelledby="guia-manuales-titulo">
    <h2 id="guia-manuales-titulo">{{ t.titulo }}</h2>
    <p>{{ t.intro }}</p>

    <div class="datos" role="group" :aria-label="t.datos">
      <label class="dato">
        <span class="herr-etiqueta">{{ t.puerto }}</span>
        <NInputNumber
          v-model:value="estado.puerto"
          :min="1"
          :max="65535"
          size="small"
          :show-button="false"
          data-testid="tunel-puerto"
        />
      </label>
      <label class="dato">
        <span class="herr-etiqueta">{{ t.sitio }}</span>
        <NInput v-model:value="estado.sitio" size="small" :maxlength="120" />
      </label>
      <label class="dato ancho">
        <span class="herr-etiqueta">{{ t.carpeta }}</span>
        <NInput v-model:value="estado.carpeta" size="small" :maxlength="260" class="herr-mono" />
      </label>
    </div>

    <NAlert
      v-for="(a, i) in avisos"
      :key="i"
      type="warning"
      :show-icon="false"
      :bordered="false"
      data-testid="tunel-aviso-dato"
      >{{ a }}</NAlert
    >

    <NRadioGroup
      v-model:value="estado.herramienta"
      size="small"
      :aria-label="t.herramienta"
      data-testid="tunel-herramienta"
    >
      <NRadioButton v-for="h in HERRAMIENTAS_TUNEL" :key="h" :value="h">{{
        NOMBRES[h]
      }}</NRadioButton>
    </NRadioGroup>
    <p class="herr-tenue">{{ t.herramientas[estado.herramienta] }}</p>

    <div class="casos">
      <article
        v-for="c in casos"
        :key="`${estado.herramienta}-${c.caso}`"
        class="caso"
        :data-caso="c.caso"
      >
        <h3>{{ t.casos[c.caso].titulo }}</h3>
        <p class="herr-tenue">{{ t.casos[c.caso].texto }}</p>
        <template v-for="(o, i) in c.ordenes" :key="i">
          <p v-if="o.nota" class="nota-orden">{{ t.notas[o.nota] }}</p>
          <p v-if="o.tecla" class="tecla"><kbd>Ctrl</kbd> + <kbd>C</kbd></p>
          <div v-else class="bloque" :class="{ archivo: o.archivo }">
            <pre><code>{{ o.texto }}</code></pre>
            <NButton
              size="tiny"
              quaternary
              class="copiar"
              :aria-label="tg.copiar"
              :title="tg.copiar"
              :data-copiar="o.texto"
              @click="copiar(o.texto)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
            </NButton>
          </div>
        </template>
        <div v-if="CON_PRUEBA.includes(c.caso)" class="herr-fila">
          <NButton
            type="success"
            size="small"
            secondary
            data-testid="tunel-probar"
            @click="probarLocal"
          >
            <template #icon
              ><NIcon><Globe /></NIcon
            ></template>
            {{ t.probar(`http://127.0.0.1:${puertoTunel(estado.puerto)}/`) }}
          </NButton>
        </div>
      </article>
    </div>
    <NAlert type="warning" :show-icon="false">{{ t.carpetaAviso }}</NAlert>

    <h3>{{ t.ftpTitulo }}</h3>
    <NAlert type="warning" :show-icon="false" data-aviso-tcp>{{ t.ftpTcp }}</NAlert>
    <NAlert type="error" :show-icon="false" data-aviso-claro>{{ t.ftpClaro }}</NAlert>
    <p>{{ t.ftpPasivo }}</p>
    <p>{{ t.ftpEjemplo }}</p>
    <div class="bloque">
      <pre><code>{{ COMANDOS_FTP.ngrokTcp }}</code></pre>
      <NButton
        size="tiny"
        quaternary
        class="copiar"
        :aria-label="tg.copiar"
        :title="tg.copiar"
        @click="copiar(COMANDOS_FTP.ngrokTcp)"
      >
        <template #icon
          ><NIcon><Copy /></NIcon
        ></template>
      </NButton>
    </div>
    <p class="nota">{{ t.nota }}</p>
  </section>
</template>

<style scoped>
.manuales {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-6);
  padding-top: var(--wc-esp-4);
  border-top: 1px solid rgba(128, 128, 128, 0.25);
}
h2 {
  margin: 0;
  font-size: var(--wc-texto-lg);
}
h3 {
  margin: var(--wc-esp-3) 0 0;
  font-size: var(--wc-texto-md);
}
p {
  margin: 0;
}
.datos {
  display: grid;
  grid-template-columns: 110px minmax(140px, 1fr) minmax(200px, 2fr);
  gap: var(--wc-esp-3);
  align-items: end;
}
@media (max-width: 720px) {
  .datos {
    grid-template-columns: minmax(0, 1fr);
  }
}
.dato {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.casos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.caso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid rgba(128, 128, 128, 0.25);
  border-radius: var(--wc-radio-md);
}
.caso h3 {
  margin: 0;
}
.nota-orden {
  font-size: var(--wc-texto-sm);
}
.tecla kbd {
  padding: 0 4px;
  border: 1px solid rgba(128, 128, 128, 0.45);
  border-bottom-width: 2px;
  border-radius: var(--wc-radio-sm);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.nota {
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.bloque {
  position: relative;
}
.bloque pre {
  margin: 0;
  padding: var(--wc-esp-3) var(--wc-esp-8) var(--wc-esp-3) var(--wc-esp-3);
  overflow: auto;
  border-radius: var(--wc-radio-md);
  background: rgba(128, 128, 128, 0.12);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.bloque.archivo pre {
  border-left: 3px solid var(--acento);
}
.bloque code {
  font-family: inherit;
  white-space: pre;
}
.copiar {
  position: absolute;
  top: 6px;
  right: 6px;
}
</style>

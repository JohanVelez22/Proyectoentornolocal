<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon } from 'naive-ui';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';

/**
 * Túneles manuales (G2g): guía paso a paso para abrir a mano un túnel con cloudflared o ngrok hacia
 * una carpeta o un FTP. Es solo texto con comandos para copiar: WolfCore Dev no ejecuta nada de esto.
 * Los comandos son los de cada herramienta (iguales en todos los idiomas); lo que se explica de FTP
 * es honesto: el túnel gratuito de cloudflared solo reenvía HTTP, no TCP.
 */
const t = textos.guias.tunelesManuales;
const tg = textos.guias.tuneles;
const copiar = useCopiar();

const COMANDOS = {
  servir: 'npx --yes http-server "C:\\ruta\\de\\tu\\carpeta" -a 127.0.0.1 -p 8080',
  cloudflared: 'cloudflared tunnel --url http://127.0.0.1:8080',
  ngrok: 'ngrok http 127.0.0.1:8080',
  ngrokTcp: 'ngrok tcp 127.0.0.1:2121',
} as const;
</script>

<template>
  <section class="manuales" data-guia-manuales aria-labelledby="guia-manuales-titulo">
    <h2 id="guia-manuales-titulo">{{ t.titulo }}</h2>
    <p>{{ t.intro }}</p>

    <h3>{{ t.carpetaTitulo }}</h3>
    <p>{{ t.carpetaServir }}</p>
    <div class="bloque">
      <pre><code>{{ COMANDOS.servir }}</code></pre>
      <NButton
        size="tiny"
        quaternary
        class="copiar"
        :aria-label="tg.copiar"
        :title="tg.copiar"
        @click="copiar(COMANDOS.servir)"
      >
        <template #icon
          ><NIcon><Copy /></NIcon
        ></template>
      </NButton>
    </div>
    <p>{{ t.carpetaTunel }}</p>
    <div class="bloque">
      <pre><code>{{ COMANDOS.cloudflared }}</code></pre>
      <NButton
        size="tiny"
        quaternary
        class="copiar"
        :aria-label="tg.copiar"
        :title="tg.copiar"
        @click="copiar(COMANDOS.cloudflared)"
      >
        <template #icon
          ><NIcon><Copy /></NIcon
        ></template>
      </NButton>
    </div>
    <div class="bloque">
      <pre><code>{{ COMANDOS.ngrok }}</code></pre>
      <NButton
        size="tiny"
        quaternary
        class="copiar"
        :aria-label="tg.copiar"
        :title="tg.copiar"
        @click="copiar(COMANDOS.ngrok)"
      >
        <template #icon
          ><NIcon><Copy /></NIcon
        ></template>
      </NButton>
    </div>
    <NAlert type="warning" :show-icon="false">{{ t.carpetaAviso }}</NAlert>

    <h3>{{ t.ftpTitulo }}</h3>
    <NAlert type="warning" :show-icon="false" data-aviso-tcp>{{ t.ftpTcp }}</NAlert>
    <NAlert type="error" :show-icon="false" data-aviso-claro>{{ t.ftpClaro }}</NAlert>
    <p>{{ t.ftpPasivo }}</p>
    <p>{{ t.ftpEjemplo }}</p>
    <div class="bloque">
      <pre><code>{{ COMANDOS.ngrokTcp }}</code></pre>
      <NButton
        size="tiny"
        quaternary
        class="copiar"
        :aria-label="tg.copiar"
        :title="tg.copiar"
        @click="copiar(COMANDOS.ngrokTcp)"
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

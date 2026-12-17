<script setup lang="ts">
import type { LineaDiff } from '@pel/core';
import { textos } from '../../i18n';

/**
 * Diferencias de un archivo AJENO (G2t): solo las líneas que cambian, con dos de contexto. El
 * significado no depende del color: cada línea lleva su signo (− se quita, + se agrega).
 */
defineProps<{ lineas: LineaDiff[]; ruta?: string }>();
const t = textos.herramientas.archivoAjeno;
const SIGNO = { igual: ' ', quita: '−', agrega: '+', salto: '' } as const;
</script>

<template>
  <figure class="diff" role="group" :aria-label="t.diffEtiqueta">
    <figcaption v-if="ruta" class="herr-tenue ruta">{{ t.archivo }}: {{ ruta }}</figcaption>
    <pre class="cuerpo" tabindex="0" data-testid="vista-diff"><template
      v-for="(l, i) in lineas"
      :key="i"
    ><span v-if="l.tipo === 'salto'" class="linea salto">…</span><span
        v-else
        :class="['linea', l.tipo]"
      ><span class="signo" aria-hidden="true">{{ SIGNO[l.tipo] }}</span>{{ l.texto }}</span></template></pre>
    <p class="herr-tenue leyenda">{{ t.leyenda }}</p>
  </figure>
</template>

<style scoped>
.diff {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
}
.ruta {
  margin: 0;
  word-break: break-all;
}
.leyenda {
  margin: 0;
}
.cuerpo {
  margin: 0;
  max-height: 280px;
  overflow: auto;
  padding: var(--wc-esp-2) 0;
  border: 1px solid var(--borde, rgba(var(--wc-tinte-rgb), 0.3));
  border-radius: var(--wc-radio-md);
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: var(--wc-texto-xs);
}
.linea {
  display: block;
  padding: 0 var(--wc-esp-3);
  white-space: pre-wrap;
  word-break: break-all;
}
.signo {
  display: inline-block;
  width: 1.5em;
  user-select: none;
}
.agrega {
  background: rgba(24, 160, 88, 0.2);
}
.quita {
  background: rgba(208, 48, 80, 0.2);
}
.salto {
  opacity: 0.6;
}
</style>

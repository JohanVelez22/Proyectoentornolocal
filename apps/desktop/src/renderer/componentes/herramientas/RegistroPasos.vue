<script setup lang="ts">
import type { RegistroPaso } from '@pel/core';
import { NTag } from 'naive-ui';
import { textos } from '../../i18n';

/**
 * Registro de lo que se ejecutó con permisos de administrador y cómo salió cada paso. Solo
 * muestra lo que devolvió el núcleo (texto plano, nunca HTML).
 */
defineProps<{ pasos: RegistroPaso[] }>();

const t = textos.herramientas.registroPasos;

const etiqueta = (r: RegistroPaso['resultado']): string =>
  r === 'ok'
    ? t.ok
    : r === 'fallo'
      ? t.fallo
      : r === 'no-ejecutado'
        ? t.noEjecutado
        : t.desconocido;
const tipo = (r: RegistroPaso['resultado']): 'success' | 'error' | 'default' | 'warning' =>
  r === 'ok' ? 'success' : r === 'fallo' ? 'error' : r === 'desconocido' ? 'warning' : 'default';
</script>

<template>
  <section v-if="pasos.length" class="registro" data-testid="registro-pasos">
    <h4 class="registro-titulo">{{ t.titulo }}</h4>
    <ol class="registro-lista">
      <li v-for="(p, i) in pasos" :key="i" class="registro-fila">
        <code class="registro-comando">{{ p.comando }}</code>
        <NTag size="small" :type="tipo(p.resultado)" data-testid="registro-resultado">{{
          etiqueta(p.resultado)
        }}</NTag>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.registro {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.registro-titulo {
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.registro-lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.registro-fila {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.registro-comando {
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: var(--wc-texto-xs);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--wc-tinte-rgb), 0.15);
  overflow-wrap: anywhere;
}
</style>

<script setup lang="ts">
import {
  Close,
  CodeSlashOutline,
  DocumentTextOutline,
  GridOutline,
  ReaderOutline,
} from '@vicons/ionicons5';
import { NIcon, NSpin } from 'naive-ui';
import type { RecorteDocumento, TipoDocumentoChat } from '@pel/core';
import type { Component } from 'vue';
import { textos } from '../../i18n';
import { formatearTamano } from '../../utilidades/bd';
import { textoRecorte } from '../../utilidades/documentosAdjuntos';

/**
 * Documentos adjuntos (P3b) como fichas: icono según el tipo, nombre, tamaño y, si no entra
 * entero, cuánto se usó («Se usaron las primeras N páginas»). Con `quitable`, cada ficha tiene su
 * «×»; en un mensaje ya enviado solo se muestran.
 */
withDefaults(
  defineProps<{
    documentos: readonly {
      clave?: string;
      nombre: string;
      tipo: TipoDocumentoChat;
      bytes: number;
      /** Se está leyendo (aún sin texto). */
      leyendo?: boolean;
      recorte?: RecorteDocumento | null | undefined;
    }[];
    quitable?: boolean;
    /** Versión compacta (Zen-Pas y los mensajes enviados). */
    compacto?: boolean;
    /** Prefijo de los `data-testid`. */
    prefijo?: string;
  }>(),
  { quitable: false, compacto: false, prefijo: 'documentos' },
);
const emit = defineEmits<{ quitar: [indice: number] }>();

const t = textos.adjuntos;

/** El código se distingue del texto por la extensión (solo para el icono). */
const CODIGO =
  /\.(m?[jt]sx?|cjs|vue|svelte|py|php|rb|go|rs|java|kts?|c|h|cc|cpp|hpp|cs|swift|sql|sh|ps1|json|ya?ml|toml|xml|html?|css|scss)$/i;
function icono(d: { nombre: string; tipo: TipoDocumentoChat }): Component {
  if (d.tipo === 'xlsx') return GridOutline;
  if (d.tipo === 'pdf') return ReaderOutline;
  if (d.tipo === 'texto' && CODIGO.test(d.nombre)) return CodeSlashOutline;
  return DocumentTextOutline;
}
</script>

<template>
  <ul
    v-if="documentos.length > 0"
    class="fichas"
    :class="{ compacto }"
    :aria-label="t.enviados"
    :data-testid="`${prefijo}-fichas`"
  >
    <li
      v-for="(d, i) in documentos"
      :key="d.clave ?? `${d.nombre}-${i}`"
      class="ficha"
      :class="[`tipo-${d.tipo}`, { leyendo: d.leyendo }]"
      :data-testid="`${prefijo}-ficha`"
    >
      <span class="icono" aria-hidden="true">
        <NSpin v-if="d.leyendo" :size="14" />
        <NIcon v-else :component="icono(d)" :size="compacto ? 16 : 18" />
      </span>
      <span class="datos">
        <span class="nombre" :title="d.nombre">{{ d.nombre }}</span>
        <span class="detalle">
          <span>{{ d.leyendo ? t.leyendo : formatearTamano(d.bytes) }}</span>
          <span
            v-if="!d.leyendo && d.recorte"
            class="recorte"
            :data-testid="`${prefijo}-recorte`"
            >{{ textoRecorte(d.recorte) }}</span
          >
        </span>
      </span>
      <button
        v-if="quitable"
        type="button"
        class="quitar"
        :aria-label="`${t.quitar}: ${d.nombre}`"
        :title="t.quitar"
        :data-testid="`${prefijo}-quitar`"
        @click="emit('quitar', i)"
      >
        <NIcon :component="Close" :size="14" />
      </button>
    </li>
  </ul>
</template>

<style scoped>
.fichas {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.ficha {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
  max-width: min(100%, 320px);
  padding: var(--wc-esp-1) var(--wc-esp-1) var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-md);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.35);
  background: rgba(var(--wc-tinte-rgb), 0.08);
  font-size: var(--wc-texto-xs);
  line-height: 1.35;
}
.compacto .ficha {
  max-width: min(100%, 260px);
}
.icono {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--wc-radio-sm, 6px);
  background: rgba(var(--acento-rgb), 0.14);
  color: var(--acento);
}
.compacto .icono {
  width: 24px;
  height: 24px;
}
.tipo-pdf .icono {
  background: rgba(208, 48, 80, 0.14);
  color: var(--texto-error);
}
.tipo-xlsx .icono {
  background: rgba(24, 160, 88, 0.14);
  color: var(--texto-ok);
}
.datos {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}
.nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
  font-size: var(--wc-texto-sm);
}
.detalle {
  display: flex;
  flex-wrap: wrap;
  column-gap: var(--wc-esp-2);
  opacity: 0.85;
}
.recorte {
  color: var(--texto-aviso);
}
.quitar {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: var(--wc-radio-completo);
  background: transparent;
  color: inherit;
  opacity: 0.75;
  cursor: pointer;
}
.quitar:hover,
.quitar:focus-visible {
  opacity: 1;
  background: rgba(var(--wc-tinte-rgb), 0.18);
}
.quitar:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
</style>

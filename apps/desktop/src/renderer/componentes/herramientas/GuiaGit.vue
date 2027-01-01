<script setup lang="ts">
import { Copy, Search } from '@vicons/ionicons5';
import { NButton, NEmpty, NIcon, NInput, NTag } from 'naive-ui';
import { computed, defineAsyncComponent, toRef } from 'vue';
import { estadoGuia } from '../../composables/estadoGuias';
import { useCopiar } from '../../composables/useHerramienta';
import { idioma, textos } from '../../i18n';
import IlustracionVacia from '../IlustracionVacia.vue';
import Segmentos from '../Segmentos.vue';
import BotonExportarGuia from './BotonExportarGuia.vue';
import {
  contenidoGit,
  filtrarTemasGit,
  GRUPOS_GIT,
  textoEn,
  type GrupoGit,
} from '../../utilidades/guias';
import { markdownGit } from '../../utilidades/guiasExportar';

/** Guía de Git y GitHub (D50): contenido estático empaquetado y un laboratorio para practicar. */
const LaboratorioGit = defineAsyncComponent(() => import('./LaboratorioGit.vue'));
const SimuladorGit = defineAsyncComponent(() => import('./SimuladorGit.vue'));
const t = textos.guias.git;
const copiar = useCopiar();

// Estado que sobrevive al desmontarse la guía (G2c).
const estado = estadoGuia('git', {
  modo: 'guia' as 'guia' | 'laboratorio' | 'simulador',
  consulta: '',
  grupo: null as GrupoGit | null,
});
const modo = toRef(estado, 'modo');
const consulta = toRef(estado, 'consulta');
const grupo = toRef(estado, 'grupo');
const opcionesModo = computed(() => [
  { valor: 'guia' as const, etiqueta: t.verGuia, prueba: 'git-modo-guia' },
  { valor: 'laboratorio' as const, etiqueta: t.verLaboratorio, prueba: 'git-modo-laboratorio' },
  { valor: 'simulador' as const, etiqueta: t.verSimulador, prueba: 'git-modo-simulador' },
]);
const opcionesGrupo = computed(() => [
  { valor: 'todos' as const, etiqueta: t.todos },
  ...GRUPOS_GIT.map((g) => ({ valor: g, etiqueta: t.grupos[g] })),
]);
const grupoElegido = computed({
  get: () => grupo.value ?? 'todos',
  set: (g) => (grupo.value = g === 'todos' ? null : g),
});

/** El documento lleva todos los temas, no solo los que deja ver la búsqueda. */
const componerExportacion = (): string =>
  markdownGit(idioma.value, {
    titulo: textos.guias.exportar.tituloGit,
    grupos: t.grupos,
    ejemplo: t.ejemplo,
    errores: t.errores,
    peligroso: t.peligroso,
    avisoGithub: t.avisoGithub,
  });

const temas = computed(() =>
  filtrarTemasGit(contenidoGit.temas, idioma.value, consulta.value, grupo.value),
);
</script>

<template>
  <div class="herr">
    <BotonExportarGuia v-if="modo === 'guia'" guia="git" :componer="componerExportacion" />
    <Segmentos v-model="modo" :opciones="opcionesModo" :etiqueta="t.buscar" />

    <SimuladorGit v-if="modo === 'simulador'" />
    <LaboratorioGit v-else-if="modo === 'laboratorio'" />

    <template v-else>
      <NInput v-model:value="consulta" clearable :placeholder="t.buscar" :aria-label="t.buscar">
        <template #prefix
          ><NIcon><Search /></NIcon
        ></template>
      </NInput>

      <Segmentos v-model="grupoElegido" :opciones="opcionesGrupo" :etiqueta="t.buscar" />

      <p class="herr-tenue" aria-live="polite">{{ t.resultados(temas.length) }}</p>

      <details v-for="x in temas" :key="x.id" class="item" :data-testid="`git-tema-${x.id}`">
        <summary>
          <span class="num">{{ x.nombre }}</span>
          <span class="nombre">{{ textoEn(x, idioma).texto.titulo }}</span>
          <NTag v-if="x.peligroso" size="small" type="error" :bordered="false">
            {{ t.peligroso }}
          </NTag>
          <NTag v-if="x.grupo === 'github'" size="small" :bordered="false">GitHub</NTag>
          <span class="resumen">{{ textoEn(x, idioma).texto.resumen }}</span>
        </summary>
        <div class="cuerpo wc-articulo">
          <p v-if="!textoEn(x, idioma).traducido" class="herr-tenue">{{ t.sinTraduccion }}</p>
          <p v-if="x.grupo === 'github'" class="herr-tenue">{{ t.avisoGithub }}</p>
          <p>{{ textoEn(x, idioma).texto.explicacion }}</p>
          <strong>{{ t.ejemplo }}</strong>
          <div class="bloque">
            <pre>{{ textoEn(x, idioma).texto.ejemplo }}</pre>
            <NButton
              size="tiny"
              quaternary
              class="copiar wc-boton-herramienta"
              :aria-label="t.copiarEjemplo"
              :title="t.copiarEjemplo"
              @click="copiar(textoEn(x, idioma).texto.ejemplo)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
            </NButton>
          </div>
          <strong>{{ t.errores }}</strong>
          <ul>
            <li v-for="(e, i) in textoEn(x, idioma).texto.erroresComunes" :key="i">{{ e }}</li>
          </ul>
          <NButton
            v-if="x.grupo !== 'github'"
            size="small"
            type="primary"
            ghost
            @click="modo = 'laboratorio'"
          >
            {{ t.irLaboratorio }}
          </NButton>
        </div>
      </details>

      <NEmpty v-if="temas.length === 0" :description="t.vacio">
        <template #icon><IlustracionVacia :icono="Search" pequena /></template>
      </NEmpty>
    </template>
  </div>
</template>

<style scoped>
.item {
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
  border-radius: 10px;
  padding: 0 var(--wc-esp-3);
}
.item summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: 10px 0;
  cursor: pointer;
}
.item summary:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 2px;
}
.num {
  font-family: var(--fuente-mono);
  font-weight: 700;
}
.nombre {
  font-weight: 600;
}
.resumen {
  flex-basis: 100%;
  font-size: var(--wc-tipo-secundario);
  color: var(--wc-texto-secundario);
}
.cuerpo {
  padding-bottom: var(--wc-esp-3);
  word-break: break-word;
}
.cuerpo ul {
  margin: var(--wc-esp-1) 0 10px;
  padding-left: 20px;
}
.bloque {
  position: relative;
  margin: 6px 0 10px;
}
.bloque pre {
  margin: 0;
  padding: 10px 44px 10px var(--wc-esp-3);
  overflow: auto;
  border: 1px solid var(--wc-codigo-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-codigo-fondo);
  font-family: var(--fuente-mono);
  font-size: var(--wc-tipo-codigo);
  line-height: 1.55;
}
.copiar {
  position: absolute;
  top: 6px;
  right: 6px;
}
</style>

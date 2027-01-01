<script setup lang="ts">
import { Copy, Search } from '@vicons/ionicons5';
import { NButton, NEmpty, NIcon, NInput, NTag, useMessage } from 'naive-ui';
import { computed, onBeforeUnmount, toRef } from 'vue';
import { estadoGuia } from '../../composables/estadoGuias';
import { probar, servidorEjemplo, soltarEjemplo } from '../../composables/servidorEjemplo';
import { useCopiar } from '../../composables/useHerramienta';
import { idioma, textos } from '../../i18n';
import AvisoServidorEjemplo from './AvisoServidorEjemplo.vue';
import BotonExportarGuia from './BotonExportarGuia.vue';
import { markdownHttp } from '../../utilidades/guiasExportar';
import { mensajeDeError } from '../../utilidades/errores';
import { peticionDeCodigo, peticionDeMetodo, tienePrueba } from '../../utilidades/ejemplosHttp';
import IlustracionVacia from '../IlustracionVacia.vue';
import Segmentos from '../Segmentos.vue';
import {
  contenidoHttp,
  FAMILIAS,
  filtrarCodigos,
  filtrarMetodos,
  textoEn,
  type Familia,
} from '../../utilidades/guias';

/** Guía HTTP (D42): contenido estático empaquetado, buscable por número, nombre y texto. */
const t = textos.guias.http;
const copiar = useCopiar();
const message = useMessage();

/**
 * «Probar» arranca el servidor de ejemplo (127.0.0.1) y abre el cliente HTTP con la petición
 * rellena; el cliente lo apaga al cerrarse. Si la guía se cierra sin haber pasado al cliente, se apaga aquí.
 */
async function ensayar(
  crear: (puerto: number) => ReturnType<typeof peticionDeCodigo>,
): Promise<void> {
  try {
    await probar(crear);
  } catch (e) {
    message.error(mensajeDeError(e));
  }
}
onBeforeUnmount(() => soltarEjemplo('guia'));

// Estado que sobrevive al desmontarse la guía: «Volver a la guía» la deja en el mismo paso (G2c).
const estado = estadoGuia('http', {
  modo: 'codigos' as 'codigos' | 'metodos',
  consulta: '',
  familia: null as Familia | null,
});
const modo = toRef(estado, 'modo');
const consulta = toRef(estado, 'consulta');
const familia = toRef(estado, 'familia');
const opcionesModo = computed(() => [
  { valor: 'codigos' as const, etiqueta: t.verCodigos },
  { valor: 'metodos' as const, etiqueta: t.verMetodos },
]);
const opcionesFamilia = computed(() => [
  { valor: 'todas' as const, etiqueta: t.todas },
  ...FAMILIAS.map((f) => ({ valor: f, etiqueta: f, titulo: t.familias[f] })),
]);
const familiaElegida = computed({
  get: () => familia.value ?? 'todas',
  set: (f) => (familia.value = f === 'todas' ? null : f),
});

/** El documento lleva todos los códigos y métodos, no solo los que deja ver la búsqueda. */
const componerExportacion = (): string =>
  markdownHttp(idioma.value, { ...t, titulo: textos.guias.exportar.tituloHttp });

const codigos = computed(() =>
  filtrarCodigos(contenidoHttp.codigos, idioma.value, consulta.value, familia.value),
);
const metodos = computed(() => filtrarMetodos(contenidoHttp.metodos, idioma.value, consulta.value));
const total = computed(() =>
  modo.value === 'codigos' ? codigos.value.length : metodos.value.length,
);
</script>

<template>
  <div class="herr">
    <BotonExportarGuia guia="http" :componer="componerExportacion" />
    <Segmentos v-model="modo" :opciones="opcionesModo" :etiqueta="t.buscar" />

    <AvisoServidorEjemplo />

    <NInput v-model:value="consulta" clearable :placeholder="t.buscar" :aria-label="t.buscar">
      <template #prefix
        ><NIcon><Search /></NIcon
      ></template>
    </NInput>

    <Segmentos
      v-if="modo === 'codigos'"
      v-model="familiaElegida"
      :opciones="opcionesFamilia"
      :etiqueta="t.familia"
    />

    <p class="herr-tenue" aria-live="polite">{{ t.resultados(total) }}</p>

    <template v-if="modo === 'codigos'">
      <details v-for="c in codigos" :key="c.codigo" class="item">
        <summary>
          <span class="num">{{ c.codigo }}</span>
          <span class="nombre">{{ c.nombre }}</span>
          <NTag v-if="c.estandar === false" size="small" type="warning" :bordered="false">
            {{ c.broma ? t.broma : t.noEstandar }}
          </NTag>
          <span class="resumen">{{ textoEn(c, idioma).texto.resumen }}</span>
        </summary>
        <div class="cuerpo wc-articulo">
          <p v-if="!textoEn(c, idioma).traducido" class="herr-tenue">{{ t.sinTraduccion }}</p>
          <p>{{ textoEn(c, idioma).texto.explicacion }}</p>
          <strong>{{ t.causas }}</strong>
          <ul>
            <li v-for="(x, i) in textoEn(c, idioma).texto.causasComunes" :key="i">{{ x }}</li>
          </ul>
          <strong>{{ t.solucion }}</strong>
          <ul>
            <li v-for="(x, i) in textoEn(c, idioma).texto.comoSolucionar" :key="i">{{ x }}</li>
          </ul>
          <strong>{{ t.ejemplo }}</strong>
          <div class="bloque">
            <pre>{{ textoEn(c, idioma).texto.ejemplo }}</pre>
            <NButton
              size="tiny"
              quaternary
              class="copiar wc-boton-herramienta"
              :aria-label="t.copiarEjemplo"
              :title="t.copiarEjemplo"
              @click="copiar(textoEn(c, idioma).texto.ejemplo)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
            </NButton>
          </div>
          <div v-if="true" class="probar">
            <NButton
              size="small"
              type="info"
              ghost
              :loading="servidorEjemplo.iniciando"
              :title="t.probarTitulo"
              :data-testid="`probar-codigo-${c.codigo}`"
              @click="ensayar((p) => peticionDeCodigo(c.codigo, p))"
            >
              {{ t.probar }}
            </NButton>
          </div>
        </div>
      </details>
    </template>

    <template v-else>
      <details v-for="m in metodos" :key="m.nombre" class="item">
        <summary>
          <span class="num">{{ m.nombre }}</span>
          <NTag size="small" :type="m.seguro ? 'success' : 'default'" :bordered="false">
            {{ m.seguro ? t.seguro : t.noSeguro }}
          </NTag>
          <NTag size="small" :type="m.idempotente ? 'success' : 'default'" :bordered="false">
            {{ m.idempotente ? t.idempotente : t.noIdempotente }}
          </NTag>
          <span class="resumen">{{ textoEn(m, idioma).texto.resumen }}</span>
        </summary>
        <div class="cuerpo wc-articulo">
          <p v-if="!textoEn(m, idioma).traducido" class="herr-tenue">{{ t.sinTraduccion }}</p>
          <p>{{ textoEn(m, idioma).texto.explicacion }}</p>
          <strong>{{ t.ejemplo }}</strong>
          <div class="bloque">
            <pre>{{ textoEn(m, idioma).texto.ejemplo }}</pre>
            <NButton
              size="tiny"
              quaternary
              class="copiar wc-boton-herramienta"
              :aria-label="t.copiarEjemplo"
              :title="t.copiarEjemplo"
              @click="copiar(textoEn(m, idioma).texto.ejemplo)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
            </NButton>
          </div>
          <div v-if="tienePrueba(m.nombre)" class="probar">
            <NButton
              size="small"
              type="info"
              ghost
              :loading="servidorEjemplo.iniciando"
              :title="t.probarTitulo"
              :data-testid="`probar-metodo-${m.nombre}`"
              @click="ensayar((p) => peticionDeMetodo(m.nombre, p)!)"
            >
              {{ t.probar }}
            </NButton>
          </div>
        </div>
      </details>
    </template>

    <NEmpty v-if="total === 0" :description="t.vacio">
      <template #icon><IlustracionVacia :icono="Search" pequena /></template>
    </NEmpty>
  </div>
</template>

<style scoped>
.item {
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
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
  margin-top: 6px;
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
.probar {
  margin-top: var(--wc-esp-2);
}
.copiar {
  position: absolute;
  top: 6px;
  right: 6px;
}
</style>

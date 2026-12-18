<script setup lang="ts">
import {
  ArrowBack,
  BugOutline,
  DocumentTextOutline,
  SchoolOutline,
  Search,
} from '@vicons/ionicons5';
import { NButton, NIcon, NInput, useNotification, type DropdownOption } from 'naive-ui';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../api';
import MenuDesplegable from '../componentes/MenuDesplegable.vue';
import { useAccion } from '../composables/useAccion';
import { solicitudes } from '../composables/solicitudes';
import { origenNavegacion, volverAlOrigen } from '../composables/origenNavegacion';
import { idioma, textos } from '../i18n';
import { useLobo } from '../stores/lobo';
import {
  buscarEnManual,
  capitulosManual,
  capituloPorId,
  htmlDeCapitulo,
  ID_INDICE,
  resaltar,
  type ResultadoManual,
} from '../utilidades/manual';

/**
 * Ayuda (G1): el manual de usuario dentro de la app, con búsqueda. Dos columnas: los capítulos y
 * el texto del capítulo (o los resultados de la búsqueda). El manual está en español: en los
 * demás idiomas se avisa arriba, pero el contenido no se oculta. Los enlaces nunca navegan la
 * ventana: los de otros capítulos son rutas internas y los de internet se abren en el navegador.
 */
const t = textos.ayuda;
const route = useRoute();
const router = useRouter();
const lobo = useLobo();

const notification = useNotification();
const { ejecutar, ocupado } = useAccion();

const consulta = ref('');
const campo = ref<{ focus: () => void } | null>(null);
const articulo = ref<HTMLElement | null>(null);

const capitulos = capitulosManual().filter((c) => c.id !== ID_INDICE);
const idCapitulo = computed(() =>
  typeof route.params['capitulo'] === 'string' && route.params['capitulo']
    ? route.params['capitulo']
    : ID_INDICE,
);
const existe = computed(() => capituloPorId(idCapitulo.value) !== undefined);

/** La guía para principiantes, siempre a un clic (no al final de la lista de capítulos). */
const ID_GUIA = '17-guia-para-principiantes';
const hayGuia = capituloPorId(ID_GUIA) !== undefined;
const html = computed(() => htmlDeCapitulo(idCapitulo.value));

const buscando = computed(() => consulta.value.trim().length >= 2);
const resultados = computed(() => (buscando.value ? buscarEnManual(consulta.value) : []));

/** Con otro idioma que el español, el manual sigue siendo el español: se avisa, no se oculta. */
const avisarIdioma = computed(() => idioma.value !== 'es');

const volver = computed(() => {
  const s = origenNavegacion.seccion;
  return s && origenNavegacion.nombre !== 'ayuda' ? textos.barra.volverA(textos.nav[s]) : null;
});

/**
 * Exportar a PDF o Word (P4): el capítulo que se lee o el manual completo. El índice no es de
 * lectura, así que con él a la vista solo se ofrece el manual completo.
 */
const opcionesExportar = computed<DropdownOption[]>(() => {
  const x = t.exportar;
  const sinCapitulo = idCapitulo.value === ID_INDICE || !existe.value;
  return [
    { key: 'capitulo-pdf', label: x.capituloPdf, disabled: sinCapitulo },
    { key: 'capitulo-docx', label: x.capituloWord, disabled: sinCapitulo },
    { type: 'divider', key: 'separador' },
    { key: 'completo-pdf', label: x.completoPdf },
    { key: 'completo-docx', label: x.completoWord },
  ];
});

async function exportar(clave: string): Promise<void> {
  const [alcance, formato] = clave.split('-') as ['capitulo' | 'completo', 'pdf' | 'docx'];
  const r = await ejecutar('exportar', () =>
    api().ayuda.exportar(
      alcance === 'completo' ? { tipo: 'completo' } : { tipo: 'capitulo', id: idCapitulo.value },
      formato,
    ),
  );
  if (r) notification.success({ title: t.exportar.hecho, content: r.ruta, duration: 8000 });
}

function abrirResultado(r: ResultadoManual): void {
  consulta.value = '';
  void router.push({
    name: 'ayuda',
    params: { capitulo: r.capituloId },
    ...(r.ancla ? { hash: `#${r.ancla}` } : {}),
  });
}

/** Intro abre el primer resultado; Esc limpia la búsqueda. */
function alTeclear(e: KeyboardEvent): void {
  if (e.key === 'Enter' && resultados.value[0]) abrirResultado(resultados.value[0]);
  else if (e.key === 'Escape' && consulta.value) {
    e.stopPropagation();
    consulta.value = '';
  }
}

function preguntarALobo(): void {
  lobo.borrador = consulta.value.trim();
}

/** Lleva el texto a la sección del `#ancla` de la ruta o, sin ella, al comienzo de la pantalla. */
async function irAlAncla(): Promise<void> {
  await nextTick();
  const ancla = route.hash.replace(/^#/, '');
  const destino = ancla ? articulo.value?.querySelector(`[id="${CSS.escape(ancla)}"]`) : null;
  if (destino) destino.scrollIntoView({ block: 'start' });
  else document.querySelector('.contenido .n-scrollbar-container')?.scrollTo({ top: 0 });
}
// Solo al cambiar de capítulo o de ancla (no al empezar a buscar: la búsqueda no mueve la página).
watch(
  () => [idCapitulo.value, route.hash],
  () => void irAlAncla(),
);

/** Los enlaces nunca navegan la ventana: el manual a otro capítulo, internet fuera de la app. */
function alPulsar(e: MouseEvent): void {
  const a = (e.target as HTMLElement | null)?.closest('a');
  if (!a) return;
  const href = a.getAttribute('href') ?? '';
  if (href.startsWith('#/ayuda/')) {
    e.preventDefault();
    void router.push(href.slice(1));
    return;
  }
  e.preventDefault();
  if (/^https?:\/\//i.test(href))
    void api()
      .sistema.abrirUrl(href)
      .catch(() => undefined);
  else if (href.startsWith('#') && href.length > 1)
    articulo.value
      ?.querySelector(`[id="${CSS.escape(href.slice(1))}"]`)
      ?.scrollIntoView({ block: 'start' });
}

onMounted(() => {
  campo.value?.focus();
  if (route.hash) void irAlAncla();
});
</script>

<template>
  <div class="ayuda">
    <div class="wc-cabecera-vista">
      <p class="wc-descripcion-vista">{{ t.descripcion }}</p>
      <div class="acciones-cabecera">
        <NButton v-if="volver" size="small" ghost @click="volverAlOrigen(router)">
          <template #icon
            ><NIcon><ArrowBack /></NIcon
          ></template>
          {{ volver }}
        </NButton>
        <NButton
          v-if="hayGuia && idCapitulo !== ID_GUIA"
          size="small"
          type="primary"
          ghost
          data-testid="ayuda-guia"
          @click="router.push({ name: 'ayuda', params: { capitulo: ID_GUIA } })"
        >
          <template #icon
            ><NIcon><SchoolOutline /></NIcon
          ></template>
          {{ textos.reporte.guia.boton }}
        </NButton>
        <NButton
          size="small"
          type="info"
          ghost
          data-testid="ayuda-reportar"
          @click="solicitudes.reporte = { paso: '' }"
        >
          <template #icon
            ><NIcon><BugOutline /></NIcon
          ></template>
          {{ textos.reporte.boton }}
        </NButton>
        <MenuDesplegable
          trigger="click"
          :options="opcionesExportar"
          alinear-fin
          :disabled="ocupado('exportar')"
          @select="exportar"
        >
          <NButton
            type="success"
            size="small"
            ghost
            :loading="ocupado('exportar')"
            :title="ocupado('exportar') ? t.exportar.preparando : undefined"
            data-testid="ayuda-exportar"
          >
            <template #icon
              ><NIcon><DocumentTextOutline /></NIcon
            ></template>
            {{ t.exportar.boton }}
          </NButton>
        </MenuDesplegable>
      </div>
    </div>
    <p v-if="avisarIdioma" class="aviso-idioma" role="note">{{ t.soloEspanol }}</p>

    <NInput
      ref="campo"
      v-model:value="consulta"
      size="large"
      clearable
      :placeholder="t.buscar"
      :input-props="{ 'aria-label': t.buscar, spellcheck: false, autocomplete: 'off' }"
      class="buscar"
      @keydown="alTeclear"
    >
      <template #prefix
        ><NIcon aria-hidden="true"><Search /></NIcon
      ></template>
    </NInput>

    <div class="cuerpo">
      <nav class="indice" :aria-label="t.capitulos">
        <h2>{{ t.capitulos }}</h2>
        <ul>
          <li v-for="c in capitulos" :key="c.id">
            <RouterLink
              :to="{ name: 'ayuda', params: { capitulo: c.id } }"
              class="capitulo"
              :class="{ activo: c.id === idCapitulo }"
              :aria-current="c.id === idCapitulo ? 'page' : undefined"
              >{{ c.titulo }}</RouterLink
            >
          </li>
        </ul>
      </nav>

      <section v-if="buscando" class="lectura" aria-live="polite">
        <template v-if="resultados.length">
          <p class="cuenta">{{ t.resultados(resultados.length) }}</p>
          <ul class="resultados">
            <li v-for="r in resultados" :key="r.id">
              <button type="button" class="resultado" @click="abrirResultado(r)">
                <span class="resultado-titulo">{{ r.capitulo }} › {{ r.titulo }}</span>
                <span class="resultado-texto">
                  <template v-for="(tramo, i) in resaltar(r.contexto, consulta)" :key="i">
                    <mark v-if="tramo.marca">{{ tramo.texto }}</mark>
                    <template v-else>{{ tramo.texto }}</template>
                  </template>
                </span>
              </button>
            </li>
          </ul>
        </template>
        <div v-else class="sin-resultados">
          <p>{{ t.sinResultados(consulta.trim()) }}</p>
          <NButton size="small" type="primary" @click="preguntarALobo">
            {{ t.preguntarLobo }}
          </NButton>
        </div>
      </section>
      <section v-else class="lectura">
        <p v-if="!existe" class="sin-capitulo" role="alert">{{ t.capituloNoExiste }}</p>
        <template v-else>
          <h2 v-if="idCapitulo !== ID_INDICE" class="titulo-capitulo">
            {{ capituloPorId(idCapitulo)?.titulo }}
          </h2>
          <!-- Salida de renderizarMarkdown: sin HTML crudo, enlaces filtrados y sin imágenes. -->
          <!-- eslint-disable vue/no-v-html -- markdown-it con html:false -->
          <article
            ref="articulo"
            class="manual wc-articulo"
            @click="alPulsar"
            v-html="html"
          ></article>
          <!-- eslint-enable vue/no-v-html -->
        </template>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* El texto sigue a unos 72 caracteres por línea, pero las tablas aprovechan todo el ancho. */
.manual {
  max-inline-size: none;
}
.manual > :deep(:not(table)) {
  max-inline-size: 72ch;
}
.manual :deep(table) {
  max-inline-size: 100%;
}
.acciones-cabecera {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: var(--wc-esp-2);
  flex: none;
}
.aviso-idioma {
  margin: 0 0 var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-left: 3px solid var(--acento);
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--acento-rgb), 0.08);
  font-size: var(--wc-texto-sm);
}
.buscar {
  margin-bottom: var(--wc-esp-4);
}
.cuerpo {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: var(--wc-esp-6);
  align-items: start;
}
.indice h2 {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  opacity: 0.75;
}
.indice ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.capitulo {
  display: block;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-sm);
  color: inherit;
  font-size: var(--wc-texto-sm);
  text-decoration: none;
}
.capitulo:hover {
  background: rgba(var(--acento-rgb), 0.1);
}
.capitulo.activo {
  background: rgba(var(--acento-rgb), 0.18);
  font-weight: 600;
}
.capitulo:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.lectura {
  min-width: 0;
}
.cuenta {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  opacity: 0.75;
}
.resultados {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.resultado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  width: 100%;
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: var(--wc-radio-md);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.resultado:hover {
  border-color: rgba(var(--acento-rgb), 0.6);
}
.resultado:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.resultado-titulo {
  font-weight: 600;
}
.resultado-texto {
  font-size: var(--wc-texto-sm);
  opacity: 0.85;
}
.resultado-texto mark {
  background: rgba(var(--acento-rgb), 0.28);
  color: inherit;
  border-radius: 2px;
}
.sin-resultados {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-3);
}
.sin-resultados p,
.sin-capitulo {
  margin: 0;
}
.titulo-capitulo {
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-xl);
  font-weight: 650;
}
@media (max-width: 760px) {
  .cuerpo {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

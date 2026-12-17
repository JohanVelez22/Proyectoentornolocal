<script setup lang="ts">
import { InformationCircleOutline } from '@vicons/ionicons5';
import { NButton, NCard, NCollapse, NCollapseItem, NInput } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import changelog from '../../../../../CHANGELOG.md?raw';
import { leerChangelog } from '../../shared/changelog';
import { api } from '../api';
import licencias from '../assets/licencias.json';
import logo from '../assets/logo.png';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import TituloSeccion from './TituloSeccion.vue';

/**
 * Ajustes › Acerca de (G1d): qué es y qué incluye, la versión con sus notas (de `CHANGELOG.md`),
 * créditos y licencias de terceros (generadas de las dependencias de producción con
 * `scripts/generar-licencias.mjs`) y los enlaces al manual y al repositorio público. Todo se pinta
 * como texto; los enlaces los abre el proceso principal con direcciones fijas.
 */
const t = textos.ajustes;
const a = textos.acercaDe;
const router = useRouter();
const { ejecutar } = useAccion();

const version = ref('');
const versiones = leerChangelog(changelog);
const actual = computed(() => versiones.find((v) => v.version === version.value) ?? null);
const anteriores = computed(() => versiones.filter((v) => v.version !== version.value));

const verLista = ref(false);
const filtro = ref('');
const total = licencias.length;
const coincidencias = computed(() => {
  const q = filtro.value.trim().toLowerCase();
  return q === '' ? licencias : licencias.filter((l) => `${l.n} ${l.l}`.toLowerCase().includes(q));
});

onMounted(() => {
  void ejecutar('version', async () => {
    version.value = await api().sistema.version();
  });
});

const abrirManual = (): void => void router.push({ name: 'ayuda' });
const abrirRepositorio = (): void => void ejecutar('repo', () => api().actualizador.abrirPagina());
</script>

<template>
  <section id="ajustes-acerca" class="seccion-ajustes">
    <NCard size="small" class="tarjeta">
      <template #header
        ><TituloSeccion :icono="InformationCircleOutline" :texto="t.acerca"
      /></template>
      <!-- Lo esencial a la vista (D2): marca, versión, una frase y los dos enlaces. -->
      <div class="acerca-marca">
        <img :src="logo" alt="" aria-hidden="true" width="64" height="64" class="acerca-logo" />
        <div class="acerca-cuerpo">
          <h3 class="acerca-nombre">{{ textos.app.nombre }}</h3>
          <p class="acerca-version">
            {{ t.versionPrograma }} <code>{{ version || '…' }}</code>
          </p>
          <p class="acerca-texto">{{ a.queEs }}</p>
          <div class="enlaces">
            <NButton type="primary" size="small" ghost @click="abrirManual">{{
              a.abrirManual
            }}</NButton>
            <NButton type="primary" size="small" ghost @click="abrirRepositorio">{{
              a.abrirRepositorio
            }}</NButton>
          </div>
        </div>
      </div>

      <!-- Lo demás, plegado: novedades, versiones anteriores y licencias. -->
      <NCollapse class="acerca-plegables" :default-expanded-names="[]">
        <NCollapseItem :title="actual ? a.notasTitulo(actual.version) : a.sinNotas" name="notas">
          <template v-if="actual">
            <template v-for="s in actual.secciones" :key="s.titulo">
              <h5 v-if="s.titulo" class="seccion-notas">{{ s.titulo }}</h5>
              <ul class="notas">
                <li v-for="(i, n) in s.items" :key="n">{{ i }}</li>
              </ul>
            </template>
          </template>
        </NCollapseItem>
        <NCollapseItem v-if="anteriores.length" :title="a.anteriores" name="anteriores">
          <div v-for="v in anteriores" :key="v.version" class="version-previa">
            <strong>{{ v.version }}</strong>
            <span v-if="v.fecha" class="fecha"> · {{ v.fecha }}</span>
            <ul class="notas">
              <li v-for="(i, n) in v.secciones.flatMap((s) => s.items)" :key="n">{{ i }}</li>
            </ul>
          </div>
        </NCollapseItem>
        <NCollapseItem :title="a.creditosTitulo" name="creditos">
          <p class="ayuda">{{ a.creditosTexto }} {{ a.licenciaPrograma }}</p>
          <NButton
            size="small"
            type="info"
            ghost
            class="ver-lista"
            :aria-expanded="verLista"
            @click="verLista = !verLista"
          >
            {{ verLista ? a.ocultarLicencias : a.verLicencias(total) }}
          </NButton>
          <div v-if="verLista" class="licencias">
            <NInput v-model:value="filtro" size="small" clearable :placeholder="a.buscarLicencia" />
            <ul class="lista-licencias" tabindex="0">
              <li v-for="l in coincidencias" :key="`${l.n}@${l.v}`">
                <span class="lic-nombre">{{ l.n }}</span>
                <code class="lic-version">{{ l.v }}</code>
                <span class="lic-tipo">{{ l.l }}</span>
              </li>
              <li v-if="coincidencias.length === 0" class="vacio">{{ a.sinCoincidencias }}</li>
            </ul>
          </div>
        </NCollapseItem>
      </NCollapse>
    </NCard>
  </section>
</template>

<style scoped>
.acerca-marca {
  display: flex;
  gap: var(--wc-esp-4);
  align-items: flex-start;
}
.acerca-logo {
  flex: none;
}
.acerca-cuerpo {
  flex: 1;
  min-width: 0;
}
.acerca-nombre {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
  line-height: var(--wc-interlineado-compacto);
}
.acerca-version {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.acerca-version code {
  font-family: var(--fuente-mono);
}
.acerca-texto {
  margin: 0;
  max-width: 60ch;
  line-height: var(--wc-interlineado);
  overflow-wrap: anywhere;
}
.enlaces {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-3);
}
.acerca-plegables {
  margin-top: var(--wc-esp-6);
  padding-top: var(--wc-esp-2);
  border-top: 1px solid var(--wc-borde-suave);
}
.seccion-notas {
  margin: var(--wc-esp-2) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.notas {
  margin: 0 0 var(--wc-esp-2);
  padding-inline-start: var(--wc-esp-6);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.version-previa + .version-previa {
  margin-top: var(--wc-esp-2);
}
.fecha {
  color: var(--wc-texto-secundario);
}
.ver-lista {
  margin-top: var(--wc-esp-2);
}
.licencias {
  margin-top: var(--wc-esp-2);
}
.lista-licencias {
  max-height: 15rem;
  margin: var(--wc-esp-2) 0 0;
  padding: 0;
  overflow: auto;
  list-style: none;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
}
.lista-licencias li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-1) var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
}
.lista-licencias li + li {
  border-top: 1px solid var(--wc-borde-suave);
}
.lic-nombre {
  overflow-wrap: anywhere;
}
.lic-version,
.lic-tipo {
  color: var(--wc-texto-secundario);
  white-space: nowrap;
}
.vacio {
  display: block !important;
  color: var(--wc-texto-secundario);
}
</style>

<script setup lang="ts">
import type { EstadoOhMyPosh, IdPerfilPowerShell, VistaOhMyPosh } from '@pel/core';
import { NAlert, NButton, NRadioButton, NRadioGroup, NTag } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useCronometroSegun } from '../../composables/useCronometro';
import { textos } from '../../i18n';
import ProgresoInstalacion from '../ProgresoInstalacion.vue';
import AparienciaTerminal from './AparienciaTerminal.vue';
import FuenteTerminales from './FuenteTerminales.vue';
import SelectorFuentes from './SelectorFuentes.vue';
import TemasOhMyPosh from './TemasOhMyPosh.vue';

/**
 * Oh My Posh guiado (F6): instala el programa del release oficial (huella fijada en el catálogo),
 * enseña la vista previa del bloque y lo escribe en el perfil de PowerShell con copia con fecha.
 * No ejecuta el perfil. La fuente Nerd Font solo se detecta y se explica (no se instala).
 */
const t = textos.herramientas.ohMyPosh;
const tp = textos.herramientas.promptTerminal;
/** Motivo de los botones desactivados, dicho junto a ellos y no solo lejos (F36). */
const faltaPrograma = textos.errores.codigos['herramientas.ohmyposh_no_instalado'];
const ta = textos.herramientas.archivoAjeno;
const { ejecutar, ocupado } = useAccion();
const segundosInstalar = useCronometroSegun(() => ocupado('instalar'));

/** Comando que la persona ejecuta si prefiere que el propio programa descargue la fuente. */
const COMANDO_FUENTE = 'oh-my-posh font install meslo';
const URL_NERDFONTS = 'https://www.nerdfonts.com/font-downloads';

const estado = ref<EstadoOhMyPosh | null>(null);
const perfil = ref<IdPerfilPowerShell>('ps5');
const vista = ref<VistaOhMyPosh | null>(null);
const accionVista = ref<'poner' | 'quitar'>('poner');
const resultado = ref<string | null>(null);
/** Tema oficial elegido (null: el de por omisión) y el que se mostró en la vista previa. */
const tema = ref<string | null>(null);
const temaVista = ref<string | null>(null);
/** Cambia cuando se instala o quita una Nerd Font: el panel de las terminales vuelve a leer. */
const versionFuentes = ref(0);

const perfilActual = computed(() => estado.value?.perfiles.find((p) => p.id === perfil.value));
const listo = computed(() => estado.value?.instalado === true && estado.value.integridad === 'ok');

async function cargar(): Promise<void> {
  const e = await ejecutar('estado', () => api().herramientas.ohMyPoshEstado());
  if (!e) return;
  estado.value = e;
  const preferido = e.perfiles.find((p) => p.instalado && p.id === 'pwsh7') ?? e.perfiles[1];
  if (preferido && !e.perfiles.some((p) => p.id === perfil.value && p.instalado)) {
    perfil.value = preferido.id;
  }
}

onMounted(() => void cargar());

async function instalar(): Promise<void> {
  const ok = await ejecutar('instalar', async () => {
    await api().herramientas.ohMyPoshInstalar();
    return true;
  });
  if (ok) await cargar();
}

function limpiar(): void {
  vista.value = null;
  resultado.value = null;
}

async function previsualizar(accion: 'poner' | 'quitar'): Promise<void> {
  resultado.value = null;
  // El tema solo cuenta al poner el bloque; al quitarlo no hace falta.
  const elegido = accion === 'poner' ? tema.value : null;
  const v = await ejecutar('vista', () =>
    elegido === null
      ? api().herramientas.ohMyPoshVista(perfil.value, accion)
      : api().herramientas.ohMyPoshVista(perfil.value, accion, elegido),
  );
  if (v) {
    vista.value = v;
    accionVista.value = accion;
    temaVista.value = elegido;
  }
}

async function aplicar(): Promise<void> {
  const v = vista.value;
  if (!v) return;
  const usado = temaVista.value;
  const r = await ejecutar('aplicar', () =>
    usado === null
      ? api().herramientas.ohMyPoshAplicar(perfil.value, accionVista.value, v.huella, true)
      : api().herramientas.ohMyPoshAplicar(perfil.value, accionVista.value, v.huella, true, usado),
  );
  if (!r) return;
  resultado.value = r.respaldo ? `${t.aplicado} ${t.copia(r.respaldo)}` : t.aplicado;
  vista.value = null;
  await cargar();
}

const confirmandoPolitica = ref(false);

/** Cambia la política solo en CurrentUser (RemoteSigned), tras la confirmación de la persona. */
async function corregirPolitica(): Promise<void> {
  const r = await ejecutar('politica', () => api().herramientas.ohMyPoshCorregirPolitica(true));
  if (r === undefined) return;
  confirmandoPolitica.value = false;
  resultado.value = r && !r.bloquea ? t.politicaHecha : t.politicaSigue;
  await cargar();
}

async function instalarFuente(): Promise<void> {
  const ok = await ejecutar('fuente', async () => {
    await api().herramientas.ohMyPoshInstalarFuente(true);
    return true;
  });
  if (!ok) return;
  resultado.value = t.fuenteInstalada;
  await cargar();
}

function abrirNerdFonts(): void {
  void ejecutar('nerdfonts', () => api().sistema.abrirUrl(URL_NERDFONTS));
}

function abrirTerminal(): void {
  void ejecutar('terminal', () => api().herramientas.ohMyPoshAbrirTerminal());
}

function copiarComando(): void {
  void ejecutar('copiar', () => api().sistema.copiar(COMANDO_FUENTE), {
    exito: textos.acciones.copiado,
  });
}
</script>

<template>
  <div class="herr omp">
    <p class="herr-tenue">{{ t.intro }}</p>

    <!-- Ronda usuario: orden lógico 1) fuente, 2) tema de Oh My Posh, 3) apariencia. -->
    <h3 class="omp-paso" data-paso-omp="fuente">{{ tp.pasoFuente }}</h3>
    <section class="omp-bloque">
      <div class="herr-etiqueta">{{ t.fuente }}</div>
      <NAlert v-if="estado?.fuenteNerd === 'detectada'" type="success">
        {{ t.fuenteDetectada }}
      </NAlert>
      <NAlert v-else-if="estado" type="warning">
        {{ t.fuenteNo }}
      </NAlert>
      <!-- Primero la lista (instala sin Oh My Posh); después la vía manual y, al final, usarla. -->
      <SelectorFuentes @cambio="versionFuentes++" />
      <p class="herr-tenue">{{ t.fuenteGuia }}</p>
      <div class="herr-fila">
        <NButton
          type="success"
          ghost
          :disabled="!listo || estado?.fuenteNerd === 'detectada'"
          :loading="ocupado('fuente')"
          data-testid="omp-fuente-instalar"
          @click="instalarFuente"
        >
          {{ ocupado('fuente') ? t.fuenteInstalando : t.fuenteInstalar }}
        </NButton>
        <small v-if="estado && !listo" class="herr-tenue">{{ faltaPrograma }}</small>
        <NButton ghost data-testid="omp-nerdfonts" @click="abrirNerdFonts">
          {{ t.fuenteSitio }}
        </NButton>
        <NButton type="primary" ghost data-testid="omp-terminal" @click="abrirTerminal">
          {{ t.abrirTerminal }}
        </NButton>
      </div>
      <p class="herr-tenue">{{ t.fuenteAviso }}</p>
      <div class="herr-fila">
        <code class="omp-comando">{{ COMANDO_FUENTE }}</code>
        <NButton size="small" @click="copiarComando">{{ textos.acciones.copiar }}</NButton>
      </div>
      <FuenteTerminales :version="versionFuentes" />
    </section>

    <h3 class="omp-paso" data-paso-omp="tema">{{ tp.pasoTema }}</h3>

    <section class="omp-bloque">
      <div class="herr-etiqueta">{{ t.programa }}</div>
      <div class="herr-fila">
        <NTag v-if="estado?.instalado && estado.integridad === 'ok'" type="success" size="small">
          {{ t.instalado(estado.version ?? estado.versionOficial) }}
        </NTag>
        <NTag v-else-if="estado?.integridad === 'alterado'" type="error" size="small">
          {{ t.alterado }}
        </NTag>
        <NTag v-else size="small">{{ t.noInstalado }}</NTag>
        <NButton
          v-if="estado && !listo"
          type="success"
          ghost
          :loading="ocupado('instalar')"
          data-testid="omp-instalar"
          @click="instalar"
        >
          {{ ocupado('instalar') ? t.instalando : t.instalar }}
        </NButton>
      </div>
      <ProgresoInstalacion
        v-if="ocupado('instalar')"
        servicio="ohmyposh"
        fase="descargando"
        :segundos="segundosInstalar"
        data-testid="omp-progreso"
      />
    </section>

    <NAlert
      v-if="estado?.integridad === 'alterado'"
      type="error"
      :show-icon="true"
      data-testid="omp-alterado"
    >
      {{ t.alterado }}
    </NAlert>

    <TemasOhMyPosh v-model="tema" :listo="listo" :en-uso="perfilActual?.tema ?? null" />

    <!-- §10.2: la política va ANTES del perfil (es lo primero que hay que hacer) y en una
         sub-tarjeta, para que no se lea como una franja con los botones del perfil. -->
    <section
      v-if="estado?.politica?.bloquea"
      class="omp-bloque omp-paso-tarjeta wc-tarjeta-tema wc-tarjeta--anidada"
      data-testid="omp-politica"
    >
      <div class="herr-etiqueta">{{ t.politica }}</div>
      <NAlert type="warning">
        {{ t.politicaBloquea(estado.politica.efectiva) }}
      </NAlert>
      <p v-if="estado.politica.porDirectiva" class="herr-tenue">{{ t.politicaDirectiva }}</p>
      <template v-else-if="!confirmandoPolitica">
        <div class="herr-fila">
          <NButton
            type="primary"
            ghost
            data-testid="omp-politica-abrir"
            @click="confirmandoPolitica = true"
          >
            {{ t.politicaCorregir }}
          </NButton>
        </div>
      </template>
      <template v-else>
        <p class="herr-tenue" data-testid="omp-politica-explica">{{ t.politicaExplica }}</p>
        <NAlert v-if="estado?.politica?.rebaja" type="warning" data-testid="omp-politica-rebaja">
          {{ t.politicaRebaja }}
        </NAlert>
        <div class="herr-fila">
          <NButton
            type="primary"
            :loading="ocupado('politica')"
            data-testid="omp-politica-confirmar"
            @click="corregirPolitica"
          >
            {{ t.politicaSi }}
          </NButton>
          <NButton ghost @click="confirmandoPolitica = false">{{
            textos.acciones.cancelar
          }}</NButton>
        </div>
      </template>
    </section>

    <section class="omp-bloque">
      <div class="herr-etiqueta">{{ t.perfil }}</div>
      <NRadioGroup v-model:value="perfil" @update:value="limpiar">
        <NRadioButton
          v-for="p in estado?.perfiles ?? []"
          :key="p.id"
          :value="p.id"
          :disabled="!p.instalado"
        >
          {{ p.nombre }}<template v-if="!p.instalado"> ({{ t.perfilNoInstalado }})</template>
        </NRadioButton>
      </NRadioGroup>
      <p v-if="perfilActual?.ruta" class="herr-tenue omp-ruta" data-testid="omp-ruta">
        {{ perfilActual.ruta }}
      </p>
      <p v-if="perfilActual?.hayBloque" class="herr-tenue">{{ t.hayBloque }}</p>
      <div class="herr-fila">
        <NButton
          type="primary"
          :disabled="!listo || !perfilActual?.instalado"
          :loading="ocupado('vista')"
          data-testid="omp-previsualizar"
          @click="previsualizar('poner')"
        >
          {{ t.vistaPrevia }}
        </NButton>
        <small v-if="estado && !listo" class="herr-tenue">{{ faltaPrograma }}</small>
        <NButton
          v-if="perfilActual?.hayBloque"
          type="error"
          ghost
          :loading="ocupado('vista')"
          data-testid="omp-quitar"
          @click="previsualizar('quitar')"
        >
          {{ t.quitar }}
        </NButton>
      </div>
    </section>

    <section
      v-if="vista"
      class="omp-bloque omp-paso-tarjeta wc-tarjeta-tema wc-tarjeta--anidada"
      data-testid="omp-vista"
    >
      <div class="herr-etiqueta">{{ t.vistaPrevia }}</div>
      <p v-if="!vista.cambia" class="herr-tenue">{{ t.sinCambios }}</p>
      <pre v-else class="omp-pre" tabindex="0">{{ vista.despues }}</pre>
      <div class="herr-fila">
        <NButton
          :type="accionVista === 'quitar' ? 'error' : 'primary'"
          :disabled="!vista.cambia"
          :loading="ocupado('aplicar')"
          data-testid="omp-aplicar"
          @click="aplicar"
        >
          {{ accionVista === 'quitar' ? t.quitar : t.poner }}
        </NButton>
        <NButton ghost @click="limpiar">{{ textos.acciones.cancelar }}</NButton>
      </div>
    </section>

    <div v-if="resultado" class="omp-bloque">
      <p class="herr-ok" role="status" data-testid="omp-resultado">
        {{ resultado }}
      </p>
      <div class="herr-fila">
        <NButton type="primary" ghost data-testid="omp-terminal-nueva" @click="abrirTerminal">
          {{ ta.abrirNueva }}
        </NButton>
      </div>
    </div>

    <h3 class="omp-paso" data-paso-omp="apariencia">{{ tp.pasoApariencia }}</h3>
    <AparienciaTerminal />

    <p class="herr-tenue">{{ t.nota }}</p>
  </div>
</template>

<style scoped>
.omp-paso {
  margin: var(--wc-esp-4) 0 0;
  padding-top: var(--wc-esp-3);
  border-top: 1px solid rgba(128, 128, 128, 0.25);
  font-size: var(--wc-texto-md);
}
.omp {
  max-width: 720px;
}
/*
 * Ritmo vertical (§10.2): dentro de un bloque, aviso o texto ↔ su fila de acciones a 12 px; entre
 * bloques con acciones, 24 px. La política y la vista previa son pasos aparte, en sub-tarjeta.
 */
.omp-bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-grupo);
}
.omp-bloque + .omp-bloque {
  margin-top: calc(var(--wc-ritmo-bloque) - var(--wc-ritmo-grupo));
}
.omp-paso-tarjeta {
  padding: var(--wc-esp-4);
}
.omp-bloque > .herr-etiqueta {
  margin-bottom: calc(var(--wc-ritmo-linea) - var(--wc-ritmo-grupo));
}
.omp-ruta {
  word-break: break-all;
}
.omp-pre {
  margin: 0;
  max-height: 260px;
  overflow: auto;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--borde, rgba(128, 128, 128, 0.3));
  border-radius: var(--wc-radio-md);
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  word-break: break-all;
}
.omp-comando {
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: var(--wc-texto-xs);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: rgba(128, 128, 128, 0.15);
}
</style>

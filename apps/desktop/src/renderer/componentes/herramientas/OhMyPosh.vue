<script setup lang="ts">
import type { EstadoOhMyPosh, IdPerfilPowerShell, VistaOhMyPosh } from '@pel/core';
import { NAlert, NButton, NRadioButton, NRadioGroup, NTag, NIcon } from 'naive-ui';
import { CloseOutline } from '@vicons/ionicons5';
import { computed, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useCronometroSegun } from '../../composables/useCronometro';
import { textos } from '../../i18n';
import type { PasoAsistente } from '../../utilidades/asistentePasos';
import { type PASOS_OMP, estadosOmp, pasosOmp } from '../../utilidades/pasosAsistentes';
import { enWindows } from '../../utilidades/grabadora';
import ProgresoInstalacion from '../ProgresoInstalacion.vue';
import AsistentePasos from '../comun/AsistentePasos.vue';
import BloqueComando from '../comun/BloqueComando.vue';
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
const tg = textos.p3.ohMyPosh;
/** Motivo de los botones desactivados, dicho junto a ellos y no solo lejos (F36). */
const faltaPrograma = textos.errores.codigos['herramientas.ohmyposh_no_instalado'];
const ta = textos.herramientas.archivoAjeno;
const { ejecutar, leerDatos, ocupado } = useAccion();
const segundosInstalar = useCronometroSegun(() => ocupado('instalar'));

/** Comando que la persona ejecuta si prefiere que el propio programa descargue la fuente. */
const COMANDO_FUENTE = 'oh-my-posh font install meslo';
const URL_NERDFONTS = 'https://www.nerdfonts.com/font-downloads';

const windows = enWindows();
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
  const e = await leerDatos('estado', () => api().herramientas.ohMyPoshEstado());
  if (!e) return;
  estado.value = e;
  // En Windows, PowerShell 7 si está; en Linux y macOS el núcleo pone de última la más habitual.
  const preferido =
    e.perfiles.find((p) => p.instalado && p.id === 'pwsh7') ??
    [...e.perfiles].reverse().find((p) => p.instalado) ??
    e.perfiles.at(-1);
  if (preferido && !e.perfiles.some((p) => p.id === perfil.value && p.instalado)) {
    perfil.value = preferido.id;
  }
}

onMounted(() => void cargar());

/**
 * Pasos de la guía (P3). El estado de cada uno sale de lo que el núcleo acaba de comprobar
 * (`estadosOmp`): política de ejecución, programa, fuentes instaladas y bloque del perfil.
 */
const pasosGuia = computed<PasoAsistente[]>(() => {
  const e = estado.value;
  const est = estadosOmp(e, { instalando: ocupado('instalar'), aplicando: ocupado('aplicar') });
  const conBloque = e?.perfiles.find((x) => x.instalado && x.hayBloque);
  const resumen: Record<(typeof PASOS_OMP)[number], string> = {
    politica: tg.politica.hecho,
    programa: e ? t.instalado(e.version ?? e.versionOficial) : '',
    fuente: t.fuenteDetectada,
    perfil: conBloque?.tema ? tg.perfil.hecho(conBloque.tema) : t.hayBloque,
    resultado: tg.resultado.hecho,
  };
  const accion: Record<(typeof PASOS_OMP)[number], string> = {
    politica: t.politicaCorregir,
    programa: t.instalar,
    fuente: t.fuenteInstalar,
    perfil: t.vistaPrevia,
    resultado: ta.abrirNueva,
  };
  return pasosOmp(windows).map((id) => ({
    id,
    titulo: tg[id].titulo,
    explicacion: tg[id].explicacion,
    estado: est[id],
    resumen: resumen[id],
    accion: accion[id],
    ...(id === 'politica' ? { queHacer: t.politicaDirectiva } : {}),
    ...(id === 'programa' ? { queHacer: t.alterado } : {}),
    // No se pudo leer la política: el paso no bloquea (no se afirma lo que no se sabe).
    ...(id === 'politica' && e !== null && e.politica === null ? { opcional: true } : {}),
  }));
});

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
</script>

<template>
  <div class="herr omp">
    <p class="herr-tenue">{{ t.intro }}</p>

    <!-- P3: los pasos salen del estado que da el núcleo; al volver se recalculan. -->
    <AsistentePasos
      :pasos="pasosGuia"
      :titulo="tg.titulo"
      :comprobando="ocupado('estado')"
      :ocupado="ocupado('instalar') || ocupado('aplicar') || ocupado('fuente')"
      testid="omp-asistente"
      @comprobar="cargar"
      @reintentar="cargar"
    >
      <!-- 1. Política de ejecución: lo primero, o el perfil no se carga (§10.2). -->
      <template #politica>
        <p v-if="estado && estado.politica === null" class="herr-tenue" role="note">
          {{ tg.politica.desconocido }}
        </p>
        <section v-if="estado?.politica?.bloquea" class="omp-bloque" data-testid="omp-politica">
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
            <NAlert
              v-if="estado?.politica?.rebaja"
              type="warning"
              data-testid="omp-politica-rebaja"
            >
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
      </template>

      <!-- 2. El programa (release oficial, huella fijada en el catálogo). -->
      <template #programa>
        <section class="omp-bloque">
          <div class="herr-etiqueta">{{ t.programa }}</div>
          <div class="herr-fila">
            <NTag
              v-if="estado?.instalado && estado.integridad === 'ok'"
              type="success"
              size="small"
            >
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
      </template>

      <!-- 3. Fuente Nerd Font. -->
      <template #fuente>
        <div class="omp-bloque" data-paso-omp="fuente">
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
            <NButton type="info" ghost data-testid="omp-nerdfonts" @click="abrirNerdFonts">
              {{ t.fuenteSitio }}
            </NButton>
            <NButton type="primary" ghost data-testid="omp-terminal" @click="abrirTerminal">
              {{ t.abrirTerminal }}
            </NButton>
          </div>
          <p class="herr-tenue">{{ t.fuenteAviso }}</p>
          <BloqueComando :comandos="COMANDO_FUENTE" :shell="windows ? 'powershell' : 'bash'" />
          <FuenteTerminales :version="versionFuentes" />
        </div>
      </template>

      <!-- 4. Tema y perfil: vista previa del cambio exacto antes de escribirlo. -->
      <template #perfil>
        <div class="omp-bloque" data-paso-omp="tema">
          <TemasOhMyPosh v-model="tema" :listo="listo" :en-uso="perfilActual?.tema ?? null" />
        </div>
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
              <template #icon
                ><NIcon><CloseOutline /></NIcon
              ></template>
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
              <template v-if="accionVista === 'quitar'" #icon
                ><NIcon><CloseOutline /></NIcon
              ></template>
              {{ accionVista === 'quitar' ? t.quitar : t.poner }}
            </NButton>
            <NButton ghost @click="limpiar">{{ textos.acciones.cancelar }}</NButton>
          </div>
        </section>
      </template>

      <!-- 5. Ver el resultado y ajustar la apariencia. -->
      <template #resultado>
        <div class="herr-fila" data-paso-omp="apariencia">
          <NButton type="primary" data-testid="omp-ver-resultado" @click="abrirTerminal">
            {{ ta.abrirNueva }}
          </NButton>
        </div>
        <AparienciaTerminal v-if="windows" />
      </template>
    </AsistentePasos>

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

    <p class="herr-tenue">{{ t.nota }}</p>
  </div>
</template>

<style scoped>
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
  border: 1px solid var(--wc-codigo-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-codigo-fondo);
  font-family: var(--fuente-mono);
  font-size: var(--wc-tipo-codigo);
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>

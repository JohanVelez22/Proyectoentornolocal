<script setup lang="ts">
import type { EstadoOhMyPosh, IdPerfilPowerShell, VistaOhMyPosh } from '@pel/core';
import { NAlert, NButton, NRadioButton, NRadioGroup, NTag } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';

/**
 * Oh My Posh guiado (F6): instala el programa del release oficial (huella fijada en el catálogo),
 * enseña la vista previa del bloque y lo escribe en el perfil de PowerShell con copia con fecha.
 * No ejecuta el perfil. La fuente Nerd Font solo se detecta y se explica (no se instala).
 */
const t = textos.herramientas.ohMyPosh;
const { ejecutar, ocupado } = useAccion();

/** Comando que la persona ejecuta si prefiere que el propio programa descargue la fuente. */
const COMANDO_FUENTE = 'oh-my-posh font install meslo';

const estado = ref<EstadoOhMyPosh | null>(null);
const perfil = ref<IdPerfilPowerShell>('ps5');
const vista = ref<VistaOhMyPosh | null>(null);
const accionVista = ref<'poner' | 'quitar'>('poner');
const resultado = ref<string | null>(null);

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
  const v = await ejecutar('vista', () => api().herramientas.ohMyPoshVista(perfil.value, accion));
  if (v) {
    vista.value = v;
    accionVista.value = accion;
  }
}

async function aplicar(): Promise<void> {
  const v = vista.value;
  if (!v) return;
  const r = await ejecutar('aplicar', () =>
    api().herramientas.ohMyPoshAplicar(perfil.value, accionVista.value, v.huella, true),
  );
  if (!r) return;
  resultado.value = r.respaldo ? `${t.aplicado} ${t.copia(r.respaldo)}` : t.aplicado;
  vista.value = null;
  await cargar();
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
          type="primary"
          :loading="ocupado('instalar')"
          data-testid="omp-instalar"
          @click="instalar"
        >
          {{ ocupado('instalar') ? t.instalando : t.instalar }}
        </NButton>
      </div>
    </section>

    <NAlert
      v-if="estado?.integridad === 'alterado'"
      type="error"
      :show-icon="true"
      data-testid="omp-alterado"
    >
      {{ t.alterado }}
    </NAlert>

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
        <NButton
          v-if="perfilActual?.hayBloque"
          secondary
          :loading="ocupado('vista')"
          data-testid="omp-quitar"
          @click="previsualizar('quitar')"
        >
          {{ t.quitar }}
        </NButton>
      </div>
    </section>

    <section v-if="vista" class="omp-bloque" data-testid="omp-vista">
      <div class="herr-etiqueta">{{ t.vistaPrevia }}</div>
      <p v-if="!vista.cambia" class="herr-tenue">{{ t.sinCambios }}</p>
      <pre v-else class="omp-pre" tabindex="0">{{ vista.despues }}</pre>
      <div class="herr-fila">
        <NButton
          type="primary"
          :disabled="!vista.cambia"
          :loading="ocupado('aplicar')"
          data-testid="omp-aplicar"
          @click="aplicar"
        >
          {{ accionVista === 'quitar' ? t.quitar : t.poner }}
        </NButton>
        <NButton @click="limpiar">{{ textos.acciones.cancelar }}</NButton>
      </div>
    </section>

    <p v-if="resultado" class="herr-ok" role="status" data-testid="omp-resultado">
      {{ resultado }}
    </p>

    <section class="omp-bloque">
      <div class="herr-etiqueta">{{ t.fuente }}</div>
      <NAlert
        v-if="estado?.fuenteNerd === 'detectada'"
        type="success"
        :show-icon="false"
        :bordered="false"
      >
        {{ t.fuenteDetectada }}
      </NAlert>
      <NAlert v-else-if="estado" type="warning" :show-icon="false" :bordered="false">
        {{ t.fuenteNo }}
      </NAlert>
      <p class="herr-tenue">{{ t.fuenteGuia }}</p>
      <div class="herr-fila">
        <code class="omp-comando">{{ COMANDO_FUENTE }}</code>
        <NButton size="small" @click="copiarComando">{{ textos.acciones.copiar }}</NButton>
      </div>
    </section>

    <p class="herr-tenue">{{ t.nota }}</p>
  </div>
</template>

<style scoped>
.omp {
  max-width: 720px;
}
.omp-bloque {
  display: flex;
  flex-direction: column;
  gap: 8px;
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

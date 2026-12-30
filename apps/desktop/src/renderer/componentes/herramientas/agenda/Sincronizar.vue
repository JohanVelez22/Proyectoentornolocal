<script setup lang="ts">
import { LIMITES_AGENDA } from '@pel/core';
import { NButton, NInput, NIcon } from 'naive-ui';
import { CloseOutline } from '@vicons/ionicons5';
import { computed, ref } from 'vue';
import type { ResultadoImportacion } from '../../../../shared/api';
import { api } from '../../../api';
import { mensajeDeError, useAccion } from '../../../composables/useAccion';
import { localeIntl, textos } from '../../../i18n';
import { rellenar } from '../../../utilidades/equipo';
import { GOOGLE_IMPORTAR_URL } from '../../../utilidades/googleCalendar';
import { rutaConFoco } from '../../../utilidades/foco';
import { router } from '../../../router';
import { useAgenda } from '../../../stores/agenda';
import BotonPedirAyuda from '../../comun/BotonPedirAyuda.vue';
import BotonAbrirCarpeta from '../../BotonAbrirCarpeta.vue';

const t = textos.agenda.sincronizar;
const agenda = useAgenda();
const { ejecutar, ocupado } = useAccion();

const google = computed(() => agenda.estado?.google ?? null);
const sinEventos = computed(() => agenda.estado?.eventos.length === 0);
const direccion = ref('');
const resumen = ref<string | null>(null);
/** Archivo que acaba de exportarse, para «Abrir carpeta» junto al aviso. */
const rutaExportada = ref('');
const confirmandoQuitar = ref(false);

const fecha = (ms: number): string =>
  new Intl.DateTimeFormat(localeIntl.value, { dateStyle: 'medium', timeStyle: 'short' }).format(ms);

async function exportar(): Promise<void> {
  resumen.value = null;
  rutaExportada.value = '';
  const r = await ejecutar('ics-exportar', () => api().agenda.exportarIcs());
  if (!r?.guardado) return;
  resumen.value = t.exportado;
  rutaExportada.value = r.ruta;
}

/** Ajustes › Servidor MCP, donde se conecta el asistente. */
const irAMcp = (): void => void router.push(rutaConFoco('ajustes', 'mcp'));

/** WolfCore → Google: guarda el .ics y abre la página de importación de Google. */
async function enviarAGoogle(): Promise<void> {
  resumen.value = null;
  rutaExportada.value = '';
  const r = await ejecutar('google-enviar', () => api().agenda.exportarIcs());
  if (!r?.guardado) return;
  resumen.value = t.exportado;
  rutaExportada.value = r.ruta;
  await ejecutar('google-enviar', () => api().sistema.abrirUrl(GOOGLE_IMPORTAR_URL));
}

/** Google → WolfCore: los eventos leídos de Google pasan a ser propios (con aviso). */
const copiado = ref<string | null>(null);
async function copiarGoogle(): Promise<void> {
  copiado.value = null;
  const r = await ejecutar('google-copiar', () => api().agenda.googleCopiar());
  if (!r) return;
  copiado.value =
    rellenar(t.copiadoResumen, { importados: r.importados, duplicados: r.duplicados }) +
    (r.truncado ? ` ${t.importadoCortado}` : '');
}

async function importar(): Promise<void> {
  resumen.value = null;
  const r: ResultadoImportacion | null | undefined = await ejecutar('ics-importar', () =>
    api().agenda.importarIcs(),
  );
  if (!r) return;
  resumen.value =
    rellenar(t.importadoResumen, {
      importados: r.importados,
      duplicados: r.duplicados,
      omitidos: r.omitidos,
    }) + (r.truncado ? ` ${t.importadoCortado}` : '');
}

async function conectar(): Promise<void> {
  const texto = direccion.value.trim();
  if (!texto) return;
  const r = await ejecutar('google-conectar', () => api().agenda.googleConfigurar(texto));
  // La dirección sale del campo apenas se envía: no queda en la pantalla.
  if (r) direccion.value = '';
}

const actualizar = (): Promise<unknown> =>
  ejecutar('google-actualizar', () => api().agenda.googleRefrescar());

async function quitar(): Promise<void> {
  await ejecutar('google-quitar', () => api().agenda.googleQuitar());
  confirmandoQuitar.value = false;
}

const mensajeError = computed(() => {
  const e = google.value?.error;
  if (!e) return null;
  return mensajeDeError({
    codigo: e,
    datos: { maximo: Math.round(LIMITES_AGENDA.googleBytes / 1024 / 1024) },
  });
});
</script>

<template>
  <div class="herr">
    <div class="wc-rejilla-tarjetas wc-rejilla-tarjetas--ancha">
      <section class="wc-tarjeta-tema wc-tarjeta-tema--fija tarjeta">
        <strong class="nombre">{{ t.enviarTitulo }}</strong>
        <p class="herr-tenue">{{ t.enviarTexto }}</p>
        <p v-if="sinEventos" class="herr-tenue" data-agenda-vacia>
          {{ textos.r27.google.agendaVacia }}
        </p>
        <div class="herr-fila acciones">
          <NButton
            type="primary"
            ghost
            :disabled="sinEventos"
            :loading="ocupado('google-enviar')"
            data-enviar-google
            @click="enviarAGoogle"
            >{{ t.enviarBoton }}</NButton
          >
        </div>
      </section>

      <section class="wc-tarjeta-tema wc-tarjeta-tema--fija tarjeta">
        <strong class="nombre">{{ t.googleTitulo }}</strong>
        <p class="herr-tenue">{{ t.googleTexto }}</p>
        <template v-if="google && !google.configurado">
          <p class="herr-tenue">{{ t.googleSecreto }}</p>
          <p v-if="!google.cifradoDisponible" class="herr-error">{{ t.sinCifrado }}</p>
          <div>
            <div class="herr-etiqueta">{{ t.googleCampo }}</div>
            <NInput
              v-model:value="direccion"
              type="password"
              show-password-on="click"
              :placeholder="t.googleMarcador"
              autocomplete="off"
              maxlength="2048"
              @keydown.enter="conectar"
            />
          </div>
          <div class="herr-fila acciones">
            <NButton
              type="primary"
              :disabled="!direccion.trim() || !google.cifradoDisponible"
              :loading="ocupado('google-conectar')"
              @click="conectar"
              >{{ t.conectar }}</NButton
            >
          </div>
        </template>
        <template v-else-if="google">
          <p v-if="!mensajeError" class="herr-ok">{{ t.conectado }}</p>
          <p class="herr-tenue mono">
            {{
              google.final
                ? rellenar(t.direccionOculta, { final: google.final })
                : t.direccionOcultaSinFinal
            }}
          </p>
          <p class="herr-tenue">
            {{ rellenar(t.eventosCargados, { n: google.cantidad }) }}
            <template v-if="google.cortado">{{ t.importadoCortado }}</template>
          </p>
          <p class="herr-tenue">{{ t.copiarAyuda }}</p>
          <p v-if="copiado" class="herr-ok" role="status">{{ copiado }}</p>
          <p class="herr-tenue">
            {{
              google.ultimaActualizacion
                ? rellenar(t.ultima, { fecha: fecha(google.ultimaActualizacion) })
                : t.nunca
            }}
            {{ t.cadaMinutos }}
          </p>
          <p v-if="mensajeError" class="herr-error" role="alert">{{ mensajeError }}</p>
          <!-- Reintentar es el botón «Actualizar» de la fila de abajo. -->
          <div v-if="mensajeError">
            <BotonPedirAyuda
              :error="mensajeError"
              :herramienta="textos.herramientas.lista.agenda.nombre"
              size="small"
            />
          </div>
          <div class="herr-fila acciones">
            <template v-if="!confirmandoQuitar">
              <NButton
                type="success"
                ghost
                :disabled="google.cantidad === 0"
                :loading="ocupado('google-copiar')"
                data-copiar-google
                @click="copiarGoogle"
                >{{ t.copiar }}</NButton
              >
              <NButton
                type="info"
                ghost
                :loading="ocupado('google-actualizar')"
                @click="actualizar"
                >{{ t.actualizar }}</NButton
              >
              <NButton ghost type="error" @click="confirmandoQuitar = true"
                ><template #icon
                  ><NIcon><CloseOutline /></NIcon></template
                >{{ t.quitar }}</NButton
              >
            </template>
            <template v-else>
              <span class="herr-tenue">{{ t.confirmarQuitar }}</span>
              <NButton ghost type="error" :loading="ocupado('google-quitar')" @click="quitar"
                ><template #icon
                  ><NIcon><CloseOutline /></NIcon></template
                >{{ t.quitarSi }}</NButton
              >
              <NButton ghost @click="confirmandoQuitar = false">{{ t.quitarNo }}</NButton>
            </template>
          </div>
        </template>
      </section>
      <section class="wc-tarjeta-tema wc-tarjeta-tema--fija tarjeta">
        <strong class="nombre">{{ t.icsTitulo }}</strong>
        <p class="herr-tenue">{{ t.icsTexto }}</p>
        <div class="herr-fila acciones">
          <NButton
            type="success"
            ghost
            :disabled="sinEventos"
            :loading="ocupado('ics-exportar')"
            @click="exportar"
            >{{ t.exportar }}</NButton
          >
          <NButton type="info" ghost :loading="ocupado('ics-importar')" @click="importar">{{
            t.importar
          }}</NButton>
        </div>
        <p v-if="resumen" class="herr-ok" role="status">
          {{ resumen }}<BotonAbrirCarpeta v-if="rutaExportada" :ruta="rutaExportada" />
        </p>
      </section>

      <section class="wc-tarjeta-tema wc-tarjeta-tema--fija tarjeta" data-tarjeta-mcp>
        <strong class="nombre">{{ t.mcpTitulo }}</strong>
        <p class="herr-tenue">{{ t.mcpTexto }}</p>
        <div class="herr-fila acciones">
          <NButton type="primary" ghost data-ir-mcp @click="irAMcp">{{
            textos.mcp.titulo
          }}</NButton>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  height: 100%;
}
.tarjeta p {
  margin: 0;
}
.nombre {
  font-size: var(--wc-texto-md);
}
.acciones {
  margin-top: auto;
}
.mono {
  font-family: var(--fuente-mono);
}
</style>

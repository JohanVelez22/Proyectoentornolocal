<script setup lang="ts">
/**
 * Gestor de programas de inicio (HKCU): enumera lo que arranca con Windows en la cuenta del usuario
 * y permite deshabilitarlo o volver a habilitarlo, de forma REVERSIBLE y versionada. Deshabilitar
 * NO desinstala ni borra: solo marca StartupApproved, igual que el Administrador de tareas; nunca
 * toca los comandos de Run ni los accesos directos. «Deshacer» restaura el binario previo exacto.
 * No pide administrador (solo la cuenta del usuario). Las entradas de seguridad son solo-lectura y
 * los controladores OEM se muestran con un aviso. En el entorno aislado es de solo lectura.
 */
import {
  HelpCircleOutline,
  LockClosedOutline,
  PlayOutline,
  RefreshOutline,
  ReloadOutline,
  WarningOutline,
} from '@vicons/ionicons5';
import { NButton, NEmpty, NIcon, NModal, NSpace, NSpin, NSwitch, NTag, useMessage } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import IlustracionVacia from '../IlustracionVacia.vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import type { EntradaInicio, ResultadoInicio, UbicacionInicio } from '@pel/core';

const t = textos.r29.inicio;
const acc = textos.acciones;
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const entradas = ref<EntradaInicio[]>([]);
const cargada = ref(false);
const guiaAbierta = ref(false);
const deshacerAbierto = ref(false);
const deshacerLista = ref<string[]>([]);

/** Etiqueta legible de cada ubicación. */
const UBICACION: Record<UbicacionInicio, string> = {
  'hkcu-run': t.ubicRun,
  'hkcu-run32': t.ubicRun32,
  'hkcu-carpeta': t.ubicCarpeta,
};

const vacia = computed(() => cargada.value && entradas.value.length === 0);

async function cargar(): Promise<void> {
  await ejecutar('inicio-listar', async () => {
    entradas.value = await api().inicio.listar();
    cargada.value = true;
  });
}

onMounted(() => void cargar());

/** Muestra el resultado: éxito con nota de omitidos, o el motivo del fallo. */
function avisar(r: ResultadoInicio, okMsg: string): void {
  if (!r.ok) {
    if (r.motivo === 'aislado') return void message.warning(t.aislado);
    // «denegado» = el usuario canceló el diálogo NATIVO de confirmación: no se escribió nada, sin aviso.
    if (r.motivo === 'denegado') return;
    return void message.error(r.detalle ?? t.error);
  }
  message.success(okMsg);
  if (r.omitidos.length > 0 || r.ignorados.length > 0) message.warning(t.omitidosNota);
}

/**
 * Cambia el interruptor de una entrada. La confirmación (y el aviso de controlador OEM) la muestra
 * el proceso principal en un diálogo NATIVO antes de escribir; aquí solo se manda la orden.
 */
function alternar(e: EntradaInicio, habilitar: boolean): void {
  if (e.critico) return void message.warning(t.avisoSeguridad);
  aplicar([e.id], habilitar ? 'habilitar' : 'deshabilitar');
}

function aplicar(ids: string[], accion: 'habilitar' | 'deshabilitar'): void {
  void ejecutar('inicio-aplicar', async () => {
    const r = await api().inicio.aplicar(ids, accion);
    avisar(r, t.hechoOk);
    await cargar();
  });
}

async function pedirDeshacer(): Promise<void> {
  await ejecutar('inicio-deshacer', async () => {
    const ids = await api().inicio.pendiente();
    if (ids.length === 0) return void message.info(t.deshacerNada);
    deshacerLista.value = ids;
    deshacerAbierto.value = true;
  });
}

/** Nombre legible de un ID guardado (`ubicacion|nombre`): se queda con el nombre. */
function nombreDe(id: string): string {
  const viva = entradas.value.find((e) => e.id === id);
  if (viva) return viva.nombre;
  const corte = id.indexOf('|');
  return corte >= 0 ? id.slice(corte + 1) : id;
}

async function confirmarDeshacer(): Promise<void> {
  deshacerAbierto.value = false;
  await ejecutar('inicio-deshacer', async () => {
    const r = await api().inicio.deshacer();
    avisar(r, t.deshechoOk);
    await cargar();
  });
}
</script>

<template>
  <section class="inicio wc-tarjeta-tema wc-tarjeta-tema--fija" data-testid="inicio-windows">
    <header class="cabecera">
      <div class="titulo">
        <NIcon :component="PlayOutline" :size="20" />
        <h3>{{ t.titulo }}</h3>
      </div>
      <NSpace :size="8" align="center">
        <!-- Volver a leer la lista no cambia nada: botón de solo icono NEUTRO (wc-boton-herramienta).
             No lleva color: su vecina (la guía) ya lleva el azul de «consultar/ver». -->
        <NButton
          size="small"
          ghost
          class="wc-boton-herramienta"
          :aria-label="t.recargar"
          :title="t.recargar"
          :loading="ocupado('inicio-listar')"
          data-testid="inicio-recargar"
          @click="cargar"
        >
          <template #icon><NIcon :component="ReloadOutline" /></template>
        </NButton>
        <NButton
          size="small"
          type="info"
          ghost
          data-testid="inicio-guia"
          @click="guiaAbierta = true"
        >
          <template #icon><NIcon :component="HelpCircleOutline" /></template>
          {{ t.guiaTitulo }}
        </NButton>
      </NSpace>
    </header>

    <p class="intro">{{ t.intro }}</p>

    <div v-if="!cargada" class="centro"><NSpin :description="t.cargando" /></div>

    <NEmpty v-else-if="vacia" :description="t.vacio" class="centro">
      <template #icon><IlustracionVacia :icono="PlayOutline" pequena /></template>
    </NEmpty>

    <ul v-else class="lista">
      <li v-for="e in entradas" :key="e.id" class="entrada" :data-testid="`inicio-item-${e.id}`">
        <div class="entrada-cuerpo">
          <div class="entrada-cabecera">
            <strong>{{ e.nombre }}</strong>
            <NTag size="small" round :bordered="false">{{ UBICACION[e.ubicacion] }}</NTag>
            <NTag v-if="e.critico" size="small" type="success" round>
              <template #icon><NIcon :component="LockClosedOutline" /></template>
              {{ t.etiquetaSeguridad }}
            </NTag>
            <NTag v-else-if="e.aviso === 'oem'" size="small" type="warning" round>
              <template #icon><NIcon :component="WarningOutline" /></template>
              {{ t.etiquetaControlador }}
            </NTag>
            <NTag v-if="e.necesitaAdmin" size="small" type="warning" round>{{
              t.necesitaAdmin
            }}</NTag>
          </div>
          <p v-if="e.comando" class="entrada-comando" :title="e.comando">{{ e.comando }}</p>
          <p v-if="e.critico" class="entrada-aviso">{{ t.avisoSeguridad }}</p>
          <p v-else-if="e.aviso === 'oem'" class="entrada-aviso">{{ t.avisoOem }}</p>
        </div>
        <div class="entrada-estado">
          <span class="estado-texto">{{
            e.habilitado ? t.estadoHabilitado : t.estadoDeshabilitado
          }}</span>
          <NSwitch
            :value="e.habilitado"
            :disabled="e.critico || ocupado('inicio-aplicar')"
            :data-testid="`inicio-sw-${e.id}`"
            @update:value="(v: boolean) => alternar(e, v)"
          />
        </div>
      </li>
    </ul>

    <footer v-if="cargada && !vacia" class="pie">
      <NButton
        type="warning"
        ghost
        :loading="ocupado('inicio-deshacer')"
        data-testid="inicio-deshacer"
        @click="pedirDeshacer"
      >
        <template #icon><NIcon :component="RefreshOutline" /></template>
        {{ t.deshacer }}
      </NButton>
    </footer>

    <!-- Guía integrada -->
    <NModal
      :show="guiaAbierta"
      preset="card"
      :title="t.guiaTitulo"
      :style="{ width: '600px', maxWidth: '92vw' }"
      @update:show="(v: boolean) => (guiaAbierta = v)"
    >
      <ol class="guia">
        <li>{{ t.guia1 }}</li>
        <li>{{ t.guia2 }}</li>
        <li>{{ t.guia3 }}</li>
        <li>{{ t.guia4 }}</li>
        <li class="guia-seguridad">
          <NIcon :component="LockClosedOutline" :size="14" />
          {{ t.guia5 }}
        </li>
      </ol>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="guiaAbierta = false">{{ acc.cerrar }}</NButton>
        </NSpace>
      </template>
    </NModal>

    <!-- Deshacer: lista lo que se restaurará ANTES de confirmar. -->
    <NModal
      :show="deshacerAbierto"
      preset="card"
      :title="t.deshacerTitulo"
      :style="{ width: '520px', maxWidth: '92vw' }"
      data-testid="inicio-deshacer-modal"
      @update:show="(v: boolean) => (deshacerAbierto = v)"
    >
      <p>{{ t.deshacerMensaje }}</p>
      <ul class="lista-deshacer">
        <li v-for="id in deshacerLista" :key="id">{{ nombreDe(id) }}</li>
      </ul>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="deshacerAbierto = false">{{ acc.cancelar }}</NButton>
          <NButton type="primary" data-testid="inicio-deshacer-ok" @click="confirmarDeshacer">
            <template #icon><NIcon :component="RefreshOutline" /></template>
            {{ t.deshacer }}
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </section>
</template>

<style scoped>
.inicio {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.titulo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.titulo h3 {
  margin: 0;
}
.intro {
  margin: 0;
  color: var(--wc-texto-secundario);
}
.centro {
  display: flex;
  justify-content: center;
  padding: var(--wc-esp-4) 0;
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.entrada {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.entrada-cuerpo {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.entrada-cabecera {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-1);
}
.entrada-cabecera strong {
  overflow-wrap: anywhere;
}
.entrada-comando {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: 0.85em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 48ch;
}
.entrada-aviso {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: 0.85em;
}
.entrada-estado {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  flex-shrink: 0;
}
.estado-texto {
  color: var(--wc-texto-secundario);
  font-size: 0.85em;
}
.pie {
  display: flex;
  justify-content: flex-end;
}
.guia {
  margin: 0;
  padding-left: 1.2em;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.guia-seguridad {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.lista-deshacer {
  margin: var(--wc-esp-2) 0 0;
  padding-left: 1.2em;
}
</style>

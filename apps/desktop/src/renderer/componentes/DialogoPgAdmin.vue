<script setup lang="ts">
import { OpenOutline, CopyOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NModal, useDialog, useMessage } from 'naive-ui';
import { onBeforeUnmount, ref, watch } from 'vue';
import type { ObjetivoSqlIpc } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import ProgresoInstalacion from './ProgresoInstalacion.vue';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';

/**
 * pgAdmin (1.0.1). Tres usos:
 *  - `reparar` (Windows): pgAdmin viaja dentro de PostgreSQL; si le falta alguna
 *    pieza, se repone solo su carpeta y se comprueba que quedó lista. Reusa el progreso de instalación normal.
 *  - `contenedor` (Linux/macOS con Docker o Podman, sin el pgAdmin del sistema): se abre pgAdmin en
 *    un contenedor local (solo 127.0.0.1). La contraseña va por `--env-file`, nunca por la línea de
 *    órdenes; aquí se le muestra al dueño para que entre, con un botón para detenerlo.
 *  - `hint` (Linux/macOS sin nada): se remite a pgadmin.org y al Explorador de datos.
 * Abrir pgAdmin del sistema cuando está listo NO usa este diálogo (lo lanza el botón).
 */
const props = defineProps<{
  motor: ObjetivoSqlIpc;
  modo: 'reparar' | 'contenedor' | 'hint';
  version: string | null;
}>();
const mostrar = defineModel<boolean>('show', { required: true });
const emit = defineEmits<{ reparado: [] }>();

const t = textos.r24.pgadmin;
const SITIO = 'https://www.pgadmin.org/';
const message = useMessage();
const dialog = useDialog();
const { ejecutar, ocupado } = useAccion();

const segundos = ref(0);
let reloj: ReturnType<typeof setInterval> | null = null;
function pararReloj(): void {
  if (reloj) {
    clearInterval(reloj);
    reloj = null;
  }
}

const aviso = (): string => t.repararAviso.replace('{version}', props.version ?? '');

async function reinstalar(): Promise<void> {
  if (!props.version) return;
  segundos.value = 0;
  reloj = setInterval(() => (segundos.value += 1), 1000);
  const ok = await ejecutar('reparar', async () => {
    await api().bd.pgAdminReparar('postgresql');
    return true;
  });
  pararReloj();
  if (ok) {
    message.success(t.reparadoOk);
    emit('reparado');
    mostrar.value = false;
  }
}

// ---- Modo contenedor (Linux/macOS) ----
const motorContenedor = ref<string | null>(null);
const cred = ref<{ url: string; correo: string; clave: string } | null>(null);
// Se perdió la clave pero el volumen sigue: no se puede abrir con una clave nueva, hay que
// restablecer (QA 1.0.1). La interfaz muestra «Restablecer pgAdmin» en vez de «Abrir».
const clavePerdida = ref(false);

function introContenedor(): string {
  return t.contIntro.replace('{motor}', motorContenedor.value ?? 'Docker/Podman');
}

async function cargarContenedor(): Promise<void> {
  const e = await api()
    .bd.pgAdminContenedorEstado()
    .catch(() => null);
  motorContenedor.value = e?.motor ?? null;
  clavePerdida.value = e?.clavePerdida ?? false;
}

async function abrirContenedor(): Promise<void> {
  const r = await ejecutar('pgadmin-cont', () => api().bd.pgAdminContenedorAbrir());
  if (r) cred.value = r;
}

function restablecerContenedor(): void {
  dialog.warning({
    title: t.contResetTitulo,
    content: t.contResetAviso,
    positiveText: t.contRestablecer,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: t.cancelar,
    onPositiveClick: async () => {
      const r = await ejecutar('pgadmin-cont', () => api().bd.pgAdminContenedorRestablecer());
      if (r) {
        cred.value = r;
        clavePerdida.value = false;
      }
    },
  });
}

async function detenerContenedor(): Promise<void> {
  const ok = await ejecutar('pgadmin-detener', async () => {
    await api().bd.pgAdminContenedorDetener();
    return true;
  });
  if (ok) {
    cred.value = null;
    message.success(t.contDetenido);
  }
}

async function copiar(texto: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(texto);
    message.success(t.copiado);
  } catch {
    // El texto sigue visible y seleccionable si el portapapeles no está disponible.
  }
}

watch(mostrar, (v) => {
  if (v) {
    segundos.value = 0;
    cred.value = null;
    if (props.modo === 'contenedor') void cargarContenedor();
  } else {
    pararReloj();
  }
});
onBeforeUnmount(pararReloj);
</script>

<template>
  <NModal
    v-model:show="mostrar"
    preset="card"
    :title="
      modo === 'reparar' ? t.repararTitulo : modo === 'contenedor' ? t.contTitulo : t.hintTitulo
    "
    size="small"
    :bordered="false"
    :style="{ width: '520px', maxWidth: 'calc(100vw - 32px)' }"
    data-testid="pgadmin-dialogo"
  >
    <template v-if="modo === 'reparar'">
      <p class="texto">{{ aviso() }}</p>
      <ProgresoInstalacion
        v-if="ocupado('reparar')"
        servicio="postgresql"
        :segundos="segundos"
        class="progreso"
      />
      <div class="pie">
        <NButton
          type="warning"
          :loading="ocupado('reparar')"
          :disabled="!version"
          data-testid="pgadmin-reinstalar"
          @click="reinstalar"
        >
          {{ t.reparar }}
        </NButton>
        <NButton ghost @click="mostrar = false">
          {{ ocupado('reparar') ? t.cerrar : t.cancelar }}
        </NButton>
      </div>
    </template>

    <template v-else-if="modo === 'contenedor'">
      <template v-if="!cred && clavePerdida">
        <p class="texto">{{ t.contResetAviso }}</p>
        <div class="pie">
          <NButton
            type="warning"
            :loading="ocupado('pgadmin-cont')"
            data-testid="pgadmin-cont-restablecer"
            @click="restablecerContenedor"
          >
            {{ t.contRestablecer }}
          </NButton>
          <NButton ghost @click="mostrar = false">{{ t.cerrar }}</NButton>
        </div>
      </template>
      <template v-else-if="!cred">
        <p class="texto">{{ introContenedor() }}</p>
        <div class="pie">
          <NButton
            type="primary"
            :loading="ocupado('pgadmin-cont')"
            data-testid="pgadmin-cont-abrir"
            @click="abrirContenedor"
          >
            {{ t.contAbrir }}
          </NButton>
          <NButton ghost @click="mostrar = false">{{ t.cerrar }}</NButton>
        </div>
      </template>
      <template v-else>
        <p class="texto">{{ t.contListo }}</p>
        <div class="campo">
          <span class="etq">{{ t.contCorreo }}</span>
          <NInput :value="cred.correo" readonly size="small" />
          <NButton
            class="wc-boton-herramienta"
            quaternary
            size="small"
            :title="t.copiar"
            @click="copiar(cred.correo)"
          >
            <template #icon
              ><NIcon><CopyOutline /></NIcon
            ></template>
          </NButton>
        </div>
        <div class="campo">
          <span class="etq">{{ t.contClave }}</span>
          <NInput
            :value="cred.clave"
            type="password"
            show-password-on="click"
            readonly
            size="small"
          />
          <NButton
            class="wc-boton-herramienta"
            quaternary
            size="small"
            :title="t.copiar"
            @click="copiar(cred.clave)"
          >
            <template #icon
              ><NIcon><CopyOutline /></NIcon
            ></template>
          </NButton>
        </div>
        <div class="pie">
          <NButton type="primary" ghost @click="api().sistema.abrirUrl(cred.url)">
            <template #icon
              ><NIcon><OpenOutline /></NIcon
            ></template>
            {{ t.contAbrirNavegador }}
          </NButton>
          <NButton
            type="error"
            ghost
            :loading="ocupado('pgadmin-detener')"
            data-testid="pgadmin-cont-detener"
            @click="detenerContenedor"
          >
            {{ t.contDetener }}
          </NButton>
          <NButton ghost @click="mostrar = false">{{ t.cerrar }}</NButton>
        </div>
      </template>
    </template>

    <template v-else>
      <p class="texto">{{ t.hintTexto }}</p>
      <div class="pie">
        <NButton type="primary" ghost @click="api().sistema.abrirUrl(SITIO)">
          <template #icon
            ><NIcon><OpenOutline /></NIcon
          ></template>
          {{ t.irSitio }}
        </NButton>
        <NButton ghost @click="mostrar = false">{{ t.cerrar }}</NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.texto {
  margin: 0 0 var(--wc-esp-4);
  font-size: 13px;
  line-height: 1.5;
}
.progreso {
  margin-bottom: var(--wc-esp-4);
}
.campo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-2);
}
.etq {
  min-width: 90px;
  font-size: 12px;
  opacity: 0.8;
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-4);
}
</style>

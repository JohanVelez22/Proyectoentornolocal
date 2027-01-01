<script setup lang="ts">
import { CheckmarkCircle, Copy, Key, LogoGithub, CloseOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NInputGroup, NSpin, useDialog, useMessage } from 'naive-ui';
import { ACUERDOS_WINGET_GH, PERMISOS_GH } from '@pel/core';
import { computed, h, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { EstadoDispositivo } from '../../shared/api';
import { api } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { formatearFecha, textos } from '../i18n';
import { useProyectos } from '../stores/proyectos';
import { enWindows } from '../utilidades/grabadora';
import AvisoAcuerdosWinget from './AvisoAcuerdosWinget.vue';
import InstalarConWinget from './InstalarConWinget.vue';

/**
 * Conexión con GitHub (P5): inicio de sesión por dispositivo sin terminal (el código de un solo
 * uso se muestra en grande y «Copiar código y abrir GitHub» abre la dirección FIJA
 * github.com/login/device), «Cerrar sesión» y, como alternativa, un token cifrado. El token de
 * gh nunca llega a la ventana: solo el código y el usuario.
 */
const emit = defineEmits<{ cambio: [] }>();

const tg = textos.proyectos.github;
const tc = textos.github.conexion;
const proyectos = useProyectos();
const message = useMessage();
const dialog = useDialog();
const { ejecutar, ocupado } = useAccion();

const conectando = ref(false);
const mostrarToken = ref(false);
/** Solo vive en este campo hasta enviarlo: nunca va al store ni se vuelve a mostrar. */
const token = ref('');
const dispositivo = ref<EstadoDispositivo>({ estado: 'inactivo' });

async function cargarConexion(): Promise<void> {
  conectando.value = true;
  try {
    await ejecutar('conexion', () => proyectos.cargarConexion());
  } finally {
    conectando.value = false;
  }
}

let baja: (() => void) | null = null;
onMounted(() => {
  void cargarConexion();
  void api()
    .github.estadoSesion()
    .then((e) => (dispositivo.value = e))
    .catch(() => undefined);
  baja = api().on('github:sesion', (e) => {
    dispositivo.value = e;
    if (e.estado === 'conectado') {
      message.success(tc.conectado(e.usuario ?? ''));
      void cargarConexion().then(() => emit('cambio'));
    } else if (e.estado === 'cancelado') {
      message.info(tc.cancelado);
    } else if (e.estado === 'error') {
      message.error(mensajeDeError({ codigo: e.codigoError, mensaje: textos.errores.desconocido }));
    }
  });
});
onBeforeUnmount(() => {
  baja?.();
  token.value = '';
});

const sinGh = computed(() => proyectos.disponibilidad !== null && !proyectos.disponibilidad.gh);
const conectado = computed(() => proyectos.conexion !== 'ninguna');
const comprobando = computed(() => conectando.value && proyectos.disponibilidad === null);
const enCurso = computed(
  () => dispositivo.value.estado === 'iniciando' || dispositivo.value.estado === 'esperando',
);
const codigo = computed(() =>
  dispositivo.value.estado === 'esperando' ? dispositivo.value.codigo : null,
);
const vence = computed(() =>
  dispositivo.value.estado === 'esperando'
    ? // «2:56 p. m.» no se parte en dos líneas.
      formatearFecha(dispositivo.value.vence, { timeStyle: 'short' }).replace(/\s/g, '\u00a0')
    : '',
);
const permisos = PERMISOS_GH.join(', ');

watch(conectado, (v) => {
  if (v) mostrarToken.value = false;
});

function pedirInstalarGh(): void {
  dialog.warning({
    title: tg.instalarGh,
    content: () => h(AvisoAcuerdosWinget, { acuerdos: ACUERDOS_WINGET_GH }),
    positiveText: tg.instalarGh,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => {
      void instalarGh();
    },
  });
}

async function instalarGh(): Promise<void> {
  const ok = await ejecutar('instalarGh', async () => {
    await api().github.instalarGh();
    return true;
  });
  if (ok) {
    message.success(tg.ghInstalado);
    await cargarConexion();
  }
}

async function iniciarSesion(): Promise<void> {
  await ejecutar('sesion', () => api().github.iniciarSesion());
}

async function cancelar(): Promise<void> {
  await ejecutar('cancelar', () => api().github.cancelarSesion());
}

/** Copia el código y abre la dirección fija de GitHub (la elige el proceso principal). */
async function copiarYAbrir(): Promise<void> {
  const c = codigo.value;
  if (!c) return;
  try {
    await api().sistema.copiar(c);
    message.success(tc.codigoCopiado);
  } catch (e) {
    message.error(mensajeDeError(e));
  }
  await ejecutar('abrir', () => api().github.abrirDispositivo());
}

function pedirCerrarSesion(): void {
  dialog.warning({
    title: tc.cerrarTitulo,
    content: tc.cerrarTexto,
    positiveText: tc.cerrarSesion,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => {
      void cerrarSesion();
    },
  });
}

async function cerrarSesion(): Promise<void> {
  const ok = await ejecutar('cerrar', async () => {
    await api().github.cerrarSesion();
    return true;
  });
  if (ok) {
    message.success(tc.sesionCerrada);
    dispositivo.value = { estado: 'inactivo' };
    await cargarConexion();
    emit('cambio');
  }
}

async function guardarToken(): Promise<void> {
  const valor = token.value.trim();
  token.value = '';
  if (!valor) return;
  const ok = await ejecutar('token', async () => {
    await api().github.guardarToken(valor);
    return true;
  });
  if (ok) {
    mostrarToken.value = false;
    message.success(tg.tokenGuardado);
    await cargarConexion();
    emit('cambio');
  }
}

async function quitarToken(): Promise<void> {
  const ok = await ejecutar('quitarToken', async () => {
    await api().github.borrarToken();
    return true;
  });
  if (ok) {
    message.success(tg.tokenQuitado);
    await cargarConexion();
    emit('cambio');
  }
}
</script>

<template>
  <div class="conexion-github">
    <div class="conexion" :class="proyectos.conexion">
      <NIcon :size="20" aria-hidden="true">
        <CheckmarkCircle v-if="conectado" />
        <LogoGithub v-else />
      </NIcon>
      <div class="conexion-texto" role="status">
        <strong v-if="comprobando">{{ tg.comprobando }}</strong>
        <strong v-else-if="proyectos.conexion === 'gh'">
          {{
            proyectos.disponibilidad?.usuario
              ? tc.conectadoComo(proyectos.disponibilidad.usuario)
              : tg.estadoGh()
          }}
        </strong>
        <strong v-else-if="proyectos.conexion === 'token'">{{ tg.estadoToken }}</strong>
        <template v-else>
          <strong>{{ tg.estadoNinguna }}</strong>
          <span>{{ tg.ayudaNinguna }}</span>
        </template>
      </div>
      <div class="conexion-botones">
        <template v-if="!conectado && !comprobando && !enCurso">
          <InstalarConWinget
            v-if="sinGh && !enWindows()"
            app="gh"
            :etiqueta="tg.instalarGh"
            @instalado="cargarConexion"
          />
          <NButton
            v-else-if="sinGh"
            ghost
            size="small"
            type="success"
            :loading="ocupado('instalarGh')"
            data-testid="instalar-gh"
            @click="pedirInstalarGh"
          >
            {{ ocupado('instalarGh') ? tg.instalandoGh : tg.instalarGh }}
          </NButton>
          <NButton
            v-else-if="proyectos.disponibilidad?.gh"
            size="small"
            type="primary"
            :loading="ocupado('sesion')"
            data-testid="iniciar-sesion-gh"
            @click="iniciarSesion"
          >
            {{ tc.iniciarSesion }}
          </NButton>
          <NButton type="info" size="small" ghost @click="mostrarToken = !mostrarToken">
            <template #icon
              ><NIcon><Key /></NIcon
            ></template>
            {{ tg.usarToken }}
          </NButton>
        </template>
        <NButton
          v-if="proyectos.conexion === 'gh'"
          type="warning"
          size="small"
          ghost
          :loading="ocupado('cerrar')"
          data-testid="cerrar-sesion-gh"
          @click="pedirCerrarSesion"
        >
          {{ tc.cerrarSesion }}
        </NButton>
        <NButton
          v-if="proyectos.conexion === 'token'"
          type="error"
          size="small"
          ghost
          :loading="ocupado('quitarToken')"
          @click="quitarToken"
        >
          <template #icon
            ><NIcon><CloseOutline /></NIcon
          ></template>
          {{ tg.quitarToken }}
        </NButton>
        <NButton
          v-if="!enCurso"
          size="small"
          type="info"
          ghost
          :loading="conectando"
          @click="cargarConexion"
        >
          {{ tg.comprobar }}
        </NButton>
      </div>
    </div>

    <!-- Inicio de sesión por dispositivo: el código en grande, sin terminal. -->
    <section v-if="enCurso" class="dispositivo" aria-live="polite" data-testid="dispositivo-gh">
      <template v-if="codigo">
        <h4>{{ tc.codigoTitulo }}</h4>
        <output class="codigo" data-testid="codigo-gh" :aria-label="tc.codigoTitulo">{{
          codigo
        }}</output>
        <div class="fila">
          <NButton type="primary" :loading="ocupado('abrir')" @click="copiarYAbrir">
            <template #icon
              ><NIcon><Copy /></NIcon
            ></template>
            {{ tc.copiarYAbrir }}
          </NButton>
          <NButton ghost :loading="ocupado('cancelar')" @click="cancelar">
            {{ textos.acciones.cancelar }}
          </NButton>
        </div>
        <p class="nota">{{ tc.codigoAyuda }}</p>
        <p class="nota espera"><NSpin :size="12" /> {{ tc.esperando }} {{ tc.vence(vence) }}</p>
      </template>
      <div v-else class="fila">
        <NSpin :size="16" />
        <span>{{ tc.preparando }}</span>
        <NButton size="small" ghost :loading="ocupado('cancelar')" @click="cancelar">
          {{ textos.acciones.cancelar }}
        </NButton>
      </div>
      <p class="nota">{{ tc.permisos(permisos) }}</p>
    </section>

    <form v-if="mostrarToken && !conectado" class="token" @submit.prevent="guardarToken">
      <label class="campo">
        <span>{{ tg.token }}</span>
        <NInputGroup>
          <NInput
            v-model:value="token"
            type="password"
            size="small"
            :placeholder="tg.tokenPlaceholder"
            :input-props="{ autocomplete: 'off', spellcheck: false }"
          />
          <NButton
            size="small"
            type="primary"
            attr-type="submit"
            :disabled="!token.trim()"
            :loading="ocupado('token')"
          >
            {{ tg.guardarToken }}
          </NButton>
        </NInputGroup>
      </label>
      <p class="nota">{{ tg.tokenAyuda }}</p>
    </form>
    <p v-else-if="!conectado && !enCurso && proyectos.disponibilidad?.gh" class="nota">
      {{ tc.alternativaToken }}
    </p>
  </div>
</template>

<style scoped>
.conexion-github {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.conexion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid var(--wc-borde);
  background: rgba(var(--wc-tinte-rgb), 0.045);
}
.conexion.gh,
.conexion.token {
  border-color: rgba(22, 163, 74, 0.4);
}
.conexion.gh .n-icon,
.conexion.token .n-icon {
  color: var(--texto-ok);
}
.conexion-texto {
  /* Con los tres botones al lado el texto quedaba en una columna de 130 px: pasan debajo. */
  flex: 1 1 260px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: 13px;
}
.conexion-texto span {
  font-size: 12px;
  opacity: 0.75;
}
.conexion-botones {
  display: flex;
  flex-wrap: wrap;
  flex: 0 1 auto;
  margin-inline-start: auto;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
.dispositivo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid rgba(var(--acento-rgb), 0.45);
  text-align: center;
}
.dispositivo h4 {
  margin: 0;
  font-size: var(--wc-texto-md);
}
.codigo {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-2xl);
  font-weight: 700;
  letter-spacing: 0.18em;
  padding: var(--wc-esp-1) var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
  user-select: all;
}
.fila {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--wc-esp-2);
}
.nota {
  margin: 0;
  font-size: 12px;
  opacity: 0.78;
  max-width: 60ch;
}
.espera {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: 12px;
}
.campo > span {
  opacity: 0.76;
}
</style>

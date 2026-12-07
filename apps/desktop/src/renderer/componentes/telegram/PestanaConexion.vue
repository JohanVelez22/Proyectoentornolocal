<script setup lang="ts">
import { PaperPlaneOutline } from '@vicons/ionicons5';
import {
  NButton,
  NCheckbox,
  NInput,
  NSkeleton,
  NSwitch,
  useDialog,
  useNotification,
} from 'naive-ui';
import { computed, h, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { TipoAviso } from '@pel/core';
import { api } from '../../api';
import { mensajeDeError } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { useTelegram } from '../../stores/telegram';
import { rellenarIdentidad } from '../../utilidades/telegramTexto';
import EstadoPunto from '../EstadoPunto.vue';
import TituloSeccion from '../TituloSeccion.vue';

/**
 * Telegram › Conexión (G3t, P9a): configuración guiada del bot. El token se pega una vez; la
 * ventana nunca lo recibe de vuelta (solo ••••1234). Todo lo que cambia el vínculo pide su
 * diálogo de confirmación.
 */
const t = textos.ajustes.telegram;
const ta = textos.ajustes.avisos;
const tc = textos.telegramPantalla.conexionPin;
const router = useRouter();
const irA = (pestana: 'comandos' | 'seguridad') =>
  void router.push({ name: 'telegram', params: { pestana } });
const notification = useNotification();
const dialog = useDialog();
const telegram = useTelegram();

const token = ref('');
const cambiando = ref(false);
const ocupado = ref(false);
const probado = ref<string | null>(null);

/** Telegram: números, dos puntos y 30 a 60 caracteres del alfabeto de los tokens. */
const FORMATO_TOKEN = /^\d{5,15}:[A-Za-z0-9_-]{30,60}$/;
const tokenLimpio = computed(() => token.value.trim());
const formatoMal = computed(
  () => tokenLimpio.value !== '' && !FORMATO_TOKEN.test(tokenLimpio.value),
);
const e = computed(() => telegram.estado);
const sinToken = computed(() => !e.value?.token.configurada || cambiando.value);

const estadoPunto = computed<'encendido' | 'apagado' | 'error'>(() => {
  const x = telegram.indicador;
  return x === 'conectado' ? 'encendido' : x === 'error' ? 'error' : 'apagado';
});
const textoEstado = computed(() => {
  switch (telegram.indicador) {
    case 'conectado':
      return t.estadoConectado;
    case 'error':
      return t.estadoError;
    case 'desconectado':
      return t.estadoDesconectado;
    default:
      return t.estadoSinConfigurar;
  }
});
/** El texto del interruptor sigue al interruptor y a la conexión real del servicio. */
const textoActivo = computed(() => {
  if (!e.value?.activo) return t.activoAyuda;
  return telegram.indicador === 'conectado' ? t.activoAyudaConectado : t.activoAyudaSinConexion;
});
/** El error de conexión, en el idioma de la persona (nunca el texto crudo). */
const textoError = computed(() => {
  const c = e.value?.codigoError;
  if (!c || telegram.indicador !== 'error') return null;
  return mensajeDeError({ message: c, codigo: c });
});

/** Los tipos de aviso que el núcleo conoce (las claves de sus preferencias). */
const tiposAviso = computed(() => Object.keys(e.value?.avisos ?? {}) as TipoAviso[]);
const usuarioBot = computed(() => e.value?.bot?.usuario ?? null);
const final = computed(() => e.value?.token.final ?? '');

function fallo(x: unknown): void {
  notification.error({ title: t.errorGuardar, content: mensajeDeError(x), duration: 7000 });
}

onMounted(async () => {
  telegram.iniciar();
  try {
    await telegram.cargar();
  } catch (x) {
    fallo(x);
  }
});

async function envolver(accion: () => Promise<void>): Promise<void> {
  if (ocupado.value) return;
  ocupado.value = true;
  try {
    await accion();
  } catch (x) {
    fallo(x);
  } finally {
    ocupado.value = false;
    void telegram.cargar().catch(() => undefined);
  }
}

const guardarToken = () =>
  envolver(async () => {
    if (formatoMal.value || tokenLimpio.value === '') return;
    const bot = await api().telegram.guardarToken(tokenLimpio.value);
    token.value = '';
    cambiando.value = false;
    probado.value = bot.usuario;
  });

const probar = () =>
  envolver(async () => {
    const bot = await api().telegram.probar();
    probado.value = bot.usuario ?? bot.nombre;
  });

function quitarToken(): void {
  dialog.warning({
    title: t.quitarTitulo,
    content: t.quitarTexto,
    positiveText: t.quitarConfirmar,
    negativeText: t.cancelar,
    onPositiveClick: () =>
      envolver(async () => {
        const chat = e.value?.chat;
        if (chat) await api().telegram.desvincular(true);
        await api().telegram.borrarToken();
        probado.value = null;
      }),
  });
}

const activar = (v: boolean) => envolver(() => api().telegram.activar(v));

function aprobar(p: { id: number; nombre: string; usuario: string | null }): void {
  dialog.warning({
    title: t.aprobarTitulo,
    // Primero lo que no se puede falsear (@usuario e id); el nombre, que pone quien escribe, va
    // después y solo dentro del texto.
    content: () =>
      h('div', [
        h(
          'p',
          { style: 'margin: 0 0 8px; font-weight: 600; overflow-wrap: anywhere' },
          `${p.usuario ? `@${p.usuario}` : t.sinUsuario} · id ${p.id}`,
        ),
        h(
          'p',
          { style: 'margin: 0; overflow-wrap: anywhere' },
          rellenarIdentidad(t.aprobarTexto, {
            nombre: p.nombre || String(p.id),
            usuario: p.usuario ? `@${p.usuario}` : t.sinUsuario,
            id: String(p.id),
          }),
        ),
      ]),
    positiveText: t.aprobarConfirmar,
    negativeText: t.cancelar,
    onPositiveClick: () => envolver(() => api().telegram.aprobarChat(p.id, true)),
  });
}

const descartar = (id: number) => envolver(() => api().telegram.rechazarPendiente(id));

function desvincular(): void {
  dialog.warning({
    title: t.desvincularTitulo,
    content: t.desvincularTexto,
    positiveText: t.desvincularConfirmar,
    negativeText: t.cancelar,
    onPositiveClick: () => envolver(() => api().telegram.desvincular(true)),
  });
}

const marcarAviso = (tipo: TipoAviso, v: boolean) =>
  envolver(() => api().telegram.configurar({ avisos: { [tipo]: v } }));

const quien = (c: { nombre: string; usuario: string | null; id: number }): string =>
  rellenarIdentidad(t.vinculado, {
    nombre: c.nombre || String(c.id),
    usuario: c.usuario ? `@${c.usuario}` : t.sinUsuario,
    id: String(c.id),
  });
</script>

<template>
  <section class="wc-tarjeta-tema tarjeta" data-foco="telegram">
    <header class="cabeza">
      <h2 class="titulo"><TituloSeccion :icono="PaperPlaneOutline" :texto="t.titulo" /></h2>
      <EstadoPunto :estado="estadoPunto" :etiqueta="textoEstado" />
    </header>
    <p class="ayuda-tarjeta">{{ t.descripcion }}</p>
    <NSkeleton v-if="!e" text :repeat="4" />
    <template v-else>
      <p v-if="textoError" class="error" role="alert">{{ textoError }}</p>

      <!-- Sin token (o cambiándolo): pasos guiados y campo enmascarado. -->
      <div v-if="sinToken" class="bloque">
        <p class="subtitulo">{{ t.pasosTitulo }}</p>
        <ol class="pasos">
          <li>{{ t.paso1.replace(/^\d+\.\s*/, '') }}</li>
          <li>{{ t.paso2.replace(/^\d+\.\s*/, '') }}</li>
          <li>{{ t.paso3.replace(/^\d+\.\s*/, '') }}</li>
          <li>{{ t.paso4.replace(/^\d+\.\s*/, '') }}</li>
        </ol>
        <label class="campo">
          <span class="nombre">{{ t.tokenEtiqueta }}</span>
          <NInput
            v-model:value="token"
            type="password"
            show-password-on="click"
            :placeholder="t.tokenPlaceholder"
            :status="formatoMal ? 'error' : undefined"
            :aria-label="t.tokenEtiqueta"
            autocomplete="off"
            spellcheck="false"
            @keyup.enter="guardarToken"
          />
        </label>
        <small v-if="formatoMal" class="ayuda error">{{ t.tokenFormato }}</small>
        <div class="acciones">
          <NButton
            type="success"
            :loading="ocupado"
            :disabled="ocupado || tokenLimpio === '' || formatoMal"
            @click="guardarToken"
          >
            {{ t.guardarProbar }}
          </NButton>
          <NButton v-if="cambiando" secondary :disabled="ocupado" @click="cambiando = false">
            {{ t.cancelar }}
          </NButton>
        </div>
      </div>

      <template v-else>
        <div class="fila">
          <span>
            <span class="nombre">{{ t.tokenGuardado }}: ••••{{ final }}</span>
            <small v-if="usuarioBot" class="ayuda">{{
              t.botEs.replace('{usuario}', usuarioBot)
            }}</small>
            <small v-if="probado" class="ayuda ok">
              {{ t.probarOk.replace('{usuario}', probado) }}
            </small>
          </span>
          <span class="acciones">
            <NButton size="small" :disabled="ocupado" @click="cambiando = true">{{
              t.cambiar
            }}</NButton>
            <NButton size="small" :disabled="ocupado" @click="probar">{{ t.probar }}</NButton>
            <NButton size="small" type="error" secondary :disabled="ocupado" @click="quitarToken">
              {{ t.quitar }}
            </NButton>
          </span>
        </div>

        <label class="fila">
          <span>
            <span class="nombre">{{ t.activo }}</span>
            <small class="ayuda" data-testid="telegram-activo-ayuda">{{ textoActivo }}</small>
          </span>
          <NSwitch
            :value="e.activo"
            :disabled="ocupado"
            :aria-label="t.activo"
            @update:value="activar"
          />
        </label>

        <!-- Vínculo: un solo chat privado, aprobado con un clic. -->
        <p class="subtitulo">{{ t.vinculoTitulo }}</p>
        <template v-if="e.chat">
          <div class="fila">
            <span class="nombre">{{ quien(e.chat) }}</span>
            <NButton size="small" :disabled="ocupado" @click="desvincular">{{
              t.desvincular
            }}</NButton>
          </div>
        </template>
        <template v-else>
          <small class="ayuda">{{ t.vinculoAyuda }}</small>
          <small v-if="usuarioBot" class="ayuda">{{
            t.abrirBot.replace('{usuario}', usuarioBot)
          }}</small>
          <p v-if="e.pendientes.length === 0" class="espera">{{ t.esperando }}</p>
          <template v-else>
            <p class="subtitulo">{{ t.pendientesTitulo }}</p>
            <div v-for="p in e.pendientes" :key="p.id" class="fila pendiente">
              <span class="nombre">
                {{ p.nombre || p.id }}
                <small class="ayuda">
                  {{ p.usuario ? `@${p.usuario}` : t.sinUsuario }} · id {{ p.id }}
                </small>
              </span>
              <span class="acciones">
                <NButton size="small" type="primary" :disabled="ocupado" @click="aprobar(p)">
                  {{ t.aprobar }}
                </NButton>
                <NButton size="small" secondary :disabled="ocupado" @click="descartar(p.id)">
                  {{ t.descartar }}
                </NButton>
              </span>
            </div>
          </template>
        </template>

        <p class="subtitulo">{{ t.avisosTitulo }}</p>
        <small class="ayuda">{{ t.avisosAyuda }}</small>
        <div class="casillas">
          <NCheckbox
            v-for="tipo in tiposAviso"
            :key="tipo"
            :checked="e.avisos[tipo]"
            :disabled="ocupado"
            @update:checked="(v: boolean) => marcarAviso(tipo, v)"
          >
            {{ ta.tipos[tipo] ?? tipo }}
          </NCheckbox>
        </div>

        <!-- P9b: las órdenes y el PIN tienen su pestaña; aquí, el aviso y el atajo. -->
        <p class="subtitulo">{{ tc.comandos }}</p>
        <small class="ayuda" data-testid="telegram-conexion-pin">{{ tc.texto }}</small>
        <small v-if="!e.seguridad.pin" class="ayuda aviso">{{
          textos.telegramPantalla.comandos.sinPin
        }}</small>
        <div class="acciones">
          <NButton size="small" secondary @click="irA('comandos')">{{ tc.comandos }}</NButton>
          <NButton size="small" secondary @click="irA('seguridad')">{{ tc.seguridad }}</NButton>
        </div>
      </template>
    </template>
  </section>
</template>

<style scoped>
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-4);
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.ayuda-tarjeta {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.subtitulo {
  margin: var(--wc-esp-4) 0 0;
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde, color-mix(in srgb, currentColor 14%, transparent));
  font-weight: 600;
}
.ayuda {
  display: block;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado);
}
.ayuda.ok {
  color: var(--texto-ok);
}
.ayuda.error,
.error {
  color: var(--texto-error);
}
.ayuda.aviso {
  color: var(--texto-aviso);
}
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.pasos {
  margin: 0;
  padding-inline-start: var(--wc-esp-6);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.fila {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-4);
  padding: var(--wc-esp-2) 0;
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-2) 0;
}
.nombre {
  display: block;
  font-weight: 500;
}
.espera {
  margin: var(--wc-esp-2) 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  align-items: center;
}
.casillas {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--wc-esp-2) var(--wc-esp-4);
  margin: var(--wc-esp-2) 0;
}
</style>

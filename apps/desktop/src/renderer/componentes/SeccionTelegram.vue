<script setup lang="ts">
import { PaperPlaneOutline } from '@vicons/ionicons5';
import {
  NButton,
  NCard,
  NCheckbox,
  NInput,
  NSkeleton,
  NSwitch,
  useDialog,
  useNotification,
  type SelectOption,
} from 'naive-ui';
import { computed, h, onBeforeUnmount, onMounted, ref } from 'vue';
import type { EntradaRegistroTelegram, TipoAviso } from '@pel/core';
import { api } from '../api';
import { mensajeDeError } from '../composables/useAccion';
import { textos } from '../i18n';
import { useTelegram } from '../stores/telegram';
import { rellenarIdentidad } from '../utilidades/telegramTexto';
import Desplegable from './Desplegable.vue';
import EstadoPunto from './EstadoPunto.vue';
import TituloSeccion from './TituloSeccion.vue';

/**
 * Ajustes → Avisos → Telegram (G3t): configuración guiada del bot. El token se pega una vez; la
 * ventana nunca lo recibe de vuelta (solo ••••1234). Todo lo que cambia el vínculo pide su
 * diálogo de confirmación.
 */
const t = textos.ajustes.telegram;
const ta = textos.ajustes.avisos;
const notification = useNotification();
const dialog = useDialog();
const telegram = useTelegram();

const token = ref('');
const cambiando = ref(false);
const ocupado = ref(false);
const probado = ref<string | null>(null);
const registro = ref<EntradaRegistroTelegram[]>([]);
const proveedores = ref<{ id: string; nombre: string; sale: boolean }[]>([]);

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

const opcionesIa = computed<SelectOption[]>(() => [
  { label: t.iaLocal, value: '' },
  ...proveedores.value.map((p) => ({ label: p.nombre, value: p.id })),
]);
const proveedorElegido = computed(() => e.value?.proveedorIa ?? '');
const proveedorSale = computed(
  () => proveedores.value.find((p) => p.id === e.value?.proveedorIa)?.sale === true,
);

/** Los tipos de aviso que el núcleo conoce (las claves de sus preferencias). */
const tiposAviso = computed(() => Object.keys(e.value?.avisos ?? {}) as TipoAviso[]);
const usuarioBot = computed(() => e.value?.bot?.usuario ?? null);
const final = computed(() => e.value?.token.final ?? '');

function fallo(x: unknown): void {
  notification.error({ title: t.errorGuardar, content: mensajeDeError(x), duration: 7000 });
}

async function cargarRegistro(): Promise<void> {
  try {
    registro.value = await api().telegram.registro();
  } catch {
    registro.value = [];
  }
}

let refresco: ReturnType<typeof setInterval> | null = null;
onMounted(async () => {
  telegram.iniciar();
  try {
    await telegram.cargar();
    const l = await api().lobo.estado();
    proveedores.value = l.proveedores.map((p) => ({ id: p.id, nombre: p.nombre, sale: p.sale }));
  } catch (x) {
    fallo(x);
  }
  void cargarRegistro();
  // El registro cambia con cada mensaje: se lee de nuevo con calma mientras la tarjeta está a la vista.
  refresco = setInterval(() => {
    if (!document.hidden) void cargarRegistro();
  }, 5000);
});
onBeforeUnmount(() => {
  if (refresco) clearInterval(refresco);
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

const elegirProveedor = (v: string | null) =>
  envolver(() => api().telegram.configurar({ proveedorIa: v === null || v === '' ? null : v }));

const borrarRegistro = () =>
  envolver(async () => {
    await api().telegram.borrarRegistro();
    registro.value = [];
  });

const quien = (c: { nombre: string; usuario: string | null; id: number }): string =>
  rellenarIdentidad(t.vinculado, {
    nombre: c.nombre || String(c.id),
    usuario: c.usuario ? `@${c.usuario}` : t.sinUsuario,
    id: String(c.id),
  });

const sentido = (s: EntradaRegistroTelegram['sentido']): string =>
  s === 'recibido' ? t.sentidoRecibido : s === 'enviado' ? t.sentidoEnviado : t.sentidoSistema;
const hora = (iso: string): string =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'medium' });
</script>

<template>
  <NCard size="small" class="tarjeta" data-foco="telegram">
    <template #header><TituloSeccion :icono="PaperPlaneOutline" :texto="t.titulo" /></template>
    <template #header-extra>
      <EstadoPunto :estado="estadoPunto" :etiqueta="textoEstado" />
    </template>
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
          <NButton v-if="cambiando" quaternary :disabled="ocupado" @click="cambiando = false">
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
            <NButton size="small" type="error" quaternary :disabled="ocupado" @click="quitarToken">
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
                <NButton size="small" quaternary :disabled="ocupado" @click="descartar(p.id)">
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

        <p class="subtitulo">{{ t.ordenesTitulo }}</p>
        <small class="ayuda">{{ t.ordenesTexto }}</small>

        <p class="subtitulo">{{ t.iaTitulo }}</p>
        <small class="ayuda">{{ t.iaAyuda }}</small>
        <label class="campo">
          <span class="nombre">{{ t.iaModelo }}</span>
          <Desplegable
            :value="proveedorElegido"
            :options="opcionesIa"
            :disabled="ocupado"
            :aria-label="t.iaModelo"
            @update:value="elegirProveedor"
          />
        </label>
        <small v-if="proveedorSale" class="ayuda aviso">{{ t.iaNube }}</small>
        <small v-if="proveedorSale && e.nubeAceptada" class="ayuda">{{ t.iaNubeAceptada }}</small>

        <p class="subtitulo">{{ t.registroTitulo }}</p>
        <small class="ayuda">{{ t.registroAyuda }}</small>
        <small class="ayuda">{{ t.ignorados.replace('{n}', String(e.ignorados)) }}</small>
        <p v-if="registro.length === 0" class="espera">{{ t.registroVacio }}</p>
        <ul v-else class="registro" tabindex="0">
          <li v-for="(r, i) in registro.slice(0, 50)" :key="i" :data-sentido="r.sentido">
            <time>{{ hora(r.fecha) }}</time>
            <strong>{{ sentido(r.sentido) }}</strong>
            <span>{{ r.texto }}</span>
          </li>
        </ul>
        <NButton
          v-if="registro.length > 0"
          size="small"
          :disabled="ocupado"
          @click="borrarRegistro"
        >
          {{ t.registroBorrar }}
        </NButton>
      </template>
    </template>
  </NCard>
</template>

<style scoped>
.tarjeta {
  border-radius: var(--wc-radio-lg);
  margin-bottom: var(--wc-esp-4);
  max-width: 760px;
}
.ayuda-tarjeta {
  margin: -4px 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
  opacity: 0.8;
}
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.pasos {
  margin: 0;
  padding-left: var(--wc-esp-6);
  font-size: var(--wc-texto-sm);
  line-height: 1.5;
  text-align: justify;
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
  gap: var(--wc-esp-1);
  margin: var(--wc-esp-2) 0;
}
.nombre {
  display: block;
}
.ayuda {
  display: block;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
  text-align: justify;
}
.ayuda.ok {
  color: var(--texto-ok);
  opacity: 1;
}
.ayuda.error,
.error {
  color: var(--texto-error);
  opacity: 1;
}
.ayuda.aviso {
  color: var(--texto-aviso);
  opacity: 1;
}
.subtitulo {
  margin: var(--wc-esp-4) 0 var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  opacity: 0.85;
}
.espera {
  margin: var(--wc-esp-2) 0;
  font-size: var(--wc-texto-sm);
  opacity: 0.7;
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
.registro {
  list-style: none;
  margin: var(--wc-esp-2) 0;
  padding: 0;
  max-height: 220px;
  overflow: auto;
  font-size: var(--wc-texto-xs);
  font-family: var(--fuente-mono);
}
.registro li {
  display: grid;
  grid-template-columns: 190px 80px 1fr;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-1) 0;
  border-bottom: 1px solid color-mix(in srgb, currentColor 10%, transparent);
}
.registro time {
  opacity: 0.7;
}
.registro span {
  overflow-wrap: anywhere;
}
</style>

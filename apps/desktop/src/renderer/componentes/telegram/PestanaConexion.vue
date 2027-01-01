<script setup lang="ts">
import {
  CheckmarkCircle,
  EllipseOutline,
  OpenOutline,
  PaperPlaneOutline,
  WarningOutline,
  CloseOutline,
} from '@vicons/ionicons5';
import {
  NButton,
  NCheckbox,
  NIcon,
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
import DetallesAmpliables from '../DetallesAmpliables.vue';
import TituloSeccion from '../TituloSeccion.vue';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

/**
 * Telegram › Conexión (G3t, P9a): configuración guiada del bot. El token se pega una vez; la
 * ventana nunca lo recibe de vuelta (solo ••••1234). Todo lo que cambia el vínculo pide su
 * diálogo de confirmación.
 */
const t = textos.ajustes.telegram;
const ta = textos.ajustes.avisos;
const tc = textos.telegramPantalla.conexionPin;
const tq = textos.telegramPantalla.q9;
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
  // Con un webhook detectado lo explica su propio aviso (con el botón para quitarlo).
  if (c === 'telegram.conflicto' && e.value?.webhook) return null;
  return mensajeDeError({ message: c, codigo: c });
});

/** Nombre de usuario de bot válido en Telegram (5 a 32, letras, cifras y _): solo así se enlaza. */
const USUARIO_BOT = /^[A-Za-z0-9_]{5,32}$/;
const enlaceBot = computed(() => {
  const u = e.value?.bot?.usuario;
  return u && USUARIO_BOT.test(u) ? `https://t.me/${u}` : null;
});

/** Q9: los cuatro pasos con su estado real y qué hacer después en el primero que falta. */
interface Paso {
  id: 'token' | 'encender' | 'start' | 'confirmar';
  texto: string;
  siguiente: string;
  hecho: boolean;
}
const pasos = computed<Paso[]>(() => {
  const x = e.value;
  const tp = tq.pasos;
  const bot = x?.bot?.usuario ? `@${x.bot.usuario}` : tp.suBot;
  return [
    {
      id: 'token',
      texto: tp.token,
      siguiente: tp.tokenSiguiente,
      hecho: x?.token.configurada === true,
    },
    {
      id: 'encender',
      texto: tp.encender,
      siguiente: tp.encenderSiguiente
        .replace('{interruptor}', t.activo)
        .replace('{conectado}', t.estadoConectado),
      hecho: x?.activo === true && x.conexion === 'conectado',
    },
    {
      id: 'start',
      texto: tp.start.replace('{bot}', bot),
      siguiente: tp.startSiguiente,
      hecho: !!x && (x.chat !== null || x.pendientes.length > 0),
    },
    {
      id: 'confirmar',
      texto: tp.confirmar,
      siguiente: tp.confirmarSiguiente.replace('{aprobar}', t.aprobar),
      hecho: !!x?.chat,
    },
  ];
});
/** El primer paso sin hacer: es el único que dice qué hacer después. */
const pasoActual = computed(() => pasos.value.find((p) => !p.hecho)?.id ?? null);

/** Q9: sin chat vinculado, alguien escribió algo que no era /start. */
const textoIgnorado = computed(() => {
  const ig = e.value?.ultimoIgnorado;
  if (!ig || e.value?.chat) return null;
  return tq.ignorado.replace('{usuario}', ig.usuario ? `@${ig.usuario}` : t.sinUsuario);
});

const copiado = ref(false);
async function copiarStart(): Promise<void> {
  try {
    await navigator.clipboard.writeText('/start');
    copiado.value = true;
    setTimeout(() => (copiado.value = false), 2500);
  } catch {
    // Sin permiso del portapapeles: el texto sigue a la vista en el paso.
  }
}
function abrirBot(): void {
  if (enlaceBot.value) void api().sistema.abrirUrl(enlaceBot.value).catch(fallo);
}

/** Los tipos de aviso que el núcleo conoce (las claves de sus preferencias). */
const tiposAviso = computed(() => Object.keys(e.value?.avisos ?? {}) as TipoAviso[]);
/** «8 de 13 activados»: el resumen de la sección plegada de avisos. */
const resumenAvisos = computed(() =>
  textos.q8.avisosMarcados(
    tiposAviso.value.filter((x) => e.value?.avisos[x]).length,
    tiposAviso.value.length,
  ),
);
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
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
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

/** Q9: un texto fijo SOLO al chat vinculado (el núcleo no admite otro destino). */
const enviarPrueba = () =>
  envolver(async () => {
    await api().telegram.probarEnvio();
    notification.success({ title: tq.pruebaEnviada, duration: 3000 });
  });

function quitarWebhook(): void {
  dialog.warning({
    title: tq.webhook.confirmarTitulo,
    content: tq.webhook.confirmarTexto,
    positiveText: tq.webhook.quitar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: t.cancelar,
    onPositiveClick: () =>
      envolver(async () => {
        await api().telegram.quitarWebhook(true);
        notification.success({ title: tq.webhook.quitado, duration: 3000 });
      }),
  });
}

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
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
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

      <!-- Q9: los pasos con su estado real; el primero que falta dice qué hacer. -->
      <div class="pasos-vivos" data-testid="telegram-pasos">
        <p class="subtitulo primero">{{ tq.pasos.titulo }}</p>
        <ol class="lista-pasos">
          <li
            v-for="(p, i) in pasos"
            :key="p.id"
            :class="['paso', { hecho: p.hecho, actual: pasoActual === p.id }]"
            :data-paso="p.id"
            :data-hecho="p.hecho"
          >
            <span class="marca" aria-hidden="true">
              <NIcon :size="20">
                <CheckmarkCircle v-if="p.hecho" />
                <EllipseOutline v-else />
              </NIcon>
            </span>
            <span class="paso-cuerpo">
              <span class="paso-titulo">
                <span class="num">{{ i + 1 }}.</span> {{ p.texto }}
                <span class="sr">{{ p.hecho ? tq.pasos.hecho : tq.pasos.pendiente }}</span>
              </span>
              <small v-if="pasoActual === p.id" class="ayuda">{{ p.siguiente }}</small>
              <span v-if="p.id === 'start' && !p.hecho && pasoActual === 'start'" class="acciones">
                <NButton
                  v-if="enlaceBot"
                  size="small"
                  type="primary"
                  data-testid="telegram-abrir-bot"
                  @click="abrirBot"
                >
                  <template #icon>
                    <NIcon><OpenOutline /></NIcon>
                  </template>
                  {{ tq.pasos.abrirTelegram }}
                </NButton>
                <NButton size="small" type="info" ghost @click="copiarStart">
                  {{ copiado ? tq.pasos.copiado : tq.pasos.copiarStart }}
                </NButton>
              </span>
            </span>
          </li>
        </ol>
        <p v-if="pasoActual === null" class="ayuda ok">{{ tq.pasos.listo }}</p>
      </div>

      <!-- Q9: el 409 viene de un webhook: se explica y se ofrece quitarlo (con confirmación). -->
      <div v-if="e.webhook" class="nota-aviso" role="alert" data-testid="telegram-webhook">
        <NIcon :size="18" aria-hidden="true"><WarningOutline /></NIcon>
        <span class="nota-cuerpo">
          <strong>{{ tq.webhook.titulo }}</strong>
          <span>{{ tq.webhook.texto }}</span>
          <span class="acciones">
            <NButton size="small" type="error" :disabled="ocupado" @click="quitarWebhook">
              <template #icon
                ><NIcon><CloseOutline /></NIcon
              ></template>
              {{ tq.webhook.quitar }}
            </NButton>
          </span>
        </span>
      </div>

      <!-- Sin token (o cambiándolo): pasos guiados y campo enmascarado. -->
      <div v-if="sinToken" class="bloque">
        <p class="subtitulo">{{ t.pasosTitulo }}</p>
        <div class="wc-articulo wc-articulo--en-tarjeta">
          <ol class="pasos">
            <li>{{ t.paso1.replace(/^\d+\.\s*/, '') }}</li>
            <li>{{ t.paso2.replace(/^\d+\.\s*/, '') }}</li>
            <li>{{ t.paso3.replace(/^\d+\.\s*/, '') }}</li>
            <li>{{ t.paso4.replace(/^\d+\.\s*/, '') }}</li>
          </ol>
        </div>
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
            type="primary"
            :loading="ocupado"
            :disabled="ocupado || tokenLimpio === '' || formatoMal"
            @click="guardarToken"
          >
            {{ t.guardarProbar }}
          </NButton>
          <NButton v-if="cambiando" ghost :disabled="ocupado" @click="cambiando = false">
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
            <NButton
              type="warning"
              ghost
              size="small"
              :disabled="ocupado"
              @click="cambiando = true"
              >{{ t.cambiar }}</NButton
            >
            <NButton type="info" ghost size="small" :disabled="ocupado" @click="probar">{{
              tq.comprobarToken
            }}</NButton>
            <NButton
              size="small"
              type="success"
              ghost
              :disabled="ocupado || !e.chat"
              :title="e.chat ? undefined : tq.pruebaSinChat"
              data-testid="telegram-enviar-prueba"
              @click="enviarPrueba"
            >
              {{ tq.enviarPrueba }}
            </NButton>
            <NButton size="small" type="error" ghost :disabled="ocupado" @click="quitarToken">
              <template #icon
                ><NIcon><CloseOutline /></NIcon
              ></template>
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
            <NButton type="error" ghost size="small" :disabled="ocupado" @click="desvincular"
              ><template #icon
                ><NIcon><CloseOutline /></NIcon></template
              >{{ t.desvincular }}</NButton
            >
          </div>
        </template>
        <template v-else>
          <small class="ayuda">{{ t.vinculoAyuda }}</small>
          <small v-if="usuarioBot" class="ayuda">{{
            t.abrirBot.replace('{usuario}', usuarioBot)
          }}</small>
          <p v-if="textoIgnorado" class="ayuda aviso" role="status" data-testid="telegram-ignorado">
            {{ textoIgnorado }}
          </p>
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
                <NButton size="small" ghost :disabled="ocupado" @click="descartar(p.id)">
                  {{ t.descartar }}
                </NButton>
              </span>
            </div>
          </template>
        </template>

        <!-- Q8: la lista larga de avisos va plegada; su resumen dice cuántos están marcados. -->
        <DetallesAmpliables
          :titulo="t.avisosTitulo"
          :resumen="`${resumenAvisos} · ${t.avisosAyuda}`"
          testid="telegram-avisos-plegable"
          class="avisos-plegable"
        >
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
        </DetallesAmpliables>

        <!-- P9b: las órdenes y el PIN tienen su pestaña; aquí, el aviso y el atajo. -->
        <p class="subtitulo">{{ tc.comandos }}</p>
        <small class="ayuda" data-testid="telegram-conexion-pin">{{ tc.texto }}</small>
        <small v-if="!e.seguridad.pin" class="ayuda aviso">{{
          textos.telegramPantalla.comandos.sinPin
        }}</small>
        <div class="acciones">
          <NButton size="small" ghost class="wc-boton-neutro" @click="irA('comandos')">{{
            tc.comandos
          }}</NButton>
          <NButton size="small" ghost class="wc-boton-neutro" @click="irA('seguridad')">{{
            tc.seguridad
          }}</NButton>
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
.subtitulo.primero {
  margin-top: var(--wc-esp-2);
}
.lista-pasos {
  list-style: none;
  margin: var(--wc-esp-2) 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.paso {
  display: grid;
  grid-template-columns: 28px 1fr;
  align-items: start;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid transparent;
}
.paso.actual {
  border-color: color-mix(in srgb, var(--texto-enlace) 40%, transparent);
  background: color-mix(in srgb, var(--texto-enlace) 7%, transparent);
}
.marca {
  display: inline-flex;
  padding-top: 1px;
  color: var(--wc-texto-secundario);
}
.paso.hecho .marca {
  color: var(--texto-ok);
}
.paso.actual .marca {
  color: var(--texto-enlace);
}
.paso-cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.paso-titulo {
  font-weight: 500;
  overflow-wrap: anywhere;
}
.paso.hecho .paso-titulo {
  color: var(--wc-texto-secundario);
}
.paso-titulo .num {
  font-variant-numeric: tabular-nums;
  color: var(--wc-texto-secundario);
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.nota-aviso {
  display: flex;
  gap: var(--wc-esp-2);
  align-items: flex-start;
  margin-top: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid color-mix(in srgb, var(--texto-aviso) 45%, transparent);
  background: color-mix(in srgb, var(--texto-aviso) 10%, transparent);
  color: var(--texto-aviso);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.nota-cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  color: var(--wc-texto-principal);
}
.nota-cuerpo strong {
  color: var(--texto-aviso);
}
.casillas {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--wc-esp-2) var(--wc-esp-4);
  margin: var(--wc-esp-2) 0;
}
</style>

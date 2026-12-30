<script setup lang="ts">
import { KeyOutline, CloseOutline } from '@vicons/ionicons5';
import {
  NButton,
  NInput,
  NRadio,
  NRadioGroup,
  NSkeleton,
  useDialog,
  useNotification,
  NIcon,
} from 'naive-ui';
import { computed, onMounted, ref, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import type { ProveedorSmtpPublico } from '../../../shared/api';
import { api } from '../../api';
import { solicitudes } from '../../composables/solicitudes';
import { mensajeDeError } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { useTelegram } from '../../stores/telegram';
import BloqueComando from '../comun/BloqueComando.vue';
import Desplegable from '../Desplegable.vue';
import SeccionPlegable from '../SeccionPlegable.vue';
import TituloSeccion from '../TituloSeccion.vue';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

/**
 * Telegram › Seguridad (PIN) (P9b). El PIN se crea, cambia, quita y restablece SOLO aquí: Telegram
 * nunca puede hacerlo. La ventana no guarda el PIN: los campos se vacían al terminar y el núcleo
 * solo conserva su hash scrypt. El correo de recuperación usa un proveedor SMTP de Correo (su clave
 * sigue cifrada en el almacén) y se verifica con un código antes de quedar vinculado.
 */
const t = textos.telegramPantalla.seguridad;
const tp = textos.r20.pin;
const router = useRouter();
const dialog = useDialog();
const notification = useNotification();
const telegram = useTelegram();

const PIN_MIN = 6;
const PIN_MAX = 12;
const PIN_RECOMENDADO = 8;
const SOLO_DIGITOS = (v: string): boolean => /^\d*$/.test(v);

const seg = computed(() => telegram.estado?.seguridad ?? null);
const ocupado = ref(false);
/** Qué formulario del PIN está abierto. */
const modo = ref<'ninguno' | 'cambiar' | 'quitar' | 'codigo'>('ninguno');
const actual = ref('');
const nuevo = ref('');
const repetir = ref('');
/** PIN olvidado. */
const olvNuevo = ref('');
const olvRepetir = ref('');
const olvCodigo = ref('');
const olvRecuperacion = ref('');
/** Cómo se demuestra quién es: sin alguna de estas tres pruebas no se restablece. */
type Metodo = 'codigo' | 'correo' | 'espera';
const elegido = ref<Metodo | null>(null);
const metodo = computed<Metodo>({
  get: () =>
    elegido.value ??
    (seg.value?.codigoPendiente === 'restablecer'
      ? 'correo'
      : seg.value?.codigoRecuperacion
        ? 'codigo'
        : seg.value?.correo
          ? 'correo'
          : 'espera'),
  set: (v) => (elegido.value = v),
});
const pruebaLista = computed(() =>
  metodo.value === 'codigo'
    ? olvRecuperacion.value.replace(/[^a-z0-9]/gi, '').length === 16
    : metodo.value === 'correo'
      ? /^\d{8}$/.test(olvCodigo.value.trim())
      : seg.value?.espera?.cumplida === true,
);
/** El código de recuperación recién creado: se ve una vez, hasta que la persona dice que lo guardó. */
const codigoNuevo = ref<string | null>(null);
/** Correo de recuperación. */
const proveedores = ref<ProveedorSmtpPublico[] | null>(null);
/** M1: qué se hace con el correo ya vinculado (pide el PIN actual o un código a ese correo). */
const modoCorreo = ref<'ninguno' | 'cambiar' | 'quitar'>('ninguno');
const cambiandoCorreo = computed(() => modoCorreo.value === 'cambiar');
const autPin = ref('');
const autCodigo = ref('');
const direccion = ref('');
const proveedor = ref<string | null>(null);
const codigoCorreo = ref('');
const esperandoCodigo = ref(false);
/**
 * La sección del correo se abre sola si hay una verificación o una autorización a medias, y ya no
 * se pliega sola al terminar (el usuario ve cómo acabó).
 */
const correoAbierto = ref(false);
watchEffect(() => {
  if (
    esperandoCodigo.value ||
    modoCorreo.value !== 'ninguno' ||
    seg.value?.codigoPendiente === 'vincular' ||
    seg.value?.codigoPendiente === 'autorizar'
  ) {
    correoAbierto.value = true;
  }
});

const formatoBien = (p: string): boolean => new RegExp(`^\\d{${PIN_MIN},${PIN_MAX}}$`).test(p);

function validar(
  p: string,
  r: string,
): { listo: boolean; error: string | null; aviso: string | null } {
  if (p === '') return { listo: false, error: null, aviso: null };
  if (!formatoBien(p)) return { listo: false, error: t.pinFormato, aviso: null };
  const aviso = p.length < PIN_RECOMENDADO ? t.pinCorto : null;
  if (r !== '' && r !== p) return { listo: false, error: t.noCoinciden, aviso };
  return { listo: r === p, error: null, aviso };
}
const vNuevo = computed(() => validar(nuevo.value, repetir.value));
const vOlvido = computed(() => validar(olvNuevo.value, olvRepetir.value));

const hora = (iso: string): string =>
  new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const conClave = computed(() => (proveedores.value ?? []).filter((p) => p.clave.configurada));
const opcionesProveedor = computed(() =>
  conClave.value.map((p) => ({ label: `${p.nombre} (${p.host})`, value: p.id })),
);
const nombreProveedor = (id: string): string =>
  (proveedores.value ?? []).find((p) => p.id === id)?.nombre ?? id;
const correoValido = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(direccion.value.trim()));

onMounted(async () => {
  telegram.iniciar();
  await Promise.all([
    telegram.cargar().catch(() => undefined),
    api()
      .correo.proveedores()
      .then((l) => {
        proveedores.value = l;
      })
      .catch(() => {
        proveedores.value = [];
      }),
  ]);
});

function limpiarPin(): void {
  autPin.value = '';
  actual.value = '';
  nuevo.value = '';
  repetir.value = '';
  olvNuevo.value = '';
  olvRepetir.value = '';
  olvCodigo.value = '';
  olvRecuperacion.value = '';
}

/** Ejecuta la acción, avisa del resultado y SIEMPRE vacía los campos del PIN. */
async function envolver(accion: () => Promise<void>, ok?: string): Promise<boolean> {
  if (ocupado.value) return false;
  ocupado.value = true;
  try {
    await accion();
    if (ok) notification.success({ title: ok, duration: 4000 });
    return true;
  } catch (x) {
    notification.error({ title: t.error, content: mensajeDeError(x), duration: 7000 });
    return false;
  } finally {
    ocupado.value = false;
    limpiarPin();
    void telegram.cargar().catch(() => undefined);
  }
}

const crear = () =>
  envolver(async () => {
    codigoNuevo.value = await api().telegram.crearPin(nuevo.value);
  }, t.creado);

async function crearCodigo(): Promise<void> {
  const a = actual.value;
  const bien = await envolver(async () => {
    codigoNuevo.value = await api().telegram.crearCodigoRecuperacion(a);
  });
  if (bien) modo.value = 'ninguno';
}

async function cambiar(): Promise<void> {
  const a = actual.value;
  const n = nuevo.value;
  if (await envolver(() => api().telegram.cambiarPin(a, n), t.cambiado)) modo.value = 'ninguno';
}

function quitar(): void {
  const a = actual.value;
  dialog.warning({
    title: t.quitarTitulo,
    content: t.quitarTexto,
    positiveText: t.quitar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: t.cancelar,
    onPositiveClick: async () => {
      if (await envolver(() => api().telegram.quitarPin(a), t.quitado)) modo.value = 'ninguno';
    },
  });
}

const enviarPin = (): unknown =>
  modo.value === 'cambiar' ? cambiar() : modo.value === 'codigo' ? crearCodigo() : quitar();

function abrir(m: 'cambiar' | 'quitar' | 'codigo'): void {
  limpiarPin();
  modo.value = modo.value === m ? 'ninguno' : m;
}

const enviarCodigoOlvido = () =>
  envolver(() => api().telegram.solicitarRestablecer(), t.codigoEnviado);

function restablecer(): void {
  const datos = {
    nuevo: olvNuevo.value,
    ...(metodo.value === 'correo' ? { codigo: olvCodigo.value.trim() } : {}),
    ...(metodo.value === 'codigo' ? { recuperacion: olvRecuperacion.value.trim() } : {}),
  };
  dialog.warning({
    title: t.restablecerTitulo,
    content: t.restablecerTexto,
    positiveText: t.restablecer,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: t.cancelar,
    onPositiveClick: () =>
      envolver(async () => {
        codigoNuevo.value = await api().telegram.restablecerPin(datos, true);
        elegido.value = null;
      }, t.restablecido),
  });
}

const fechaHora = (iso: string): string =>
  new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
function pedirEspera(): void {
  dialog.warning({
    title: tp.porEspera,
    content: tp.esperaTexto,
    positiveText: tp.esperaPedir,
    negativeText: t.cancelar,
    onPositiveClick: () => envolver(() => api().telegram.pedirEsperaPin(true)),
  });
}
const cancelarEspera = () => envolver(() => api().telegram.cancelarEsperaPin());

/** M1: la autorización escrita (el PIN actual o el código del correo actual), si la hay. El primer
 * correo se vincula con el PIN: si no, quien tuviera el equipo pondría el suyo. */
function autorizacion(): { pin: string } | { codigo: string } | null {
  if (!seg.value?.correo && !seg.value?.pin) return null;
  if (autPin.value !== '') return { pin: autPin.value };
  const c = autCodigo.value.trim();
  return c === '' ? null : { codigo: c };
}
const autorizado = computed(() => {
  if (!seg.value?.correo) return !seg.value?.pin || formatoBien(autPin.value);
  return formatoBien(autPin.value) || /^\d{8}$/.test(autCodigo.value.trim());
});

/** Abre Correo con el formulario de Gmail ya elegido (el camino más corto para el código). */
function configurarGmail(): void {
  solicitudes.nuevoSmtp = 'gmail';
  void router.push({ name: 'correo' });
}
function abrirCorreo(m: 'cambiar' | 'quitar'): void {
  autPin.value = '';
  autCodigo.value = '';
  modoCorreo.value = modoCorreo.value === m ? 'ninguno' : m;
}

const enviarCodigoActual = () =>
  envolver(() => api().telegram.solicitarCodigoCorreoActual(), t.codigoEnviado);

function pedirVerificacion(): void {
  const dir = direccion.value.trim();
  const prov = proveedor.value;
  const aut = autorizacion();
  if (!prov || !correoValido.value) return;
  dialog.info({
    title: t.vincularTitulo.replace('{correo}', dir),
    content: t.vincularTexto.replace('{proveedor}', nombreProveedor(prov)),
    positiveText: t.enviarVerificacion,
    negativeText: t.cancelar,
    onPositiveClick: async () => {
      if (
        await envolver(
          () => api().telegram.solicitarVinculoCorreo(dir, prov, aut, true),
          t.codigoEnviado,
        )
      ) {
        esperandoCodigo.value = true;
      }
    },
  });
}

async function verificar(): Promise<void> {
  const c = codigoCorreo.value.trim();
  const ok = await envolver(() => api().telegram.confirmarVinculoCorreo(c), t.vinculado);
  codigoCorreo.value = '';
  if (ok) {
    esperandoCodigo.value = false;
    modoCorreo.value = 'ninguno';
    autCodigo.value = '';
    direccion.value = '';
  }
}

function quitarCorreo(): void {
  const aut = autorizacion();
  dialog.warning({
    title: t.quitarCorreoTitulo,
    content: tp.quitarCorreoTexto,
    positiveText: t.quitarCorreo,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: t.cancelar,
    onPositiveClick: async () => {
      if (await envolver(() => api().telegram.quitarCorreo(aut, true))) {
        modoCorreo.value = 'ninguno';
        autCodigo.value = '';
      }
    },
  });
}
</script>

<template>
  <div class="pestana">
    <!-- PIN -->
    <section class="wc-tarjeta-tema tarjeta" data-foco="telegram-pin">
      <header class="cabeza">
        <h2 class="titulo"><TituloSeccion :icono="KeyOutline" :texto="t.pinTitulo" /></h2>
      </header>
      <p class="ayuda">{{ t.pinAyuda }}</p>
      <NSkeleton v-if="!seg" text :repeat="4" />
      <template v-else>
        <div
          v-if="seg.bloqueadoHasta"
          class="nota error"
          role="alert"
          data-testid="telegram-bloqueo"
        >
          <strong>{{ t.bloqueoTitulo }}</strong>
          <span>{{ t.bloqueo.replace('{hora}', hora(seg.bloqueadoHasta)) }}</span>
        </div>
        <p class="estado" :data-pin="seg.pin ? 'si' : 'no'">
          {{ seg.pin ? t.conPin.replace('{n}', String(seg.restantes)) : t.sinPin }}
        </p>

        <div v-if="codigoNuevo" class="nota" role="status" data-testid="telegram-codigo-nuevo">
          <strong>{{ tp.recTitulo }}</strong>
          <BloqueComando class="codigo" :comandos="codigoNuevo" />
          <span>{{ tp.recTexto }}</span>
          <NButton size="small" type="primary" ghost @click="codigoNuevo = null">
            {{ tp.recGuardado }}
          </NButton>
        </div>

        <!-- Sin PIN: crearlo. -->
        <form v-if="!seg.pin" class="formulario" @submit.prevent="crear">
          <label class="campo">
            <span class="nombre">{{ t.pinNuevo }}</span>
            <NInput
              v-model:value="nuevo"
              type="password"
              show-password-on="click"
              :maxlength="PIN_MAX"
              :allow-input="SOLO_DIGITOS"
              :input-props="{ inputmode: 'numeric', autocomplete: 'new-password' }"
              :aria-label="t.pinNuevo"
              data-testid="telegram-pin-nuevo"
            />
          </label>
          <label class="campo">
            <span class="nombre">{{ t.pinRepetir }}</span>
            <NInput
              v-model:value="repetir"
              type="password"
              show-password-on="click"
              :maxlength="PIN_MAX"
              :allow-input="SOLO_DIGITOS"
              :input-props="{ inputmode: 'numeric', autocomplete: 'new-password' }"
              :aria-label="t.pinRepetir"
            />
          </label>
          <small class="ayuda">{{ t.pinFormato }}</small>
          <small v-if="vNuevo.aviso" class="ayuda aviso" data-testid="telegram-pin-corto">{{
            vNuevo.aviso
          }}</small>
          <small v-if="vNuevo.error" class="ayuda error" role="alert">{{ vNuevo.error }}</small>
          <div class="acciones">
            <NButton
              type="primary"
              attr-type="submit"
              :loading="ocupado"
              :disabled="ocupado || !vNuevo.listo"
            >
              {{ t.crear }}
            </NButton>
          </div>
        </form>

        <!-- Con PIN: cambiarlo o quitarlo, siempre con el actual. -->
        <template v-else>
          <div class="acciones">
            <NButton
              size="small"
              type="warning"
              ghost
              :disabled="ocupado"
              @click="abrir('cambiar')"
            >
              {{ t.cambiar }}
            </NButton>
            <NButton
              type="success"
              size="small"
              ghost
              :loading="ocupado"
              data-testid="telegram-crear-codigo"
              @click="abrir('codigo')"
            >
              {{ tp.recCrear }}
            </NButton>
            <NButton type="error" size="small" ghost :disabled="ocupado" @click="abrir('quitar')">
              <template #icon
                ><NIcon><CloseOutline /></NIcon
              ></template>
              {{ t.quitar }}
            </NButton>
          </div>
          <p class="ayuda" :class="{ aviso: !seg.codigoRecuperacion }">
            {{ seg.codigoRecuperacion ? tp.recHay : tp.recFalta }}
          </p>
          <form v-if="modo !== 'ninguno'" class="formulario" @submit.prevent="enviarPin">
            <p v-if="modo === 'codigo'" class="ayuda">{{ tp.recCrearTexto }}</p>
            <label class="campo">
              <span class="nombre">{{ t.pinActual }}</span>
              <NInput
                v-model:value="actual"
                type="password"
                show-password-on="click"
                :maxlength="PIN_MAX"
                :allow-input="SOLO_DIGITOS"
                :input-props="{ inputmode: 'numeric', autocomplete: 'current-password' }"
                :aria-label="t.pinActual"
              />
            </label>
            <template v-if="modo === 'cambiar'">
              <label class="campo">
                <span class="nombre">{{ t.pinNuevo }}</span>
                <NInput
                  v-model:value="nuevo"
                  type="password"
                  show-password-on="click"
                  :maxlength="PIN_MAX"
                  :allow-input="SOLO_DIGITOS"
                  :input-props="{ inputmode: 'numeric', autocomplete: 'new-password' }"
                  :aria-label="t.pinNuevo"
                />
              </label>
              <label class="campo">
                <span class="nombre">{{ t.pinRepetir }}</span>
                <NInput
                  v-model:value="repetir"
                  type="password"
                  show-password-on="click"
                  :maxlength="PIN_MAX"
                  :allow-input="SOLO_DIGITOS"
                  :input-props="{ inputmode: 'numeric', autocomplete: 'new-password' }"
                  :aria-label="t.pinRepetir"
                />
              </label>
              <small v-if="vNuevo.aviso" class="ayuda aviso">{{ vNuevo.aviso }}</small>
              <small v-if="vNuevo.error" class="ayuda error" role="alert">{{ vNuevo.error }}</small>
            </template>
            <div class="acciones">
              <NButton
                v-if="modo === 'cambiar'"
                type="primary"
                attr-type="submit"
                :loading="ocupado"
                :disabled="ocupado || !formatoBien(actual) || !vNuevo.listo"
              >
                {{ t.cambiar }}
              </NButton>
              <NButton
                v-else-if="modo === 'codigo'"
                type="success"
                ghost
                attr-type="submit"
                :loading="ocupado"
                :disabled="ocupado || !formatoBien(actual)"
              >
                {{ tp.recCrear }}
              </NButton>
              <NButton
                v-else
                type="error"
                attr-type="submit"
                :loading="ocupado"
                :disabled="ocupado || !formatoBien(actual)"
              >
                <template #icon
                  ><NIcon><CloseOutline /></NIcon
                ></template>
                {{ t.quitar }}
              </NButton>
              <NButton ghost :disabled="ocupado" @click="modo = 'ninguno'">
                {{ t.cancelar }}
              </NButton>
            </div>
          </form>
        </template>
        <p class="ayuda">
          {{ t.comoFunciona.replace('{minutos}', String(seg.proximoBloqueoMin)) }}
        </p>
      </template>
    </section>

    <!-- PIN olvidado: solo aquí, en este equipo. -->
    <!-- Q8: lo que se usa de vez en cuando va plegado, con su resumen de una línea. -->
    <SeccionPlegable
      v-if="seg?.pin"
      :titulo="t.olvidoTitulo"
      :resumen="tp.olvidoAyuda"
      :abierto="seg.codigoPendiente === 'restablecer' || seg.espera !== null"
      testid="telegram-olvido"
    >
      <div class="tarjeta">
        <NRadioGroup v-model:value="metodo" :aria-label="tp.como">
          <div class="metodos">
            <NRadio value="codigo" :disabled="!seg.codigoRecuperacion">{{ tp.porCodigo }}</NRadio>
            <NRadio value="correo" :disabled="!seg.correo">{{ tp.porCorreo }}</NRadio>
            <NRadio value="espera" data-testid="telegram-metodo-espera">{{ tp.porEspera }}</NRadio>
          </div>
        </NRadioGroup>
        <template v-if="metodo === 'espera'">
          <p v-if="!seg.espera" class="ayuda">{{ tp.esperaTexto }}</p>
          <p v-else class="estado" data-testid="telegram-espera">
            {{
              seg.espera.cumplida
                ? tp.esperaLista
                : tp.esperaHasta
                    .replace('{fecha}', fechaHora(seg.espera.hasta))
                    // «9:28 a.m.» ya trae su punto.
                    .replace(/\.\.$/, '.')
            }}
          </p>
          <div class="acciones">
            <NButton
              v-if="!seg.espera"
              size="small"
              type="warning"
              ghost
              :loading="ocupado"
              data-testid="telegram-pedir-espera"
              @click="pedirEspera"
            >
              {{ tp.esperaPedir }}
            </NButton>
            <NButton
              v-else
              size="small"
              type="error"
              ghost
              :loading="ocupado"
              @click="cancelarEspera"
            >
              {{ tp.esperaCancelar }}
            </NButton>
          </div>
        </template>
        <template v-if="metodo === 'correo' && seg.correo">
          <p class="ayuda">{{ t.olvidoConCorreo.replace('{correo}', seg.correo.direccion) }}</p>
          <div class="acciones">
            <NButton
              size="small"
              type="primary"
              ghost
              :disabled="ocupado || seg.solicitudesRestantes === 0"
              @click="enviarCodigoOlvido"
            >
              {{ t.enviarCodigo }}
            </NButton>
          </div>
          <small class="ayuda">{{
            t.restantes.replace('{n}', String(seg.solicitudesRestantes))
          }}</small>
        </template>
        <form
          v-if="metodo !== 'espera' || seg.espera?.cumplida"
          class="formulario"
          data-testid="telegram-restablecer"
          @submit.prevent="restablecer"
        >
          <label v-if="metodo === 'codigo'" class="campo">
            <span class="nombre">{{ tp.porCodigo }}</span>
            <NInput
              v-model:value="olvRecuperacion"
              placeholder="XXXX-XXXX-XXXX-XXXX"
              :maxlength="40"
              :input-props="{ autocomplete: 'off', spellcheck: false }"
              :aria-label="tp.porCodigo"
            />
          </label>
          <label v-if="metodo === 'correo'" class="campo">
            <span class="nombre">{{ t.codigo }}</span>
            <NInput
              v-model:value="olvCodigo"
              :maxlength="8"
              :allow-input="SOLO_DIGITOS"
              :input-props="{ inputmode: 'numeric', autocomplete: 'one-time-code' }"
              :aria-label="t.codigo"
            />
          </label>
          <label class="campo">
            <span class="nombre">{{ t.pinNuevo }}</span>
            <NInput
              v-model:value="olvNuevo"
              type="password"
              show-password-on="click"
              :maxlength="PIN_MAX"
              :allow-input="SOLO_DIGITOS"
              :input-props="{ inputmode: 'numeric', autocomplete: 'new-password' }"
              :aria-label="t.pinNuevo"
            />
          </label>
          <label class="campo">
            <span class="nombre">{{ t.pinRepetir }}</span>
            <NInput
              v-model:value="olvRepetir"
              type="password"
              show-password-on="click"
              :maxlength="PIN_MAX"
              :allow-input="SOLO_DIGITOS"
              :input-props="{ inputmode: 'numeric', autocomplete: 'new-password' }"
              :aria-label="t.pinRepetir"
            />
          </label>
          <small v-if="vOlvido.aviso" class="ayuda aviso">{{ vOlvido.aviso }}</small>
          <small v-if="vOlvido.error" class="ayuda error" role="alert">{{ vOlvido.error }}</small>
          <div class="acciones">
            <NButton
              type="primary"
              attr-type="submit"
              :disabled="ocupado || !vOlvido.listo || !pruebaLista"
            >
              {{ t.restablecer }}
            </NButton>
          </div>
        </form>
      </div>
    </SeccionPlegable>

    <!-- Correo de recuperación (opcional), plegado salvo a mitad de una verificación. -->
    <SeccionPlegable
      :titulo="t.correoTitulo"
      :resumen="t.correoAyuda"
      :abierto="correoAbierto"
      testid="telegram-correo"
    >
      <div class="tarjeta">
        <NSkeleton v-if="!seg || proveedores === null" text :repeat="3" />
        <template v-else>
          <template v-if="seg.correo">
            <p class="estado">
              {{
                t.correoVinculado
                  .replace('{correo}', seg.correo.direccion)
                  .replace('{proveedor}', nombreProveedor(seg.correo.proveedor))
              }}
            </p>
            <div class="acciones">
              <NButton
                size="small"
                type="warning"
                ghost
                :disabled="ocupado"
                @click="abrirCorreo('cambiar')"
              >
                {{ t.cambiarCorreo }}
              </NButton>
              <NButton
                type="error"
                size="small"
                ghost
                :disabled="ocupado"
                @click="abrirCorreo('quitar')"
              >
                <template #icon
                  ><NIcon><CloseOutline /></NIcon
                ></template>
                {{ t.quitarCorreo }}
              </NButton>
            </div>
          </template>
          <!-- M1: cambiar o quitar un correo vinculado exige el PIN actual o un código a ese correo. -->
          <div
            v-if="seg.correo && modoCorreo !== 'ninguno'"
            class="formulario"
            data-testid="telegram-correo-autorizar"
          >
            <p class="ayuda">{{ t.autorizarAyuda.replace('{correo}', seg.correo.direccion) }}</p>
            <label v-if="seg.pin" class="campo">
              <span class="nombre">{{ t.pinActual }}</span>
              <NInput
                v-model:value="autPin"
                type="password"
                show-password-on="click"
                :maxlength="PIN_MAX"
                :allow-input="SOLO_DIGITOS"
                :input-props="{ inputmode: 'numeric', autocomplete: 'current-password' }"
                :aria-label="t.pinActual"
              />
            </label>
            <div class="acciones">
              <NButton
                size="small"
                type="primary"
                ghost
                :disabled="ocupado || seg.solicitudesRestantes === 0"
                @click="enviarCodigoActual"
              >
                {{ t.enviarCodigoActual }}
              </NButton>
            </div>
            <label class="campo">
              <span class="nombre">{{ t.codigoActual }}</span>
              <NInput
                v-model:value="autCodigo"
                :maxlength="8"
                :allow-input="SOLO_DIGITOS"
                :input-props="{ inputmode: 'numeric', autocomplete: 'one-time-code' }"
                :aria-label="t.codigoActual"
              />
            </label>
            <div v-if="modoCorreo === 'quitar'" class="acciones">
              <NButton type="error" :disabled="ocupado || !autorizado" @click="quitarCorreo">
                <template #icon
                  ><NIcon><CloseOutline /></NIcon
                ></template>
                {{ t.quitarCorreo }}
              </NButton>
              <NButton ghost :disabled="ocupado" @click="abrirCorreo('quitar')">
                {{ t.cancelar }}
              </NButton>
            </div>
          </div>
          <template v-if="(!seg.correo || cambiandoCorreo) && conClave.length === 0">
            <div class="nota" role="note">
              <span>{{ tp.sinProveedorGuia }}</span>
              <span class="nota-botones">
                <NButton size="small" type="primary" data-configurar-gmail @click="configurarGmail">
                  {{ tp.configurarGmail }}
                </NButton>
                <NButton type="info" size="small" ghost @click="router.push({ name: 'correo' })">
                  {{ t.irCorreo }}
                </NButton>
              </span>
            </div>
          </template>
          <template v-else-if="!seg.correo || cambiandoCorreo">
            <p class="ayuda">{{ tp.correoCuales }}</p>
            <form class="formulario" @submit.prevent="pedirVerificacion">
              <template v-if="!seg.correo && seg.pin">
                <small class="ayuda">{{ tp.correoPin }}</small>
                <label class="campo">
                  <span class="nombre">{{ t.pinActual }}</span>
                  <NInput
                    v-model:value="autPin"
                    type="password"
                    show-password-on="click"
                    :maxlength="PIN_MAX"
                    :allow-input="SOLO_DIGITOS"
                    :input-props="{ inputmode: 'numeric', autocomplete: 'current-password' }"
                    :aria-label="t.pinActual"
                  />
                </label>
              </template>
              <label class="campo">
                <span class="nombre">{{ t.direccion }}</span>
                <NInput
                  v-model:value="direccion"
                  :maxlength="254"
                  :input-props="{ type: 'email', autocomplete: 'email' }"
                  :aria-label="t.direccion"
                />
              </label>
              <label class="campo">
                <span class="nombre">{{ t.proveedor }}</span>
                <Desplegable
                  v-model:value="proveedor"
                  :options="opcionesProveedor"
                  :aria-label="t.proveedor"
                />
              </label>
              <div class="acciones">
                <NButton
                  type="primary"
                  attr-type="submit"
                  :disabled="
                    ocupado ||
                    !correoValido ||
                    !proveedor ||
                    seg.solicitudesRestantes === 0 ||
                    !autorizado
                  "
                >
                  {{ t.enviarVerificacion }}
                </NButton>
                <NButton
                  v-if="cambiandoCorreo"
                  ghost
                  :disabled="ocupado"
                  @click="abrirCorreo('cambiar')"
                >
                  {{ t.cancelar }}
                </NButton>
              </div>
              <small class="ayuda">{{
                t.restantes.replace('{n}', String(seg.solicitudesRestantes))
              }}</small>
            </form>
            <form
              v-if="esperandoCodigo || seg.codigoPendiente === 'vincular'"
              class="formulario"
              @submit.prevent="verificar"
            >
              <label class="campo">
                <span class="nombre">{{ t.codigo }}</span>
                <NInput
                  v-model:value="codigoCorreo"
                  :maxlength="8"
                  :allow-input="SOLO_DIGITOS"
                  :input-props="{ inputmode: 'numeric', autocomplete: 'one-time-code' }"
                  :aria-label="t.codigo"
                />
              </label>
              <div class="acciones">
                <NButton
                  type="primary"
                  attr-type="submit"
                  :disabled="ocupado || codigoCorreo.trim().length !== 8"
                >
                  {{ t.verificar }}
                </NButton>
              </div>
            </form>
          </template>
        </template>
      </div>
    </SeccionPlegable>
  </div>
</template>

<style scoped>
.pestana {
  display: flex;
  flex-direction: column;
  gap: var(--wc-rejilla-hueco);
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.ayuda {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
small.ayuda {
  display: block;
  font-size: var(--wc-texto-xs);
}
.ayuda.aviso {
  color: var(--texto-aviso);
}
.ayuda.error {
  color: var(--texto-error);
}
.estado {
  margin: 0;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.formulario {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  max-width: 420px;
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.metodos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-4);
}
.codigo {
  align-self: stretch;
}
.nombre {
  font-weight: 500;
  font-size: var(--wc-texto-sm);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  align-items: center;
}
.nota {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid color-mix(in srgb, var(--texto-aviso) 45%, transparent);
  background: color-mix(in srgb, var(--texto-aviso) 10%, transparent);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.nota-botones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.nota.error {
  border-color: color-mix(in srgb, var(--texto-error) 45%, transparent);
  background: color-mix(in srgb, var(--texto-error) 10%, transparent);
}
.nota.error strong {
  color: var(--texto-error);
}
</style>

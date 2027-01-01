<script setup lang="ts">
import {
  NAlert,
  NButton,
  NFormItem,
  NInput,
  NModal,
  useMessage,
  NRadio,
  NRadioGroup,
  NSwitch,
  useDialog,
  NIcon,
} from 'naive-ui';
import { TrashOutline } from '@vicons/ionicons5';
import { dominioPublicoValido, nombreTunelValido, tokenTunelValido } from '@pel/core';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';
import type { EstadoClaveIa, Sitio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { motivoNoGuardar } from '../utilidades/guardarTunel';

const props = defineProps<{ show: boolean; sitio: Sitio }>();
const emit = defineEmits<{ 'update:show': [valor: boolean] }>();

const t = textos.tunel;
const { ejecutar, ocupado } = useAccion();
const mensaje = useMessage();

type Elegido = 'cloudflare-rapido' | 'cloudflare-nombre' | 'ngrok' | 'expose' | 'tailscale';
const elegido = ref<Elegido>('cloudflare-rapido');
/** Tailscale: Serve (solo la tailnet, por defecto) o Funnel (todo internet). */
const modoTailscale = ref<'serve' | 'funnel'>('serve');
const token = ref('');
/** Con un token guardado solo se ve la máscara (••••1234); «Cambiar» abre el campo. */
const cambiandoToken = ref(false);
const estadoToken = ref<EstadoClaveIa>({ configurada: false, final: null });
const tokenOk = computed(() => tokenTunelValido(token.value.trim()));
const conToken = computed(() => elegido.value === 'ngrok' || elegido.value === 'expose');
const nombre = ref('');
const dominio = ref('');
/** «Abrir al iniciar»: solo para un túnel con nombre YA guardado en este sitio. */
const abrirAlIniciar = ref(false);
const tunelNombreGuardado = computed(() => props.sitio.tunel?.proveedor === 'cloudflare-nombre');
const cuenta = ref<{ disponible: boolean; conectada: boolean }>({
  disponible: false,
  conectada: false,
});
const aviso = ref<string | null>(null);

/** Las mismas reglas que valida el núcleo (que vuelve a validar al crear). */
const nombreOk = computed(() => nombreTunelValido(nombre.value));
const dominioOk = computed(() => dominioPublicoValido(dominio.value));

const dialog = useDialog();

/** Olvidar o recrear: siempre se confirma antes (el núcleo lo exige también). */
function confirmarTunel(accion: 'olvidar' | 'recrear' | 'olvidar-aqui'): void {
  const n = props.sitio.tunel?.nombre;
  if (!n) return;
  dialog.warning({
    title:
      accion === 'recrear'
        ? t.recrearTitulo
        : accion === 'olvidar'
          ? t.olvidarTitulo
          : t.olvidarAquiTitulo,
    content:
      accion === 'recrear'
        ? t.recrearTexto(n)
        : accion === 'olvidar'
          ? t.olvidarTexto(n)
          : t.olvidarAquiTexto(n),
    positiveText:
      accion === 'recrear' ? t.recrear : accion === 'olvidar' ? t.olvidar : t.olvidarAqui,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: () => {
      void ejecutar(
        `tunel-${accion}`,
        async () => {
          if (accion === 'recrear') await api().tuneles.recrearCloudflare(n, true);
          else await api().tuneles.olvidarCloudflare(n, true, accion === 'olvidar');
          return true;
        },
        { tituloError: t.opciones },
      );
    },
  });
}

async function leerCuenta(): Promise<void> {
  try {
    cuenta.value = await api().tuneles.cuentaCloudflare();
  } catch {
    cuenta.value = { disponible: false, conectada: false };
  }
}

watch(
  () => props.show,
  (visible) => {
    if (!visible) return;
    aviso.value = null;
    elegido.value = props.sitio.tunel?.proveedor ?? 'cloudflare-rapido';
    modoTailscale.value = props.sitio.tunel?.modo === 'funnel' ? 'funnel' : 'serve';
    token.value = '';
    cambiandoToken.value = false;
    nombre.value = props.sitio.tunel?.nombre ?? '';
    dominio.value = props.sitio.tunel?.dominio ?? '';
    abrirAlIniciar.value = props.sitio.tunel?.abrirAlIniciar === true;
    void leerCuenta();
  },
  { immediate: true },
);

/** Del token solo se ve si hay uno y sus 4 últimos caracteres. */
async function leerToken(): Promise<void> {
  const p = elegido.value;
  if (p !== 'ngrok' && p !== 'expose') return;
  try {
    estadoToken.value = await api().tuneles.estadoToken(p);
  } catch {
    estadoToken.value = { configurada: false, final: null };
  }
}
watch(elegido, () => void leerToken(), { immediate: true });

async function guardarToken(): Promise<void> {
  const p = elegido.value;
  if (p !== 'ngrok' && p !== 'expose') return;
  const valor = token.value.trim();
  const estado = await ejecutar('tunel-token', () => api().tuneles.guardarToken(p, valor), {
    tituloError: t.opciones,
  });
  // El campo se vacía siempre: el token ya no vuelve a verse.
  token.value = '';
  if (estado) {
    estadoToken.value = estado;
    cambiandoToken.value = false;
    mensaje.success(t.tokenGuardadoOk);
  }
}

async function borrarToken(): Promise<void> {
  const p = elegido.value;
  if (p !== 'ngrok' && p !== 'expose') return;
  await ejecutar('tunel-token-borrar', () => api().tuneles.borrarToken(p), {
    tituloError: t.opciones,
  });
  await leerToken();
}

/** Éxito de «Guardar»: aviso breve y el diálogo se cierra (un error se queda aquí, con su aviso). */
function terminar(texto: string): void {
  aviso.value = texto;
  mensaje.success(texto);
  emit('update:show', false);
}

async function usarProveedor(): Promise<boolean> {
  const p = elegido.value;
  if (p !== 'ngrok' && p !== 'expose' && p !== 'tailscale') return false;
  const ok = await ejecutar(
    'tunel-proveedor',
    async () => {
      await api().tuneles.usarProveedor(
        props.sitio.id,
        p,
        p === 'tailscale' ? modoTailscale.value : undefined,
      );
      return true;
    },
    { tituloError: t.opciones },
  );
  if (ok) terminar(t.guardadoProveedor);
  return ok === true;
}

/** La URL de autorización llega en cuanto cloudflared la muestra. */
const urlAutorizacion = ref<string | null>(null);
let bajaAutorizacion: (() => void) | null = null;
onMounted(() => {
  bajaAutorizacion = api().on('tunel:autorizacion', (e) => {
    urlAutorizacion.value = e.url;
  });
});
onBeforeUnmount(() => bajaAutorizacion?.());

async function conectar(): Promise<void> {
  urlAutorizacion.value = null;
  await ejecutar('tunel-conectar', () => api().tuneles.conectarCloudflare(), {
    tituloError: t.opciones,
  });
  urlAutorizacion.value = null;
  await leerCuenta();
}

async function cancelarConexion(): Promise<void> {
  await ejecutar('tunel-cancelar', () => api().tuneles.cancelarConexionCloudflare());
}

function abrirAutorizacion(): void {
  if (urlAutorizacion.value)
    void ejecutar('tunel-url', () => api().sistema.abrirUrl(urlAutorizacion.value!));
}

function copiarAutorizacion(): void {
  if (urlAutorizacion.value) {
    void ejecutar('tunel-copiar', () => api().sistema.copiar(urlAutorizacion.value!), {
      exito: textos.acciones.copiado,
    });
  }
}

async function desconectar(): Promise<void> {
  await ejecutar('tunel-desconectar', () => api().tuneles.desconectarCloudflare(), {
    tituloError: t.opciones,
  });
  await leerCuenta();
}

async function crear(): Promise<boolean> {
  const ok = await ejecutar(
    'tunel-crear',
    async () => {
      await api().tuneles.configurarCloudflare(props.sitio.id, nombre.value, dominio.value);
      return true;
    },
    { tituloError: t.opciones },
  );
  if (ok) terminar(t.guardadoNombre);
  return ok === true;
}

async function usarRapido(): Promise<boolean> {
  const ok = await ejecutar(
    'tunel-rapido',
    async () => {
      await api().tuneles.usarTunelRapido(props.sitio.id);
      return true;
    },
    { tituloError: t.opciones },
  );
  if (ok) terminar(t.guardadoRapido);
  return ok === true;
}

/** Por qué no se puede guardar todavía (el botón queda desactivado y se explica). */
const motivo = computed(() =>
  motivoNoGuardar({
    elegido: elegido.value,
    nombre: nombre.value,
    dominio: dominio.value,
    cuentaConectada: cuenta.value.conectada,
    token: token.value,
    tokenGuardado: estadoToken.value.configurada,
  }),
);
const textoMotivo = computed(() =>
  motivo.value === 'token'
    ? t.guardarSinToken
    : motivo.value === 'cuenta'
      ? t.guardarSinCuenta
      : null,
);

/**
 * «Abrir al iniciar»: al encender pide confirmación (publica en cada arranque); al apagar no. El
 * ajuste se guarda al instante, aparte de «Guardar» del proveedor.
 */
function cambiarAbrirAlIniciar(valor: string | number | boolean): void {
  const activo = valor === true;
  if (!activo) {
    void aplicarAbrirAlIniciar(false);
    return;
  }
  dialog.warning({
    title: t.abrirAlIniciarConfirmTitulo,
    content: t.abrirAlIniciarConfirmTexto(props.sitio.dominio),
    positiveText: t.abrirAlIniciarConfirmar,
    positiveButtonProps: { type: 'primary' },
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: () => {
      void aplicarAbrirAlIniciar(true);
    },
  });
}

async function aplicarAbrirAlIniciar(activo: boolean): Promise<void> {
  const ok = await ejecutar(
    'tunel-abrir-al-iniciar',
    async () => {
      await api().tuneles.fijarAbrirAlIniciar(props.sitio.id, activo, activo);
      return true;
    },
    { tituloError: t.opciones },
  );
  if (ok) {
    abrirAlIniciar.value = activo;
    mensaje.success(activo ? t.abrirAlIniciarOk : t.abrirAlIniciarApagadoOk);
  }
}

/** Guarda el proveedor elegido (con su token o su nombre si hace falta). */
async function guardar(): Promise<void> {
  if (motivo.value !== null) return;
  if ((elegido.value === 'ngrok' || elegido.value === 'expose') && token.value.trim()) {
    await guardarToken();
    if (!estadoToken.value.configurada) return;
  }
  if (elegido.value === 'cloudflare-nombre') await crear();
  else if (elegido.value === 'cloudflare-rapido') await usarRapido();
  else await usarProveedor();
}
</script>

<template>
  <NModal
    :show="show"
    preset="card"
    :title="t.opcionesDe(sitio.dominio)"
    :style="{ width: 'min(520px, 94vw)' }"
    :segmented="{ content: true }"
    @update:show="emit('update:show', $event)"
  >
    <NFormItem :label="t.proveedor">
      <NRadioGroup v-model:value="elegido" name="proveedor-tunel">
        <div class="opciones">
          <NRadio value="cloudflare-rapido">
            <strong>{{ t.proveedorRapido }}</strong>
            <span class="ayuda">{{ t.proveedorRapidoAyuda }}</span>
          </NRadio>
          <NRadio value="cloudflare-nombre" :disabled="!cuenta.disponible">
            <strong>{{ t.proveedorNombre }}</strong>
            <span class="ayuda">{{ t.proveedorNombreAyuda }}</span>
          </NRadio>
          <NRadio value="ngrok">
            <strong>ngrok</strong>
            <span class="ayuda">{{ t.proveedorNgrokAyuda }}</span>
          </NRadio>
          <NRadio value="expose">
            <strong>Expose</strong>
            <span class="ayuda">{{ t.proveedorExposeAyuda }}</span>
          </NRadio>
          <NRadio value="tailscale">
            <strong>Tailscale</strong>
            <span class="ayuda">{{ t.proveedorTailscaleAyuda }}</span>
          </NRadio>
        </div>
      </NRadioGroup>
    </NFormItem>

    <template v-if="elegido === 'cloudflare-nombre'">
      <p class="estado" role="status">
        {{ cuenta.conectada ? t.cuentaConectada : t.cuentaSinConectar }}
      </p>
      <div class="fila">
        <NButton
          v-if="!cuenta.conectada"
          type="primary"
          :loading="ocupado('tunel-conectar')"
          @click="conectar"
        >
          {{ t.conectar }}
        </NButton>
        <NButton
          v-else
          type="error"
          ghost
          :loading="ocupado('tunel-desconectar')"
          @click="desconectar"
        >
          {{ t.desconectar }}
        </NButton>
      </div>
      <p v-if="!cuenta.conectada" class="ayuda">
        {{ ocupado('tunel-conectar') ? t.conectando : t.conectarAyuda }}
      </p>
      <div v-if="ocupado('tunel-conectar')" class="fila" role="group" :aria-label="t.autorizacion">
        <template v-if="urlAutorizacion">
          <NButton ghost type="primary" size="small" @click="abrirAutorizacion">{{
            t.abrirAutorizacion
          }}</NButton>
          <NButton size="small" type="info" ghost @click="copiarAutorizacion">{{
            t.copiarAutorizacion
          }}</NButton>
        </template>
        <NButton size="small" quaternary type="error" @click="cancelarConexion">{{
          t.cancelarConexion
        }}</NButton>
      </div>

      <template v-if="cuenta.conectada">
        <NFormItem
          :label="t.nombreTunel"
          :feedback="t.nombreTunelAyuda"
          :validation-status="nombre && !nombreOk ? 'error' : undefined"
        >
          <NInput v-model:value="nombre" placeholder="wolf-dev" :maxlength="63" />
        </NFormItem>
        <NFormItem
          :label="t.dominioPublico"
          :feedback="t.dominioPublicoAyuda"
          :validation-status="dominio && !dominioOk ? 'error' : undefined"
        >
          <NInput v-model:value="dominio" placeholder="demo.midominio.com" :maxlength="253" />
        </NFormItem>
        <div class="fila">
          <template v-if="sitio.tunel?.nombre">
            <NButton
              type="warning"
              ghost
              :loading="ocupado('tunel-recrear')"
              @click="confirmarTunel('recrear')"
            >
              {{ t.recrear }}
            </NButton>
            <NButton
              ghost
              type="error"
              :loading="ocupado('tunel-olvidar')"
              @click="confirmarTunel('olvidar')"
            >
              <template #icon
                ><NIcon><TrashOutline /></NIcon
              ></template>
              {{ t.olvidar }}
            </NButton>
            <NButton
              type="warning"
              ghost
              :loading="ocupado('tunel-olvidar-aqui')"
              @click="confirmarTunel('olvidar-aqui')"
            >
              {{ t.olvidarAqui }}
            </NButton>
          </template>
        </div>
        <NFormItem
          v-if="tunelNombreGuardado"
          :label="t.abrirAlIniciar"
          :feedback="t.abrirAlIniciarAyuda"
        >
          <NSwitch
            :value="abrirAlIniciar"
            :loading="ocupado('tunel-abrir-al-iniciar')"
            @update:value="cambiarAbrirAlIniciar"
          />
        </NFormItem>
      </template>
    </template>

    <template v-else-if="conToken">
      <p class="ayuda">
        {{ elegido === 'ngrok' ? t.ngrokAyuda : t.exposeAyudaInstalacion }}
      </p>
      <p class="estado" role="status">
        {{ estadoToken.configurada ? t.tokenGuardado(estadoToken.final ?? '') : t.tokenSinGuardar }}
      </p>
      <div
        v-if="estadoToken.configurada && !cambiandoToken"
        class="fila"
        data-testid="tunel-token-fila"
      >
        <code class="mascara" data-testid="tunel-token-mascara"
          >••••{{ estadoToken.final ?? '' }}</code
        >
        <NButton
          type="warning"
          ghost
          data-testid="tunel-token-cambiar"
          @click="cambiandoToken = true"
        >
          {{ t.tokenCambiar }}
        </NButton>
        <NButton ghost type="error" :loading="ocupado('tunel-token-borrar')" @click="borrarToken">
          <template #icon
            ><NIcon><TrashOutline /></NIcon
          ></template>
          {{ t.borrarToken }}
        </NButton>
      </div>
      <NFormItem
        v-else
        :label="elegido === 'ngrok' ? t.tokenNgrok : t.tokenExpose"
        :feedback="t.tokenAyuda"
        :validation-status="token && !tokenOk ? 'error' : undefined"
      >
        <NInput
          v-model:value="token"
          type="password"
          show-password-on="click"
          autocomplete="off"
          :maxlength="200"
          :placeholder="t.tokenPlaceholder"
        />
      </NFormItem>
      <div v-if="!estadoToken.configurada || cambiandoToken" class="fila">
        <NButton
          type="primary"
          :disabled="!tokenOk"
          :loading="ocupado('tunel-token')"
          @click="guardarToken"
        >
          {{ t.guardarToken }}
        </NButton>
        <NButton v-if="cambiandoToken" ghost @click="cambiandoToken = false">
          {{ textos.acciones.cancelar }}
        </NButton>
      </div>
    </template>

    <template v-else-if="elegido === 'tailscale'">
      <NFormItem :label="t.tailscaleAlcance">
        <NRadioGroup v-model:value="modoTailscale" name="modo-tailscale">
          <div class="opciones">
            <NRadio value="serve">
              <strong>{{ t.tailscaleServe }}</strong>
              <span class="ayuda">{{ t.tailscaleServeAyuda }}</span>
            </NRadio>
            <NRadio value="funnel">
              <strong>{{ t.tailscaleFunnel }}</strong>
              <span class="ayuda">{{ t.tailscaleFunnelAyuda }}</span>
            </NRadio>
          </div>
        </NRadioGroup>
      </NFormItem>
      <NAlert v-if="modoTailscale === 'funnel'" type="warning" class="aviso">
        {{ t.tailscaleFunnelAviso }}
      </NAlert>
      <p class="ayuda">{{ t.tailscaleAyudaInstalacion }}</p>
    </template>

    <NAlert type="info" class="aviso">{{ t.cambiarCierra }}</NAlert>
    <p v-if="aviso" class="estado" role="status">{{ aviso }}</p>

    <template #footer>
      <div class="pie">
        <span v-if="textoMotivo" class="motivo" role="status">{{ textoMotivo }}</span>
        <NButton ghost @click="emit('update:show', false)">
          {{ textos.acciones.cerrar }}
        </NButton>
        <NButton
          type="primary"
          data-testid="tunel-guardar"
          :disabled="motivo !== null"
          :loading="
            ocupado('tunel-crear') ||
            ocupado('tunel-rapido') ||
            ocupado('tunel-proveedor') ||
            ocupado('tunel-token')
          "
          @click="guardar"
        >
          {{ textos.acciones.guardar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.opciones {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ayuda {
  display: block;
  font-size: 12px;
  opacity: 0.75;
}
.estado {
  margin: var(--wc-esp-2) 0;
  font-size: 13px;
}
.mascara {
  align-self: center;
  font-family: ui-monospace, Consolas, monospace;
}
.fila {
  display: flex;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-2);
}
.aviso {
  margin-top: 14px;
}
.pie {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
.motivo {
  margin-right: auto;
  font-size: 12px;
  opacity: 0.75;
}
</style>

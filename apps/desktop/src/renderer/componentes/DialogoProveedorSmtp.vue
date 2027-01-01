<script setup lang="ts">
import { KeyOutline, OpenOutline, TrashOutline } from '@vicons/ionicons5';
import {
  NButton,
  NForm,
  NFormItem,
  NIcon,
  NInput,
  NInputNumber,
  NModal,
  useDialog,
  useMessage,
  type SelectOption,
} from 'naive-ui';
import { computed, nextTick, ref, watch } from 'vue';
import type { PresetSmtp, ProveedorSmtpPublico } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import Desplegable from './Desplegable.vue';
import { conEj } from '../utilidades/ejemplo';

/**
 * Alta y edición de un proveedor SMTP. La clave se escribe en un campo de contraseña y va directo
 * al proceso principal al guardar; el campo se vacía siempre y nunca se rellena.
 */
const props = defineProps<{
  proveedor: ProveedorSmtpPublico | null;
  presets: PresetSmtp[];
  existentes: string[];
  /** Plantilla ya elegida al abrir (p. ej. 'gmail' desde la recuperación del PIN). */
  presetInicial?: string | null;
}>();
const mostrar = defineModel<boolean>('show', { required: true });
const emit = defineEmits<{
  guardado: [lista: ProveedorSmtpPublico[]];
  borrarClave: [proveedor: ProveedorSmtpPublico];
}>();

const t = textos.correo.proveedores.dialogo;
const tg = textos.r20.gmail;
const dialog = useDialog();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const OTRO = '__otro__';
const preset = ref<string>(OTRO);
const region = ref<string | null>(null);
const nombre = ref('');
const host = ref('');
const puerto = ref<number | null>(587);
const seguridad = ref<'tls' | 'starttls'>('starttls');
const usuario = ref('');
const remitente = ref('');
/** Id del proveedor nuevo: se fija en el primer intento para que un reintento no cree otro. */
const idNuevo = ref<string | null>(null);
/** Solo vive mientras el diálogo está abierto; se vacía al guardar o cerrar. */
const clave = ref('');
const intentado = ref(false);

const editando = computed(() => props.proveedor !== null);
const presetActual = computed(() => props.presets.find((p) => p.id === preset.value) ?? null);
const conRegion = computed(() => !!presetActual.value?.regiones);
const usuarioFijo = computed(() => presetActual.value?.usuarioFijo ?? null);
const opcionesPreset = computed<SelectOption[]>(() => [
  ...props.presets.map((p) => ({ value: p.id, label: p.nombre })),
  { value: OTRO, label: t.presetOtro },
]);
const opcionesRegion = computed<SelectOption[]>(() =>
  (presetActual.value?.regiones ?? []).map((r) => ({ value: r, label: r })),
);
const opcionesSeguridad = computed<SelectOption[]>(() => [
  { value: 'starttls', label: t.starttls },
  { value: 'tls', label: t.tls },
]);
const enmascarada = computed(() => props.proveedor?.clave.final ?? null);
const errorNombre = computed(() => (nombre.value.trim() ? null : t.nombreObligatorio));
const errorHost = computed(() => (host.value.trim() ? null : t.hostObligatorio));
const errorUsuario = computed(() => (usuario.value.trim() ? null : t.usuarioObligatorio));
const valido = computed(
  () => !errorNombre.value && !errorHost.value && !errorUsuario.value && puerto.value !== null,
);

function idDeNombre(): string {
  const base =
    nombre.value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 30) || 'smtp';
  let id = base;
  for (let i = 2; props.existentes.includes(id); i++) id = `${base}-${i}`;
  return id;
}

watch(mostrar, (v) => {
  clave.value = '';
  intentado.value = false;
  if (!v) return;
  const p = props.proveedor;
  preset.value = OTRO;
  const inicial = props.presetInicial;
  if (!p && inicial && props.presets.some((x) => x.id === inicial)) {
    // Después de vaciar el formulario: el watch de `preset` lo rellena con la plantilla.
    void nextTick(() => (preset.value = inicial));
  }
  region.value = null;
  nombre.value = p?.nombre ?? '';
  host.value = p?.host ?? '';
  puerto.value = p?.puerto ?? 587;
  seguridad.value = p?.seguridad ?? 'starttls';
  usuario.value = p?.usuario ?? '';
  remitente.value = p?.remitente ?? '';
  idNuevo.value = null;
});

watch(preset, (id) => {
  const p = props.presets.find((x) => x.id === id);
  if (!p || editando.value) return;
  nombre.value = p.nombre;
  puerto.value = p.puerto;
  seguridad.value = p.seguridad;
  usuario.value = p.usuarioFijo ?? '';
  region.value = p.regiones ? (p.regiones[0] ?? null) : null;
  host.value = p.regiones ? '' : p.host;
});

watch(region, (r) => {
  const p = presetActual.value;
  if (p?.regiones && r) host.value = p.host.replace('{region}', r);
});

watch(seguridad, (s, antes) => {
  // Los puertos de siempre: 465 con TLS directo y 587 con STARTTLS.
  if (editando.value || presetActual.value) return;
  if (s === 'tls' && puerto.value === 587) puerto.value = 465;
  if (s === 'starttls' && puerto.value === 465 && antes === 'tls') puerto.value = 587;
});

function confirmar(o: { titulo: string; texto: string; boton: string }): Promise<boolean> {
  return new Promise((resolver) => {
    dialog.warning({
      title: o.titulo,
      content: o.texto,
      positiveText: o.boton,
      negativeText: textos.acciones.cancelar,
      autoFocus: false,
      onPositiveClick: () => resolver(true),
      onNegativeClick: () => resolver(false),
      onClose: () => resolver(false),
      onMaskClick: () => resolver(false),
    });
  });
}

function idElegido(): string {
  if (props.proveedor) return props.proveedor.id;
  idNuevo.value ??= idDeNombre();
  return idNuevo.value;
}

async function guardarConfig(): Promise<ProveedorSmtpPublico[] | null> {
  const datos = {
    id: idElegido(),
    nombre: nombre.value.trim(),
    host: host.value.trim().toLowerCase(),
    puerto: puerto.value ?? 587,
    seguridad: seguridad.value,
    usuario: usuario.value.trim(),
    ...(remitente.value.trim() ? { remitente: remitente.value.trim() } : {}),
  };
  const opciones: { confirmarRedLocal?: true; confirmarCambio?: true } = {};
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    try {
      return await api().correo.guardarProveedor(datos, opciones);
    } catch (e) {
      const codigo = (e as { codigo?: unknown }).codigo;
      if (codigo === 'correo.host_local' && !opciones.confirmarRedLocal) {
        const ok = await confirmar({
          titulo: t.redLocalTitulo,
          texto: t.redLocalTexto(datos.host),
          boton: t.redLocalConfirmar,
        });
        if (!ok) return null;
        opciones.confirmarRedLocal = true;
      } else if (codigo === 'correo.cambia_con_clave' && !opciones.confirmarCambio) {
        const ok = await confirmar({
          titulo: t.cambiaTitulo,
          texto: t.cambiaTexto(datos.host),
          boton: t.cambiaConfirmar,
        });
        if (!ok) return null;
        opciones.confirmarCambio = true;
      } else throw e;
    }
  }
  return null;
}

async function guardar(): Promise<void> {
  intentado.value = true;
  if (!valido.value || ocupado('guardar')) return;
  // El campo se vacía solo cuando el proceso principal confirma que guardó la clave: si algo
  // falla, no hay que escribirla otra vez.
  const nueva = clave.value.trim();
  const nombreGuardado = nombre.value.trim();
  const id = idElegido();
  const lista = await ejecutar('guardar', async () => {
    const l = await guardarConfig();
    if (!l) return null;
    if (nueva) {
      const estado = await api().correo.guardarClave(id, nueva);
      return l.map((p) => (p.id === id ? { ...p, clave: estado } : p));
    }
    return l;
  });
  if (lista) {
    clave.value = '';
    emit('guardado', lista);
    message.success(t.guardado(nombreGuardado));
    mostrar.value = false;
  }
}

/** Gmail: el remitente es la misma dirección con la que se entra (mientras no se cambie a mano). */
const esGmail = computed(() => preset.value === 'gmail' && !editando.value);
watch(usuario, (u, antes) => {
  if (esGmail.value && (remitente.value === '' || remitente.value === antes)) remitente.value = u;
});
/** La guía también sirve al volver a un Gmail que se quedó sin clave o con una que no vale. */
const conGuiaGmail = computed(
  () => esGmail.value || (editando.value && host.value.trim().toLowerCase() === 'smtp.gmail.com'),
);
/** Página oficial de Google para crear la contraseña de aplicación (no es la clave de la cuenta). */
const URL_CLAVE_APP_GOOGLE = 'https://myaccount.google.com/apppasswords';
function abrirClaveAppGoogle(): void {
  void ejecutar('documentacion', () => api().sistema.abrirUrl(URL_CLAVE_APP_GOOGLE));
}

function abrirDocumentacion(): void {
  const u = presetActual.value?.fuente;
  if (u) void ejecutar('documentacion', () => api().sistema.abrirUrl(u));
}
</script>

<template>
  <NModal
    v-model:show="mostrar"
    preset="card"
    :title="proveedor ? t.editar(proveedor.nombre) : t.nuevo"
    size="small"
    :bordered="false"
    :mask-closable="!ocupado('guardar')"
    :style="{ width: '540px', maxWidth: 'calc(100vw - 32px)' }"
  >
    <NForm label-placement="top" :show-require-mark="false" @submit.prevent="guardar">
      <NFormItem v-if="!editando" :label="t.preset" :feedback="t.presetAyuda">
        <Desplegable v-model:value="preset" :options="opcionesPreset" />
        <a
          v-if="presetActual"
          class="doc"
          :href="presetActual.fuente"
          @click.prevent="abrirDocumentacion"
          >{{ t.documentacion }}</a
        >
      </NFormItem>
      <!-- Gmail paso a paso: lo que más cuesta es la contraseña de aplicación. -->
      <div v-if="conGuiaGmail" class="guia" data-guia-gmail role="note">
        <strong>{{ tg.titulo }}</strong>
        <ol>
          <li>{{ tg.paso1 }}</li>
          <li>
            {{ tg.paso2 }}
            <div class="paso-accion">
              <NButton
                size="tiny"
                type="primary"
                ghost
                data-clave-app-google
                @click="abrirClaveAppGoogle"
              >
                <template #icon
                  ><NIcon><OpenOutline /></NIcon
                ></template>
                {{ tg.boton }}
              </NButton>
            </div>
          </li>
          <li>{{ tg.paso3 }}</li>
        </ol>
      </div>
      <NFormItem v-if="conRegion && !editando" :label="t.region">
        <Desplegable v-model:value="region" :options="opcionesRegion" />
      </NFormItem>
      <NFormItem
        :label="t.nombre"
        :validation-status="intentado && errorNombre ? 'error' : undefined"
        :feedback="intentado && errorNombre ? errorNombre : undefined"
      >
        <NInput v-model:value="nombre" :maxlength="60" :placeholder="conEj('Mailtrap')" />
      </NFormItem>
      <div class="par">
        <NFormItem
          :label="t.host"
          class="host"
          :feedback="intentado && errorHost ? errorHost : t.hostAyuda"
          :validation-status="intentado && errorHost ? 'error' : undefined"
        >
          <NInput
            v-model:value="host"
            :maxlength="253"
            placeholder="smtp.ejemplo.com"
            :input-props="{ spellcheck: false, autocomplete: 'off' }"
            class="mono"
          />
        </NFormItem>
        <NFormItem :label="t.puerto" class="puerto">
          <NInputNumber v-model:value="puerto" :min="1" :max="65535" :show-button="false" />
        </NFormItem>
      </div>
      <NFormItem :label="t.seguridad" :feedback="t.seguridadAyuda">
        <Desplegable v-model:value="seguridad" :options="opcionesSeguridad" />
      </NFormItem>
      <NFormItem
        :label="t.usuario"
        :feedback="usuarioFijo ? t.usuarioFijoAyuda : undefined"
        :validation-status="intentado && errorUsuario ? 'error' : undefined"
      >
        <NInput
          v-model:value="usuario"
          :maxlength="256"
          :placeholder="conEj(esGmail ? 'tucorreo@gmail.com' : 'apikey-123')"
          :input-props="{ spellcheck: false, autocomplete: 'off' }"
          class="mono"
        />
      </NFormItem>
      <NFormItem :label="t.remitente" :feedback="t.remitenteAyuda">
        <NInput
          v-model:value="remitente"
          :maxlength="254"
          :placeholder="conEj('pruebas@mi-dominio.com')"
          :input-props="{ type: 'email', spellcheck: false, autocomplete: 'off' }"
          class="mono"
        />
      </NFormItem>
      <NFormItem
        :label="t.clave"
        :feedback="enmascarada ? t.claveGuardada(enmascarada) : t.claveAyuda"
      >
        <NInput
          v-model:value="clave"
          type="password"
          :maxlength="4096"
          :placeholder="t.claveNueva"
          :input-props="{ spellcheck: false, autocomplete: 'off' }"
          class="mono"
        >
          <template #prefix
            ><NIcon><KeyOutline /></NIcon
          ></template>
        </NInput>
      </NFormItem>
      <p class="ayuda">{{ t.claveSinEspacios }}</p>
      <button type="submit" hidden />
    </NForm>
    <template #footer>
      <div class="pie">
        <NButton
          v-if="proveedor?.clave.configurada"
          ghost
          type="error"
          @click="emit('borrarClave', proveedor)"
        >
          <template #icon
            ><NIcon><TrashOutline /></NIcon
          ></template>
          {{ t.borrarClave }}
        </NButton>
        <span class="separador" />
        <NButton ghost :disabled="ocupado('guardar')" @click="mostrar = false">
          {{ textos.acciones.cancelar }}
        </NButton>
        <NButton type="primary" :loading="ocupado('guardar')" @click="guardar">
          {{ t.guardar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.mono :deep(input) {
  font-family: var(--fuente-mono);
}
.par {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 110px;
  gap: 0 var(--wc-esp-3);
}
/* Aire bajo el texto de ayuda (feedback) de cada campo, para que no quede pegado a la etiqueta del
   campo siguiente (16.2). */
:deep(.n-form-item) {
  margin-bottom: var(--wc-esp-2);
}
.doc {
  margin-left: var(--wc-esp-3);
  font-size: 12px;
  white-space: nowrap;
}
.guia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-3);
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  font-size: var(--wc-texto-sm);
}
.guia ol {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding-inline-start: 1.2em;
}
.paso-accion {
  margin-top: var(--wc-esp-2);
}
.ayuda {
  margin: -6px 0 0;
  font-size: 12px;
  opacity: 0.75;
}
.pie {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.separador {
  flex: 1;
}
</style>

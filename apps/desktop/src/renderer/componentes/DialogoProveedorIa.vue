<script setup lang="ts">
import { KeyOutline, TrashOutline } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NForm,
  NFormItem,
  NIcon,
  NInput,
  NModal,
  useDialog,
  useMessage,
  type SelectOption,
} from 'naive-ui';
import Desplegable from './Desplegable.vue';
import { computed, ref, watch } from 'vue';
import type { ConfigProveedorIa, ProveedorIaPublico } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useIa } from '../stores/ia';
import {
  claveEnmascarada,
  documentacionDePreset,
  hostPrivadoDe,
  idDeNombre,
  PRESETS_COMPATIBLES,
  TIPOS_CON_CLAVE,
  TIPOS_NUBE,
  URL_POR_DEFECTO,
  urlBaseValida,
  urlEfectiva,
  type TipoNube,
} from '../utilidades/ia';
import { conEj } from '../utilidades/ejemplo';

/**
 * Alta y edición de un proveedor en la nube. La clave se escribe en un campo de contraseña y
 * va directo al proceso principal al guardar; el campo se vacía siempre y nunca se rellena.
 */
const props = defineProps<{
  proveedor: ProveedorIaPublico | null;
  /** Plantilla (nombre de un preset compatible) con la que se abre un proveedor nuevo. */
  presetInicial?: string | null;
}>();
const mostrar = defineModel<boolean>('show', { required: true });
const emit = defineEmits<{ borrarClave: [proveedor: ProveedorIaPublico] }>();

const t = textos.ia.dialogo;
const dialog = useDialog();
const message = useMessage();
const ia = useIa();
const { ejecutar, ocupado } = useAccion();

const tipo = ref<TipoNube>('openai');
const preset = ref<string | null>(null);
const nombre = ref('');
const urlBase = ref('');
const modelo = ref('');
/** Solo vive mientras el diálogo está abierto; se vacía al guardar o cerrar. */
const clave = ref('');
const intentado = ref(false);
/** «Avanzado» (dirección del servicio y modelo) se abre solo si ya hay algo escrito al editar. */
const avanzadoAbierto = ref(false);

const editando = computed(() => props.proveedor !== null);
const opcionesTipo = computed<SelectOption[]>(() =>
  TIPOS_NUBE.map((v) => ({ value: v, label: textos.ia.tipos[v] ?? v })),
);
const opcionesPreset = computed<SelectOption[]>(() => [
  ...PRESETS_COMPATIBLES.map((p) => ({ value: p.nombre, label: p.nombre })),
  { value: '', label: t.presetOtro },
]);
const enmascarada = computed(() => (props.proveedor ? claveEnmascarada(props.proveedor) : null));
/** La URL (la escrita o la del tipo) apunta a un equipo de la red local o a enlace local. */
const hostPrivado = computed(() =>
  hostPrivadoDe(urlBase.value.trim() || (URL_POR_DEFECTO[tipo.value] ?? '')),
);
const errorUrl = computed(() => {
  const u = urlBase.value.trim();
  if (!u) return tipo.value === 'compatible' ? t.urlObligatoria : null;
  // La misma regla que el proceso principal: así el error sale junto al campo y no como un aviso genérico.
  return urlBaseValida(u) ? null : t.urlInvalida;
});
const errorNombre = computed(() => (nombre.value.trim() ? null : t.nombreObligatorio));
/** Tope de la clave: las reales miden decenas de caracteres; más de esto es haber pegado de más. */
const MAX_CLAVE = 512;
const errorClave = computed(() => {
  const c = clave.value;
  if (c.length > MAX_CLAVE) return t.claveLarga;
  // Si lleva un blanco o letras fuera de ASCII, el proceso principal la rechazaría al guardar.
  return c !== '' && !/^[!-~]+$/.test(c.trim()) ? t.claveMalFormada : null;
});
const placeholderUrl = computed(() => URL_POR_DEFECTO[tipo.value] ?? 'https://');
const documentacion = computed(() => documentacionDePreset(preset.value));
const valido = computed(() => !errorUrl.value && !errorNombre.value && !errorClave.value);

watch(mostrar, (v) => {
  clave.value = '';
  intentado.value = false;
  if (!v) return;
  const p = props.proveedor;
  tipo.value = p && p.tipo !== 'ollama' ? p.tipo : 'openai';
  nombre.value = p?.nombre ?? textos.ia.tipos['openai'] ?? 'OpenAI';
  urlBase.value = p?.urlBase ?? '';
  modelo.value = p?.modelo ?? '';
  avanzadoAbierto.value = !!p && (!!p.urlBase || !!p.modelo);
  preset.value = null;
  // Una plantilla de la guía: proveedor compatible ya relleno (solo falta la clave).
  const inicial = props.presetInicial;
  if (!p && inicial && PRESETS_COMPATIBLES.some((x) => x.nombre === inicial)) {
    tipo.value = 'compatible';
    preset.value = inicial;
  }
});

// Un tipo nuevo cambia el nombre sugerido solo si seguía el del tipo anterior.
watch(tipo, (nuevo, viejo) => {
  if (editando.value) return;
  if (!nombre.value.trim() || nombre.value === textos.ia.tipos[viejo]) {
    nombre.value = textos.ia.tipos[nuevo] ?? nuevo;
  }
  if (nuevo !== 'compatible') preset.value = null;
});

watch(preset, (p) => {
  const elegido = PRESETS_COMPATIBLES.find((x) => x.nombre === p);
  if (!elegido) return;
  nombre.value = elegido.nombre;
  urlBase.value = elegido.urlBase;
});

function datos(): ConfigProveedorIa {
  const existentes = (ia.proveedores ?? []).map((p) => p.id);
  return {
    id: props.proveedor?.id ?? idDeNombre(nombre.value, tipo.value, existentes),
    tipo: tipo.value,
    nombre: nombre.value.trim(),
    urlBase: urlBase.value.trim() || null,
    modelo: modelo.value.trim() || null,
  };
}

/** Diálogo aparte: la clave guardada se mandaría a otro servidor. */
function confirmarCambioUrl(url: string): Promise<boolean> {
  return new Promise((resolver) => {
    dialog.warning({
      title: t.urlCambiaTitulo,
      content: t.urlCambiaTexto(url),
      positiveText: t.urlCambiaConfirmar,
      negativeText: textos.acciones.cancelar,
      autoFocus: false,
      onPositiveClick: () => resolver(true),
      onNegativeClick: () => resolver(false),
      onClose: () => resolver(false),
      onMaskClick: () => resolver(false),
    });
  });
}

async function guardarConfig(c: ConfigProveedorIa): Promise<boolean> {
  const previo = props.proveedor;
  let confirmado = false;
  if (previo?.clave.configurada && urlEfectiva(previo) !== urlEfectiva(c)) {
    if (!(await confirmarCambioUrl(urlEfectiva(c) ?? ''))) return false;
    confirmado = true;
  }
  try {
    await ia.guardarProveedor(c, confirmado ? true : undefined);
    return true;
  } catch (e) {
    // El proceso principal también lo comprueba (p. ej. la lista estaba vieja).
    if ((e as { codigo?: unknown }).codigo !== 'ia.url_cambia_con_clave' || confirmado) throw e;
    if (!(await confirmarCambioUrl(urlEfectiva(c) ?? ''))) return false;
    await ia.guardarProveedor(c, true);
    return true;
  }
}

async function guardar(): Promise<void> {
  intentado.value = true;
  // La dirección de un proveedor no compatible vive en «Avanzado»: se abre para que se vea el error.
  if (errorUrl.value) avanzadoAbierto.value = true;
  if (!valido.value || ocupado('guardar')) return;
  const c = datos();
  // La clave sale del campo ya mismo: aunque algo falle, no queda en la pantalla.
  const nueva = clave.value.trim();
  clave.value = '';
  const ok = await ejecutar('guardar', async () => {
    if (!(await guardarConfig(c))) return false;
    if (nueva) await ia.guardarClave(c.id, nueva);
    return true;
  });
  if (ok) {
    message.success(t.guardado(c.nombre));
    mostrar.value = false;
  }
}

/** Abre la documentación del preset en el navegador externo (el mismo camino que otros enlaces). */
function abrirDocumentacion(): void {
  const u = documentacion.value;
  if (u) void ejecutar('documentacion', () => api().sistema.abrirUrl(u));
}

function borrarClave(): void {
  if (props.proveedor) emit('borrarClave', props.proveedor);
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
    :style="{ width: '520px', maxWidth: 'calc(100vw - 32px)' }"
  >
    <NForm label-placement="top" :show-require-mark="false" @submit.prevent="guardar">
      <NFormItem :label="t.tipo">
        <Desplegable v-model:value="tipo" :options="opcionesTipo" :disabled="editando" />
      </NFormItem>
      <NFormItem
        v-if="tipo === 'compatible' && !editando"
        :label="t.preset"
        :feedback="t.presetAyuda"
      >
        <Desplegable v-model:value="preset" :options="opcionesPreset" clearable />
        <a
          v-if="documentacion"
          class="doc"
          :href="documentacion"
          @click.prevent="abrirDocumentacion"
          >{{ t.documentacion }}</a
        >
      </NFormItem>
      <NFormItem
        :label="t.nombre"
        :feedback="intentado && errorNombre ? errorNombre : undefined"
        :validation-status="intentado && errorNombre ? 'error' : undefined"
      >
        <NInput
          v-model:value="nombre"
          :maxlength="60"
          :placeholder="conEj('OpenRouter')"
          :input-props="{ 'aria-invalid': intentado && errorNombre !== null }"
        />
      </NFormItem>
      <NFormItem
        v-if="tipo === 'compatible'"
        :label="t.urlBase"
        :feedback="intentado && errorUrl ? errorUrl : t.urlAyuda"
        :validation-status="intentado && errorUrl ? 'error' : undefined"
      >
        <NInput
          v-model:value="urlBase"
          :maxlength="500"
          :placeholder="placeholderUrl"
          :input-props="{ spellcheck: false, autocomplete: 'off' }"
          class="mono"
        />
      </NFormItem>
      <NFormItem
        :label="t.clave"
        :feedback="
          errorClave
            ? errorClave
            : enmascarada
              ? t.claveGuardada(enmascarada)
              : TIPOS_CON_CLAVE.has(tipo)
                ? t.claveAyuda
                : t.claveOpcional
        "
        :validation-status="errorClave ? 'error' : undefined"
      >
        <NInput
          v-model:value="clave"
          type="password"
          :maxlength="MAX_CLAVE + 1"
          :placeholder="t.claveNueva"
          :input-props="{ spellcheck: false, autocomplete: 'off' }"
          class="mono"
        >
          <template #prefix
            ><NIcon><KeyOutline /></NIcon
          ></template>
        </NInput>
      </NFormItem>
      <p v-if="enmascarada" class="ayuda">{{ t.claveAyuda }}</p>
      <!-- Lo que casi nunca hace falta tocar (G2i): dirección del servicio y modelo. -->
      <details
        class="avanzado"
        data-avanzado
        :open="avanzadoAbierto"
        @toggle="avanzadoAbierto = ($event.target as HTMLDetailsElement).open"
      >
        <summary>{{ t.avanzado }}</summary>
        <NFormItem
          v-if="tipo !== 'compatible'"
          :label="t.urlBase"
          :feedback="intentado && errorUrl ? errorUrl : t.urlAyuda"
          :validation-status="intentado && errorUrl ? 'error' : undefined"
        >
          <NInput
            v-model:value="urlBase"
            :maxlength="500"
            :placeholder="placeholderUrl"
            :input-props="{ spellcheck: false, autocomplete: 'off' }"
            class="mono"
          />
        </NFormItem>
        <NAlert v-if="hostPrivado" type="warning" :show-icon="false" class="aviso-host">
          {{ textos.iaProyecto.hostPrivado }}
        </NAlert>
        <NFormItem :label="t.modelo" :feedback="t.modeloAyuda">
          <NInput
            v-model:value="modelo"
            :maxlength="200"
            :placeholder="conEj('gpt-4o-mini')"
            :input-props="{ spellcheck: false, autocomplete: 'off' }"
            class="mono"
          />
        </NFormItem>
      </details>
      <button type="submit" hidden />
    </NForm>
    <template #footer>
      <div class="pie">
        <NButton v-if="enmascarada" quaternary type="error" size="small" @click="borrarClave">
          <template #icon
            ><NIcon><TrashOutline /></NIcon
          ></template>
          {{ t.borrarClave }}
        </NButton>
        <span class="separador" />
        <NButton :disabled="ocupado('guardar')" @click="mostrar = false">
          {{ textos.acciones.cancelar }}
        </NButton>
        <NButton type="success" :loading="ocupado('guardar')" @click="guardar">
          {{ t.guardar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.avanzado {
  margin-top: var(--wc-esp-3);
  margin-bottom: var(--wc-esp-3);
}
.avanzado summary {
  cursor: pointer;
  margin-bottom: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.aviso-host {
  margin-bottom: var(--wc-esp-3);
}
.mono :deep(input) {
  font-family: var(--fuente-mono);
}
.doc {
  margin-left: 12px;
  font-size: 12px;
  white-space: nowrap;
}
.ayuda {
  margin: -6px 0 0;
  font-size: 12px;
  opacity: 0.75;
}
.pie {
  display: flex;
  align-items: center;
  gap: 8px;
}
.separador {
  flex: 1;
}
</style>

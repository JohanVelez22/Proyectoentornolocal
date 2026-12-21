<script setup lang="ts">
import {
  CloudOutline,
  CloudUploadOutline,
  FolderOpenOutline,
  ServerOutline,
} from '@vicons/ionicons5';
import {
  NButton,
  NCheckbox,
  NIcon,
  NInput,
  NInputNumber,
  NModal,
  NStep,
  NSteps,
  NSwitch,
  useMessage,
  type SelectOption,
} from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type {
  ConfigCopias,
  DestinoCopias,
  ServicioNubeDirecta,
  SugerenciaNube,
} from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useCopias } from '../stores/copias';
import { MIN_CONTRASENA, problemaContrasena } from '../utilidades/copias';
import Desplegable from './Desplegable.vue';
import Segmentos from './Segmentos.vue';
import EstadoHecho from './comun/EstadoHecho.vue';

/**
 * Asistente de las copias de seguridad (G3d): Destino → Qué incluir → Cuándo y cifrado. La
 * primera vez se recorre entero; después se abre en el paso que se quiere cambiar y se puede
 * guardar desde cualquiera. Las claves de S3 y la contraseña solo viajan al proceso principal (se
 * guardan cifradas por el sistema) y se borran de aquí en cuanto se envían.
 */
const props = defineProps<{ paso: number }>();
const mostrar = defineModel<boolean>('show', { required: true });

const t = textos.copias;
const ta = textos.copias.asistente;
const OPCIONES = ['proyectos', 'git', 'bases', 'config'] as const;
/** Ejemplos de los campos de S3 (no son textos traducibles). */
const EJEMPLO = {
  endpoint: 'https://s3.eu-west-1.amazonaws.com',
  region: 'eu-west-1',
  prefijo: 'wolfcore/',
};
const copias = useCopias();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const actual = ref(1);
const sugerencias = ref<SugerenciaNube[]>([]);
/** Clave del destino elegido: `carpeta:<ruta>` o `s3`. */
const eleccion = ref<string | null>(null);
const carpetaOtra = ref<string | null>(null);
const servicioOtra = 'otra' as const;
const s3 = ref({ endpoint: '', region: '', bucket: '', prefijo: '', estiloRuta: true });
const clave = ref('');
const secreta = ref('');
/** Nube con la cuenta de la persona (rclone). */
const SERVICIOS_NUBE: ServicioNubeDirecta[] = [
  'google-drive',
  'onedrive',
  'dropbox',
  'mega',
  'pcloud',
  'box',
];
const CARPETA_NUBE = 'WolfCore Dev copias';
const nubeServicio = ref<ServicioNubeDirecta>('google-drive');
/** Cómo se sube a la nube: directamente (rclone) o por la aplicación de escritorio del servicio. */
const modoNube = ref<'directa' | 'app'>('directa');
/** Carpeta de la aplicación de escritorio elegida a mano (MEGA, pCloud, Box o una ruta distinta). */
const carpetaApp = ref<string | null>(null);
/** Páginas oficiales de descarga de cada aplicación de escritorio. */
const DESCARGA_APP: Record<ServicioNubeDirecta, string> = {
  'google-drive': 'https://www.google.com/drive/download/',
  onedrive: 'https://www.microsoft.com/microsoft-365/onedrive/download',
  dropbox: 'https://www.dropbox.com/install',
  mega: 'https://mega.io/desktop',
  pcloud: 'https://www.pcloud.com/download-free-online-cloud-file-storage.html',
  box: 'https://www.box.com/resources/downloads',
};
const sugerenciaApp = computed(() =>
  sugerencias.value.find((x) => (x.servicio as string) === nubeServicio.value),
);
const rutaApp = computed(() => carpetaApp.value ?? sugerenciaApp.value?.ruta ?? null);
const opcionesModo = computed(() => [
  { valor: 'directa' as const, etiqueta: ta.nubeDirecta, prueba: 'copias-nube-modo-directa' },
  { valor: 'app' as const, etiqueta: ta.nubeApp, prueba: 'copias-nube-modo-app' },
]);
const nubeCarpeta = ref(CARPETA_NUBE);
const nubeUsuario = ref('');
const nubeClave = ref('');
const programaNube = ref<'ok' | 'alterado' | 'ausente' | null>(null);
const conectando = ref(false);
const conClave = computed(() => nubeServicio.value === 'mega');
const nubeConectada = computed(() => copias.estado?.nube.servicio === nubeServicio.value);
const carpetaNubeValida = computed(() => {
  const c = nubeCarpeta.value.trim();
  return (
    c.length > 0 &&
    c.length <= 100 &&
    /^[\p{L}\p{N} ._()-]+$/u.test(c) &&
    !c.startsWith('.') &&
    !c.endsWith('.')
  );
});
const opcionesNube = computed<SelectOption[]>(() =>
  SERVICIOS_NUBE.map((s) => ({ value: s, label: t.servicios[s] })),
);
const incluir = ref<ConfigCopias['incluir']>({
  proyectos: true,
  git: false,
  bases: true,
  config: true,
});
const frecuencia = ref<ConfigCopias['frecuencia']>('manual');
const hora = ref('13:00');
const dia = ref(1);
const conservar = ref<number | null>(7);
const cifrar = ref(false);
const contrasena = ref('');
const repetida = ref('');
const recordar = ref(true);
const probado = ref(false);

const primeraVez = computed(() => !copias.estado?.config.destino);
const s3Guardadas = computed(
  () => !!copias.estado?.s3.claveGuardada && !!copias.estado?.s3.secretaGuardada,
);
const recordada = computed(() => !!copias.estado?.contrasenaRecordada);

function cargarDesdeEstado(): void {
  const c = copias.estado?.config;
  if (!c) return;
  incluir.value = { ...c.incluir };
  frecuencia.value = c.frecuencia;
  hora.value = c.hora;
  dia.value = c.dia;
  conservar.value = c.conservar;
  cifrar.value = c.cifrar;
  const d = c.destino;
  if (d?.tipo === 'carpeta' && d.servicio !== 'otra') {
    eleccion.value = 'nube';
    modoNube.value = 'app';
    nubeServicio.value = d.servicio;
    if (!sugerencias.value.some((s) => s.ruta === d.ruta)) carpetaApp.value = d.ruta;
  } else if (d?.tipo === 'carpeta') {
    eleccion.value = `carpeta:${d.ruta}`;
    carpetaOtra.value = d.ruta;
  } else if (d?.tipo === 'nube') {
    eleccion.value = 'nube';
    modoNube.value = 'directa';
    nubeServicio.value = d.servicio;
    nubeCarpeta.value = d.carpeta;
  } else if (d?.tipo === 's3') {
    eleccion.value = 's3';
    s3.value = {
      endpoint: d.endpoint,
      region: d.region,
      bucket: d.bucket,
      prefijo: d.prefijo,
      estiloRuta: d.estiloRuta,
    };
  }
}

watch(mostrar, async (v) => {
  if (!v) {
    limpiarSecretos();
    return;
  }
  actual.value = props.paso;
  probado.value = false;
  sugerencias.value = (await ejecutar('sugerencias', () => api().copias.sugerencias())) ?? [];
  if (!copias.estado?.config.destino && sugerencias.value[0]) {
    nubeServicio.value = sugerencias.value[0].servicio as ServicioNubeDirecta;
    modoNube.value = 'app';
  }
  cargarDesdeEstado();
  if (eleccion.value === 'nube' && modoNube.value === 'directa') await mirarProgramaNube();
});

function limpiarSecretos(): void {
  clave.value = '';
  secreta.value = '';
  contrasena.value = '';
  repetida.value = '';
  nubeClave.value = '';
}

async function mirarProgramaNube(): Promise<void> {
  programaNube.value = (await ejecutar('programa', () => api().copias.programaNube())) ?? null;
}

async function instalarProgramaNube(): Promise<void> {
  const ok = await ejecutar('instalar', async () => {
    await api().copias.instalarProgramaNube();
    return true;
  });
  if (ok) await mirarProgramaNube();
}

async function conectarNube(): Promise<void> {
  const sv = nubeServicio.value;
  const cred = conClave.value
    ? { usuario: nubeUsuario.value.trim(), clave: nubeClave.value }
    : undefined;
  conectando.value = true;
  try {
    const e = await ejecutar('conectar', () => api().copias.conectarNube(sv, cred));
    nubeClave.value = '';
    if (e) {
      copias.fijar(e);
      probado.value = false;
      message.success(ta.nubeConectada(t.servicios[sv]));
    }
  } finally {
    conectando.value = false;
  }
}

async function cancelarConexion(): Promise<void> {
  await api()
    .copias.cancelarConexionNube()
    .catch(() => undefined);
}

async function desconectarNube(): Promise<void> {
  const e = await ejecutar('desconectar', () => api().copias.desconectarNube());
  if (e) {
    copias.fijar(e);
    probado.value = false;
  }
}

const NOMBRES = computed<Record<string, string>>(() => ({ ...t.servicios }));

function elegir(e: string): void {
  eleccion.value = e;
  probado.value = false;
  if (e === 'nube' && modoNube.value === 'directa' && programaNube.value === null)
    void mirarProgramaNube();
}

watch(nubeServicio, () => {
  probado.value = false;
  carpetaApp.value = null;
});
watch(modoNube, (m) => {
  probado.value = false;
  if (m === 'directa' && programaNube.value === null) void mirarProgramaNube();
});

async function buscarApps(): Promise<void> {
  sugerencias.value = (await ejecutar('sugerencias', () => api().copias.sugerencias())) ?? [];
}

function descargarApp(): void {
  void api().sistema.abrirUrl(DESCARGA_APP[nubeServicio.value]);
}

async function elegirCarpetaApp(): Promise<void> {
  const r = await ejecutar('elegir', () => api().copias.elegirCarpeta());
  if (!r) return;
  carpetaApp.value = r;
  probado.value = false;
}

function mover(d: number): void {
  actual.value = Math.min(3, Math.max(1, actual.value + d));
}

async function elegirOtra(): Promise<void> {
  const r = await ejecutar('elegir', () => api().copias.elegirCarpeta());
  if (!r) return;
  carpetaOtra.value = r;
  eleccion.value = `carpeta:${r}`;
  probado.value = false;
}

/** El destino tal como se guardaría (sin claves). */
const destino = computed<DestinoCopias | null>(() => {
  const e = eleccion.value;
  if (!e) return null;
  if (e === 'nube' && modoNube.value === 'app') {
    const ruta = rutaApp.value;
    if (!ruta) return null;
    const sv = nubeServicio.value;
    const servicio = sv === 'onedrive' || sv === 'google-drive' || sv === 'dropbox' ? sv : 'otra';
    return { tipo: 'carpeta', servicio, ruta };
  }
  if (e === 'nube') {
    return { tipo: 'nube', servicio: nubeServicio.value, carpeta: nubeCarpeta.value.trim() };
  }
  if (e === 's3') {
    return {
      tipo: 's3',
      endpoint: s3.value.endpoint.trim(),
      region: s3.value.region.trim(),
      bucket: s3.value.bucket.trim(),
      prefijo: s3.value.prefijo.trim(),
      estiloRuta: s3.value.estiloRuta,
    };
  }
  const ruta = e.slice('carpeta:'.length);
  const s = sugerencias.value.find((x) => x.ruta === ruta);
  return { tipo: 'carpeta', servicio: s ? s.servicio : servicioOtra, ruta };
});

const s3Completo = computed(
  () =>
    eleccion.value !== 's3' ||
    (s3.value.endpoint.trim() !== '' &&
      s3.value.region.trim() !== '' &&
      s3.value.bucket.trim() !== '' &&
      (s3Guardadas.value || (clave.value.trim() !== '' && secreta.value.trim() !== ''))),
);
const nubeCompleta = computed(
  () =>
    eleccion.value !== 'nube' ||
    modoNube.value === 'app' ||
    (programaNube.value === 'ok' && nubeConectada.value && carpetaNubeValida.value),
);
const problema = computed(() =>
  cifrar.value && !recordada.value && (recordar.value || contrasena.value !== '')
    ? problemaContrasena(contrasena.value, repetida.value)
    : null,
);
const textoProblema = computed(() =>
  problema.value === 'corta'
    ? t.problemaCorta(MIN_CONTRASENA)
    : problema.value === 'distinta'
      ? t.problemaDistinta
      : null,
);

const pasoValido = computed(() => {
  if (actual.value === 1) return destino.value !== null && s3Completo.value && nubeCompleta.value;
  if (actual.value === 3) return conservar.value !== null && problema.value === null;
  return true;
});
const todoValido = computed(
  () =>
    destino.value !== null &&
    s3Completo.value &&
    nubeCompleta.value &&
    conservar.value !== null &&
    problema.value === null,
);

/** Manda las claves de S3 que se hayan escrito (y las borra de aquí). */
async function enviarClaves(): Promise<boolean> {
  if (eleccion.value !== 's3' || (clave.value.trim() === '' && secreta.value.trim() === ''))
    return true;
  const o: { clave?: string; secreta?: string } = {};
  if (clave.value.trim()) o.clave = clave.value.trim();
  if (secreta.value.trim()) o.secreta = secreta.value.trim();
  const r = await ejecutar('claves', async () => {
    await api().copias.guardarClavesS3(o);
    return true;
  });
  if (r) {
    clave.value = '';
    secreta.value = '';
  }
  return !!r;
}

async function probar(): Promise<void> {
  if (!destino.value || !s3Completo.value || !nubeCompleta.value) return;
  if (!(await enviarClaves())) return;
  const d = destino.value;
  const ok = await ejecutar('probar', async () => {
    await api().copias.probar(d);
    return true;
  });
  probado.value = !!ok;
  if (ok) message.success(t.probarOk);
}

async function guardar(): Promise<void> {
  if (!todoValido.value || !destino.value) return;
  if (!(await enviarClaves())) return;
  const e = await ejecutar('guardar', () =>
    api().copias.guardar({
      destino: destino.value!,
      incluir: { ...incluir.value },
      frecuencia: frecuencia.value,
      hora: hora.value,
      dia: dia.value,
      conservar: conservar.value ?? 7,
      cifrar: cifrar.value,
    }),
  );
  if (!e) return;
  copias.fijar(e);
  if (cifrar.value && !recordada.value && recordar.value && contrasena.value) {
    const v = contrasena.value;
    const ok = await ejecutar('recordar', async () => {
      await api().copias.recordarContrasena(v);
      return true;
    });
    if (!ok) return;
  }
  await copias.cargar().catch(() => undefined);
  message.success(ta.guardado);
  mostrar.value = false;
}

const opcionesFrecuencia = computed<SelectOption[]>(() =>
  (['manual', 'diaria', 'semanal'] as const).map((f) => ({ value: f, label: t.frecuencias[f] })),
);
const opcionesHora = computed<SelectOption[]>(() =>
  Array.from({ length: 48 }, (_, i) => {
    const h = `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`;
    return { value: h, label: h };
  }),
);
const opcionesDia = computed<SelectOption[]>(() =>
  [1, 2, 3, 4, 5, 6, 0].map((d) => ({ value: d, label: t.dias[d] ?? String(d) })),
);
</script>

<template>
  <NModal
    :show="mostrar"
    preset="card"
    :title="ta.titulo"
    size="small"
    :bordered="false"
    class="asistente-copias"
    :style="{ width: '640px', maxWidth: 'calc(100vw - 32px)' }"
    @update:show="(v: boolean) => (mostrar = v)"
  >
    <NSteps :current="actual" size="small" class="pasos">
      <NStep v-for="(p, i) in ta.pasos" :key="i" :title="p" />
    </NSteps>

    <!-- 1. Destino -->
    <section v-if="actual === 1" class="paso" data-testid="copias-paso-destino">
      <p class="ayuda">{{ ta.destinoAyuda }}</p>
      <div class="opciones" role="radiogroup" :aria-label="t.destino">
        <button
          type="button"
          role="radio"
          class="opcion"
          :class="{ elegida: eleccion === 'nube' }"
          :aria-checked="eleccion === 'nube'"
          data-testid="copias-opcion-nube"
          @click="elegir('nube')"
        >
          <NIcon :size="20"><CloudUploadOutline /></NIcon>
          <span class="texto">
            <strong>{{ ta.nube }}</strong>
            <span class="ayuda">{{ ta.nubeOpcionAyuda }}</span>
          </span>
        </button>
        <button
          type="button"
          role="radio"
          class="opcion"
          :class="{ elegida: !!carpetaOtra && eleccion === `carpeta:${carpetaOtra}` }"
          :aria-checked="!!carpetaOtra && eleccion === `carpeta:${carpetaOtra}`"
          @click="elegirOtra"
        >
          <NIcon :size="20"><FolderOpenOutline /></NIcon>
          <span class="texto">
            <strong>{{ ta.otraCarpeta }}</strong>
            <code v-if="carpetaOtra">{{ carpetaOtra }}</code>
          </span>
        </button>
        <button
          type="button"
          role="radio"
          class="opcion"
          :class="{ elegida: eleccion === 's3' }"
          :aria-checked="eleccion === 's3'"
          data-testid="copias-opcion-s3"
          @click="elegir('s3')"
        >
          <NIcon :size="20"><ServerOutline /></NIcon>
          <span class="texto">
            <strong>{{ ta.s3 }}</strong>
            <span class="ayuda">{{ ta.s3Ayuda }}</span>
          </span>
        </button>
      </div>

      <div v-if="eleccion === 'nube'" class="formulario" data-testid="copias-formulario-nube">
        <div class="dos">
          <label class="campo">
            <span class="rotulo">{{ ta.nubeServicio }}</span>
            <Desplegable
              v-model:value="nubeServicio"
              size="small"
              :options="opcionesNube"
              :disabled="conectando"
            />
          </label>
          <label v-if="modoNube === 'directa'" class="campo">
            <span class="rotulo">{{ ta.nubeCarpeta }}</span>
            <NInput
              v-model:value="nubeCarpeta"
              size="small"
              :maxlength="100"
              :status="carpetaNubeValida ? undefined : 'error'"
              :input-props="{ spellcheck: false }"
            />
          </label>
        </div>
        <div class="campo">
          <span class="rotulo">{{ ta.nubeComo }}</span>
          <Segmentos v-model="modoNube" :opciones="opcionesModo" :etiqueta="ta.nubeComo" />
          <small class="ayuda">{{
            modoNube === 'app' ? ta.nubeAppAyuda : ta.nubeDirectaAyuda
          }}</small>
        </div>
        <template v-if="modoNube === 'app'">
          <div v-if="rutaApp" class="acciones" data-testid="copias-nube-app-lista">
            <EstadoHecho
              :hecho="true"
              :texto="ta.nubeAppEncontrada(t.servicios[nubeServicio])"
              variante="linea"
            />
            <code class="ruta">{{ rutaApp }}</code>
          </div>
          <p v-else class="ayuda" data-testid="copias-nube-app-falta">
            {{ ta.nubeAppFalta(t.servicios[nubeServicio]) }}
          </p>
          <div class="acciones">
            <NButton
              v-if="!rutaApp"
              size="small"
              type="primary"
              ghost
              data-testid="copias-nube-app-descargar"
              @click="descargarApp"
            >
              {{ ta.nubeAppDescargar(t.servicios[nubeServicio]) }}
            </NButton>
            <NButton
              v-if="!rutaApp"
              size="small"
              type="info"
              ghost
              :loading="ocupado('sugerencias')"
              @click="buscarApps"
            >
              {{ ta.nubeAppBuscar }}
            </NButton>
            <NButton size="small" ghost :loading="ocupado('elegir')" @click="elegirCarpetaApp">
              {{ ta.nubeAppElegir }}
            </NButton>
          </div>
        </template>
        <template v-else-if="programaNube !== 'ok'">
          <p class="ayuda" data-testid="copias-nube-programa">
            {{ programaNube === 'alterado' ? ta.nubeProgramaAlterado : ta.nubePrograma }}
          </p>
          <div class="acciones">
            <NButton
              size="small"
              type="primary"
              ghost
              :loading="ocupado('instalar') || ocupado('programa')"
              data-testid="copias-nube-instalar"
              @click="instalarProgramaNube"
            >
              {{ programaNube === 'alterado' ? ta.nubeReinstalar : ta.nubeInstalar }}
            </NButton>
          </div>
        </template>
        <template v-else-if="nubeConectada">
          <div class="acciones">
            <EstadoHecho
              :hecho="true"
              :texto="ta.nubeCuentaLista(t.servicios[nubeServicio])"
              variante="linea"
            />
            <NButton
              size="small"
              type="warning"
              ghost
              :loading="ocupado('desconectar')"
              data-testid="copias-nube-desconectar"
              @click="desconectarNube"
            >
              {{ ta.nubeDesconectar }}
            </NButton>
          </div>
        </template>
        <template v-else>
          <div v-if="conClave" class="dos">
            <label class="campo">
              <span class="rotulo">{{ ta.nubeCorreo }}</span>
              <NInput
                v-model:value="nubeUsuario"
                size="small"
                :input-props="{ spellcheck: false, autocomplete: 'off', type: 'email' }"
              />
            </label>
            <label class="campo">
              <span class="rotulo">{{ ta.nubeClave }}</span>
              <NInput
                v-model:value="nubeClave"
                type="password"
                show-password-on="click"
                size="small"
                :input-props="{ autocomplete: 'off' }"
                @keyup.enter="conectarNube"
              />
            </label>
          </div>
          <p class="ayuda">
            {{ conClave ? ta.nubeAyudaClave : ta.nubeAyudaNavegador(t.servicios[nubeServicio]) }}
          </p>
          <div class="acciones">
            <NButton
              size="small"
              type="primary"
              ghost
              :disabled="conClave && (!nubeUsuario.trim() || !nubeClave) ? true : undefined"
              :title="
                conClave && (!nubeUsuario.trim() || !nubeClave) ? ta.nubeFaltaClave : undefined
              "
              :loading="conectando"
              data-testid="copias-nube-conectar"
              @click="conectarNube"
            >
              {{ ta.nubeConectar(t.servicios[nubeServicio]) }}
            </NButton>
            <NButton
              v-if="conectando && !conClave"
              size="small"
              type="error"
              ghost
              data-testid="copias-nube-cancelar"
              @click="cancelarConexion"
            >
              {{ ta.nubeCancelar }}
            </NButton>
          </div>
          <p v-if="conectando && !conClave" class="ayuda">{{ ta.nubeEsperando }}</p>
        </template>
      </div>

      <div v-if="eleccion === 's3'" class="formulario">
        <div class="dos">
          <label class="campo">
            <span class="rotulo">{{ ta.endpoint }}</span>
            <NInput
              v-model:value="s3.endpoint"
              size="small"
              :placeholder="EJEMPLO.endpoint"
              :input-props="{ spellcheck: false, autocomplete: 'off' }"
            />
          </label>
          <label class="campo">
            <span class="rotulo">{{ ta.region }}</span>
            <NInput
              v-model:value="s3.region"
              size="small"
              :placeholder="EJEMPLO.region"
              :input-props="{ spellcheck: false }"
            />
          </label>
          <label class="campo">
            <span class="rotulo">{{ ta.bucket }}</span>
            <NInput v-model:value="s3.bucket" size="small" :input-props="{ spellcheck: false }" />
          </label>
          <label class="campo">
            <span class="rotulo">{{ ta.prefijo }}</span>
            <NInput
              v-model:value="s3.prefijo"
              size="small"
              :placeholder="EJEMPLO.prefijo"
              :input-props="{ spellcheck: false }"
            />
          </label>
          <label class="campo">
            <span class="rotulo">{{ ta.clave }}</span>
            <NInput
              v-model:value="clave"
              size="small"
              :placeholder="copias.estado?.s3.claveGuardada ? ta.guardada : ''"
              :input-props="{ spellcheck: false, autocomplete: 'off' }"
            />
          </label>
          <label class="campo">
            <span class="rotulo">{{ ta.secreta }}</span>
            <NInput
              v-model:value="secreta"
              type="password"
              show-password-on="click"
              size="small"
              :placeholder="copias.estado?.s3.secretaGuardada ? ta.guardada : ''"
              :input-props="{ spellcheck: false, autocomplete: 'off' }"
            />
          </label>
        </div>
        <small class="ayuda">{{ ta.clavesAyuda }}</small>
        <label class="fila-opcion">
          <span>
            <span class="nombre">{{ ta.estiloRuta }}</span>
            <small class="ayuda">{{ ta.estiloRutaAyuda }}</small>
          </span>
          <NSwitch v-model:value="s3.estiloRuta" :aria-label="ta.estiloRuta" />
        </label>
      </div>
      <div class="acciones">
        <NButton
          size="small"
          type="info"
          ghost
          :disabled="!destino || !s3Completo || !nubeCompleta"
          :loading="ocupado('probar') || ocupado('claves')"
          @click="probar"
        >
          {{ t.probar }}
        </NButton>
        <EstadoHecho :hecho="probado" :texto="t.probarOk" variante="linea" />
      </div>
      <p v-if="eleccion === 'nube'" class="ayuda nota">{{ ta.nubeNota }}</p>
    </section>

    <!-- 2. Qué incluir -->
    <section v-else-if="actual === 2" class="paso" data-testid="copias-paso-incluir">
      <label v-for="k in OPCIONES" :key="k" class="fila-opcion">
        <span>
          <span class="nombre">{{ t.opciones[k] }}</span>
          <small class="ayuda">{{ t.ayudas[k] }}</small>
        </span>
        <NCheckbox
          v-model:checked="incluir[k]"
          :disabled="k === 'git' && !incluir.proyectos"
          :aria-label="t.opciones[k]"
        />
      </label>
      <p class="ayuda nota">{{ ta.incluirAyuda }}</p>
    </section>

    <!-- 3. Cuándo y cifrado -->
    <section v-else class="paso" data-testid="copias-paso-cuando">
      <div class="dos">
        <label class="campo">
          <span class="rotulo">{{ t.frecuencia }}</span>
          <Desplegable v-model:value="frecuencia" size="small" :options="opcionesFrecuencia" />
        </label>
        <label class="campo">
          <span class="rotulo">{{ t.conservar }}</span>
          <NInputNumber v-model:value="conservar" size="small" :min="1" :max="100" />
        </label>
        <label v-if="frecuencia !== 'manual'" class="campo">
          <span class="rotulo">{{ t.hora }}</span>
          <Desplegable v-model:value="hora" size="small" :options="opcionesHora" />
        </label>
        <label v-if="frecuencia === 'semanal'" class="campo">
          <span class="rotulo">{{ t.dia }}</span>
          <Desplegable v-model:value="dia" size="small" :options="opcionesDia" />
        </label>
      </div>
      <small class="ayuda">{{ t.conservarAyuda }}</small>
      <small v-if="frecuencia !== 'manual'" class="ayuda">{{ t.programaAyuda }}</small>

      <label class="fila-opcion separada">
        <span>
          <span class="nombre">{{ t.cifrar }}</span>
          <small class="ayuda">{{ t.cifrarAyuda }}</small>
        </span>
        <NSwitch v-model:value="cifrar" :aria-label="t.cifrar" />
      </label>
      <template v-if="cifrar">
        <EstadoHecho v-if="recordada" hecho :texto="t.contrasenaGuardada" variante="linea" />
        <template v-else>
          <div class="dos">
            <NInput
              v-model:value="contrasena"
              type="password"
              show-password-on="click"
              size="small"
              :placeholder="t.contrasena"
              :aria-label="t.contrasena"
              :input-props="{ autocomplete: 'new-password', spellcheck: false }"
              maxlength="1024"
            />
            <NInput
              v-model:value="repetida"
              type="password"
              show-password-on="click"
              size="small"
              :placeholder="t.contrasenaRepetir"
              :aria-label="t.contrasenaRepetir"
              :input-props="{ autocomplete: 'new-password', spellcheck: false }"
              maxlength="1024"
            />
          </div>
          <small v-if="textoProblema && (contrasena !== '' || repetida !== '')" class="ayuda error">
            {{ textoProblema }}
          </small>
          <NCheckbox v-model:checked="recordar">{{ t.recordar }}</NCheckbox>
          <small class="ayuda" :class="{ aviso: frecuencia !== 'manual' && !recordar }">
            {{ t.recordarAyuda }}
          </small>
        </template>
      </template>
    </section>

    <template #action>
      <div class="pie">
        <NButton ghost size="small" :disabled="actual === 1" @click="mover(-1)">{{
          ta.atras
        }}</NButton>
        <span class="derecha">
          <NButton
            v-if="!primeraVez && actual < 3"
            type="success"
            size="small"
            ghost
            :disabled="!todoValido"
            :loading="ocupado('guardar')"
            @click="guardar"
          >
            {{ ta.guardar }}
          </NButton>
          <NButton
            v-if="actual < 3"
            size="small"
            type="primary"
            :disabled="!pasoValido"
            @click="mover(1)"
          >
            {{ ta.siguiente }}
          </NButton>
          <NButton
            v-else
            ghost
            size="small"
            type="success"
            :disabled="!todoValido"
            :loading="ocupado('guardar') || ocupado('recordar') || ocupado('claves')"
            data-testid="copias-guardar"
            @click="guardar"
          >
            {{ ta.guardar }}
          </NButton>
        </span>
      </div>
      <small v-if="actual === 1 && !destino" class="ayuda">{{ ta.elegirDestino }}</small>
    </template>
  </NModal>
</template>

<style scoped>
.pasos {
  margin-bottom: var(--wc-esp-4);
}
.paso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.ayuda {
  display: block;
  margin: 0;
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado);
  color: var(--wc-texto-secundario);
}
.ayuda.ok {
  color: var(--texto-ok);
}
.ayuda.error {
  color: var(--texto-error);
}
.ayuda.aviso {
  color: var(--texto-aviso);
}
.nota {
  margin-top: var(--wc-esp-2);
}
.rotulo {
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-sm);
  font-weight: 500;
}
.opciones {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.opcion {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  width: 100%;
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.opcion:hover {
  border-color: var(--acento);
}
.opcion:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.opcion.elegida {
  border-color: var(--acento);
  background: color-mix(in srgb, var(--acento) 10%, transparent);
}
.opcion .n-icon {
  flex: none;
  opacity: 0.8;
}
.opcion .texto {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.opcion code,
.ruta {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
  color: var(--wc-texto-secundario);
}
.formulario {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
.dos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wc-esp-3) var(--wc-esp-4);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.campo .rotulo {
  margin: 0;
}
.fila-opcion {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  padding: var(--wc-esp-3) 0;
  border-top: 1px solid var(--wc-borde-suave);
}
.fila-opcion:first-child {
  border-top: 0;
}
.fila-opcion.separada {
  margin-top: var(--wc-esp-2);
}
.fila-opcion .nombre {
  display: block;
  font-weight: 500;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
  margin-top: var(--wc-esp-2);
}
.pie {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.derecha {
  display: inline-flex;
  gap: var(--wc-esp-2);
}
</style>

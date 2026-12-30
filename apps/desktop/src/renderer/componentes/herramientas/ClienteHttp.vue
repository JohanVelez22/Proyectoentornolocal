<script setup lang="ts">
import { conEj } from '../../utilidades/ejemplo';
import {
  METODOS_HTTP,
  PAISES_REGION,
  PLAZO_HTTP_DEFECTO_SEG,
  PLAZO_HTTP_MAX_SEG,
  type AvisoCurl,
  type EstadoClienteHttp,
  type PeticionHttp,
  type RespuestaHttp,
} from '@pel/core';
import { Archive, Time, ChevronDown, TrashOutline } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NInput,
  NInputNumber,
  NModal,
  NTab,
  NTabPane,
  NTabs,
  NTag,
  NTooltip,
  useMessage,
  NIcon,
} from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { api, plano } from '../../api';
import { retenerEjemplo, soltarEjemplo } from '../../composables/servidorEjemplo';
import { solicitudes } from '../../composables/solicitudes';
import { formatearFecha, localeIntl, textos } from '../../i18n';
import {
  conAcceptLanguage,
  debeEnviarConIntro,
  desdeHistorial,
  sinReferencias,
} from '../../utilidades/clienteHttp';
import { mensajeDeError } from '../../utilidades/errores';
import Desplegable from '../Desplegable.vue';
import EstadoVacio from '../EstadoVacio.vue';
import MenuDesplegable from '../MenuDesplegable.vue';
import TextoLargo from '../TextoLargo.vue';
import AvisoServidorEjemplo from './AvisoServidorEjemplo.vue';
import CampoSecreto from './clientehttp/CampoSecreto.vue';
import EditorPares from './clientehttp/EditorPares.vue';
import PanelEntornos from './clientehttp/PanelEntornos.vue';
import PanelRespuesta from './clientehttp/PanelRespuesta.vue';

const t = textos.herramientas.clienteHttp;
const message = useMessage();

const vacia = (): PeticionHttp => ({
  id: '',
  nombre: '',
  metodo: 'GET',
  url: '',
  params: [],
  cabeceras: [],
  cuerpo: { tipo: 'ninguno' },
  auth: { tipo: 'ninguna' },
  plazoSeg: PLAZO_HTTP_DEFECTO_SEG,
  ignorarCertificado: false,
});

type Seccion = 'peticion' | 'entornos';
const seccion = ref<Seccion>('peticion');
/** Lista de la barra lateral: la colección guardada o el historial. */
const lateral = ref<'coleccion' | 'historial'>('coleccion');
const interna = ref('params');
const estado = ref<EstadoClienteHttp>({
  coleccion: [],
  historial: [],
  entornos: [],
  entornoActivo: null,
});
const borrador = ref<PeticionHttp>(vacia());
const respuesta = ref<RespuestaHttp | null>(null);
const error = ref<string | null>(null);
const enviando = ref(false);
const incluirCredenciales = ref(false);
const avisos = ref<AvisoCurl[]>([]);
const importando = ref(false);
const textoCurl = ref('');
let idEnvio = '';
/** Cambia al abrir otra petición: la respuesta de un envío anterior que llegue tarde se descarta. */
let turnoEnvio = 0;

async function cargar(): Promise<void> {
  try {
    estado.value = await api().clienteHttp.estado();
  } catch (e) {
    message.error(mensajeDeError(e));
  }
}

/** Una petición precargada (`abrirConPeticion`): se muestra, nunca se envía sola. */
function tomarPrecargada(): void {
  const p = solicitudes.peticionHttp;
  if (!p) return;
  solicitudes.peticionHttp = null;
  soltarEnvio();
  borrador.value = sinReferencias({ ...vacia(), ...plano(p) });
  respuesta.value = null;
  error.value = null;
  seccion.value = 'peticion';
}
watch(() => solicitudes.peticionHttp, tomarPrecargada);
onBeforeUnmount(() => soltarEjemplo('cliente'));
onMounted(() => {
  retenerEjemplo('cliente');
  tomarPrecargada();
  void cargar();
});

const entornoActivo = computed({
  get: () => estado.value.entornoActivo ?? '',
  set: (id: string) => {
    api()
      .clienteHttp.activarEntorno(id === '' ? null : id)
      .then(cargar)
      .catch((e: unknown) => message.error(mensajeDeError(e)));
  },
});
const opcionesEntorno = computed(() => [
  { label: t.sinEntorno, value: '' },
  ...estado.value.entornos.map((e) => ({ label: e.nombre, value: e.id })),
]);
const opcionesMetodo = METODOS_HTTP.map((m) => ({ label: m, value: m }));

async function enviar(): Promise<void> {
  if (enviando.value || !borrador.value.url.trim()) return;
  const mio = ++turnoEnvio;
  enviando.value = true;
  error.value = null;
  respuesta.value = null;
  idEnvio = Math.random().toString(36).slice(2);
  try {
    const r = await api().clienteHttp.enviar(plano(borrador.value), {
      entornoId: estado.value.entornoActivo,
      idEnvio,
    });
    if (mio === turnoEnvio) respuesta.value = r;
  } catch (e) {
    if (mio === turnoEnvio) error.value = mensajeDeError(e);
  } finally {
    if (mio === turnoEnvio) enviando.value = false;
    void cargar();
  }
}

/**
 * Se abre otra petición con un envío en curso: se cancela y su respuesta ya no se muestra (si no,
 * la respuesta de la anterior aparecía bajo la nueva, y esta no se podía enviar hasta entonces).
 */
function soltarEnvio(): void {
  if (!enviando.value) return;
  turnoEnvio++;
  enviando.value = false;
  cancelar();
}

/** Intro en la URL envía (Ctrl+Intro, en cualquier campo, sigue enviando por la vista). */
function alTeclaUrl(e: KeyboardEvent): void {
  if (!debeEnviarConIntro(e)) return;
  e.preventDefault();
  void enviar();
}

function cancelar(): void {
  void api().clienteHttp.cancelar(idEnvio);
}

async function guardar(): Promise<void> {
  try {
    borrador.value = await api().clienteHttp.guardarPeticion(plano(borrador.value));
    message.success(t.guardada);
    await cargar();
  } catch (e) {
    message.error(mensajeDeError(e));
  }
}

/** Acciones secundarias de la fila de la petición: las mismas que antes eran botones sueltos. */
const opcionesMas = computed(() => [
  { label: t.nueva, key: 'nueva' },
  { label: t.curl.copiar, key: 'copiar' },
  { label: t.curl.importar, key: 'importar' },
]);

function elegirMas(clave: string): void {
  switch (clave) {
    case 'nueva':
      nueva();
      break;
    case 'copiar':
      void copiarCurl();
      break;
    case 'importar':
      importando.value = true;
      break;
  }
}

function nueva(): void {
  soltarEnvio();
  borrador.value = vacia();
  respuesta.value = null;
  error.value = null;
  avisos.value = [];
}

async function copiarCurl(): Promise<void> {
  try {
    const comando = await api().clienteHttp.copiarComoCurl(
      plano(borrador.value),
      estado.value.entornoActivo,
      incluirCredenciales.value,
    );
    await api().sistema.copiar(comando);
    message.success(t.curl.copiado);
  } catch (e) {
    message.error(mensajeDeError(e));
  }
}

async function importar(): Promise<void> {
  try {
    const r = await api().clienteHttp.importarCurl(textoCurl.value);
    soltarEnvio();
    borrador.value = r.peticion;
    avisos.value = r.avisos;
    importando.value = false;
    textoCurl.value = '';
    respuesta.value = null;
    error.value = null;
    message.success(t.curl.importada);
    await cargar();
  } catch (e) {
    message.error(mensajeDeError(e));
  }
}

function aviso(a: AvisoCurl): string {
  const f = t.curl.avisos[a.codigo] as string | ((d: string) => string);
  return typeof f === 'function' ? f(a.dato ?? '') : f;
}

function abrir(p: PeticionHttp, delHistorial = false): void {
  soltarEnvio();
  borrador.value = delHistorial ? desdeHistorial(plano(p)) : plano(p);
  respuesta.value = null;
  error.value = null;
  avisos.value = [];
  seccion.value = 'peticion';
}

async function borrarPeticion(id: string): Promise<void> {
  try {
    await api().clienteHttp.borrarPeticion(id);
    // La petición abierta ya no existe: el borrador deja de tener su id y sus referencias.
    if (borrador.value.id === id) borrador.value = sinReferencias(borrador.value);
    message.success(t.coleccion.borrada);
    await cargar();
  } catch (e) {
    message.error(mensajeDeError(e));
  }
}

async function limpiarHistorial(): Promise<void> {
  try {
    await api().clienteHttp.limpiarHistorial();
    await cargar();
  } catch (e) {
    message.error(mensajeDeError(e));
  }
}

// ---- Cuerpo y autenticación (uniones: se editan por accesores) ----
type TipoCuerpo = PeticionHttp['cuerpo']['tipo'];
const cuerpoTipo = computed<TipoCuerpo>({
  get: () => borrador.value.cuerpo.tipo,
  set: (tipo) => {
    const c = borrador.value.cuerpo;
    const texto = c.tipo === 'json' || c.tipo === 'raw' ? c.texto : '';
    const campos = c.tipo === 'form' || c.tipo === 'multipart' ? c.campos : [];
    borrador.value.cuerpo =
      tipo === 'json'
        ? { tipo, texto }
        : tipo === 'raw'
          ? { tipo, texto }
          : tipo === 'form' || tipo === 'multipart'
            ? { tipo, campos }
            : { tipo: 'ninguno' };
  },
});
/** Accept-Language por país (F11, idea 21): solo valores de la lista cerrada del núcleo. */
const opcionesRegionIdioma = computed(() => {
  let nombres: Intl.DisplayNames | null = null;
  try {
    nombres = new Intl.DisplayNames([localeIntl.value], { type: 'region' });
  } catch {
    nombres = null;
  }
  return PAISES_REGION.map((p) => ({
    label: `${nombres?.of(p.id) ?? p.id} (${p.idioma})`,
    value: p.id,
  }));
});
function ponerIdiomaPais(id: string | null): void {
  const pais = PAISES_REGION.find((p) => p.id === id);
  if (pais) borrador.value.cabeceras = conAcceptLanguage(borrador.value.cabeceras, pais.aceptar);
}

const opcionesCuerpo = computed(() =>
  (['ninguno', 'json', 'form', 'multipart', 'raw'] as const).map((v) => ({
    label: t.cuerpo[v],
    value: v,
  })),
);
const cuerpoTexto = computed({
  get: () => {
    const c = borrador.value.cuerpo;
    return c.tipo === 'json' || c.tipo === 'raw' ? c.texto : '';
  },
  set: (v: string) => {
    const c = borrador.value.cuerpo;
    if (c.tipo === 'json' || c.tipo === 'raw') c.texto = v;
  },
});
const cuerpoTipoContenido = computed({
  get: () => {
    const c = borrador.value.cuerpo;
    return c.tipo === 'raw' ? (c.tipoContenido ?? '') : '';
  },
  set: (v: string) => {
    const c = borrador.value.cuerpo;
    if (c.tipo === 'raw') c.tipoContenido = v;
  },
});
const cuerpoCampos = computed({
  get: () => {
    const c = borrador.value.cuerpo;
    return c.tipo === 'form' || c.tipo === 'multipart' ? c.campos : [];
  },
  set: (v) => {
    const c = borrador.value.cuerpo;
    if (c.tipo === 'form' || c.tipo === 'multipart') c.campos = v;
  },
});

interface AuthAbierta {
  tipo: string;
  usuario?: string;
  nombre?: string;
  en?: string;
  valor?: string;
  ref?: string;
}
const auth = computed(() => borrador.value.auth as AuthAbierta);
const authTipo = computed<string>({
  get: () => auth.value.tipo,
  set: (tipo) => {
    borrador.value.auth = (
      tipo === 'bearer'
        ? { tipo }
        : tipo === 'basic'
          ? { tipo, usuario: '' }
          : tipo === 'apikey'
            ? { tipo, nombre: '', en: 'cabecera' }
            : { tipo: 'ninguna' }
    ) as PeticionHttp['auth'];
  },
});
const opcionesAuth = computed(() =>
  (['ninguna', 'bearer', 'basic', 'apikey'] as const).map((v) => ({ label: t.auth[v], value: v })),
);
const opcionesEn = computed(() => [
  { label: t.auth.cabecera, value: 'cabecera' },
  { label: t.auth.query, value: 'query' },
]);
const authValor = computed({
  get: () => auth.value.valor ?? '',
  set: (v: string) => (auth.value.valor = v),
});
const authRef = computed<string | undefined>({
  get: () => auth.value.ref,
  set: (v) => {
    if (v === undefined) delete auth.value.ref;
    else auth.value.ref = v;
  },
});
const authUsuario = computed({
  get: () => auth.value.usuario ?? '',
  set: (v: string) => (auth.value.usuario = v),
});
const authNombre = computed({
  get: () => auth.value.nombre ?? '',
  set: (v: string) => (auth.value.nombre = v),
});
const authEn = computed({
  get: () => auth.value.en ?? 'cabecera',
  set: (v: string) => (auth.value.en = v),
});
const etiquetaSecreto = computed(() =>
  authTipo.value === 'basic'
    ? t.auth.clave
    : authTipo.value === 'bearer'
      ? t.auth.token
      : t.par.valor,
);

const plazo = computed({
  get: () => borrador.value.plazoSeg,
  set: (v: number | null) => (borrador.value.plazoSeg = v ?? PLAZO_HTTP_DEFECTO_SEG),
});

const formatoHistorial: Intl.DateTimeFormatOptions = { timeStyle: 'medium', dateStyle: 'short' };
function etiquetaHistorial(e: EstadoClienteHttp['historial'][number]): string {
  return e.estado === null ? t.historial.sinRespuesta : String(e.estado);
}
</script>

<template>
  <div class="herr" @keydown.ctrl.enter.prevent="enviar" @keydown.meta.enter.prevent="enviar">
    <AvisoServidorEjemplo />
    <div class="http-marco">
      <aside class="lateral">
        <NTabs
          v-model:value="lateral"
          type="segment"
          size="small"
          :aria-label="t.pestanas.etiqueta"
        >
          <NTab name="coleccion">{{ t.pestanas.coleccion }} ({{ estado.coleccion.length }})</NTab>
          <NTab name="historial">{{ t.pestanas.historial }} ({{ estado.historial.length }})</NTab>
        </NTabs>

        <template v-if="lateral === 'coleccion'">
          <EstadoVacio
            v-if="!estado.coleccion.length"
            :icono="Archive"
            :titulo="t.coleccion.vacioTitulo"
            :texto="t.coleccion.vacioTexto"
            pequena
            marco
          />
          <ul v-else class="lista" data-testid="http-coleccion">
            <li v-for="p in estado.coleccion" :key="p.id">
              <span class="item-cabeza">
                <NTag size="small" :bordered="false">{{ p.metodo }}</NTag>
                <strong class="item-nombre">{{ p.nombre }}</strong>
              </span>
              <TextoLargo :texto="p.url" mono :copiable="false" />
              <span class="item-acciones">
                <NButton type="primary" size="small" ghost @click="abrir(p)">{{
                  t.coleccion.abrir
                }}</NButton>
                <NButton size="small" ghost type="error" @click="borrarPeticion(p.id)"
                  ><template #icon
                    ><NIcon><TrashOutline /></NIcon></template
                  >{{ t.coleccion.borrar }}</NButton
                >
              </span>
            </li>
          </ul>
        </template>

        <template v-else>
          <EstadoVacio
            v-if="!estado.historial.length"
            :icono="Time"
            :titulo="t.historial.vacioTitulo"
            :texto="t.historial.vacioTexto"
            pequena
            marco
          />
          <template v-else>
            <div class="herr-fila">
              <NButton type="error" size="small" quaternary @click="limpiarHistorial"
                ><template #icon
                  ><NIcon><TrashOutline /></NIcon></template
                >{{ t.historial.limpiar }}</NButton
              >
            </div>
            <ul class="lista" data-testid="http-historial">
              <li v-for="h in estado.historial" :key="h.id">
                <span class="item-cabeza">
                  <NTag size="small" :bordered="false">{{ h.peticion.metodo }}</NTag>
                  <strong class="item-nombre">{{ etiquetaHistorial(h) }}</strong>
                  <span class="herr-tenue">{{ formatearFecha(h.fecha, formatoHistorial) }}</span>
                </span>
                <TextoLargo :texto="h.peticion.url" mono :copiable="false" />
                <span class="item-acciones">
                  <NButton type="primary" size="small" ghost @click="abrir(h.peticion, true)">{{
                    t.historial.abrir
                  }}</NButton>
                </span>
              </li>
            </ul>
          </template>
        </template>
      </aside>

      <div class="principal-http">
        <div class="herr-fila barra">
          <NTabs
            v-model:value="seccion"
            type="segment"
            size="small"
            class="secciones"
            :aria-label="t.pestanas.etiqueta"
          >
            <NTab name="peticion">{{ t.pestanas.peticion }}</NTab>
            <NTab name="entornos">{{ t.pestanas.entornos }} ({{ estado.entornos.length }})</NTab>
          </NTabs>
          <Desplegable
            v-model:value="entornoActivo"
            :options="opcionesEntorno"
            size="small"
            class="entorno"
            :aria-label="t.entorno"
          />
        </div>

        <template v-if="seccion === 'peticion'">
          <NAlert v-if="avisos.length" type="info" closable @close="avisos = []">
            <ul class="avisos">
              <li v-for="(a, i) in avisos" :key="i">{{ aviso(a) }}</li>
            </ul>
          </NAlert>
          <div class="herr-fila linea-url">
            <Desplegable
              v-model:value="borrador.metodo"
              :options="opcionesMetodo"
              class="metodo"
              :aria-label="t.metodo"
            />
            <NInput
              v-model:value="borrador.url"
              class="herr-mono url"
              :placeholder="conEj(t.urlPlaceholder)"
              :aria-label="t.url"
              data-testid="http-url"
              @keydown="alTeclaUrl"
            />
            <!-- Sin URL, apagado y con el motivo (QA 0.2.2, H-10). -->
            <NTooltip v-if="!enviando" :disabled="!!borrador.url.trim()">
              <template #trigger>
                <span class="envoltura-motivo">
                  <NButton
                    type="primary"
                    :disabled="!borrador.url.trim()"
                    data-testid="http-enviar"
                    @click="enviar"
                    >{{ t.enviar }} <kbd class="atajo">Ctrl+Enter</kbd></NButton
                  >
                </span>
              </template>
              {{ textos.qa022.clienteHttp.escribaUrl }}
            </NTooltip>
            <NButton v-else ghost @click="cancelar">{{ t.cancelar }}</NButton>
          </div>
          <div class="herr-fila">
            <NInput
              v-model:value="borrador.nombre"
              size="small"
              class="nombre"
              :placeholder="t.nombrePlaceholder"
              :aria-label="t.nombre"
              maxlength="120"
            />
            <NButton type="success" size="small" ghost @click="guardar">{{ t.guardar }}</NButton>
            <NCheckbox v-model:checked="incluirCredenciales" size="small">{{
              t.curl.incluir
            }}</NCheckbox>
            <MenuDesplegable trigger="click" alinear-fin :options="opcionesMas" @select="elegirMas">
              <NButton type="info" size="small" ghost data-testid="http-mas"
                >{{ t.mas }} <NIcon class="wc-icono-texto" aria-hidden="true"><ChevronDown /></NIcon
              ></NButton>
            </MenuDesplegable>
          </div>
          <p class="herr-tenue">{{ t.ayudaVariables }}</p>

          <NTabs v-model:value="interna" type="line" size="small" animated>
            <NTabPane name="params" :tab="`${t.secciones.params} (${borrador.params.length})`">
              <EditorPares v-model="borrador.params" />
            </NTabPane>
            <NTabPane
              name="cabeceras"
              :tab="`${t.secciones.cabeceras} (${borrador.cabeceras.length})`"
            >
              <Desplegable
                :value="null"
                :options="opcionesRegionIdioma"
                size="small"
                class="corto"
                :placeholder="textos.clienteHttpUi.regionPlaceholder"
                :aria-label="textos.clienteHttpUi.regionIdioma"
                data-testid="http-region-idioma"
                @update:value="ponerIdiomaPais"
              />
              <EditorPares v-model="borrador.cabeceras" />
            </NTabPane>
            <NTabPane name="cuerpo" :tab="t.secciones.cuerpo">
              <div class="bloque">
                <Desplegable
                  v-model:value="cuerpoTipo"
                  :options="opcionesCuerpo"
                  size="small"
                  class="corto"
                  :aria-label="t.cuerpo.tipo"
                />
                <NInput
                  v-if="cuerpoTipo === 'json' || cuerpoTipo === 'raw'"
                  v-model:value="cuerpoTexto"
                  type="textarea"
                  class="herr-mono"
                  :autosize="{ minRows: 6, maxRows: 16 }"
                  :aria-label="t.cuerpo.texto"
                  data-testid="http-cuerpo-texto"
                />
                <NInput
                  v-if="cuerpoTipo === 'raw'"
                  v-model:value="cuerpoTipoContenido"
                  size="small"
                  class="herr-mono"
                  :placeholder="t.cuerpo.tipoContenido"
                  :aria-label="t.cuerpo.tipoContenido"
                />
                <template v-if="cuerpoTipo === 'form' || cuerpoTipo === 'multipart'">
                  <EditorPares v-model="cuerpoCampos" />
                  <p v-if="cuerpoTipo === 'multipart'" class="herr-tenue">
                    {{ t.cuerpo.multipartAyuda }}
                  </p>
                </template>
              </div>
            </NTabPane>
            <NTabPane name="auth" :tab="t.secciones.auth">
              <div class="bloque">
                <Desplegable
                  v-model:value="authTipo"
                  :options="opcionesAuth"
                  size="small"
                  class="corto"
                  :aria-label="t.auth.tipo"
                />
                <template v-if="authTipo !== 'ninguna'">
                  <NInput
                    v-if="authTipo === 'basic'"
                    v-model:value="authUsuario"
                    size="small"
                    :placeholder="t.auth.usuario"
                    :aria-label="t.auth.usuario"
                    autocomplete="off"
                  />
                  <template v-if="authTipo === 'apikey'">
                    <NInput
                      v-model:value="authNombre"
                      size="small"
                      class="herr-mono"
                      :placeholder="t.auth.nombre"
                      :aria-label="t.auth.nombre"
                    />
                    <Desplegable
                      v-model:value="authEn"
                      :options="opcionesEn"
                      size="small"
                      class="corto"
                      :aria-label="t.auth.en"
                    />
                  </template>
                  <CampoSecreto
                    v-model:valor="authValor"
                    v-model:referencia="authRef"
                    :etiqueta="etiquetaSecreto"
                  />
                  <p class="herr-tenue">{{ t.auth.ayuda }}</p>
                </template>
              </div>
            </NTabPane>
            <NTabPane name="opciones" :tab="t.secciones.opciones">
              <div class="bloque">
                <div>
                  <div class="herr-etiqueta">{{ t.opciones.plazo }}</div>
                  <NInputNumber
                    v-model:value="plazo"
                    :min="1"
                    :max="PLAZO_HTTP_MAX_SEG"
                    size="small"
                    class="corto"
                    :aria-label="t.opciones.plazo"
                  />
                  <span class="herr-tenue"> {{ t.opciones.plazoAyuda }}</span>
                </div>
                <NCheckbox v-model:checked="borrador.ignorarCertificado">{{
                  t.opciones.ignorarCert
                }}</NCheckbox>
                <NAlert v-if="borrador.ignorarCertificado" type="warning" :show-icon="true">{{
                  t.opciones.ignorarAviso
                }}</NAlert>
                <p class="herr-tenue">{{ t.opciones.limites }}</p>
              </div>
            </NTabPane>
          </NTabs>

          <section class="zona-respuesta" :aria-label="textos.clienteHttpUi.respuesta">
            <h4 class="zona-titulo">{{ textos.clienteHttpUi.respuesta }}</h4>
            <PanelRespuesta :respuesta="respuesta" :error="error" :enviando="enviando" />
          </section>
        </template>

        <PanelEntornos
          v-else
          :entornos="estado.entornos"
          :activo="estado.entornoActivo"
          @cambio="cargar"
        />
      </div>
    </div>

    <NModal
      v-model:show="importando"
      preset="card"
      :title="t.curl.importarTitulo"
      class="modal-curl"
      :style="{ maxWidth: '640px' }"
    >
      <p class="herr-tenue">{{ t.curl.importarAyuda }}</p>
      <NInput
        v-model:value="textoCurl"
        type="textarea"
        class="herr-mono"
        :autosize="{ minRows: 5, maxRows: 14 }"
        :placeholder="t.curl.importarPlaceholder"
        :aria-label="t.curl.importarTitulo"
      />
      <template #footer>
        <NButton type="primary" :disabled="!textoCurl.trim()" @click="importar">{{
          t.curl.importarBoton
        }}</NButton>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.envoltura-motivo {
  display: inline-flex;
}
/* Marco de dos columnas (F7): barra lateral de 220 px con colección e historial, y a la derecha la
   petición arriba y la respuesta en su propia zona debajo, separadas por una línea de 1 px. */
.http-marco {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: var(--wc-esp-4);
  align-items: start;
}
.lateral {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
  padding-right: var(--wc-esp-4);
  border-right: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
}
.principal-http {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-width: 0;
}
.barra {
  justify-content: space-between;
  flex-wrap: nowrap;
}
.secciones {
  flex: 1;
  min-width: 0;
}
.entorno {
  width: 190px;
  flex: none;
}
.linea-url {
  flex-wrap: nowrap;
}
.metodo {
  width: 120px;
  flex: none;
}
.url {
  flex: 1;
  min-width: 0;
}
.nombre {
  width: 220px;
}
.corto {
  max-width: 260px;
}
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  max-width: 640px;
}
.avisos {
  margin: 0;
  padding-left: var(--wc-esp-4);
}
.atajo {
  margin-left: var(--wc-esp-1);
  padding: 0 var(--wc-esp-1);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: var(--wc-radio-sm);
  background: rgba(255, 255, 255, 0.16);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  line-height: 1.5;
}
.zona-respuesta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-height: 45vh;
  padding-top: var(--wc-esp-3);
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
}
.zona-titulo {
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.lista li {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
  border-radius: var(--wc-radio-md);
  font-size: var(--wc-texto-xs);
  min-width: 0;
}
.item-cabeza {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-2);
}
.item-nombre {
  min-width: 0;
  overflow-wrap: anywhere;
}
.item-acciones {
  display: flex;
  gap: var(--wc-esp-2);
}
@media (max-width: 900px) {
  .http-marco {
    grid-template-columns: minmax(0, 1fr);
  }
  .lateral {
    padding-right: 0;
    padding-bottom: var(--wc-esp-3);
    border-right: 0;
    border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
    max-height: 260px;
    overflow: auto;
  }
}
</style>

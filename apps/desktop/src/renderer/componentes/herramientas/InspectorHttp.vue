<script setup lang="ts">
import {
  Copy,
  CloudUploadOutline,
  Download,
  Eye,
  EyeOff,
  Play,
  Radio,
  Settings,
  Stop,
  TrashBin,
  ChevronDown,
} from '@vicons/ionicons5';
import type { ParHttp, RespuestaHttp } from '@pel/core';
import {
  NButton,
  NCheckbox,
  NIcon,
  NInput,
  NInputNumber,
  NModal,
  NRadioButton,
  NRadioGroup,
  NTabPane,
  NTabs,
  NTooltip,
} from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type {
  EsquemaFirma,
  EstadoInspector,
  PeticionInspector,
  ResultadoFirma,
  ResumenPeticionInspector,
} from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { solicitudes } from '../../composables/solicitudes';
import { formatearFecha, textos } from '../../i18n';
import { tamanoLegible } from '../../utilidades/herramientas';
import {
  base64ABytes,
  bytesATexto,
  jsonBonito,
  paresFormulario,
  vistaPorDefecto,
  cabeceraRespuestaValida,
  vistasDe,
  volcadoHex,
  MAX_HEX,
  type VistaCuerpo,
} from '../../utilidades/inspector';
import EstadoVacio from '../EstadoVacio.vue';
import MenuDesplegable from '../MenuDesplegable.vue';
import EditorPares from './clientehttp/EditorPares.vue';
import PanelRespuesta from './clientehttp/PanelRespuesta.vue';
import BotonAbrirCarpeta from '../BotonAbrirCarpeta.vue';

/**
 * Inspector de peticiones HTTP / webhooks (G3b), pestaña del Cliente HTTP: el cliente envía, el
 * inspector recibe. El servidor (del núcleo) escucha solo en 127.0.0.1 y nunca arranca solo; al
 * cerrar la herramienta se detiene, salvo cuando se va a Túneles a exponerlo (allí sigue hasta
 * que se detenga o se cierre la app). Las cabeceras sensibles llegan enmascaradas: su valor solo
 * se pide al pulsar «Mostrar» y se olvida al cambiar de petición. El secreto de la firma no sale
 * de esta llamada.
 */
const t = textos.inspectorHttp;
const router = useRouter();
const { ejecutar, ocupado } = useAccion();

const MAX_LISTA = 200;
const estado = ref<EstadoInspector | null>(null);
const lista = ref<ResumenPeticionInspector[]>([]);
const puerto = ref<number | null>(null);
const elegida = ref<string | null>(null);
const detalle = ref<PeticionInspector | null>(null);
/** Valores revelados de las cabeceras sensibles de la petición elegida (índice → valor). */
const revelados = ref<Record<number, string>>({});
const pestana = ref<'cabeceras' | 'consulta' | 'cuerpo' | 'firma' | 'reenviar'>('cuerpo');
const vista = ref<VistaCuerpo>('texto');

const activo = computed(() => estado.value?.activo === true);
let bajas: Array<() => void> = [];
/** Se va a Túneles a exponerlo: el servidor sigue encendido al desmontarse. */
let yendoATuneles = false;

onMounted(async () => {
  bajas = [
    api().on('inspector:estado', (e) => (estado.value = e)),
    api().on('inspector:peticion', (r) => {
      lista.value = [r, ...lista.value].slice(0, MAX_LISTA);
      // La primera que llega se abre sola: es lo que el usuario está esperando ver.
      if (!elegida.value) void elegir(r.id);
    }),
  ];
  const [e, l] = await Promise.all([
    api()
      .inspector.estado()
      .catch(() => null),
    api()
      .inspector.lista()
      .catch(() => []),
  ]);
  if (e) {
    estado.value = e;
    if (e.puerto) puerto.value = e.puerto;
  }
  lista.value = l;
  if (l[0]) void elegir(l[0].id);
});

onBeforeUnmount(() => {
  for (const b of bajas) b();
  // Cerrar la herramienta apaga el servidor; ir a Túneles a exponerlo, no.
  if (yendoATuneles) return;
  if (activo.value)
    void api()
      .inspector.detener()
      .catch(() => undefined);
});

// Lo de una petición (valores mostrados, resultado de la firma o del reenvío) no pasa a otra.
watch(elegida, () => {
  revelados.value = {};
  parametrosVistos.value = {};
  incluirSensibles.value = false;
  firma.value = null;
  secreto.value = '';
  reenvio.value = null;
  errorReenvio.value = null;
});

async function iniciar(): Promise<void> {
  const e = await ejecutar('iniciar', () => api().inspector.iniciar(puerto.value ?? null));
  if (e) {
    estado.value = e;
    puerto.value = e.puerto;
  }
}
async function detener(): Promise<void> {
  const e = await ejecutar('detener', () => api().inspector.detener());
  if (e) estado.value = e;
}
async function limpiar(): Promise<void> {
  const e = await ejecutar('limpiar', () => api().inspector.limpiar());
  if (!e) return;
  estado.value = e;
  lista.value = [];
  elegida.value = null;
  detalle.value = null;
}

async function elegir(id: string): Promise<void> {
  elegida.value = id;
  const d = await ejecutar(`detalle:${id}`, () => api().inspector.detalle(id));
  if (d && elegida.value === id) {
    detalle.value = d;
    vista.value = vistaPorDefecto(d.cuerpo.tipo);
  }
}

async function copiar(texto: string, exito = textos.acciones.copiado): Promise<void> {
  await ejecutar('copiar', () => api().sistema.copiar(texto), { exito });
}

function irATuneles(): void {
  yendoATuneles = true;
  solicitudes.tunelInspector = true;
  void router.push({ name: 'tuneles' });
}

// ---- Cabeceras sensibles ----
async function alternar(indice: number): Promise<void> {
  const d = detalle.value;
  if (!d) return;
  if (revelados.value[indice] !== undefined) {
    const resto = { ...revelados.value };
    delete resto[indice];
    revelados.value = resto;
    return;
  }
  const v = await ejecutar(`revelar:${indice}`, () => api().inspector.revelar(d.id, indice));
  if (v !== undefined && detalle.value?.id === d.id)
    revelados.value = { ...revelados.value, [indice]: v };
}

/** Valores mostrados de los parámetros de consulta de nombre secreto (índice → valor). */
const parametrosVistos = ref<Record<number, string>>({});
async function alternarParametro(indice: number): Promise<void> {
  const d = detalle.value;
  if (!d) return;
  if (parametrosVistos.value[indice] !== undefined) {
    const resto = { ...parametrosVistos.value };
    delete resto[indice];
    parametrosVistos.value = resto;
    return;
  }
  const v = await ejecutar(`parametro:${indice}`, () =>
    api().inspector.revelarParametro(d.id, indice),
  );
  if (v !== undefined && detalle.value?.id === d.id)
    parametrosVistos.value = { ...parametrosVistos.value, [indice]: v };
}

async function copiarCurl(): Promise<void> {
  const d = detalle.value;
  if (!d) return;
  // Con algún valor sensible a la vista, el cURL los lleva; si no, van como <secreto>.
  const con = Object.keys(revelados.value).length > 0;
  const texto = await ejecutar('curl', () => api().inspector.curl(d.id, con));
  if (texto !== undefined) await copiar(texto, con ? t.curlConSecretos : t.curlCopiado);
}

// ---- Cuerpo ----
const bytes = computed(() => (detalle.value ? base64ABytes(detalle.value.cuerpo.base64) : null));
const textoCuerpo = computed(() => (bytes.value ? bytesATexto(bytes.value) : ''));
const cuerpoJson = computed(() => jsonBonito(textoCuerpo.value));
const cuerpoForm = computed(() => paresFormulario(textoCuerpo.value));
const cuerpoHex = computed(() => (bytes.value ? volcadoHex(bytes.value) : null));
const opcionesVista = computed(() => (detalle.value ? vistasDe(detalle.value.cuerpo.tipo) : []));

// ---- Firma ----
const esquema = ref<EsquemaFirma>('github');
const cabeceraFirma = ref('X-Signature');
const secreto = ref('');
const firma = ref<ResultadoFirma | null>(null);
async function verificar(): Promise<void> {
  const d = detalle.value;
  if (!d || !secreto.value) return;
  const r = await ejecutar('firma', () =>
    api().inspector.verificarFirma(
      d.id,
      esquema.value,
      secreto.value,
      esquema.value === 'hmac-sha256' ? cabeceraFirma.value.trim() : undefined,
    ),
  );
  // Si mientras tanto se eligió otra petición, el veredicto no es de la que se está viendo.
  if (r && detalle.value?.id === d.id) firma.value = r;
}
const textoFirma = computed(() => {
  const f = firma.value;
  if (!f) return '';
  if (f.motivo === 'ok') return t.firma.ok;
  if (f.motivo === 'no_coincide') return t.firma.noCoincide;
  if (f.motivo === 'sin_cabecera') return t.firma.sinCabecera(f.cabecera || '—');
  if (f.motivo === 'cuerpo_truncado') return t.firma.truncado;
  return t.firma.formato;
});

// ---- Reenviar ----
const urlReenvio = ref('');
/** Las cabeceras sensibles solo viajan a otra dirección si el usuario lo marca (por defecto, no). */
const incluirSensibles = ref(false);
const nSensibles = computed(() => detalle.value?.cabeceras.filter((c) => c.sensible).length ?? 0);
const reenvio = ref<RespuestaHttp | null>(null);
const errorReenvio = ref<string | null>(null);
const reenviable = computed(
  () => !!detalle.value && !detalle.value.truncado && detalle.value.cuerpo.tipo !== 'binario',
);
async function reenviar(): Promise<void> {
  const d = detalle.value;
  if (!d || !urlReenvio.value.trim()) return;
  errorReenvio.value = null;
  const r = await ejecutar('reenviar', () =>
    api().inspector.reenviar(d.id, urlReenvio.value.trim(), incluirSensibles.value),
  );
  if (r && detalle.value?.id === d.id) reenvio.value = r;
}

// ---- Respuesta configurable ----
const editando = ref(false);
const codigo = ref<number | null>(200);
const filasRespuesta = ref<ParHttp[]>([]);
/** Cabeceras que Node no podría escribir (p. ej. con «€» o «✓»): se avisa junto al editor. */
const cabecerasNoValidas = computed(() =>
  filasRespuesta.value
    .filter(
      (f) => f.activo && f.clave.trim() !== '' && !cabeceraRespuestaValida(f.clave.trim(), f.valor),
    )
    .map((f) => f.clave.trim()),
);
const cuerpoRespuesta = ref('');
function abrirRespuesta(): void {
  const r = estado.value?.respuesta;
  codigo.value = r?.codigo ?? 200;
  filasRespuesta.value = (r?.cabeceras ?? []).map(([clave, valor]) => ({
    clave,
    valor,
    activo: true,
  }));
  cuerpoRespuesta.value = r?.cuerpo ?? '';
  editando.value = true;
}
async function guardarRespuesta(): Promise<void> {
  const e = await ejecutar(
    'respuesta',
    () =>
      api().inspector.configurarRespuesta({
        codigo: codigo.value ?? 200,
        cabeceras: filasRespuesta.value
          .filter((f) => f.activo && f.clave.trim() !== '')
          .map((f) => [f.clave.trim(), f.valor] as [string, string]),
        cuerpo: cuerpoRespuesta.value,
      }),
    { exito: t.respuestaGuardada },
  );
  if (e) {
    estado.value = e;
    editando.value = false;
  }
}

// ---- Exportar ----
const opcionesExportar = computed(() => [
  { key: 'json', label: t.exportarJson },
  { key: 'har', label: t.exportarHar },
]);
async function exportar(formato: string | number): Promise<void> {
  if (formato !== 'json' && formato !== 'har') return;
  const r = await ejecutar('exportar', () => api().inspector.exportar(formato));
  if (r?.guardado) mostrarExportado(r.ruta);
}
const avisoExportado = ref(false);
/** Archivo que acaba de exportarse, para «Abrir carpeta» junto al aviso. */
const rutaExportada = ref('');
function mostrarExportado(ruta: string): void {
  rutaExportada.value = ruta;
  avisoExportado.value = true;
  setTimeout(() => (avisoExportado.value = false), 8000);
}

const hora = (ms: number): string => formatearFecha(ms, { timeStyle: 'medium' });
const ejemploCurl = computed(() =>
  estado.value?.url
    ? `curl -X POST ${estado.value.url} -H "Content-Type: application/json" -d '{"hola":"mundo"}'`
    : '',
);
const claseMetodo = (m: string): string => `metodo-${m.toLowerCase()}`;
</script>

<template>
  <div class="herr inspector">
    <p class="herr-tenue intro">{{ t.intro }}</p>

    <section class="control" :aria-label="t.control">
      <div class="herr-fila fila-control">
        <span class="punto" :class="{ vivo: activo }" aria-hidden="true" />
        <strong class="estado-texto" role="status">{{ activo ? t.escuchando : t.detenido }}</strong>
        <span class="separador" />
        <template v-if="!activo">
          <label class="campo-puerto">
            <span class="herr-etiqueta">{{ t.puerto }}</span>
            <NInputNumber
              v-model:value="puerto"
              size="small"
              :min="1024"
              :max="65535"
              :show-button="false"
              :placeholder="t.puertoAuto"
              :aria-label="t.puerto"
              class="puerto"
              clearable
            />
          </label>
          <NButton type="primary" size="small" :loading="ocupado('iniciar')" @click="iniciar">
            <template #icon
              ><NIcon><Play /></NIcon
            ></template>
            {{ t.iniciar }}
          </NButton>
        </template>
        <NButton
          v-else
          size="small"
          type="error"
          ghost
          :loading="ocupado('detener')"
          @click="detener"
        >
          <template #icon
            ><NIcon><Stop /></NIcon
          ></template>
          {{ t.detener }}
        </NButton>
      </div>

      <template v-if="activo && estado?.url">
        <div class="herr-fila url-cubo">
          <span class="herr-etiqueta sin-margen">{{ t.urlCubo }}</span>
          <code class="url" data-testid="inspector-url">{{ estado.url }}</code>
          <NTooltip>
            <template #trigger>
              <NButton
                class="wc-boton-herramienta"
                size="small"
                quaternary
                circle
                :aria-label="t.copiarUrl"
                @click="copiar(estado.url)"
              >
                <template #icon
                  ><NIcon><Copy /></NIcon
                ></template>
              </NButton>
            </template>
            {{ t.copiarUrl }}
          </NTooltip>
        </div>
        <p v-if="estado.tunel.fase === 'activo' && estado.tunel.url" class="herr-tenue">
          {{ t.tunelActivo }} <code class="url">{{ estado.tunel.url }}</code>
        </p>
      </template>

      <div class="herr-fila acciones">
        <NButton size="small" type="primary" ghost :disabled="!activo" @click="irATuneles">
          <template #icon
            ><NIcon><CloudUploadOutline /></NIcon
          ></template>
          {{ t.tunel }}
        </NButton>
        <NButton type="warning" size="small" ghost @click="abrirRespuesta">
          <template #icon
            ><NIcon><Settings /></NIcon
          ></template>
          {{ t.respuestaBoton(estado?.respuesta.codigo ?? 200) }}
        </NButton>
        <MenuDesplegable
          trigger="click"
          :options="opcionesExportar"
          :disabled="!lista.length"
          @select="exportar"
        >
          <NButton
            type="success"
            size="small"
            ghost
            :disabled="!lista.length"
            :loading="ocupado('exportar')"
          >
            <template #icon
              ><NIcon><Download /></NIcon
            ></template>
            {{ t.exportar }}
            <NIcon class="wc-icono-texto" aria-hidden="true"><ChevronDown /></NIcon>
          </NButton>
        </MenuDesplegable>
        <NButton
          type="error"
          size="small"
          ghost
          :disabled="!lista.length"
          :loading="ocupado('limpiar')"
          @click="limpiar"
        >
          <template #icon
            ><NIcon><TrashBin /></NIcon
          ></template>
          {{ t.limpiar }}
        </NButton>
        <span class="herr-tenue recuento">{{
          t.recuento(estado?.peticiones ?? 0, tamanoLegible(estado?.bytes ?? 0))
        }}</span>
      </div>
      <p class="herr-tenue">{{ t.tope }}</p>
      <p v-if="avisoExportado" class="herr-ok" role="status">
        {{ t.exportado }}<BotonAbrirCarpeta :ruta="rutaExportada" />
      </p>
    </section>

    <EstadoVacio
      v-if="!lista.length"
      :icono="Radio"
      :titulo="t.vacioTitulo"
      :texto="activo ? t.vacioTextoActivo : t.vacioTextoApagado"
      pequena
      marco
    />
    <div v-if="!lista.length && activo" class="ejemplo">
      <span class="herr-etiqueta">{{ t.ejemplo }}</span>
      <pre class="herr-salida">{{ ejemploCurl }}</pre>
    </div>

    <div v-if="lista.length" class="rejilla-peticiones">
      <ul class="lista" :aria-label="t.lista" data-testid="inspector-lista">
        <li v-for="p in lista" :key="p.id">
          <button
            type="button"
            class="item"
            :class="{ elegido: elegida === p.id }"
            :aria-current="elegida === p.id ? 'true' : undefined"
            @click="elegir(p.id)"
          >
            <span class="item-cabeza">
              <span class="metodo" :class="claseMetodo(p.metodo)">{{ p.metodo }}</span>
              <span class="item-ruta">{{ p.ruta }}{{ p.consulta ? `?${p.consulta}` : '' }}</span>
            </span>
            <span class="item-pie herr-tenue">
              <span>{{ hora(p.hora) }}</span>
              <span>{{ tamanoLegible(p.tamano) }}</span>
            </span>
          </button>
        </li>
      </ul>

      <section v-if="detalle" class="detalle" :aria-label="t.detalle">
        <div class="herr-fila cabeza-detalle">
          <span class="metodo" :class="claseMetodo(detalle.metodo)">{{ detalle.metodo }}</span>
          <code class="ruta-detalle">{{ detalle.ruta }}</code>
          <span class="herr-tenue">{{ t.desde(detalle.ip, hora(detalle.hora)) }}</span>
          <span class="separador" />
          <NButton size="small" type="info" ghost :loading="ocupado('curl')" @click="copiarCurl">
            <template #icon
              ><NIcon><Copy /></NIcon
            ></template>
            {{ t.copiarCurl }}
          </NButton>
        </div>

        <NTabs v-model:value="pestana" type="line" size="small" animated>
          <NTabPane display-directive="show" name="cuerpo" :tab="t.pestanas.cuerpo">
            <p v-if="detalle.cuerpo.tamano === 0" class="herr-tenue">{{ t.sinCuerpo }}</p>
            <template v-else>
              <div class="herr-fila">
                <NRadioGroup v-model:value="vista" size="small" :aria-label="t.verComo">
                  <NRadioButton v-for="v in opcionesVista" :key="v" :value="v">{{
                    t.vistas[v]
                  }}</NRadioButton>
                </NRadioGroup>
                <span class="herr-tenue">{{
                  t.tamanoCuerpo(tamanoLegible(detalle.cuerpo.tamano), detalle.tipoContenido ?? '—')
                }}</span>
              </div>
              <p v-if="detalle.cuerpo.truncado" class="nota-aviso" role="note">
                {{ t.truncado(tamanoLegible(detalle.cuerpo.tamano)) }}
              </p>
              <pre
                v-if="vista === 'json'"
                class="herr-salida cuerpo"
                data-testid="inspector-cuerpo"
                >{{ cuerpoJson ?? textoCuerpo }}</pre>
              <table v-else-if="vista === 'form'" class="tabla">
                <tbody>
                  <tr v-for="([k, v], i) in cuerpoForm" :key="i">
                    <th scope="row">{{ k }}</th>
                    <td>{{ v }}</td>
                  </tr>
                </tbody>
              </table>
              <template v-else-if="vista === 'hex' && cuerpoHex">
                <pre class="herr-salida cuerpo hex" data-testid="inspector-hex">{{
                  cuerpoHex.texto
                }}</pre>
                <p v-if="cuerpoHex.recortado" class="herr-tenue">
                  {{ t.hexRecortado(tamanoLegible(MAX_HEX)) }}
                </p>
              </template>
              <pre v-else class="herr-salida cuerpo">{{ textoCuerpo }}</pre>
            </template>
          </NTabPane>

          <NTabPane
            display-directive="show"
            name="cabeceras"
            :tab="`${t.pestanas.cabeceras} (${detalle.cabeceras.length})`"
          >
            <table class="tabla" data-testid="inspector-cabeceras">
              <tbody>
                <tr v-for="(c, i) in detalle.cabeceras" :key="i">
                  <th scope="row">{{ c.nombre }}</th>
                  <td>
                    <span v-if="c.sensible && revelados[i] === undefined" class="oculta">
                      {{ t.oculta }}
                    </span>
                    <span v-else class="valor">{{ revelados[i] ?? c.valor }}</span>
                  </td>
                  <td class="acc">
                    <NButton
                      v-if="c.sensible"
                      size="tiny"
                      quaternary
                      class="wc-boton-neutro"
                      :loading="ocupado(`revelar:${i}`)"
                      @click="alternar(i)"
                    >
                      <template #icon
                        ><NIcon><EyeOff v-if="revelados[i] !== undefined" /><Eye v-else /></NIcon
                      ></template>
                      {{ revelados[i] !== undefined ? t.ocultar : t.mostrar }}
                    </NButton>
                  </td>
                </tr>
              </tbody>
            </table>
          </NTabPane>

          <NTabPane
            display-directive="show"
            name="consulta"
            :tab="`${t.pestanas.consulta} (${detalle.parametros.length})`"
          >
            <p v-if="!detalle.parametros.length" class="herr-tenue">{{ t.sinConsulta }}</p>
            <table v-else class="tabla">
              <tbody>
                <tr v-for="(c, i) in detalle.parametros" :key="i">
                  <th scope="row">{{ c.nombre }}</th>
                  <td>
                    <span v-if="c.sensible && parametrosVistos[i] === undefined" class="oculta">
                      {{ t.oculta }}
                    </span>
                    <span v-else class="valor">{{ parametrosVistos[i] ?? c.valor }}</span>
                  </td>
                  <td class="acc">
                    <NButton
                      v-if="c.sensible"
                      size="tiny"
                      quaternary
                      class="wc-boton-neutro"
                      :loading="ocupado(`parametro:${i}`)"
                      @click="alternarParametro(i)"
                    >
                      <template #icon
                        ><NIcon
                          ><EyeOff v-if="parametrosVistos[i] !== undefined" /><Eye v-else /></NIcon
                      ></template>
                      {{ parametrosVistos[i] !== undefined ? t.ocultar : t.mostrar }}
                    </NButton>
                  </td>
                </tr>
              </tbody>
            </table>
          </NTabPane>

          <NTabPane display-directive="show" name="firma" :tab="t.pestanas.firma">
            <div class="bloque">
              <NRadioGroup v-model:value="esquema" size="small" :aria-label="t.firma.esquema">
                <NRadioButton value="github">{{ t.firma.github }}</NRadioButton>
                <NRadioButton value="stripe">{{ t.firma.stripe }}</NRadioButton>
                <NRadioButton value="hmac-sha256">{{ t.firma.generica }}</NRadioButton>
              </NRadioGroup>
              <label v-if="esquema === 'hmac-sha256'" class="campo">
                <span class="herr-etiqueta">{{ t.firma.cabecera }}</span>
                <NInput v-model:value="cabeceraFirma" size="small" class="herr-mono corto" />
              </label>
              <label class="campo">
                <span class="herr-etiqueta">{{ t.firma.secreto }}</span>
                <div class="herr-fila">
                  <NInput
                    v-model:value="secreto"
                    type="password"
                    show-password-on="click"
                    size="small"
                    class="herr-mono corto"
                    autocomplete="off"
                    :input-props="{ spellcheck: false }"
                    :aria-label="t.firma.secreto"
                  />
                  <NButton
                    size="small"
                    type="primary"
                    :disabled="!secreto"
                    :loading="ocupado('firma')"
                    @click="verificar"
                    >{{ t.firma.verificar }}</NButton
                  >
                </div>
              </label>
              <p class="herr-tenue">{{ t.firma.ayuda }}</p>
              <p
                v-if="firma"
                :class="firma.valida === true ? 'herr-ok' : 'herr-error'"
                role="status"
                data-testid="inspector-firma"
              >
                {{ textoFirma }}
              </p>
              <p
                v-if="firma?.antiguedadS !== undefined && firma.antiguedadS > 300"
                class="herr-tenue"
              >
                {{ t.firma.antigua(firma.antiguedadS) }}
              </p>
            </div>
          </NTabPane>

          <NTabPane display-directive="show" name="reenviar" :tab="t.pestanas.reenviar">
            <div class="bloque">
              <p class="herr-tenue">{{ t.reenviarAyuda }}</p>
              <p v-if="!reenviable" class="nota-aviso" role="note">{{ t.noReenviable }}</p>
              <template v-if="nSensibles > 0">
                <NCheckbox
                  v-model:checked="incluirSensibles"
                  data-testid="inspector-incluir-sensibles"
                >
                  {{ t.incluirSensibles(nSensibles) }}
                </NCheckbox>
                <p v-if="incluirSensibles" class="nota-aviso" role="note">
                  {{ t.incluirSensiblesAviso }}
                </p>
              </template>
              <div class="herr-fila">
                <NInput
                  v-model:value="urlReenvio"
                  size="small"
                  class="herr-mono url-destino"
                  :placeholder="t.urlDestinoEj"
                  :aria-label="t.urlDestino"
                  :disabled="!reenviable"
                  @keydown.enter.prevent="reenviar"
                />
                <NButton
                  size="small"
                  type="primary"
                  :disabled="!reenviable || !urlReenvio.trim()"
                  :loading="ocupado('reenviar')"
                  @click="reenviar"
                  >{{ t.reenviar }}</NButton
                >
              </div>
              <PanelRespuesta
                v-if="reenvio || ocupado('reenviar')"
                :respuesta="reenvio"
                :error="errorReenvio"
                :enviando="ocupado('reenviar')"
              />
            </div>
          </NTabPane>
        </NTabs>
      </section>
      <p v-else class="herr-tenue">{{ t.seleccione }}</p>
    </div>

    <NModal
      v-model:show="editando"
      preset="card"
      :title="t.respuestaTitulo"
      :style="{ width: '640px', maxWidth: 'calc(100vw - 32px)' }"
    >
      <div class="bloque">
        <p class="herr-tenue">{{ t.respuestaAyuda }}</p>
        <label class="campo">
          <span class="herr-etiqueta">{{ t.codigo }}</span>
          <NInputNumber
            v-model:value="codigo"
            size="small"
            :min="200"
            :max="599"
            :show-button="false"
            class="puerto"
            :aria-label="t.codigo"
          />
        </label>
        <div class="campo">
          <span class="herr-etiqueta">{{ t.cabeceras }}</span>
          <EditorPares v-model="filasRespuesta" />
          <p
            v-if="cabecerasNoValidas.length"
            class="herr-error"
            role="alert"
            data-testid="inspector-cabecera-invalida"
          >
            {{ t.cabeceraNoValida(cabecerasNoValidas.join(', ')) }}
          </p>
        </div>
        <label class="campo">
          <span class="herr-etiqueta">{{ t.cuerpo }}</span>
          <NInput
            v-model:value="cuerpoRespuesta"
            type="textarea"
            class="herr-mono"
            :autosize="{ minRows: 4, maxRows: 12 }"
            :aria-label="t.cuerpo"
          />
        </label>
      </div>
      <template #footer>
        <div class="herr-fila fin">
          <NButton ghost @click="editando = false">{{ textos.acciones.cancelar }}</NButton>
          <NButton
            type="primary"
            :disabled="codigo === null || cabecerasNoValidas.length > 0"
            :loading="ocupado('respuesta')"
            @click="guardarRespuesta"
            >{{ t.guardarRespuesta }}</NButton
          >
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.intro {
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.control {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
}
.fila-control {
  align-items: flex-end;
}
.punto {
  width: var(--wc-esp-2);
  height: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-2);
  border-radius: var(--wc-radio-completo);
  background: var(--wc-texto-secundario);
  opacity: 0.5;
}
.punto.vivo {
  background: var(--texto-ok);
  opacity: 1;
}
.estado-texto {
  margin-bottom: var(--wc-esp-1);
  font-size: var(--wc-texto-md);
}
.separador {
  flex: 1;
}
.campo-puerto,
.campo {
  display: flex;
  flex-direction: column;
}
.puerto {
  width: 120px;
}
.sin-margen {
  margin-bottom: 0;
}
.url-cubo {
  flex-wrap: nowrap;
}
.url {
  min-width: 0;
  overflow-wrap: anywhere;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  user-select: text;
}
.acciones {
  gap: var(--wc-esp-2);
}
.recuento {
  margin-left: auto;
}
.ejemplo {
  display: flex;
  flex-direction: column;
}
/*
 * No se llama «marco»: el estado vacío lleva esa clase (prop `marco`) y, como su raíz recibe los
 * estilos con ámbito de esta vista, la rejilla de lista y detalle lo partía en dos (QA final, I2).
 */
.rejilla-peticiones {
  display: grid;
  grid-template-columns: minmax(200px, 260px) minmax(0, 1fr);
  gap: var(--wc-esp-4);
  align-items: start;
}
.lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  max-height: 60vh;
  margin: 0;
  padding: 0 var(--wc-esp-2) 0 0;
  overflow: auto;
  list-style: none;
  border-right: 1px solid var(--wc-borde-suave);
}
.item {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  width: 100%;
  padding: var(--wc-esp-2);
  border: 1px solid transparent;
  border-radius: var(--wc-radio-sm);
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.item:hover {
  background: var(--wc-superficie-hundida);
}
.item.elegido {
  border-color: rgba(var(--acento-rgb), 0.45);
  background: rgba(var(--acento-rgb), 0.1);
}
.item:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.item-cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.item-ruta {
  overflow: hidden;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: nowrap;
  text-overflow: ellipsis;
}
.item-pie {
  display: flex;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.metodo {
  flex: none;
  padding: 0 var(--wc-esp-1);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  line-height: var(--wc-interlineado);
}
.metodo-get {
  color: var(--texto-ok);
}
.metodo-post,
.metodo-put,
.metodo-patch {
  color: var(--acento);
}
.metodo-delete {
  color: var(--texto-error);
}
.detalle {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.cabeza-detalle {
  flex-wrap: wrap;
}
.ruta-detalle {
  overflow-wrap: anywhere;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
}
.cuerpo {
  max-height: 50vh;
}
.hex {
  white-space: pre;
  word-break: normal;
}
.tabla {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--wc-texto-sm);
}
.tabla th {
  width: 32%;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  font-family: var(--fuente-mono);
  font-weight: 600;
  text-align: left;
  vertical-align: top;
  overflow-wrap: anywhere;
}
.tabla td {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  font-family: var(--fuente-mono);
  vertical-align: top;
  overflow-wrap: anywhere;
}
.tabla tr {
  border-bottom: 1px solid var(--wc-borde-suave);
}
.tabla .acc {
  width: 1%;
  font-family: var(--fuente);
  white-space: nowrap;
}
.oculta {
  font-family: var(--fuente);
  font-style: italic;
  opacity: 0.75;
}
.valor {
  user-select: text;
}
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  max-width: 640px;
}
.corto {
  max-width: 320px;
}
.url-destino {
  flex: 1;
  min-width: 0;
}
.nota-aviso {
  margin: 0 0 var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--acento-rgb), 0.08);
  font-size: var(--wc-texto-sm);
}
.fin {
  justify-content: flex-end;
}
@media (max-width: 760px) {
  .rejilla-peticiones {
    grid-template-columns: minmax(0, 1fr);
  }
  .lista {
    max-height: 30vh;
    border-right: none;
  }
}
</style>

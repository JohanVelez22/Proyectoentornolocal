<script setup lang="ts">
import { NAlert, NButton, NInput, NSpin } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { EstadoOmniRoute, ProveedorIaPublico } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { useCronometro } from '../composables/useCronometro';
import { textos } from '../i18n';
import { useIa } from '../stores/ia';
import {
  COMANDO_INSTALAR_OMNIROUTE,
  GUIAS_NUBE,
  idDeNombre,
  URL_BASE_OMNIROUTE,
} from '../utilidades/ia';
import { rellenar } from '../utilidades/equipo';
import AjustesLocalIa from './AjustesLocalIa.vue';
import BotonDoctor from './comun/BotonDoctor.vue';
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';
import Callout from './Callout.vue';
import GuiasNubeGratis from './GuiasNubeGratis.vue';
import ProgresoInstalacion from './ProgresoInstalacion.vue';
import TextoLargo from './TextoLargo.vue';

/**
 * Guía para quien empieza con la IA en la nube (G1b): qué es un proveedor y una API key, tres
 * caminos (los proveedores con capa gratuita en tarjetas iguales y OmniRoute) y cuándo conviene cada uno.
 *
 * OmniRoute va en cuatro pasos (instalar → iniciar → clave → añadirlo como proveedor) y solo se
 * enseña lo que toca según su estado. «Iniciar» lo arranca WolfCore Dev como proceso propio, solo
 * en 127.0.0.1 y SIEMPRE con clave obligatoria: la genera el proceso principal, la guarda cifrada y
 * la pone él mismo en el proveedor (`usarClaveOmniRoute`); nunca pasa por este componente. Con un
 * OmniRoute ajeno hay que pegar la clave de su panel (entra por `guardarClave`): sin clave no se
 * añade. Si algo ajeno escucha en el puerto, se avisa de que puede no exigir clave.
 */
const props = defineProps<{
  proveedores: ProveedorIaPublico[] | null;
  /** Sin el título propio (lo pone la sección plegable que la envuelve). */
  sinTitulo?: boolean;
}>();
const emit = defineEmits<{ plantilla: [nombre: string] }>();

const t = textos.ia.guia;
const t2 = textos.ia.pestanas;
/** Una fila por cada guía de proveedor, OmniRoute y los modelos locales (sin nombre propio: se traduce). */
const FILAS_CUANDO: readonly { id: keyof typeof t.cuandoFilas; nombre?: string }[] = [
  ...GUIAS_NUBE.map((g) => ({ id: g.id as keyof typeof t.cuandoFilas, nombre: g.preset })),
  { id: 'omniroute', nombre: 'OmniRoute' },
  { id: 'local' },
];
const tio = textos.instalaciones.omni;
const tw = textos.instalaciones.winget;
const to = textos.ia.guia.omni;
const tt = textos.ia.tarjeta;
const ia = useIa();
const { ejecutar, ocupado } = useAccion();

const estado = ref<EstadoOmniRoute | null>(null);
const comprobando = ref(false);
const fallo = ref(false);
/** Resultado visible de «Volver a comprobar» (nunca parece que no hizo nada). */
const resultado = ref<{ ok: boolean; texto: string } | null>(null);
/** Re-sondeo breve tras «Iniciar»: hasta que responda, falle o pase el plazo. */
const esperando = ref(false);
const clave = ref('');

const destino = computed(() => ({
  host: estado.value?.host ?? '127.0.0.1',
  puerto: estado.value?.puerto ?? 20128,
}));

async function leer(): Promise<EstadoOmniRoute | null> {
  try {
    const e = await api().ia.detectarOmniRoute();
    estado.value = e;
    fallo.value = false;
    return e;
  } catch {
    fallo.value = true;
    return null;
  }
}

async function comprobar(manual = false): Promise<void> {
  comprobando.value = true;
  if (manual) resultado.value = null;
  try {
    const e = await leer();
    if (manual && e) {
      resultado.value = {
        ok: e.escuchando,
        texto: rellenar(e.escuchando ? to.responde : to.sigueSinResponder, destino.value),
      };
    }
  } finally {
    comprobando.value = false;
  }
}
onMounted(() => void comprobar());

let vivo = true;
onBeforeUnmount(() => {
  vivo = false;
});
const PAUSA_MS = 1500;
const INTENTOS = 40;
const pausa = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Tras arrancarlo, vuelve a mirar cada 1,5 s (≈1 min como mucho) hasta que responda o falle. */
async function esperarArranque(): Promise<void> {
  esperando.value = true;
  try {
    for (let i = 0; i < INTENTOS && vivo; i++) {
      await pausa(PAUSA_MS);
      if (!vivo) return;
      const e = await leer();
      if (!e || e.escuchando || e.proceso === 'error' || e.proceso === 'apagado') break;
    }
  } finally {
    esperando.value = false;
  }
  const e = estado.value;
  if (e && vivo) {
    resultado.value = {
      ok: e.escuchando,
      texto: rellenar(e.escuchando ? to.responde : to.sigueSinResponder, destino.value),
    };
  }
}

async function iniciar(): Promise<void> {
  resultado.value = null;
  const e = await ejecutar('omniroute-iniciar', () => api().ia.iniciarOmniRoute(true));
  if (!e) return;
  estado.value = e;
  if (!e.escuchando) await esperarArranque();
}

/** Instalar OmniRoute: comando a la vista, confirmación, progreso y «Comprobar» al terminar. */
const confirmandoInstalar = ref(false);
const { segundos, empezar, parar } = useCronometro();
async function instalarOmni(): Promise<void> {
  resultado.value = null;
  empezar();
  const e = await ejecutar('omniroute-instalar', () => api().ia.instalarOmniRoute(true));
  parar();
  if (!e) return;
  confirmandoInstalar.value = false;
  estado.value = e;
  resultado.value = { ok: true, texto: tio.instalado };
}

async function detener(): Promise<void> {
  resultado.value = null;
  const e = await ejecutar('omniroute-detener', () => api().ia.detenerOmniRoute(true));
  if (e) estado.value = e;
}

function abrirTerminal(): void {
  void ejecutar('omniroute-terminal', () => api().ia.terminalOmniRoute(true));
}

function abrirPanel(): void {
  const url = estado.value?.urlClaves ?? estado.value?.urlPanel;
  if (url) void ejecutar('omniroute-panel', () => api().sistema.abrirUrl(url));
}

const instalado = computed(() => estado.value?.instalado === true);
const escuchando = computed(() => estado.value?.escuchando === true);
const gestionado = computed(() => estado.value?.gestionado === true);
const errorProceso = computed(() => estado.value?.proceso === 'error');
const registro = computed(() => estado.value?.registro ?? []);
const arrancando = computed(
  () => esperando.value || ocupado('omniroute-iniciar') || estado.value?.proceso === 'iniciando',
);

/** Los pasos se abren con su botón: hasta entonces la tarjeta es igual a la de Free LLM API. */
const pasosAbiertos = ref(false);
const estadoOmni = computed(() => {
  const e = estado.value;
  if (!e) return comprobando.value ? t.comprobando : undefined;
  if (e.escuchando) return rellenar(to.responde, destino.value);
  if (!e.instalado) return t.noInstalado;
  return e.version ? rellenar(t.instalado, { version: e.version }) : t.instaladoSinVersion;
});

/** URL del OmniRoute con el puerto configurado (siempre 127.0.0.1). */
const urlOmni = computed(() => estado.value?.urlBase ?? URL_BASE_OMNIROUTE);
/** El proveedor OmniRoute ya guardado (misma URL local), si existe. */
const proveedorOmni = computed(() =>
  (props.proveedores ?? []).find(
    (p) => p.tipo === 'compatible' && (p.urlBase ?? '').replace(/\/+$/, '') === urlOmni.value,
  ),
);
const prueba = computed(() =>
  proveedorOmni.value ? ia.pruebas[proveedorOmni.value.id] : undefined,
);

/**
 * La clave es obligatoria: la escrita, la que generó WolfCore Dev (si él lo arrancó) o una ya
 * guardada en el proveedor.
 */
const hayClave = computed(
  () =>
    clave.value.trim() !== '' ||
    estado.value?.claveWolfCore === true ||
    proveedorOmni.value?.clave.configurada === true,
);

/**
 * Paso 4: crea el proveedor si falta, guarda la clave (la escrita o la de WolfCore Dev) por el
 * camino cifrado de siempre y prueba la conexión listando modelos. El campo se vacía enseguida.
 */
async function anadirYProbar(): Promise<void> {
  const textoClave = clave.value.trim();
  const deWolfCore = !textoClave && estado.value?.claveWolfCore === true;
  if (!textoClave && !deWolfCore && proveedorOmni.value?.clave.configurada !== true) return;
  const id = await ejecutar('omniroute-anadir', async () => {
    let id = proveedorOmni.value?.id;
    if (!id) {
      id = idDeNombre(
        'OmniRoute',
        'compatible',
        (props.proveedores ?? []).map((p) => p.id),
      );
      await ia.guardarProveedor({
        id,
        tipo: 'compatible',
        nombre: 'OmniRoute',
        urlBase: urlOmni.value,
        modelo: null,
      });
    }
    if (textoClave) await ia.guardarClave(id, textoClave);
    else if (deWolfCore) await ia.usarClaveOmniRoute(id);
    return id;
  });
  clave.value = '';
  if (id) await ia.probarConexion(id);
}
</script>

<template>
  <section
    class="guia"
    :class="{ plano: sinTitulo }"
    data-testid="guia-nube"
    :aria-label="t.titulo"
  >
    <div class="wc-articulo wc-articulo--en-tarjeta introduccion">
      <h3 v-if="!sinTitulo">{{ t.titulo }}</h3>
      <p>{{ t.queEs }}</p>
      <Callout nivel="info">{{ t.apiKey }}</Callout>
      <p data-testid="guia-suscripcion">
        {{ textos.r19.ia.suscripcion(`${textos.nav.ia} › ${t2.agentes}`) }}
      </p>
    </div>

    <GuiasNubeGratis
      :omni-url="urlOmni"
      :omni-abierto="pasosAbiertos"
      :omni-estado="estadoOmni"
      @plantilla="(n) => emit('plantilla', n)"
      @omni="pasosAbiertos = !pasosAbiertos"
    >
      <article
        v-show="pasosAbiertos"
        id="omniroute-pasos"
        class="opcion opcion-omni wc-tarjeta-tema wc-tarjeta-tema--fija"
        data-testid="guia-omniroute"
      >
        <h4>{{ textos.r17.ia.pasosOmni }}</h4>

        <p v-if="comprobando && !estado" class="herr-tenue" role="status">
          <NSpin :size="12" /> {{ t.comprobando }}
        </p>
        <NAlert v-else-if="fallo && !estado" type="warning">{{ textos.ia.nube.errorLista }}</NAlert>

        <ol v-if="estado" class="pasos">
          <!-- 1. Instalar -->
          <li class="paso" :class="{ hecho: instalado }" data-testid="omniroute-paso-1">
            <strong>{{ to.paso1 }}</strong>
            <p v-if="instalado" class="ok">
              {{
                estado.version
                  ? rellenar(t.instalado, { version: estado.version })
                  : t.instaladoSinVersion
              }}
            </p>
            <template v-else>
              <p>{{ t.noInstalado }}</p>
              <TextoLargo :texto="estado.comandoInstalar ?? COMANDO_INSTALAR_OMNIROUTE" mono />
              <p class="herr-tenue">{{ tio.instalarAyuda }}</p>
              <ProgresoInstalacion
                v-if="ocupado('omniroute-instalar')"
                fase="descargando"
                :segundos="segundos"
                testid="omniroute-instalando"
              />
              <div v-else-if="confirmandoInstalar" class="acciones">
                <NButton
                  size="small"
                  type="primary"
                  data-testid="omniroute-instalar-confirmar"
                  @click="instalarOmni"
                  >{{ tw.confirmar }}</NButton
                >
                <NButton ghost size="small" @click="confirmandoInstalar = false">{{
                  textos.acciones.cancelar
                }}</NButton>
              </div>
              <div v-else class="acciones">
                <NButton
                  size="small"
                  type="success"
                  ghost
                  data-testid="omniroute-instalar"
                  @click="confirmandoInstalar = true"
                  >{{ tio.instalar }}</NButton
                >
              </div>
            </template>
          </li>

          <!-- 2. Iniciar -->
          <li
            v-if="instalado || escuchando"
            class="paso"
            :class="{ hecho: escuchando }"
            data-testid="omniroute-paso-2"
          >
            <strong>{{ to.paso2 }}</strong>
            <p v-if="escuchando && gestionado" class="ok">{{ rellenar(to.gestionado, destino) }}</p>
            <p v-else-if="escuchando" class="ok">{{ rellenar(to.ajeno, destino) }}</p>
            <NAlert
              v-if="escuchando && !gestionado"
              type="warning"
              role="alert"
              data-testid="omniroute-ajeno-aviso"
              >{{ to.ajenoSinControl }}</NAlert
            >
            <p v-else-if="arrancando" class="herr-tenue" role="status">
              <NSpin :size="12" /> {{ to.arrancando }}
            </p>
            <template v-else>
              <p>{{ to.iniciarAyuda }}</p>
            </template>
            <NAlert v-if="errorProceso && !escuchando" type="error" data-testid="omniroute-error">
              {{ to.errorProceso }}
              <!-- Reintentar es el botón «Iniciar» de abajo. -->
              <div class="error-salidas">
                <BotonDoctor />
                <BotonPedirAyuda
                  :error="[to.errorProceso, ...registro.slice(-5)].join('\n')"
                  herramienta="OmniRoute"
                  size="small"
                />
              </div>
              <div class="wc-ayuda-error">
                <BotonPedirAyuda
                  :error="to.errorProceso"
                  :herramienta="textos.nav.ia"
                  size="small"
                />
              </div>
            </NAlert>
            <NAlert v-if="estado.sinAtar" type="warning">{{ to.sinAtar }}</NAlert>
            <div class="acciones">
              <NButton
                v-if="instalado && !escuchando"
                size="small"
                type="primary"
                :loading="arrancando"
                :disabled="arrancando"
                data-testid="omniroute-iniciar"
                @click="iniciar"
                >{{ to.iniciar }}</NButton
              >
              <NButton
                v-if="gestionado"
                type="error"
                size="small"
                ghost
                :loading="ocupado('omniroute-detener')"
                data-testid="omniroute-detener"
                @click="detener"
                >{{ to.detener }}</NButton
              >
              <NButton
                v-if="instalado && !escuchando && !gestionado"
                size="small"
                type="primary"
                ghost
                :loading="ocupado('omniroute-terminal')"
                data-testid="omniroute-terminal"
                @click="abrirTerminal"
                >{{ to.terminal }}</NButton
              >
            </div>
            <template v-if="instalado && !escuchando && !gestionado">
              <small class="herr-tenue">{{ to.comandoAyuda }}</small>
              <TextoLargo v-if="estado.comando" :texto="estado.comando" mono />
            </template>
            <details v-if="registro.length" class="registro" :open="errorProceso">
              <summary>{{ to.registro }}</summary>
              <pre data-testid="omniroute-registro">{{ registro.join('\n') }}</pre>
            </details>
          </li>

          <!-- 3. Crear la clave en su panel -->
          <li v-if="escuchando" class="paso" data-testid="omniroute-paso-3">
            <strong>{{ to.paso3 }}</strong>
            <p v-if="gestionado" data-testid="omniroute-clave-wolfcore">{{ to.claveWolf }}</p>
            <p v-else>{{ to.panelAyuda }}</p>
            <div class="acciones">
              <NButton
                size="small"
                type="primary"
                ghost
                data-testid="omniroute-panel"
                @click="abrirPanel"
                >{{ to.panel }}</NButton
              >
            </div>
          </li>

          <!-- 4. Añadir como proveedor -->
          <li
            v-if="escuchando || proveedorOmni"
            class="paso"
            :class="{ hecho: prueba?.estado === 'ok' }"
            data-testid="omniroute-paso-4"
          >
            <strong>{{ to.paso4 }}</strong>
            <p v-if="proveedorOmni" class="herr-tenue">{{ t.anadido }}</p>
            <label class="campo" for="omniroute-clave">{{ to.clave }}</label>
            <NInput
              v-model:value="clave"
              type="password"
              size="small"
              show-password-on="click"
              :input-props="{ spellcheck: false, autocomplete: 'off', id: 'omniroute-clave' }"
              data-testid="omniroute-clave"
            />
            <small class="herr-tenue">{{ gestionado ? to.claveAuto : to.claveAyuda }}</small>
            <div class="acciones">
              <NButton
                size="small"
                type="primary"
                :loading="ocupado('omniroute-anadir') || prueba?.estado === 'probando'"
                :disabled="!hayClave"
                data-testid="omniroute-anadir"
                @click="anadirYProbar"
                >{{
                  !proveedorOmni
                    ? to.anadirProbar
                    : clave.trim()
                      ? to.guardarProbar
                      : tt.probarConexion
                }}</NButton
              >
            </div>
            <div v-if="prueba" class="resultado" role="status" data-testid="omniroute-prueba">
              <NSpin v-if="prueba.estado === 'probando'" :size="12" :description="tt.probando" />
              <span v-else-if="prueba.estado === 'ok'" class="ok">{{
                tt.conectado(prueba.latenciaMs, prueba.modelos.length)
              }}</span>
              <template v-else>
                <span class="error">{{ prueba.error }}</span>
                <BotonPedirAyuda
                  :error="prueba.error ?? tt.probarConexion"
                  herramienta="OmniRoute"
                  size="small"
                />
              </template>
            </div>
          </li>
        </ol>

        <p
          v-if="resultado"
          :class="resultado.ok ? 'ok' : 'aviso'"
          role="status"
          aria-live="polite"
          data-testid="omniroute-resultado"
        >
          {{ resultado.texto }}
        </p>

        <!-- Puerto (siempre 127.0.0.1, con su clave obligatoria) y «Encender al iniciar». -->
        <AjustesLocalIa id="omniroute" @cambio="comprobar()" />

        <div class="acciones">
          <!-- Con fondo, como «Usar esta plantilla»: se ve que es un botón. -->
          <NButton
            size="small"
            type="info"
            ghost
            :loading="comprobando"
            :disabled="comprobando"
            data-testid="omniroute-comprobar"
            @click="comprobar(true)"
            >{{ t.comprobar }}</NButton
          >
        </div>
      </article>
    </GuiasNubeGratis>

    <h4>{{ t.cuandoTitulo }}</h4>
    <table class="wc-tabla wc-tabla--alta cuando" data-testid="guia-cuando">
      <thead>
        <tr>
          <th scope="col">{{ t.cuandoOpcion }}</th>
          <th class="larga" scope="col">{{ t.cuandoSi }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="f in FILAS_CUANDO" :key="f.id" :data-testid="`cuando-${f.id}`">
          <th scope="row">{{ f.nombre ?? t.cuandoLocalNombre }}</th>
          <td class="larga">{{ t.cuandoFilas[f.id] }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.error-salidas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
.guia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-4);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: var(--wc-radio-md);
  font-size: var(--wc-texto-sm);
}
/* Dentro de una sección plegable no repite el marco ni el título. */
.guia.plano {
  margin-bottom: 0;
  padding: 0;
  border: 0;
}
.guia h3,
.guia h4,
.guia p {
  margin: 0;
}
/* El párrafo y el recuadro que lo sigue no van pegados. */
.guia .introduccion > p {
  margin-bottom: var(--wc-esp-3);
}
.guia h3 {
  font-size: var(--wc-texto-lg);
}
.guia h4 {
  font-size: var(--wc-texto-md);
}
.opcion {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
}
/* Los pasos de OmniRoute necesitan más ancho que las otras dos opciones. */
.opcion-omni {
  grid-column: 1 / -1;
}
.pasos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
.paso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding-inline-start: var(--wc-esp-3);
  border-inline-start: 2px solid rgba(var(--wc-tinte-rgb), 0.3);
}
.paso.hecho {
  border-inline-start-color: var(--texto-ok);
}
.campo {
  font-weight: 600;
}
.registro summary {
  cursor: pointer;
}
.registro pre {
  max-height: 180px;
  margin: var(--wc-esp-1) 0 0;
  padding: var(--wc-esp-2);
  overflow: auto;
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--wc-tinte-rgb), 0.08);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  word-break: break-all;
}
.resultado {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.ok {
  color: var(--texto-ok);
}
.error {
  color: var(--texto-error);
}
.aviso {
  color: var(--texto-aviso, inherit);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.opcion > .acciones:last-child {
  margin-top: auto;
}
.acciones a {
  color: var(--texto-enlace);
}
/* «¿Cuál me conviene?»: una fila por opción, el nombre fijo a la izquierda y el motivo a la derecha. */
.cuando {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--wc-texto-sm);
}
.cuando th,
.cuando td {
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-bottom: 1px solid var(--wc-borde-suave);
  text-align: start;
  vertical-align: top;
}
.cuando thead th {
  font-size: var(--wc-texto-xs);
  font-weight: 600;
}
.cuando tbody th {
  width: 12rem;
  font-weight: 600;
  white-space: nowrap;
}
.cuando tbody tr:last-child th,
.cuando tbody tr:last-child td {
  border-bottom: 0;
}
@media (max-width: 720px) {
  .cuando tbody th {
    width: auto;
    white-space: normal;
  }
}
</style>

<script setup lang="ts">
import { Ellipse, TrashOutline } from '@vicons/ionicons5';
import BotonPedirAyuda from '../../comun/BotonPedirAyuda.vue';
import ArchivosRemotos from './ArchivosRemotos.vue';
/**
 * Una pestaña de la terminal remota: barra (estado, grabar, buscar, copiar, pegar, reconectar,
 * cerrar), la terminal xterm y los avisos fijos (Telnet sin cifrar, huella cambiada, errores).
 */
import {
  NAlert,
  NButton,
  NCheckbox,
  NInput,
  NModal,
  NTag,
  useDialog,
  useMessage,
  NIcon,
} from 'naive-ui';
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import type { ResumenGrabacion } from '@pel/core';
import { api } from '../../../api';
import { textos } from '../../../i18n';
import { mensajeDeError, traducirError } from '../../../utilidades/errores';
import { formatoTiempo, nombreCast } from '../../../utilidades/terminalRemota';
import {
  ajustar,
  cerrarSesion,
  montar,
  pegarDesdePortapapeles,
  reconectar,
  sesionPorClave,
  terminalDe,
} from './sesiones';
import BotonAbrirCarpeta from '../../BotonAbrirCarpeta.vue';
import TraducirExplicar from '../../comun/TraducirExplicar.vue';
import type { PropsBotonDestructivo } from '../../../utilidades/guiaBotones';

const props = defineProps<{ clave: number }>();
const emit = defineEmits<{ reproducir: [ruta: string]; subir: [ruta: string] }>();

const t = textos.terminalRemota;
const dialogo = useDialog();
const mensaje = useMessage();
const contenedor = ref<HTMLElement | null>(null);
const sesion = computed(() => sesionPorClave(props.clave));
const error = ref<string | null>(null);

/** Panel de archivos del servidor junto a la terminal (solo SSH). */
const archivos = ref(false);
/** El panel de archivos entró en modo dos paneles: el terminal se encoge y baja
 * para que los dos paneles de archivos ocupen todo el ancho (estilo WinSCP). */
const dosPanelesActivo = ref(false);
const busqueda = reactive({ visible: false, texto: '' });
const grabar = reactive({ visible: false, entrada: false });
const resultado = reactive({
  visible: false,
  resumen: null as ResumenGrabacion | null,
  ruta: null as string | null,
});
const contrasena = reactive({ visible: false, valor: '' });
/** Frase de paso de la clave privada al reconectar; `clave` es la contraseña ya escrita, si la hubo. */
const frase = reactive({
  visible: false,
  valor: '',
  error: null as string | null,
  clave: undefined as string | undefined,
});

let observador: ResizeObserver | null = null;
/** Texto seleccionado en la terminal, para «Traducir y explicar». */
const seleccion = ref('');
let soltarSeleccion: { dispose(): void } | null = null;

function colgar(): void {
  if (!contenedor.value) return;
  montar(props.clave, contenedor.value);
  const x = terminalDe(props.clave);
  x?.term.focus();
  soltarSeleccion?.dispose();
  soltarSeleccion =
    typeof x?.term.onSelectionChange === 'function'
      ? x.term.onSelectionChange(() => {
          seleccion.value = x.term.getSelection().trim();
        })
      : null;
}

onMounted(() => {
  colgar();
  if (typeof ResizeObserver !== 'undefined' && contenedor.value) {
    observador = new ResizeObserver(() => ajustar(props.clave));
    observador.observe(contenedor.value);
  }
});
onBeforeUnmount(() => {
  observador?.disconnect();
  soltarSeleccion?.dispose();
});
watch(
  () => props.clave,
  () => void nextTick(colgar),
);

const textoError = computed(() => {
  const e = sesion.value?.error;
  if (!e) return null;
  return traducirError({ codigo: e.codigo, datos: e.datos, message: '' } as never);
});
const huellaCambiada = computed(() => sesion.value?.error?.codigo === 'ssh.huella_cambiada');
const destino = computed(() => {
  const c = sesion.value?.conexion;
  if (!c) return '';
  return `${c.usuario ? `${c.usuario}@` : ''}${c.host}:${c.puerto}`;
});

function buscar(adelante: boolean): void {
  const x = terminalDe(props.clave);
  if (!x || !busqueda.texto) return;
  if (adelante) x.buscar.findNext(busqueda.texto);
  else x.buscar.findPrevious(busqueda.texto);
}

async function copiar(): Promise<void> {
  const sel = terminalDe(props.clave)?.term.getSelection() ?? '';
  if (!sel) {
    mensaje.info(t.sinSeleccion);
    return;
  }
  await api().sistema.copiar(sel);
  mensaje.success(t.copiado);
}

async function empezarGrabacion(): Promise<void> {
  const s = sesion.value;
  if (!s?.id) return;
  grabar.visible = false;
  try {
    await api().terminalRemota.iniciarGrabacion(s.id, grabar.entrada);
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    grabar.entrada = false;
  }
}

async function detenerGrabacion(): Promise<void> {
  const s = sesion.value;
  if (!s?.id) return;
  try {
    resultado.resumen = await api().terminalRemota.detenerGrabacion(s.id);
    resultado.ruta = null;
    resultado.visible = true;
    s.grabacionPendiente = true;
  } catch (e) {
    error.value = mensajeDeError(e);
  }
}

async function guardarGrabacion(): Promise<void> {
  const s = sesion.value;
  if (!s?.id) return;
  try {
    const r = await api().terminalRemota.guardarGrabacion(
      s.id,
      nombreCast(s.conexion.host, new Date()),
    );
    if (!r) return;
    resultado.ruta = r.ruta;
    s.grabacionPendiente = false;
    s.grabacionLlena = false;
  } catch (e) {
    error.value = mensajeDeError(e);
  }
}

/** La deja en «Mis grabaciones» (Herramientas → Grabar terminal) sin elegir carpeta. */
async function guardarEnMias(): Promise<void> {
  const s = sesion.value;
  if (!s?.id) return;
  try {
    resultado.ruta = (await api().grabadorTerminal.guardar(s.id)).ruta;
    s.grabacionPendiente = false;
    s.grabacionLlena = false;
  } catch (e) {
    error.value = mensajeDeError(e);
  }
}

async function descartarGrabacion(): Promise<void> {
  const s = sesion.value;
  resultado.visible = false;
  if (!s?.id) return;
  await api()
    .terminalRemota.descartarGrabacion(s.id)
    .catch(() => undefined);
  s.grabacionPendiente = false;
  s.grabacionLlena = false;
}

function borrarHuella(): void {
  const c = sesion.value?.conexion;
  if (!c) return;
  dialogo.warning({
    title: t.borrarHuellaTitulo,
    content: t.borrarHuellaTexto,
    positiveText: t.borrarHuella,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: t.cancelar,
    onPositiveClick: async () => {
      try {
        await api().terminalRemota.olvidarHuella(c.host, c.puerto, true);
        mensaje.success(t.huellaBorrada);
      } catch (e) {
        error.value = mensajeDeError(e);
      }
    },
  });
}

async function volverAConectar(clave?: string, fraseDePaso?: string): Promise<void> {
  const s = sesion.value;
  if (!s) return;
  error.value = null;
  const c = s.conexion;
  // Con contraseña y sin una recordada, se vuelve a pedir (nunca se guardó en la ventana).
  if (c.protocolo === 'ssh' && (c.auth ?? 'contrasena') === 'contrasena' && !s.usarGuardada) {
    if (clave === undefined) {
      contrasena.valor = '';
      contrasena.visible = true;
      return;
    }
  }
  try {
    await reconectar(props.clave, {
      contrasena: clave ?? null,
      ...(fraseDePaso === undefined ? {} : { frase: fraseDePaso }),
      usarGuardada: s.usarGuardada,
    });
  } catch (e) {
    // La frase de paso de la clave privada nunca se guarda: se pide también al reconectar.
    const codigo = (e as { codigo?: string } | null)?.codigo;
    if (codigo === 'ssh.frase_requerida' || codigo === 'ssh.frase_incorrecta') {
      frase.valor = '';
      frase.error = codigo === 'ssh.frase_incorrecta' ? mensajeDeError(e) : null;
      frase.clave = clave;
      frase.visible = true;
      return;
    }
    error.value = mensajeDeError(e);
  }
}

function enviarFrase(): void {
  const v = frase.valor;
  const clave = frase.clave;
  frase.visible = false;
  frase.valor = '';
  frase.clave = undefined;
  if (v) void volverAConectar(clave, v);
}

function enviarContrasena(): void {
  const v = contrasena.valor;
  contrasena.visible = false;
  contrasena.valor = '';
  void volverAConectar(v);
}

function cerrar(): void {
  void cerrarSesion(props.clave);
}
</script>

<template>
  <div v-if="sesion" class="vista" data-testid="tr-sesion">
    <div class="barra">
      <NTag
        size="small"
        round
        :type="
          sesion.fase === 'conectado' ? 'success' : sesion.fase === 'cerrado' ? 'default' : 'info'
        "
        data-testid="tr-fase"
      >
        {{ t.fases[sesion.fase] }}
      </NTag>
      <span class="destino herr-mono">{{ destino }}</span>
      <NTag v-if="sesion.grabando" size="small" type="error" round data-testid="tr-grabando">
        <NIcon class="wc-icono-texto" aria-hidden="true"><Ellipse /></NIcon> {{ t.grabando }}
      </NTag>
      <span class="hueco" />
      <NButton
        v-if="sesion.protocolo === 'ssh'"
        size="small"
        type="primary"
        :ghost="!archivos"
        :aria-pressed="archivos"
        :disabled="sesion.fase !== 'conectado'"
        :title="sesion.fase === 'conectado' ? undefined : t.fases[sesion.fase]"
        data-testid="tr-ver-archivos"
        @click="archivos = !archivos"
      >
        {{ textos.r27.conexion.archivos.boton }}
      </NButton>
      <NButton
        v-if="!sesion.grabando"
        size="small"
        type="success"
        ghost
        :disabled="sesion.fase !== 'conectado'"
        data-testid="tr-grabar"
        @click="grabar.visible = true"
      >
        {{ t.grabar }}
      </NButton>
      <NButton
        v-else
        size="small"
        type="error"
        ghost
        data-testid="tr-detener"
        @click="detenerGrabacion"
      >
        {{ t.detener }}
      </NButton>
      <NButton size="small" type="info" ghost @click="busqueda.visible = !busqueda.visible">
        {{ t.buscar }}
      </NButton>
      <NButton type="primary" size="small" ghost @click="copiar">{{ t.copiar }}</NButton>
      <NButton
        type="info"
        size="small"
        ghost
        :disabled="sesion.fase !== 'conectado'"
        @click="pegarDesdePortapapeles(clave)"
      >
        {{ t.pegar }}
      </NButton>
      <NButton
        v-if="sesion.fase === 'cerrado'"
        size="small"
        type="primary"
        ghost
        data-testid="tr-reconectar"
        :disabled="sesion.grabacionPendiente"
        :title="sesion.grabacionPendiente ? t.grabacionPendiente : undefined"
        @click="volverAConectar()"
      >
        {{ t.reconectar }}
      </NButton>
      <NButton size="small" type="error" ghost data-testid="tr-cerrar" @click="cerrar">
        {{ t.cerrarSesion }}
      </NButton>
    </div>

    <NAlert
      v-if="sesion.protocolo === 'telnet'"
      type="warning"
      :title="t.avisoTelnetTitulo"
      data-testid="tr-aviso-telnet-sesion"
    >
      {{ t.avisoTelnet }}
      <!-- Eco local (RFC 857): se dice mientras dura, porque entonces una contraseña se vería. -->
      <p
        v-if="sesion.fase === 'conectado' && sesion.ecoLocal"
        class="eco-local"
        role="status"
        data-testid="tr-eco-local"
      >
        {{ textos.p12.telnet.ecoLocal }}
      </p>
    </NAlert>

    <NAlert
      v-if="huellaCambiada"
      type="error"
      :title="t.huellaCambiadaTitulo"
      data-testid="tr-huella-cambiada"
    >
      <p>{{ t.huellaCambiadaTexto }}</p>
      <dl class="herr-datos">
        <dt>{{ t.huellaServidor }}</dt>
        <dd>{{ destino }}</dd>
        <dt>{{ t.huellaAnterior }}</dt>
        <dd>{{ sesion.huellaAnterior }}</dd>
        <dt>{{ t.huellaNueva }}</dt>
        <dd>{{ sesion.huella?.huella }}</dd>
      </dl>
      <div class="herr-fila separado">
        <NButton size="small" type="error" ghost @click="borrarHuella">
          <template #icon
            ><NIcon><TrashOutline /></NIcon
          ></template>
          {{ t.borrarHuella }}
        </NButton>
      </div>
    </NAlert>
    <NAlert v-else-if="textoError" type="error" data-testid="tr-error-sesion">
      {{ textoError }}
      <div class="wc-ayuda-error">
        <BotonPedirAyuda
          :error="textoError"
          :herramienta="textos.herramientas.lista.terminalRemota.nombre"
          size="small"
        />
      </div>
    </NAlert>
    <p v-if="error" class="herr-error" role="alert">{{ error }}</p>

    <div v-if="sesion.grabacionPendiente && !resultado.visible" class="herr-fila pendiente">
      <span>{{ sesion.grabacionLlena ? t.grabacionLlena : t.grabacionPendiente }}</span>
      <NButton type="success" size="small" ghost @click="detenerGrabacion">{{
        t.guardarCast
      }}</NButton>
    </div>

    <div v-if="busqueda.visible" class="herr-fila">
      <NInput
        v-model:value="busqueda.texto"
        size="small"
        class="buscador"
        :placeholder="t.buscarPlaceholder"
        @keyup.enter="buscar(true)"
      />
      <NButton ghost class="wc-boton-neutro" size="small" @click="buscar(false)">{{
        t.anterior
      }}</NButton>
      <NButton type="primary" ghost size="small" @click="buscar(true)">{{ t.siguiente }}</NButton>
    </div>

    <div
      class="cuerpo"
      :class="{
        dividido: archivos && sesion.fase === 'conectado',
        apilado: dosPanelesActivo && archivos && sesion.fase === 'conectado',
      }"
    >
      <div ref="contenedor" class="terminal" data-testid="tr-terminal" />
      <ArchivosRemotos
        v-if="archivos && sesion.id && sesion.fase === 'conectado'"
        :key="sesion.id"
        :sesion="sesion.id"
        @modo="dosPanelesActivo = $event"
      />
    </div>
    <TraducirExplicar v-if="seleccion" :texto="seleccion" size="small" />
    <p class="herr-tenue">{{ t.atajos }}</p>

    <NModal
      v-model:show="grabar.visible"
      preset="card"
      style="width: min(520px, 92vw)"
      :title="t.grabarTitulo"
    >
      <p>{{ t.grabarTexto }}</p>
      <NCheckbox v-model:checked="grabar.entrada" data-testid="tr-grabar-entrada">
        {{ t.grabarEntrada }}
      </NCheckbox>
      <p class="herr-tenue">{{ t.grabarEntradaAviso }}</p>
      <template #footer>
        <div class="herr-fila fin">
          <NButton ghost @click="grabar.visible = false">{{ t.cancelar }}</NButton>
          <NButton type="primary" data-testid="tr-grabar-empezar" @click="empezarGrabacion">
            {{ t.grabarEmpezar }}
          </NButton>
        </div>
      </template>
    </NModal>

    <NModal
      v-model:show="resultado.visible"
      preset="card"
      style="width: min(520px, 92vw)"
      :title="t.grabacionTitulo"
    >
      <template v-if="resultado.resumen">
        <p>
          {{
            t.grabacionResumen(
              formatoTiempo(resultado.resumen.segundos),
              Math.max(1, Math.round(resultado.resumen.bytes / 1024)),
            )
          }}
        </p>
        <p v-if="resultado.resumen.llena" class="herr-tenue">{{ t.grabacionLlena }}</p>
        <p v-if="resultado.resumen.conEntrada" class="herr-tenue">{{ t.conEntrada }}</p>
      </template>
      <p v-if="resultado.ruta" class="herr-ok">
        {{ t.guardadaEn(resultado.ruta) }}<BotonAbrirCarpeta :ruta="resultado.ruta" />
      </p>
      <template #footer>
        <div class="herr-fila fin">
          <template v-if="!resultado.ruta">
            <NButton ghost @click="descartarGrabacion">{{ t.descartar }}</NButton>
            <NButton ghost type="success" data-testid="tr-guardar-cast" @click="guardarGrabacion">
              {{ t.guardarCast }}
            </NButton>
            <NButton type="primary" data-testid="tr-guardar-mias" @click="guardarEnMias">
              {{ textos.r21.terminal.guardarEnMias }}
            </NButton>
          </template>
          <template v-else>
            <NButton
              type="info"
              ghost
              @click="
                resultado.visible = false;
                emit('subir', resultado.ruta);
              "
            >
              {{ t.subir }}
            </NButton>
            <NButton
              type="primary"
              @click="
                resultado.visible = false;
                emit('reproducir', resultado.ruta);
              "
            >
              {{ t.reproducir }}
            </NButton>
          </template>
        </div>
      </template>
    </NModal>

    <NModal
      v-model:show="contrasena.visible"
      preset="card"
      style="width: min(520px, 92vw)"
      :title="t.contrasenaTitulo(destino)"
    >
      <NInput
        v-model:value="contrasena.valor"
        type="password"
        show-password-on="click"
        :input-props="{ autocomplete: 'off' }"
        @keyup.enter="enviarContrasena"
      />
      <template #footer>
        <div class="herr-fila fin">
          <NButton ghost @click="contrasena.visible = false">{{ t.cancelar }}</NButton>
          <NButton type="primary" :disabled="!contrasena.valor" @click="enviarContrasena">
            {{ t.conectar }}
          </NButton>
        </div>
      </template>
    </NModal>

    <NModal
      v-model:show="frase.visible"
      preset="card"
      style="width: min(520px, 92vw)"
      :title="t.fraseTitulo"
    >
      <p>{{ t.fraseTexto }}</p>
      <NInput
        v-model:value="frase.valor"
        type="password"
        show-password-on="click"
        :placeholder="t.frase"
        :input-props="{ autocomplete: 'off' }"
        data-testid="tr-frase-reconectar"
        @keyup.enter="enviarFrase"
      />
      <p v-if="frase.error" class="herr-error">{{ frase.error }}</p>
      <template #footer>
        <div class="herr-fila fin">
          <NButton ghost @click="frase.visible = false">{{ t.cancelar }}</NButton>
          <NButton
            type="primary"
            :disabled="!frase.valor"
            :title="frase.valor ? undefined : t.frase"
            data-testid="tr-frase-reconectar-enviar"
            @click="enviarFrase"
          >
            {{ t.conectar }}
          </NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.vista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.barra {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.eco-local {
  margin: var(--wc-esp-2) 0 0;
}
.destino {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.hueco {
  flex: 1;
}
.cuerpo {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--wc-esp-3);
}
@media (min-width: 1100px) {
  .cuerpo.dividido {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  }
}
/* Modo dos paneles (estilo WinSCP): el terminal se encoge arriba y los dos
 * paneles de archivos ocupan todo el ancho debajo, para que los nombres se lean. */
.cuerpo.apilado {
  grid-template-columns: minmax(0, 1fr);
}
.cuerpo.apilado .terminal {
  height: 220px;
}
.terminal {
  height: 460px;
  padding: var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  border: 1px solid var(--wc-borde);
  background: var(--wc-superficie-hundida);
  overflow: hidden;
}
.buscador {
  flex: 1;
  max-width: 320px;
}
.pendiente {
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
}
.separado {
  margin-top: var(--wc-esp-2);
}
.fin {
  justify-content: flex-end;
}
</style>

<script setup lang="ts">
import { ArrowUp, ArrowDown, AlertCircleOutline } from '@vicons/ionicons5';
import { NButton, NInput, NIcon } from 'naive-ui';
import { computed, onBeforeUnmount, ref, type Component } from 'vue';
import { formatearFecha, textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';
import {
  agregarAcotado,
  explicarCierreWs,
  recortarTexto,
  validarUrlWs,
} from '../../utilidades/herramientas';

const t = textos.herramientas.websocket;
const tq = textos.qa022.websocket;
const MAX_MENSAJES = 500;
/** Lo que se muestra de cada mensaje (10 KB); el resto se descarta. */
const MAX_MOSTRADO = 10 * 1024;

interface Entrada {
  id: number;
  hora: string;
  tipo: 'enviado' | 'recibido' | 'sistema' | 'error';
  texto: string;
}

const url = ref('ws://127.0.0.1:8080');
const mensaje = ref('');
const estado = ref<'desconectado' | 'conectando' | 'conectado'>('desconectado');
const registro = ref<Entrada[]>([]);
const errorUrl = ref<string | null>(null);
let ws: WebSocket | null = null;
let siguiente = 0;

function anotar(tipo: Entrada['tipo'], texto: string): void {
  registro.value = agregarAcotado(
    registro.value,
    {
      id: siguiente++,
      hora: formatearFecha(new Date(), { timeStyle: 'medium' }),
      tipo,
      texto: recortarTexto(texto, MAX_MOSTRADO),
    },
    MAX_MENSAJES,
  );
}

/** Solo la URL ws:// o wss:// escrita por el usuario. */
function conectar(): void {
  const destino = validarUrlWs(url.value);
  errorUrl.value = destino ? null : t.urlInvalida;
  if (!destino) return;
  cerrar();
  estado.value = 'conectando';
  anotar('sistema', `${t.conectando} ${destino}`);
  let socket: WebSocket;
  try {
    socket = new WebSocket(destino);
  } catch (e) {
    estado.value = 'desconectado';
    anotar('error', (e as Error).message || t.error);
    return;
  }
  ws = socket;
  /** Llegó a abrirse: un cierre después es «se perdió», no «no se pudo conectar». */
  let abierto = false;
  socket.binaryType = 'arraybuffer';
  socket.onopen = () => {
    if (ws !== socket) return;
    abierto = true;
    estado.value = 'conectado';
    anotar('sistema', t.conectado);
  };
  socket.onmessage = (e: MessageEvent<unknown>) => {
    if (ws !== socket) return;
    const d = e.data;
    anotar('recibido', typeof d === 'string' ? d : t.binario((d as ArrayBuffer).byteLength ?? 0));
  };
  // Sin abrir, el error lo explica el cierre que llega justo después (con su código): un solo
  // mensaje claro en vez de «Error de conexión» + «Cerrado (1006)» (H-09).
  socket.onerror = () => {
    if (ws === socket && abierto) anotar('error', t.error);
  };
  socket.onclose = (e) => {
    if (ws !== socket) return;
    ws = null;
    estado.value = 'desconectado';
    const explicacion = explicarCierreWs(e.code, abierto);
    if (explicacion) anotar('error', rellenar(tq[explicacion], { codigo: e.code }));
    else anotar('sistema', t.cerrado(e.code, e.reason));
  };
}

function cerrar(): void {
  const s = ws;
  ws = null;
  if (s && s.readyState <= WebSocket.OPEN) s.close(1000);
  if (s) anotar('sistema', t.desconectado);
  estado.value = 'desconectado';
}

function enviar(): void {
  if (!ws || estado.value !== 'conectado' || !mensaje.value) return;
  try {
    ws.send(mensaje.value);
  } catch (e) {
    // La conexión se cerró justo ahora o el mensaje no cabe: se dice y lo escrito se conserva.
    anotar('error', `${t.error}: ${(e as Error).message || ''}`.replace(/: $/, ''));
    return;
  }
  anotar('enviado', mensaje.value);
  mensaje.value = '';
}

const textoEstado = computed(() => t[estado.value]);

onBeforeUnmount(() => {
  const s = ws;
  ws = null;
  s?.close(1000);
});
const ICONO_TIPO: Record<string, Component> = {
  enviado: ArrowUp,
  recibido: ArrowDown,
  error: AlertCircleOutline,
};
</script>

<template>
  <div class="herr">
    <div>
      <div class="herr-etiqueta">{{ t.url }}</div>
      <div class="herr-fila">
        <NInput v-model:value="url" class="herr-mono campo" @keyup.enter="conectar" />
        <NButton v-if="estado === 'desconectado'" type="primary" @click="conectar">{{
          t.conectar
        }}</NButton>
        <NButton v-else type="error" ghost @click="cerrar">{{ t.desconectar }}</NButton>
      </div>
      <p v-if="errorUrl" class="herr-error">{{ errorUrl }}</p>
      <p v-else class="herr-tenue" aria-live="polite">{{ textoEstado }}</p>
    </div>
    <div class="herr-fila">
      <NInput
        v-model:value="mensaje"
        type="textarea"
        class="herr-mono campo"
        :autosize="{ minRows: 1, maxRows: 5 }"
        :placeholder="t.mensaje"
        :disabled="estado !== 'conectado'"
        @keydown.enter.exact.prevent="enviar"
      />
      <NButton type="primary" :disabled="estado !== 'conectado' || !mensaje" @click="enviar">{{
        t.enviar
      }}</NButton>
    </div>
    <div class="registro" role="log">
      <p v-if="!registro.length" class="herr-tenue">{{ t.vacio }}</p>
      <div v-for="m in registro" :key="m.id" class="linea" :class="m.tipo">
        <span class="hora">{{ m.hora }}</span>
        <span class="marca">
          <NIcon v-if="ICONO_TIPO[m.tipo]" class="wc-icono-texto" aria-hidden="true"
            ><component :is="ICONO_TIPO[m.tipo]" /></NIcon
          ><template v-else>·</template></span
        >
        <span class="texto">{{ m.texto }}</span>
      </div>
    </div>
    <p class="herr-tenue">{{ t.tope }}</p>
  </div>
</template>

<style scoped>
.campo {
  flex: 1;
}
.registro {
  max-height: 420px;
  min-height: 160px;
  overflow: auto;
  padding: var(--wc-esp-2) 10px;
  border-radius: 8px;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
  font-family: var(--fuente-mono);
  font-size: 12px;
}
.linea {
  display: flex;
  gap: var(--wc-esp-2);
  padding: 1px 0;
}
.hora {
  opacity: 0.72;
  flex: none;
}
.marca {
  width: 10px;
  flex: none;
  text-align: center;
}
.texto {
  white-space: pre-wrap;
  word-break: break-all;
}
.enviado .marca {
  color: var(--texto-enlace);
}
.recibido .marca {
  color: var(--texto-ok);
}
.error {
  color: var(--texto-error);
}
.sistema {
  opacity: 0.76;
}
</style>

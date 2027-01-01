<script setup lang="ts">
import {
  CopyOutline,
  FolderOpenOutline,
  InformationCircleOutline,
  Refresh,
  CloseOutline,
} from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NModal, NSkeleton, NSpin, NTag, useMessage } from 'naive-ui';
import { computed, nextTick, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import type { EstadoAsistente, ModoConexion, VistaPreviaAsistente } from '../../shared/api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useAsistentes } from '../stores/asistentes';

/**
 * Conectar asistentes: una fila por cliente de MCP. Escribir en su configuración siempre pasa por
 * una vista previa con las líneas que cambian y la confirmación del diálogo.
 */
const t = textos.asistentes;
const tm = textos.p11c.mcp;
const asistentes = useAsistentes();
const message = useMessage();
const route = useRoute();
const { ejecutar, ocupado } = useAccion();

/** Cliente pedido desde IA › Agentes (`?cliente=<id>`): su fila se muestra y recibe el foco. */
const enfocado = ref<string | null>(null);

onMounted(() => {
  void ejecutar('cargar', () => asistentes.cargar()).then(async () => {
    const id = route.query['cliente'];
    if (typeof id !== 'string' || !asistentes.estados.some((a) => a.id === id)) return;
    enfocado.value = id;
    await nextTick();
    const fila = document.getElementById(`asistente-${id}`);
    fila?.scrollIntoView({ block: 'center' });
    fila?.focus({ preventScroll: true });
    // «Desconectar» desde Agentes: abre ya la vista previa de quitar (G2h).
    const nombreAsistente = asistentes.estados.find((a) => a.id === id);
    if (route.query['accion'] === 'quitar' && nombreAsistente?.estado === 'conectado') {
      void pedir(nombreAsistente, 'quitar');
    }
  });
});

interface Pedido {
  asistente: EstadoAsistente;
  accion: 'conectar' | 'quitar';
  /** Modo pedido; sin él rige el de por omisión (el puente `wolf mcp` si se puede). */
  modo?: ModoConexion;
  vista: VistaPreviaAsistente | null;
}
const pedido = ref<Pedido | null>(null);

const titulo = computed(() => {
  const p = pedido.value;
  if (!p) return '';
  return p.accion === 'conectar'
    ? t.titulo(p.asistente.nombre)
    : t.tituloQuitar(p.asistente.nombre);
});

async function pedir(
  a: EstadoAsistente,
  accion: 'conectar' | 'quitar',
  modo?: ModoConexion,
): Promise<void> {
  pedido.value = { asistente: a, accion, ...(modo ? { modo } : {}), vista: null };
  const vista = await ejecutar(`vista:${a.id}`, () => asistentes.vistaPrevia(a.id, accion, modo));
  if (!pedido.value || pedido.value.asistente.id !== a.id) return;
  if (!vista) pedido.value = null;
  else pedido.value = { ...pedido.value, vista };
}

/** Única vía a escribir: el botón del diálogo, con la huella mostrada y `true` explícito. */
function confirmar(): void {
  const p = pedido.value;
  if (!p?.vista) return;
  pedido.value = null;
  const { id, nombre } = p.asistente;
  const huella = p.vista.huella;
  void ejecutar(`aplicar:${id}`, async () => {
    const r = await asistentes.aplicar(id, p.accion, huella, true, p.modo);
    if (!r.cambiado) message.info(t.hSinCambios);
    else message.success(p.accion === 'conectar' ? t.hConectado(nombre) : t.hQuitado(nombre));
    if (r.respaldo) message.info(t.hCopia(r.respaldo), { duration: 8000 });
    if (r.tokenSigueEn) message.warning(t.hTokenSigue(r.tokenSigueEn), { duration: 12000 });
    else if (r.tokenEscrito) message.warning(t.hTokenEscrito, { duration: 10000 });
  });
}

function copiar(a: EstadoAsistente): void {
  void ejecutar(`copiar:${a.id}`, async () => {
    await asistentes.copiarConfiguracion(a.id);
    message.success(t.hCopiada);
  });
}

/** «Conectado» solo dice que la entrada está escrita: no es «funciona» (ver `t.conectado`). */
const tipoEstado = (a: EstadoAsistente): 'info' | 'warning' | 'error' | 'default' =>
  a.estado === 'conectado' && !a.soloConfiguracion
    ? 'info'
    : a.estado === 'instalado' || a.estado === 'conectado'
      ? 'warning'
      : a.estado === 'ilegible'
        ? 'error'
        : 'default';
const textoEstado = (a: EstadoAsistente): string =>
  // Registrado de antes, pero el programa ya no está: «Conectado» contradiría a Agentes.
  a.estado === 'conectado' && a.soloConfiguracion
    ? t.soloConfiguracion
    : a.estado === 'conectado'
      ? a.puente
        ? t.conectadoPuente
        : a.motivo === 'app_grafica'
          ? t.conectadoAppGrafica
          : t.conectado
      : a.estado === 'instalado'
        ? // Solo hay su configuración: no se contradice con Agentes («No instalado»).
          a.soloConfiguracion
          ? t.soloConfiguracion
          : t.instalado
        : a.estado === 'ilegible'
          ? t.noSePudoLeer
          : t.noInstalado;
/** La frase bajo el nombre: por qué no se puede conectar o por qué no se pudo leer. */
const notaFila = (a: EstadoAsistente): string | null => {
  if (a.estado === 'ilegible' && a.motivoIlegible) return t.motivoIlegible[a.motivoIlegible];
  if (a.motivo === 'solo_servidores_locales') return t.motivoLocales;
  if (a.motivo === 'app_grafica') return t.motivoAppGrafica;
  if (a.motivo === 'sin_cli') return t.motivoSinCli;
  // Registro de antes (HTTP): el token cambia en cada arranque y hay que reconectarlo.
  if (a.estado === 'conectado' && a.antiguo) return tm.antiguo;
  return null;
};
const puedeConectar = (a: EstadoAsistente): boolean =>
  a.conectable && (a.estado === 'instalado' || a.estado === 'conectado');

const sinCambios = computed(() => pedido.value?.vista?.sinCambios === true);
const marca = (tipo: 'igual' | 'mas' | 'menos' | 'omitido'): string =>
  tipo === 'mas' ? '+' : tipo === 'menos' ? '−' : ' ';
const claseLinea = (tipo: 'igual' | 'mas' | 'menos' | 'omitido'): string =>
  tipo === 'mas' ? 'mas' : tipo === 'menos' ? 'menos' : tipo === 'omitido' ? 'omitido' : 'igual';
</script>

<template>
  <div class="asistentes">
    <div class="cabecera">
      <div class="explicacion">
        <p>{{ t.explicacion }}</p>
        <p class="tenue">{{ t.alcance }}</p>
      </div>
      <NButton
        type="info"
        ghost
        size="small"
        :loading="asistentes.cargando"
        @click="ejecutar('cargar', () => asistentes.cargar())"
      >
        <template #icon
          ><NIcon><Refresh /></NIcon
        ></template>
        {{ t.recargar }}
      </NButton>
    </div>

    <NAlert type="info" :show-icon="true">
      <template #icon
        ><NIcon><InformationCircleOutline /></NIcon
      ></template>
      {{ tm.notaModo }}
    </NAlert>

    <div v-if="!asistentes.cargado" class="lista">
      <NSkeleton v-for="i in 6" :key="i" height="72px" :sharp="false" />
    </div>
    <ul v-else class="lista" :aria-label="t.pestana">
      <li
        v-for="a in asistentes.estados"
        :id="`asistente-${a.id}`"
        :key="a.id"
        :class="['fila', { enfocada: enfocado === a.id }]"
        :data-estado="a.estado"
        tabindex="-1"
      >
        <div class="nombre">
          <strong>{{ a.nombre }}</strong>
          <span class="tenue mono" :title="t.archivo">{{ a.archivoConfig }}</span>
          <span v-if="notaFila(a)" class="tenue">{{ notaFila(a) }}</span>
        </div>
        <div class="estado">
          <NTag size="small" :bordered="false" :type="tipoEstado(a)">{{ textoEstado(a) }}</NTag>
          <NTag v-if="!a.compatible" size="small" :bordered="false">{{ t.noCompatible }}</NTag>
        </div>
        <div class="acciones">
          <NButton
            v-if="a.estado !== 'conectado'"
            type="primary"
            size="small"
            :disabled="a.estado === 'no-instalado' || !puedeConectar(a)"
            :loading="ocupado(`aplicar:${a.id}`)"
            @click="pedir(a, 'conectar')"
          >
            {{ t.conectar }}
          </NButton>
          <NButton
            v-else
            size="small"
            ghost
            type="error"
            :loading="ocupado(`aplicar:${a.id}`)"
            @click="pedir(a, 'quitar')"
          >
            <template #icon
              ><NIcon><CloseOutline /></NIcon
            ></template>
            {{ t.quitar }}
          </NButton>
          <!-- Registro antiguo por HTTP: se cambia al puente con su vista previa. -->
          <NButton
            v-if="a.estado === 'conectado' && a.antiguo"
            type="warning"
            size="small"
            ghost
            data-prueba="cambiar-puente"
            :loading="ocupado(`aplicar:${a.id}`)"
            @click="pedir(a, 'conectar', 'puente')"
          >
            {{ tm.cambiarPuente }}
          </NButton>
          <!-- HTTP sigue como alternativa cuando lo normal es el puente. -->
          <NButton
            v-if="
              a.estado === 'instalado' &&
              a.modos[0] === 'puente' &&
              a.modos.includes('http') &&
              puedeConectar(a)
            "
            size="small"
            type="primary"
            ghost
            data-prueba="conectar-http"
            @click="pedir(a, 'conectar', 'http')"
          >
            {{ tm.conectarHttp }}
          </NButton>
          <NButton
            size="small"
            type="info"
            ghost
            :disabled="!a.compatible || a.estado === 'no-instalado'"
            @click="copiar(a)"
          >
            <template #icon
              ><NIcon><CopyOutline /></NIcon
            ></template>
            {{ t.copiar }}
          </NButton>
          <NButton
            size="small"
            type="primary"
            ghost
            :disabled="a.estado === 'no-instalado'"
            @click="ejecutar(`carpeta:${a.id}`, () => asistentes.abrirCarpeta(a.id))"
          >
            <template #icon
              ><NIcon><FolderOpenOutline /></NIcon
            ></template>
            {{ t.carpeta }}
          </NButton>
        </div>
      </li>
    </ul>

    <!-- Vista previa: qué archivo se toca y las líneas que cambian; escribe solo al aceptar. -->
    <NModal
      :show="pedido !== null"
      preset="dialog"
      :title="titulo"
      :positive-text="pedido?.accion === 'quitar' ? t.aceptarQuitar : t.aceptarConectar"
      :negative-text="textos.acciones.cancelar"
      :positive-button-props="{
        type: pedido?.accion === 'quitar' ? 'error' : 'primary',
        disabled: !pedido?.vista || sinCambios,
      }"
      :auto-focus="false"
      style="width: min(720px, 92vw)"
      @positive-click="confirmar"
      @negative-click="pedido = null"
      @update:show="(v: boolean) => !v && (pedido = null)"
    >
      <div v-if="!pedido?.vista" class="preparando">
        <NSpin size="small" /> <span>{{ t.preparando }}</span>
      </div>
      <template v-else>
        <p class="etiqueta">{{ t.archivo }}</p>
        <code class="archivo">{{ pedido.vista.archivoConfig }}</code>
        <p v-if="!pedido.vista.existeArchivo" class="tenue">{{ t.archivoNuevo }}</p>
        <p v-if="sinCambios" class="tenue">{{ t.sinCambios }}</p>
        <template v-else>
          <p class="etiqueta">{{ t.cambios }}</p>
          <div class="diff" tabindex="0">
            <div
              v-for="(l, i) in pedido.vista.lineas"
              :key="i"
              :class="['linea', claseLinea(l.tipo)]"
            >
              <span class="marca" aria-hidden="true">{{ marca(l.tipo) }}</span>{{
                l.tipo === 'omitido' ? t.omitidas(l.omitidas ?? 0) : l.texto
              }}
            </div>
          </div>
        </template>
        <NAlert
          v-if="pedido.vista.avisos.includes('comentarios_perdidos')"
          type="warning"
          class="aviso-diff"
        >
          {{ t.comentarios }}
        </NAlert>
        <NAlert
          v-if="pedido.vista.avisos.includes('finales_mezclados')"
          type="warning"
          class="aviso-diff"
        >
          {{ t.finalesMezclados }}
        </NAlert>
        <p class="tenue">{{ t.copiaPrevia }}</p>
        <p v-if="pedido.accion === 'conectar'" class="tenue">
          {{ pedido.vista.variable === null ? t.notaPuente : t.notaVariable }}
        </p>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.asistentes {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.cabecera {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--wc-esp-4);
}
.explicacion p {
  margin: 0 0 6px;
  max-width: 76ch;
}
.tenue {
  font-size: 12.5px;
  opacity: 0.76;
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.fila {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-areas:
    'nombre estado'
    'acciones acciones';
  gap: var(--wc-esp-2) var(--wc-esp-4);
  align-items: center;
  padding: var(--wc-esp-3) 14px;
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.28);
  border-radius: 12px;
}
.nombre {
  grid-area: nombre;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.estado {
  grid-area: estado;
  display: flex;
  gap: 6px;
}
.acciones {
  grid-area: acciones;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.mono {
  font-family: var(--fuente-mono);
  word-break: break-all;
}
.etiqueta {
  margin: 10px 0 var(--wc-esp-1);
  font-weight: 600;
}
.archivo {
  display: block;
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(var(--wc-tinte-rgb), 0.1);
  font-family: var(--fuente-mono);
  font-size: 12px;
  word-break: break-all;
}
.aviso-diff {
  margin-top: var(--wc-esp-3);
}
.diff {
  padding: var(--wc-esp-2) 0;
  max-height: 280px;
  overflow: auto;
  border-radius: 8px;
  background: rgba(var(--wc-tinte-rgb), 0.1);
  font-family: var(--fuente-mono);
  font-size: 12px;
  line-height: 1.5;
}
.linea {
  padding: 0 10px;
  white-space: pre-wrap;
  word-break: break-all;
}
.marca {
  display: inline-block;
  width: 1.4em;
  font-weight: 700;
}
.enfocada {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.omitido {
  opacity: 0.7;
  font-style: italic;
  text-align: center;
}
.mas {
  background: rgba(24, 160, 88, 0.18);
}
.menos {
  background: rgba(208, 48, 80, 0.18);
}
.preparando {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
</style>

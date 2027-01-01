<script setup lang="ts">
import {
  Add,
  CheckmarkCircle,
  ConstructOutline,
  CreateOutline,
  DocumentText,
  FolderOpen,
  TrashOutline,
  Warning,
} from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NIcon,
  NInput,
  NInputNumber,
  NModal,
  NSwitch,
  NTag,
  NTooltip,
  useDialog,
  useMessage,
} from 'naive-ui';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { EstadoProcesoPublico, ResultadoAplicar, Sitio } from '../../shared/api';
import { api, plano } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { mostrarInformeReparacion } from '../utilidades/mostrarInformeReparacion';
import { textos } from '../i18n';
import {
  conProceso,
  errorProceso,
  fuenteProceso,
  idProceso,
  partirComando,
  procesoVacio,
  requiereReinicio,
  unirComando,
  type ProcesoProyectoPublico,
} from '../utilidades/proyectos';
import PanelProgreso from './PanelProgreso.vue';
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';

/** Procesos supervisados del proyecto: interruptor, estado, log en vivo y edición. */
const props = defineProps<{
  sitio: Sitio;
  /** Avisos que la tarjeta ya enseña arriba (con su «Instalar»): aquí no se repiten. */
  avisosTarjeta?: readonly string[];
}>();
/** Avisos del proceso que no están ya en la tarjeta. */
const avisosDe = (id: string): string[] =>
  (estadoDe(id)?.avisos ?? []).filter((a) => !(props.avisosTarjeta ?? []).includes(a));
const emit = defineEmits<{ aplicado: [resultado: ResultadoAplicar] }>();

const t = textos.proyectos.procesos;
/** El supervisor marca con este mensaje al proceso sin reinicio que salió con código 0. */
const MENSAJE_TERMINADO = 'terminado';
const textoMensaje = (m: string): string => (m === MENSAJE_TERMINADO ? t.terminado : m);

/**
 * Un proceso en error trae su salida: «Reparar todo» (instala lo que falta, enciende lo que
 * necesita y lo vuelve a iniciar) y «Pedir ayuda a Zen-Pas» con el error ya escrito.
 */
async function repararProceso(): Promise<void> {
  const r = await ejecutar('reparar', () => api().primerosPasos.reparar(props.sitio.id));
  if (!r) return;
  // Un informe con lo que encontró, lo que hizo y lo que falló, para que se entienda qué pasaba.
  mostrarInformeReparacion(dialog, message, r);
}

const dialog = useDialog();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const estados = ref<EstadoProcesoPublico[]>([]);
const estadoDe = (id: string): EstadoProcesoPublico | undefined =>
  estados.value.find((e) => e.procesoId === id);
const encendido = (id: string): boolean => {
  const e = estadoDe(id)?.estado;
  return e === 'encendido' || e === 'iniciando';
};

async function cargar(): Promise<void> {
  try {
    estados.value = await api().procesos.estados(props.sitio.id);
  } catch {
    estados.value = [];
  }
}

let reloj: ReturnType<typeof setTimeout> | undefined;
function cargarPronto(): void {
  clearTimeout(reloj);
  reloj = setTimeout(() => void cargar(), 250);
}

/* ───── Log en vivo ───── */

const abierto = ref<string | null>(null);
const lineas = ref<string[]>([]);
const lineasPanel = computed(() => lineas.value.map((texto, n) => ({ n, texto })));
let siguiendo: string | null = null;

async function dejarDeSeguir(): Promise<void> {
  const f = siguiendo;
  siguiendo = null;
  if (f)
    await api()
      .registros.dejar(f)
      .catch(() => undefined);
}

/** Generación del log abierto: una respuesta de un log anterior (clics rápidos) se descarta. */
let generacion = 0;
let desmontado = false;

async function alternarLog(procesoId: string): Promise<void> {
  const gen = ++generacion;
  await dejarDeSeguir();
  if (abierto.value === procesoId) {
    abierto.value = null;
    return;
  }
  abierto.value = procesoId;
  lineas.value = [];
  const fuente = fuenteProceso(props.sitio.id, procesoId);
  try {
    const leidas = await api().registros.leerFinal(fuente, 200);
    if (gen !== generacion || desmontado) return;
    lineas.value = leidas;
    await api().registros.seguir(fuente);
    if (gen !== generacion || desmontado) {
      // Mientras tanto se abrió otro log o se cerró la tarjeta: se deja de seguir este.
      await api()
        .registros.dejar(fuente)
        .catch(() => undefined);
      return;
    }
    siguiendo = fuente;
  } catch {
    // Sin log todavía (el proceso nunca arrancó): queda vacío.
  }
}

function abrirCarpetaLog(procesoId: string): void {
  void ejecutar('carpetaLog', () =>
    api().registros.abrirCarpeta(fuenteProceso(props.sitio.id, procesoId)),
  );
}

let bajas: (() => void)[] = [];
onMounted(() => {
  void cargar();
  const prefijo = `proy-${props.sitio.id}-`;
  bajas = [
    api().on('servicio:estado', (e) => {
      if (e.id.startsWith(prefijo)) cargarPronto();
    }),
    api().on('registro:lineas', (d) => {
      if (d.id === siguiendo) lineas.value = [...lineas.value, ...d.lineas].slice(-1000);
    }),
  ];
});
onBeforeUnmount(() => {
  desmontado = true;
  generacion++;
  clearTimeout(reloj);
  bajas.forEach((b) => b());
  void dejarDeSeguir();
});
watch(
  () => props.sitio.procesos,
  () => cargarPronto(),
  { deep: true },
);

/* ───── Encender / apagar ───── */

function alternar(procesoId: string, valor: boolean): void {
  void ejecutar(`p:${procesoId}`, async () => {
    if (valor) await api().procesos.iniciar(props.sitio.id, procesoId);
    else await api().procesos.detener(props.sitio.id, procesoId);
    await cargar();
  });
}

/** Lo que faltaba al arrancar ya está instalado: un reinicio hace que el proceso lo use. */
const resueltoEn = (id: string): boolean => !!estadoDe(id)?.avisosResueltos && encendido(id);
function reiniciar(procesoId: string): void {
  void ejecutar(`r:${procesoId}`, async () => {
    await api().procesos.detener(props.sitio.id, procesoId);
    await api().procesos.iniciar(props.sitio.id, procesoId);
    await cargar();
  });
}

/* ───── Edición ───── */

const editando = ref<ProcesoProyectoPublico | null>(null);
const idOriginal = ref<string | null>(null);
const comandoTexto = ref('');
const intentado = ref(false);
const guardando = ref(false);

function nuevo(): void {
  editando.value = procesoVacio();
  idOriginal.value = null;
  comandoTexto.value = '';
  intentado.value = false;
}
function editar(p: ProcesoProyectoPublico): void {
  editando.value = plano(p);
  idOriginal.value = p.id;
  comandoTexto.value = unirComando(p.comando);
  intentado.value = false;
}

const borrador = computed<ProcesoProyectoPublico | null>(() => {
  const e = editando.value;
  if (!e) return null;
  const otros = props.sitio.procesos.filter((p) => p.id !== idOriginal.value);
  const id =
    idOriginal.value ??
    idProceso(
      e.nombre || comandoTexto.value,
      otros.map((p) => p.id),
    );
  return {
    ...e,
    id,
    nombre: e.nombre.trim(),
    comando: partirComando(comandoTexto.value),
    cwd: e.cwd.trim() || 'raiz',
  };
});
const errorForm = computed(() => {
  const b = borrador.value;
  if (!b) return null;
  return errorProceso(
    b,
    props.sitio.procesos.filter((p) => p.id !== idOriginal.value),
  );
});
const original = computed(() =>
  idOriginal.value ? props.sitio.procesos.find((p) => p.id === idOriginal.value) : undefined,
);
const avisoReinicio = computed(
  () =>
    !!original.value &&
    !!borrador.value &&
    encendido(original.value.id) &&
    requiereReinicio(original.value, borrador.value),
);

async function guardarProceso(): Promise<void> {
  intentado.value = true;
  const b = borrador.value;
  if (!b || errorForm.value || guardando.value) return;
  guardando.value = true;
  const reiniciar = avisoReinicio.value;
  try {
    await guardarProcesos(conProceso(props.sitio.procesos, b, idOriginal.value ?? undefined));
    editando.value = null;
    if (reiniciar) message.warning(t.reinicieAhora, { duration: 8000 });
    else message.success(t.guardado);
  } catch (e) {
    message.error(mensajeDeError(e));
  } finally {
    guardando.value = false;
  }
}

async function guardarProcesos(procesos: ProcesoProyectoPublico[]): Promise<void> {
  const { id, ...resto } = props.sitio;
  const r = await api().sitios.guardar(plano({ ...resto, procesos }), id);
  emit('aplicado', r.aplicar);
}

function quitar(p: ProcesoProyectoPublico): void {
  dialog.warning({
    title: t.quitarTitulo(p.nombre || p.id),
    content: t.quitarTexto,
    positiveText: textos.acciones.quitar,
    negativeText: textos.acciones.cancelar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    onPositiveClick: async () => {
      try {
        await guardarProcesos(props.sitio.procesos.filter((x) => x.id !== p.id));
      } catch (e) {
        message.error(mensajeDeError(e));
      }
    },
  });
}
</script>

<template>
  <div class="procesos">
    <div class="cabecera">
      <span class="titulo">{{ t.titulo }}</span>
      <span v-if="!sitio.procesos.length" class="vacio">{{ t.ninguno }}</span>
      <NButton size="tiny" type="success" ghost @click="nuevo">
        <template #icon
          ><NIcon><Add /></NIcon
        ></template>
        {{ t.agregar }}
      </NButton>
    </div>
    <ul v-if="sitio.procesos.length" class="lista">
      <li
        v-for="p in sitio.procesos"
        :key="p.id"
        class="proceso"
        :data-foco="`proceso:${sitio.id}:${p.id}`"
      >
        <div class="fila">
          <NSwitch
            size="small"
            :value="encendido(p.id)"
            :loading="ocupado(`p:${p.id}`) || estadoDe(p.id)?.estado === 'iniciando'"
            :aria-label="t.interruptor(p.nombre || p.id)"
            @update:value="(v: boolean) => alternar(p.id, v)"
          />
          <span class="nombre">{{ p.nombre || p.id }}</span>
          <code class="comando" :title="unirComando(p.comando)">{{ unirComando(p.comando) }}</code>
          <NTag
            v-if="estadoDe(p.id)?.puerto ?? p.puerto"
            size="tiny"
            :bordered="false"
            class="mono"
          >
            {{ t.puerto((estadoDe(p.id)?.puerto ?? p.puerto)!) }}
          </NTag>
          <NTooltip v-if="estadoDe(p.id)?.proxy ?? p.proxy">
            <template #trigger>
              <NTag size="tiny" type="info" :bordered="false">{{ t.proxy }}</NTag>
            </template>
            {{ t.proxyAyuda }}
          </NTooltip>
          <span v-if="estadoDe(p.id)" class="estado" :class="`e-${estadoDe(p.id)!.estado}`">
            {{ t.estados[estadoDe(p.id)!.estado] ?? estadoDe(p.id)!.estado }}
            <template v-if="estadoDe(p.id)!.reinicios">
              · {{ t.reinicios(estadoDe(p.id)!.reinicios) }}
            </template>
          </span>
          <span class="espacio" />
          <NButton
            size="tiny"
            quaternary
            class="wc-boton-neutro"
            :aria-expanded="abierto === p.id"
            @click="alternarLog(p.id)"
          >
            <template #icon
              ><NIcon><DocumentText /></NIcon
            ></template>
            {{ abierto === p.id ? t.ocultarLog : t.verLog }}
          </NButton>
          <NButton
            class="wc-boton-herramienta"
            size="tiny"
            quaternary
            :aria-label="t.editar"
            :title="t.editar"
            @click="editar(p)"
          >
            <template #icon
              ><NIcon><CreateOutline /></NIcon
            ></template>
          </NButton>
          <NButton
            size="tiny"
            quaternary
            type="error"
            :aria-label="t.quitar"
            :title="t.quitar"
            @click="quitar(p)"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
          </NButton>
        </div>
        <p
          v-if="estadoDe(p.id)?.mensaje"
          class="mensaje"
          :class="{ error: estadoDe(p.id)!.estado === 'error' }"
        >
          {{ textoMensaje(estadoDe(p.id)!.mensaje!) }}
        </p>
        <div v-if="estadoDe(p.id)?.estado === 'error'" class="arreglos">
          <NButton
            size="tiny"
            type="success"
            ghost
            :loading="ocupado('reparar')"
            data-reparar-proceso
            @click="repararProceso"
          >
            <template #icon
              ><NIcon><ConstructOutline /></NIcon
            ></template>
            {{ textos.r19.abre.reparar }}
          </NButton>
          <BotonPedirAyuda
            :error="textoMensaje(estadoDe(p.id)?.mensaje ?? '')"
            :herramienta="`${textos.nav.proyectos} · ${sitio.dominio} · ${p.nombre || p.id}`"
            size="tiny"
          />
        </div>
        <p v-if="resueltoEn(p.id)" class="resuelto" role="status" data-proceso-resuelto>
          <NIcon aria-hidden="true"><CheckmarkCircle /></NIcon>
          <span>{{ t.resuelto }}</span>
          <NButton
            text
            size="tiny"
            type="primary"
            :loading="ocupado(`r:${p.id}`)"
            data-reiniciar-proceso
            @click="reiniciar(p.id)"
            >{{ t.reiniciarAhora }}</NButton
          >
        </p>
        <ul v-if="avisosDe(p.id).length" class="avisos">
          <li v-for="(a, i) in avisosDe(p.id)" :key="i">
            <NIcon aria-hidden="true"><Warning /></NIcon>{{ a }}
          </li>
        </ul>
        <div v-if="abierto === p.id" class="log">
          <PanelProgreso
            :lineas="lineasPanel"
            :limite="1000"
            :alto="200"
            :etiqueta="p.nombre || p.id"
          />
          <NButton type="primary" size="tiny" quaternary @click="abrirCarpetaLog(p.id)">
            <template #icon
              ><NIcon><FolderOpen /></NIcon
            ></template>
            {{ t.abrirCarpetaLog }}
          </NButton>
        </div>
      </li>
    </ul>

    <NModal
      :show="editando !== null"
      preset="card"
      :title="idOriginal ? t.editar : t.nuevo"
      :style="{ width: '520px', maxWidth: 'calc(100vw - 32px)' }"
      :auto-focus="false"
      @update:show="(v: boolean) => !v && !guardando && (editando = null)"
    >
      <form v-if="editando" class="form" @submit.prevent="guardarProceso">
        <label class="campo">
          <span>{{ t.nombre }}</span>
          <NInput v-model:value="editando.nombre" size="small" :placeholder="t.nombrePlaceholder" />
        </label>
        <label class="campo">
          <span>{{ t.comando }}</span>
          <NInput
            v-model:value="comandoTexto"
            size="small"
            class="mono"
            :placeholder="t.comandoPlaceholder"
            :input-props="{ spellcheck: false }"
          />
          <small>{{ t.comandoAyuda }}</small>
        </label>
        <div class="dos">
          <label class="campo">
            <span>{{ t.cwd }}</span>
            <NInput
              v-model:value="editando.cwd"
              size="small"
              class="mono"
              :placeholder="t.cwdPlaceholder"
            />
            <small>{{ t.cwdAyuda }}</small>
          </label>
          <label class="campo">
            <span>{{ t.puertoCampo }}</span>
            <NInputNumber
              v-model:value="editando.puerto"
              size="small"
              :min="1"
              :max="65535"
              :show-button="false"
              :placeholder="t.puertoNinguno"
              clearable
            />
            <small>{{ t.puertoAyuda }}</small>
          </label>
        </div>
        <NCheckbox v-model:checked="editando.proxy">{{ t.esProxy }}</NCheckbox>
        <NCheckbox v-model:checked="editando.autoIniciar">{{ t.autoIniciar }}</NCheckbox>
        <NCheckbox v-model:checked="editando.reiniciar">{{ t.reiniciar }}</NCheckbox>
        <NAlert v-if="avisoReinicio" type="warning" :show-icon="true">{{
          t.requiereReinicio
        }}</NAlert>
        <p v-if="intentado && errorForm" class="error">{{ errorForm }}</p>
        <button type="submit" hidden />
      </form>
      <template #footer>
        <div class="pie">
          <NButton ghost :disabled="guardando" @click="editando = null">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton type="primary" :loading="guardando" @click="guardarProceso">
            {{ textos.acciones.guardar }}
          </NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.procesos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.cabecera {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: var(--wc-esp-8);
}
.cabecera > .n-button {
  margin-left: auto;
  flex: none;
}
.titulo {
  font-size: 12px;
  font-weight: 600;
  opacity: 0.76;
}
.vacio {
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.lista {
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.proceso {
  list-style: none;
}
.fila {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: 12.5px;
  min-width: 0;
}
.nombre {
  font-weight: 600;
}
.comando,
.mono {
  font-family: var(--fuente-mono);
}
.comando {
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
  max-width: 260px;
}
.estado {
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.estado.e-encendido {
  color: var(--texto-ok);
  opacity: 1;
}
.estado.e-error {
  color: var(--texto-error);
  opacity: 1;
}
.espacio {
  flex: 1;
}
.mensaje {
  margin: 2px 0 0 44px;
  font-size: 12px;
  opacity: 0.75;
  white-space: pre-wrap;
  word-break: break-word;
}
.arreglos {
  display: flex;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-1);
}
.mensaje.error {
  color: var(--texto-error);
  opacity: 1;
}
.avisos {
  margin: 2px 0 0 44px;
  padding: 0;
  font-size: 12px;
  color: var(--texto-aviso);
}
.avisos li {
  list-style: none;
  display: flex;
  gap: var(--wc-esp-1);
  align-items: flex-start;
}
.avisos .n-icon {
  margin-top: 2px;
  flex: none;
}
.resuelto {
  margin: 2px 0 0 44px;
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: 12px;
  color: var(--texto-ok);
}
.resuelto > span {
  color: var(--wc-texto-secundario);
}
.log {
  margin: 6px 0 var(--wc-esp-1) 44px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-1);
}
.log > :first-child {
  align-self: stretch;
}
.form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: 12px;
}
.campo > span {
  opacity: 0.76;
}
.campo small {
  opacity: 0.72;
}
.dos {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.error {
  margin: 0;
  color: var(--texto-error);
  font-size: 12.5px;
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>

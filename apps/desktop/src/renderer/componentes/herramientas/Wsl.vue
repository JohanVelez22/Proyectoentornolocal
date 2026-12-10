<script setup lang="ts">
import type { EstadoWslGuiado, RegistroPaso, TriEstado } from '@pel/core';
import { NAlert, NButton, NCheckbox, NModal, NTag } from 'naive-ui';
import Desplegable from '../Desplegable.vue';
import { computed, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useCronometroSegun } from '../../composables/useCronometro';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import RegistroPasos from './RegistroPasos.vue';
import Callout from '../Callout.vue';
import ProgresoInstalacion from '../ProgresoInstalacion.vue';
import { comandoInstalarWsl } from '../../utilidades/comandosEdicion';

/**
 * WSL guiado (G3s): estado y requisitos sin administrador, instalación con UN permiso de
 * administrador (UAC) solo tras un diálogo de confirmación, y reinicio SOLO si la persona lo pide
 * (otra confirmación, cancelable). Nada se ejecuta aquí: la ventana manda confirmaciones exactas
 * (`true`) y una distribución de la lista cerrada que da el núcleo.
 */
const t = textos.herramientas.wsl;
const tw = textos.p6.wsl;
const { ejecutar, ocupado } = useAccion();
const segundosInstalar = useCronometroSegun(() => ocupado('instalar'));
const copiar = useCopiar();

const SOLO_MOTOR = '__motor__';

const estado = ref<EstadoWslGuiado | null>(null);
const ofrecidas = ref<string[]>([]);
const eleccion = ref<string>('Ubuntu');
const abierta = ref(false);

const dialogoInstalar = ref(false);
const entiendeInstalar = ref(false);
const dialogoReiniciar = ref(false);
const resultado = ref<'instalado' | 'cancelado' | 'tiempo' | 'fallo' | null>(null);
const pasos = ref<RegistroPaso[]>([]);
const reinicioNecesario = ref(false);
const reinicioAplazado = ref(false);
const reinicioMs = ref<number | null>(null);
const reinicioProgramado = computed(() => reinicioMs.value !== null);
const horaReinicio = computed(() =>
  reinicioMs.value === null ? '' : new Date(reinicioMs.value).toLocaleTimeString(),
);
const reinicioCancelado = ref(false);

const etapa = computed(() => estado.value?.etapa ?? null);

async function cargar(): Promise<void> {
  const e = await ejecutar('estado', () => api().herramientas.wslGuiadoEstado());
  if (e) {
    estado.value = e;
    reinicioMs.value = e.reinicioProgramadoMs;
  }
  if (ofrecidas.value.length === 0) {
    const d = await ejecutar('ofrecidas', () => api().herramientas.wslDistrosOfrecidas());
    if (d) {
      ofrecidas.value = d;
      if (!(d as string[]).includes(eleccion.value)) eleccion.value = d[0] ?? SOLO_MOTOR;
    }
  }
}
onMounted(() => void cargar());

const opciones = computed(() => [
  ...ofrecidas.value.map((d) => ({ label: d, value: d })),
  { label: t.soloMotor, value: SOLO_MOTOR },
]);

/**
 * Mientras se lee el estado (varios segundos) no se afirma nada: «Comprobando…». Si la lectura
 * falla, «No se pudo comprobar» (antes se decía «WSL todavía no está instalado» sin saberlo).
 */
const comprobando = computed(() => estado.value === null && ocupado('estado'));
const etiquetaEtapa = computed(() => {
  if (estado.value === null) return comprobando.value ? t.comprobando : t.noSePudoComprobar;
  switch (etapa.value) {
    case 'listo':
      return t.etapaListo;
    case 'sin-distribucion':
      return t.etapaSinDistribucion;
    case 'reinicio-pendiente':
      return t.etapaReinicioPendiente;
    case 'virtualizacion-apagada':
      return t.etapaVirtualizacionApagada;
    default:
      return t.etapaNoInstalado;
  }
});
/** «N. Título»: los pasos se numeran según los que se ven, sin saltos (1, 2, 4). */
const sinNumero = (titulo: string): string => titulo.replace(/^\d+\.\s*/, '');
const numeroPaso = computed(() => {
  let n = 1;
  const siguiente = (visible: boolean): number => (visible ? ++n : 0);
  return {
    instalar: siguiente(mostrarInstalar.value),
    reinicio: siguiente(mostrarReinicio.value),
    uso: siguiente(mostrarUso.value),
  };
});

const tipoEtapa = computed<'success' | 'warning' | 'default'>(() =>
  etapa.value === 'listo'
    ? 'success'
    : etapa.value === 'no-instalado' || etapa.value === null
      ? 'default'
      : 'warning',
);

const tri = (v: TriEstado, si: string, no: string): string =>
  v === 'si' ? si : v === 'no' ? no : t.valDesconocido;
const filas = computed(() => {
  const e = estado.value;
  if (!e) return [];
  return [
    {
      id: 'archivo',
      etiqueta: t.reqArchivo,
      valor: e.lista.ruta ? t.valEncontrado : t.valNoEncontrado,
      bien: e.lista.ruta !== null,
    },
    {
      id: 'maquina',
      etiqueta: t.reqMaquinaVirtual,
      valor: tri(e.maquinaVirtual, t.valActivada, t.valDesactivada),
      bien: e.maquinaVirtual === 'si',
    },
    {
      id: 'subsistema',
      etiqueta: t.reqSubsistema,
      valor: tri(e.subsistema, t.valActivada, t.valDesactivada),
      bien: e.subsistema === 'si',
    },
    {
      id: 'virtualizacion',
      etiqueta: t.reqVirtualizacion,
      valor: tri(e.virtualizacion, t.valActivada, t.valDesactivada),
      bien: e.virtualizacion === 'si',
    },
    {
      id: 'reinicio',
      etiqueta: t.reqReinicio,
      valor: tri(e.reinicioPendiente, t.valSi, t.valNo),
      bien: e.reinicioPendiente === 'no',
    },
    // Solo informativas: WSL 2 no las necesita (ver la guía de más abajo).
    ...(e.hyperV !== undefined
      ? [
          {
            id: 'hyperv',
            etiqueta: tw.reqHyperV,
            valor: tri(e.hyperV, t.valActivada, t.valDesactivada),
            bien: e.hyperV === 'si',
          },
        ]
      : []),
    ...(e.plataformaHipervisor !== undefined
      ? [
          {
            id: 'hipervisor',
            etiqueta: tw.reqHipervisor,
            valor: tri(e.plataformaHipervisor, t.valActivada, t.valDesactivada),
            bien: e.plataformaHipervisor === 'si',
          },
        ]
      : []),
    {
      id: 'motor',
      etiqueta: t.reqMotor,
      valor: e.motor === 'si' ? t.valResponde : t.valNoResponde,
      bien: e.motor === 'si',
    },
  ];
});

const mostrarInstalar = computed(() => etapa.value !== null && etapa.value !== 'listo');
const mostrarReinicio = computed(
  () =>
    reinicioProgramado.value ||
    etapa.value === 'reinicio-pendiente' ||
    (reinicioNecesario.value && etapa.value !== 'listo'),
);
const mostrarUso = computed(() => etapa.value === 'listo' || etapa.value === 'sin-distribucion');

function pedirInstalar(): void {
  entiendeInstalar.value = false;
  dialogoInstalar.value = true;
}

async function instalar(): Promise<void> {
  if (!entiendeInstalar.value) return;
  dialogoInstalar.value = false;
  resultado.value = null;
  reinicioAplazado.value = false;
  const r = await ejecutar('instalar', () =>
    api().herramientas.wslInstalar(eleccion.value === SOLO_MOTOR ? null : eleccion.value, true),
  );
  if (!r) return;
  resultado.value = r.estado;
  pasos.value = r.pasos;
  reinicioNecesario.value = r.reinicioNecesario;
  estado.value = r.diagnostico;
}

/** Si Windows no tiene `optionalfeatures.exe` en System32 (o no se pudo abrir), se dice. */
const caracteristicasNo = ref(false);
async function abrirCaracteristicas(): Promise<void> {
  const ok = await ejecutar('caracteristicas', () => api().herramientas.wslAbrirCaracteristicas());
  caracteristicasNo.value = ok === false;
}

/** La orden equivalente para copiar y ejecutar a mano en PowerShell como administrador. */
const comandoActual = computed(() =>
  comandoInstalarWsl(eleccion.value === SOLO_MOTOR ? null : eleccion.value),
);

async function reiniciarAhora(): Promise<void> {
  dialogoReiniciar.value = false;
  const r = await ejecutar('reiniciar', () => api().herramientas.wslReiniciar(true));
  if (r) {
    reinicioMs.value = Date.now() + 60_000;
    reinicioCancelado.value = false;
  }
}

async function cancelarReinicio(): Promise<void> {
  const r = await ejecutar('cancelar-reinicio', () => api().herramientas.wslCancelarReinicio());
  if (r) {
    reinicioMs.value = null;
    reinicioCancelado.value = true;
  }
}

async function abrir(nombre: string): Promise<void> {
  abierta.value = false;
  const ok = await ejecutar(`abrir-${nombre}`, async () => {
    await api().herramientas.wslAbrir(nombre);
    return true;
  });
  abierta.value = ok === true;
}
</script>

<template>
  <div class="herr wsl" data-testid="wsl-guia">
    <p class="herr-tenue">{{ t.intro }}</p>

    <div class="herr-fila">
      <NTag :type="tipoEtapa" data-testid="wsl-etapa">{{ etiquetaEtapa }}</NTag>
      <NButton size="small" secondary :loading="ocupado('estado')" @click="cargar">
        {{ t.comprobar }}
      </NButton>
    </div>

    <!-- 1. Requisitos -->
    <section class="wsl-paso">
      <h3 class="wsl-titulo">{{ t.paso1 }}</h3>
      <p v-if="comprobando" class="herr-tenue" role="status" data-testid="wsl-comprobando">
        {{ t.comprobando }}
      </p>
      <table v-if="filas.length" class="wsl-tabla" data-testid="wsl-requisitos">
        <tbody>
          <tr v-for="f in filas" :key="f.id">
            <th scope="row">{{ f.etiqueta }}</th>
            <td :class="f.bien ? 'wsl-bien' : 'wsl-tenue'">{{ f.valor }}</td>
          </tr>
        </tbody>
      </table>
      <p class="herr-tenue">{{ t.reqNota }}</p>
      <NAlert
        v-if="etapa === 'virtualizacion-apagada'"
        type="warning"
        :show-icon="false"
        data-testid="wsl-virtualizacion"
      >
        {{ t.virtApagada }}
      </NAlert>
    </section>

    <!-- 2. Instalar -->
    <section v-if="mostrarInstalar" class="wsl-paso">
      <h3 class="wsl-titulo">{{ numeroPaso.instalar }}. {{ sinNumero(t.paso2) }}</h3>
      <p class="herr-tenue">{{ t.paso2Intro }}</p>
      <div class="herr-fila">
        <span class="herr-etiqueta">{{ t.queInstalar }}</span>
        <Desplegable
          v-model:value="eleccion"
          :options="opciones"
          size="small"
          class="wsl-elegir"
          data-testid="wsl-elegir"
        />
      </div>
      <div class="herr-fila">
        <NButton
          type="success"
          :disabled="etapa === 'virtualizacion-apagada'"
          :loading="ocupado('instalar')"
          data-testid="wsl-instalar"
          @click="pedirInstalar"
        >
          {{ t.instalar }}
        </NButton>
      </div>
      <!-- `wsl --install` no informa de su avance: barra indeterminada con la fase y los segundos. -->
      <ProgresoInstalacion
        v-if="ocupado('instalar')"
        fase="instalando"
        :segundos="segundosInstalar"
        data-testid="wsl-progreso"
      />
      <NAlert
        v-if="resultado === 'instalado'"
        type="success"
        :show-icon="false"
        data-testid="wsl-resultado"
        >{{ t.resInstalado }}</NAlert
      >
      <NAlert
        v-else-if="resultado === 'cancelado'"
        type="info"
        :show-icon="false"
        data-testid="wsl-resultado"
        >{{ t.resCancelado }}</NAlert
      >
      <NAlert
        v-else-if="resultado === 'tiempo'"
        type="warning"
        :show-icon="false"
        data-testid="wsl-resultado"
        >{{ t.resTiempo }}</NAlert
      >
      <NAlert
        v-else-if="resultado === 'fallo'"
        type="error"
        :show-icon="false"
        data-testid="wsl-resultado"
        >{{ t.resFallo }}</NAlert
      >
      <RegistroPasos :pasos="pasos" />
    </section>

    <!-- 3. Reiniciar (nunca automático) -->
    <section v-if="mostrarReinicio" class="wsl-paso" data-testid="wsl-reinicio">
      <h3 class="wsl-titulo">{{ numeroPaso.reinicio }}. {{ sinNumero(t.paso3) }}</h3>
      <NAlert type="warning" :title="t.rebTitulo" :show-icon="false">{{ t.rebTexto }}</NAlert>
      <div v-if="!reinicioProgramado" class="herr-fila">
        <NButton
          secondary
          data-testid="wsl-reinicio-mastarde"
          @click="
            reinicioAplazado = true;
            reinicioCancelado = false;
          "
          >{{ t.rebMasTarde }}</NButton
        >
        <NButton
          type="warning"
          :loading="ocupado('reiniciar')"
          data-testid="wsl-reinicio-ahora"
          @click="dialogoReiniciar = true"
          >{{ t.rebAhora }}</NButton
        >
      </div>
      <div v-else class="herr-fila">
        <span class="herr-ok" role="status" data-testid="wsl-reinicio-programado">{{
          t.rebProgramado
        }}</span>
        <span class="herr-tenue" data-testid="wsl-reinicio-hora"
          >{{ t.rebHora }} {{ horaReinicio }}</span
        >
        <NButton
          :loading="ocupado('cancelar-reinicio')"
          data-testid="wsl-reinicio-cancelar"
          @click="cancelarReinicio"
          >{{ t.rebCancelar }}</NButton
        >
      </div>
      <p v-if="reinicioAplazado && !reinicioProgramado" class="herr-tenue" role="status">
        {{ t.rebRecordatorio }}
      </p>
      <p v-if="reinicioCancelado" class="herr-tenue" role="status">{{ t.rebCancelado }}</p>
    </section>

    <!-- 4. Usar WSL -->
    <section v-if="mostrarUso" class="wsl-paso">
      <h3 class="wsl-titulo">{{ numeroPaso.uso }}. {{ sinNumero(t.paso4) }}</h3>
      <NAlert
        v-if="etapa === 'listo'"
        type="success"
        :title="t.listoTitulo"
        :show-icon="false"
        data-testid="wsl-listo"
        >{{ t.listoTexto }}</NAlert
      >
      <NAlert v-else type="warning" :show-icon="false">{{ t.listoSinDistro }}</NAlert>

      <table v-if="estado?.lista.distribuciones.length" class="wsl-tabla" data-testid="wsl-tabla">
        <thead>
          <tr>
            <th scope="col">{{ t.distribucion }}</th>
            <th scope="col">{{ t.estado }}</th>
            <th scope="col">{{ t.version }}</th>
            <th scope="col">
              <span class="wsl-oculto">{{ t.abrirTerminal }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in estado.lista.distribuciones" :key="d.nombre">
            <td>
              {{ d.nombre }}
              <NTag v-if="d.porDefecto" size="small">{{ t.porDefecto }}</NTag>
            </td>
            <td>{{ d.estado }}</td>
            <td>{{ d.version }}</td>
            <td class="wsl-accion">
              <span v-if="d.interna" class="herr-tenue">{{ t.interna }}</span>
              <NButton
                v-else
                size="small"
                secondary
                :loading="ocupado(`abrir-${d.nombre}`)"
                data-testid="wsl-abrir"
                @click="abrir(d.nombre)"
              >
                {{ t.abrirTerminal }}
              </NButton>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="abierta" class="herr-ok" role="status">{{ t.abierta }}</p>
      <p class="herr-tenue">{{ t.listoPrimera }}</p>
    </section>

    <!-- Siempre a mano (ronda usuario): Características de Windows e instalar con PowerShell. -->
    <section class="wsl-paso" data-testid="wsl-windows">
      <h3 class="wsl-titulo-opciones">{{ t.windowsTitulo }}</h3>
      <p class="herr-tenue">{{ t.windowsTexto }}</p>
      <div class="herr-fila">
        <NButton
          secondary
          :loading="ocupado('caracteristicas')"
          data-testid="wsl-caracteristicas"
          @click="abrirCaracteristicas"
        >
          {{ t.abrirCaracteristicas }}
        </NButton>
        <NButton
          type="success"
          secondary
          :disabled="etapa === 'virtualizacion-apagada'"
          :loading="ocupado('instalar')"
          data-testid="wsl-instalar-ps"
          @click="pedirInstalar"
        >
          {{ t.instalarPs }}
        </NButton>
      </div>
      <ProgresoInstalacion
        v-if="ocupado('instalar') && !mostrarInstalar"
        fase="instalando"
        :segundos="segundosInstalar"
        data-testid="wsl-progreso-ps"
      />
      <p class="herr-tenue">{{ t.caracteristicasAyuda }}</p>
      <div
        class="wsl-primera wc-articulo wc-articulo--en-tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija"
        data-testid="wsl-primera"
      >
        <strong>{{ tw.guiaTitulo }}</strong>
        <ol>
          <li>{{ tw.guiaPaso1 }}</li>
          <li>{{ tw.guiaPaso2 }}</li>
          <li>{{ tw.guiaPaso3 }}</li>
        </ol>
        <Callout nivel="aviso">{{ tw.guiaUac }}</Callout>
        <p class="herr-tenue">{{ tw.guiaAlternativa }} <code>wsl --install</code></p>
      </div>
      <p
        v-if="caracteristicasNo"
        class="herr-error"
        role="alert"
        data-testid="wsl-caracteristicas-no"
      >
        {{ t.caracteristicasNo }}
      </p>
      <span class="herr-etiqueta">{{ t.comandoPs }}</span>
      <div class="herr-fila wsl-orden">
        <code class="wsl-comando" data-testid="wsl-comando-ps">{{ comandoActual }}</code>
        <NButton
          size="small"
          secondary
          data-testid="wsl-copiar-ps"
          @click="copiar(comandoActual)"
          >{{ textos.acciones.copiar }}</NButton
        >
      </div>
    </section>

    <p class="herr-tenue">{{ t.puertos }}</p>

    <!-- Instalar: confirmación firme -->
    <NModal
      :show="dialogoInstalar"
      preset="card"
      :title="t.dlgTitulo"
      style="max-width: 560px"
      :auto-focus="false"
      :mask-closable="false"
      :close-on-esc="true"
      @update:show="(v: boolean) => !v && (dialogoInstalar = false)"
    >
      <p>
        <strong>{{ t.dlgInstalara }}</strong>
        <span class="wsl-dlg-valor" data-testid="wsl-dlg-eleccion">
          {{ eleccion === SOLO_MOTOR ? t.soloMotor : eleccion }}</span
        >
      </p>
      <p>
        {{ t.dlgComando }}
        <code class="wsl-comando" data-testid="wsl-dlg-comando">{{
          comandoInstalarWsl(eleccion === SOLO_MOTOR ? null : eleccion)
        }}</code>
      </p>
      <p>{{ t.dlgEfecto }}</p>
      <NAlert type="warning" :show-icon="false" class="wsl-aviso">{{ t.dlgUac }}</NAlert>
      <p>{{ t.dlgReinicio }}</p>
      <NCheckbox v-model:checked="entiendeInstalar" data-testid="wsl-entiendo">{{
        t.dlgEntiendo
      }}</NCheckbox>
      <template #footer>
        <div class="wsl-botones">
          <NButton data-testid="wsl-instalar-cancelar" @click="dialogoInstalar = false">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton
            type="primary"
            :disabled="!entiendeInstalar"
            data-testid="wsl-instalar-confirmar"
            @click="instalar"
            >{{ t.dlgBoton }}</NButton
          >
        </div>
      </template>
    </NModal>

    <!-- Reiniciar ahora: confirmación SEPARADA -->
    <NModal
      :show="dialogoReiniciar"
      preset="card"
      :title="t.rebDlgTitulo"
      style="max-width: 520px"
      :auto-focus="false"
      :mask-closable="false"
      :close-on-esc="true"
      @update:show="(v: boolean) => !v && (dialogoReiniciar = false)"
    >
      <p>{{ t.rebDlgTexto }}</p>
      <template #footer>
        <div class="wsl-botones">
          <NButton data-testid="wsl-reinicio-dlg-cancelar" @click="dialogoReiniciar = false">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton type="warning" data-testid="wsl-reinicio-confirmar" @click="reiniciarAhora">{{
            t.rebDlgBoton
          }}</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.wsl-orden {
  align-items: center;
}
.wsl {
  max-width: 720px;
}
.wsl-paso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--borde, rgba(128, 128, 128, 0.3));
}
.wsl-titulo,
.wsl-titulo-opciones {
  margin: 0;
  font-size: var(--wc-texto-md);
}
.wsl-elegir {
  min-width: 260px;
}
.wsl-tabla {
  width: 100%;
  border-collapse: collapse;
}
.wsl-tabla th,
.wsl-tabla td {
  text-align: left;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-bottom: 1px solid var(--borde, rgba(128, 128, 128, 0.3));
}
.wsl-tabla tbody th {
  font-weight: normal;
}
.wsl-bien {
  color: var(--texto-ok);
}
.wsl-tenue {
  opacity: 0.8;
}
.wsl-accion {
  text-align: right;
}
.wsl-primera {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.wsl-primera ol {
  margin: 0;
  padding-inline-start: 1.4em;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.wsl-primera p {
  margin: 0;
}
.wsl-oculto {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
.wsl-comando {
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: var(--wc-texto-xs);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: rgba(128, 128, 128, 0.15);
  overflow-wrap: anywhere;
}
.wsl-dlg-valor {
  margin-inline-start: 0.4em;
}
.wsl-aviso {
  margin: var(--wc-esp-3) 0;
}
.wsl-botones {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-3);
}
</style>

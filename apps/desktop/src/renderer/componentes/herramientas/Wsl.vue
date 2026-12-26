<script setup lang="ts">
import BotonPedirAyuda from '../comun/BotonPedirAyuda.vue';
import type { EstadoWslGuiado, RegistroPaso, TriEstado } from '@pel/core';
import { ShieldCheckmarkOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NCheckbox, NIcon, NModal, NSpin, NTag } from 'naive-ui';
import Desplegable from '../Desplegable.vue';
import { computed, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useCronometroSegun } from '../../composables/useCronometro';
import { textos } from '../../i18n';
import RegistroPasos from './RegistroPasos.vue';
import Callout from '../Callout.vue';
import AsistentePasos from '../comun/AsistentePasos.vue';
import BloqueComando from '../comun/BloqueComando.vue';
import BotonConMotivo from '../comun/BotonConMotivo.vue';
import ProgresoInstalacion from '../ProgresoInstalacion.vue';
import { comandoInstalarWsl } from '../../utilidades/comandosEdicion';
import type { PasoAsistente } from '../../utilidades/asistentePasos';
import { PASOS_WSL, estadosWsl } from '../../utilidades/pasosAsistentes';
import NotaPermiso from '../comun/NotaPermiso.vue';

/**
 * WSL guiado (G3s): estado y requisitos sin administrador, instalación con UN permiso de
 * administrador (UAC) solo tras un diálogo de confirmación, y reinicio SOLO si la persona lo pide
 * (otra confirmación, cancelable). Nada se ejecuta aquí: la ventana manda confirmaciones exactas
 * (`true`) y una distribución de la lista cerrada que da el núcleo.
 */
const t = textos.herramientas.wsl;
const tw = textos.p6.wsl;
const tg = textos.p3.wsl;
const { ejecutar, leerDatos, ocupado } = useAccion();
const segundosInstalar = useCronometroSegun(() => ocupado('instalar'));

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
  const e = await leerDatos('estado', () => api().herramientas.wslGuiadoEstado());
  if (e) {
    estado.value = e;
    reinicioMs.value = e.reinicioProgramadoMs;
  }
  if (ofrecidas.value.length === 0) {
    const d = await leerDatos('ofrecidas', () => api().herramientas.wslDistrosOfrecidas());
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

const mostrarReinicio = computed(
  () =>
    reinicioProgramado.value ||
    etapa.value === 'reinicio-pendiente' ||
    (reinicioNecesario.value && etapa.value !== 'listo'),
);

/** En el paso de la distribución no se ofrece «solo WSL»: ese paso es justo elegir una. */
const opcionesDistro = computed(() => ofrecidas.value.map((d) => ({ label: d, value: d })));

/**
 * Pasos de la guía (P3). El estado de cada uno sale de lo que el núcleo acaba de comprobar
 * (`estadosWsl`): características, motor, distribuciones y usuario por omisión.
 */
const estadosGuia = computed(() =>
  estadosWsl(estado.value, {
    instalando: ocupado('instalar'),
    reinicioNecesario: reinicioNecesario.value,
  }),
);
const pasosGuia = computed<PasoAsistente[]>(() => {
  const e = estado.value;
  const est = estadosGuia.value;
  const distro = e?.distroPrincipal ?? '';
  const resumen: Record<(typeof PASOS_WSL)[number], string> = {
    activar: tg.activar.hecho,
    reiniciar: tg.reiniciar.hecho,
    distro: tg.distro.hecho(distro),
    usuario: tg.usuario.hecho(distro),
    comprobar: t.listoTexto,
  };
  const accion: Record<(typeof PASOS_WSL)[number], string> = {
    activar: t.instalar,
    reiniciar: t.rebAhora,
    distro: tg.distro.accion,
    usuario: tg.usuario.abrir(distro || 'Linux'),
    comprobar: t.abrirTerminal,
  };
  return PASOS_WSL.map((id) => ({
    id,
    titulo: tg[id].titulo,
    explicacion:
      id === 'reiniciar' && est.reiniciar === 'reinicio' ? t.rebTexto : tg[id].explicacion,
    estado: est[id],
    resumen: resumen[id],
    accion: accion[id],
    ...(id === 'activar' ? { queHacer: t.virtApagada } : {}),
    // Si no se pudo leer el usuario, el paso no bloquea: no se afirma lo que no se sabe.
    ...(id === 'usuario' && e?.usuarioCreado === 'desconocido' && est.distro === 'hecho'
      ? { opcional: true }
      : {}),
  }));
});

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
      <NTag size="small" :type="tipoEtapa" data-testid="wsl-etapa">{{ etiquetaEtapa }}</NTag>
      <!-- La etiqueta ya dice «Comprobando…»: aquí va el giro, y el texto solo para el lector. -->
      <span v-if="comprobando" class="wsl-espera" role="status" data-testid="wsl-comprobando">
        <NSpin :size="14" aria-hidden="true" />
        <span class="wc-solo-lector">{{ t.comprobando }}</span>
      </span>
    </div>

    <!-- P3: los pasos salen del estado que da el núcleo; al volver o tras reiniciar se recalculan. -->
    <AsistentePasos
      :pasos="pasosGuia"
      :titulo="tg.titulo"
      :comprobando="ocupado('estado')"
      :ocupado="ocupado('instalar')"
      testid="wsl-asistente"
      @comprobar="cargar"
      @reintentar="cargar"
    >
      <!-- 1. Activar WSL: qué se comprobó y la instalación (un permiso de administrador). -->
      <template #activar="{ paso }">
        <template v-if="filas.length">
          <span class="herr-etiqueta">{{ tg.activar.requisitos }}</span>
          <table class="wsl-tabla" data-testid="wsl-requisitos">
            <tbody>
              <tr v-for="f in filas" :key="f.id">
                <th scope="row">{{ f.etiqueta }}</th>
                <td :class="f.bien ? 'wsl-bien' : 'wsl-tenue'">{{ f.valor }}</td>
              </tr>
            </tbody>
          </table>
          <p class="herr-tenue">{{ t.reqNota }}</p>
        </template>
        <template v-if="paso.estado === 'pendiente' || paso.estado === 'en-curso'">
          <p class="wsl-aviso-admin" role="note">
            <NIcon aria-hidden="true"><ShieldCheckmarkOutline /></NIcon>
            <span>{{ t.paso2Intro }}</span>
          </p>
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
              ghost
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
        </template>
      </template>

      <!-- 2. Reiniciar (nunca automático). -->
      <template #reiniciar>
        <div v-if="mostrarReinicio" class="wsl-bloque" data-testid="wsl-reinicio">
          <div v-if="!reinicioProgramado" class="herr-fila">
            <NButton
              ghost
              data-testid="wsl-reinicio-mastarde"
              @click="
                reinicioAplazado = true;
                reinicioCancelado = false;
              "
              >{{ t.rebMasTarde }}</NButton
            >
            <NButton
              type="warning"
              ghost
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
              ghost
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
        </div>
      </template>

      <!-- 3. Instalar una distribución (de la lista cerrada que da el núcleo). -->
      <template #distro="{ paso }">
        <template v-if="paso.estado !== 'hecho'">
          <div class="herr-fila">
            <span class="herr-etiqueta">{{ t.distribucion }}</span>
            <Desplegable
              v-model:value="eleccion"
              :options="opcionesDistro"
              size="small"
              class="wsl-elegir"
              data-testid="wsl-elegir-distro"
            />
          </div>
          <div class="herr-fila">
            <BotonConMotivo :motivo="eleccion === SOLO_MOTOR ? tg.distro.elija : null">
              <NButton
                type="success"
                ghost
                :disabled="eleccion === SOLO_MOTOR"
                :loading="ocupado('instalar')"
                data-testid="wsl-instalar-distro"
                @click="pedirInstalar"
              >
                {{ tg.distro.accion }}
              </NButton>
            </BotonConMotivo>
          </div>
          <ProgresoInstalacion
            v-if="ocupado('instalar')"
            fase="instalando"
            :segundos="segundosInstalar"
            data-testid="wsl-progreso-distro"
          />
        </template>
      </template>

      <!-- 4. Crear el usuario: lo pide Linux la primera vez que se abre. -->
      <template #usuario="{ paso }">
        <template v-if="paso.estado !== 'hecho' && estado?.distroPrincipal">
          <p class="herr-tenue">{{ tg.usuario.pasos }}</p>
          <p v-if="estado.usuarioCreado === 'desconocido'" class="herr-tenue" role="note">
            {{ tg.usuario.desconocido }}
          </p>
          <div class="herr-fila">
            <NButton
              type="primary"
              :loading="ocupado(`abrir-${estado.distroPrincipal}`)"
              data-testid="wsl-crear-usuario"
              @click="abrir(estado.distroPrincipal)"
            >
              {{ tg.usuario.abrir(estado.distroPrincipal) }}
            </NButton>
          </div>
          <p v-if="abierta" class="herr-ok" role="status">{{ t.abierta }}</p>
        </template>
      </template>

      <!-- 5. Comprobar: las distribuciones y una terminal dentro de cada una. -->
      <template #comprobar>
        <NAlert
          v-if="etapa === 'listo'"
          type="success"
          :title="t.listoTitulo"
          data-testid="wsl-listo"
          >{{ t.listoTexto }}</NAlert
        >
        <table
          v-if="estado?.lista.distribuciones.length"
          class="wc-tabla wsl-tabla"
          data-testid="wsl-tabla"
        >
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
                  type="primary"
                  size="small"
                  ghost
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
      </template>
    </AsistentePasos>

    <!-- Lo que dijo la última instalación de esta sesión (queda a la vista aunque el paso cambie). -->
    <div v-if="resultado" class="wsl-bloque" data-testid="wsl-resultado-bloque">
      <NAlert v-if="resultado === 'instalado'" type="success" data-testid="wsl-resultado">{{
        t.resInstalado
      }}</NAlert>
      <NAlert v-else-if="resultado === 'cancelado'" type="info" data-testid="wsl-resultado">{{
        t.resCancelado
      }}</NAlert>
      <NAlert v-else-if="resultado === 'tiempo'" type="warning" data-testid="wsl-resultado">{{
        t.resTiempo
      }}</NAlert>
      <NAlert v-else type="error" data-testid="wsl-resultado"
        >{{ t.resFallo }}
        <div class="wc-ayuda-error">
          <BotonPedirAyuda
            :error="t.resFallo"
            :herramienta="textos.herramientas.lista.wsl.nombre"
            size="small"
          />
        </div>
      </NAlert>
      <RegistroPasos :pasos="pasos" />
    </div>

    <!-- Siempre a mano (ronda usuario): Características de Windows e instalar con PowerShell. -->
    <section class="wsl-paso" data-testid="wsl-windows">
      <h3 class="wsl-titulo-opciones">{{ t.windowsTitulo }}</h3>
      <p class="herr-tenue">{{ t.windowsTexto }}</p>
      <div class="herr-fila">
        <NButton
          type="primary"
          ghost
          :loading="ocupado('caracteristicas')"
          data-testid="wsl-caracteristicas"
          @click="abrirCaracteristicas"
        >
          {{ t.abrirCaracteristicas }}
        </NButton>
        <BotonConMotivo
          :motivo="etapa === 'virtualizacion-apagada' ? t.etapaVirtualizacionApagada : null"
        >
          <NButton
            type="success"
            ghost
            :disabled="etapa === 'virtualizacion-apagada'"
            :loading="ocupado('instalar')"
            data-testid="wsl-instalar-ps"
            @click="pedirInstalar"
          >
            {{ t.instalarPs }}
          </NButton>
        </BotonConMotivo>
      </div>
      <ProgresoInstalacion
        v-if="
          ocupado('instalar') && estadosGuia.activar === 'hecho' && estadosGuia.distro === 'hecho'
        "
        fase="instalando"
        :segundos="segundosInstalar"
        data-testid="wsl-progreso-ps"
      />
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
      <BloqueComando :comandos="comandoActual" shell="powershell" testid="wsl-comando-ps" />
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
      <p>{{ t.dlgComando }}</p>
      <BloqueComando
        :comandos="comandoInstalarWsl(eleccion === SOLO_MOTOR ? null : eleccion)"
        shell="powershell"
        testid="wsl-dlg-comando"
      />
      <p>{{ t.dlgEfecto }}</p>
      <NotaPermiso class="wsl-aviso" />
      <p>{{ t.dlgReinicio }}</p>
      <NCheckbox v-model:checked="entiendeInstalar" data-testid="wsl-entiendo">{{
        t.dlgEntiendo
      }}</NCheckbox>
      <template #footer>
        <div class="wsl-botones">
          <NButton ghost data-testid="wsl-instalar-cancelar" @click="dialogoInstalar = false">{{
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
          <NButton
            ghost
            data-testid="wsl-reinicio-dlg-cancelar"
            @click="dialogoReiniciar = false"
            >{{ textos.acciones.cancelar }}</NButton
          >
          <NButton type="warning" data-testid="wsl-reinicio-confirmar" @click="reiniciarAhora">{{
            t.rebDlgBoton
          }}</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.wsl {
  max-width: 720px;
}
.wsl-espera {
  display: inline-flex;
  align-items: center;
}
.wsl-bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-grupo);
}
.wsl-aviso-admin {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-ritmo-par);
  margin: 0;
  color: var(--wc-texto-secundario);
}
.wsl-aviso-admin .n-icon {
  flex: none;
  margin-top: 2px;
  color: var(--texto-aviso);
}
.wsl-paso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--borde, rgba(var(--wc-tinte-rgb), 0.3));
}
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
  border-bottom: 1px solid var(--borde, rgba(var(--wc-tinte-rgb), 0.3));
}
.wsl-tabla tbody th {
  font-weight: normal;
}
.wsl-bien {
  color: var(--texto-ok);
}
.wsl-tenue {
  color: var(--wc-texto-secundario);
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

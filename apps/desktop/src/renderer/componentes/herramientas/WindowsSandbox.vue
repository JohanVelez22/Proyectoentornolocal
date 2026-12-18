<script setup lang="ts">
import { CubeOutline, FolderOpenOutline, ShieldCheckmarkOutline, Warning } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NIcon,
  NModal,
  NRadio,
  NRadioGroup,
  NSwitch,
  NTag,
} from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import type { RegistroPaso } from '@pel/core';
import type { EstadoSandboxGuiado, VistaSandbox } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useCronometroSegun } from '../../composables/useCronometro';
import { solicitudes } from '../../composables/solicitudes';
import { textos } from '../../i18n';
import type { PasoAsistente } from '../../utilidades/asistentePasos';
import { PASOS_SANDBOX, estadosSandbox } from '../../utilidades/pasosAsistentes';
import { olvidarDisponibilidadSandbox } from '../SeccionSandboxSitio.vue';
import ProgresoInstalacion from '../ProgresoInstalacion.vue';
import AsistentePasos from '../comun/AsistentePasos.vue';
import Callout from '../Callout.vue';
import BotonConMotivo from '../comun/BotonConMotivo.vue';
import RegistroPasos from './RegistroPasos.vue';

/**
 * Windows Sandbox desde Herramientas (P1, 11-dic): «probar algo en un Windows desechable».
 *
 * - Home: se explica que no existe y no se ofrece ningún botón que no pueda funcionar.
 * - Pro/Enterprise/Education sin la característica: activarla con DISM tras un diálogo (un solo
 *   permiso de administrador), y reiniciar SOLO si la persona lo pide (otra confirmación, con
 *   60 s para cancelar). Al volver tras el reinicio se detecta solo.
 * - Disponible: abrir un Windows vacío o con una carpeta elegida en el diálogo del sistema, en
 *   solo lectura salvo que se pida escritura, con la misma confirmación (.wsb exacto, enlaces a
 *   carpetas de fuera, huella) que «Abrir en Windows Sandbox» de los proyectos.
 *
 * Nada se ejecuta aquí: la ventana manda confirmaciones exactas (`true`) y el núcleo vuelve a
 * comprobarlo todo.
 */
const t = textos.r11.sandbox;
const ts = textos.sandbox;
const tp = textos.p3.sandbox;
const tw = textos.herramientas.wsl;
const t17 = textos.r17.sandbox;
const { ejecutar, ocupado } = useAccion();
const segundosActivar = useCronometroSegun(() => ocupado('activar'));

const ORDEN_DISM =
  'dism.exe /Online /Enable-Feature /FeatureName:Containers-DisposableClientVM /All /NoRestart /Quiet';

const estado = ref<EstadoSandboxGuiado | null>(null);
const motivo = computed(() => (estado.value?.disponible ? null : (estado.value?.motivo ?? null)));
const clave = computed(() =>
  estado.value === null ? null : estado.value.disponible ? 'disponible' : motivo.value,
);
const tipoEtiqueta = computed(() => {
  switch (clave.value) {
    case 'disponible':
      return 'success' as const;
    case 'no-activada':
    case 'reinicio-pendiente':
    case 'virtualizacion-apagada':
      return 'warning' as const;
    default:
      return 'default' as const;
  }
});

async function cargar(): Promise<void> {
  const e = await ejecutar('estado', () => api().sandbox.estadoGuiado());
  if (!e) return;
  estado.value = e;
  reinicioMs.value = e.reinicioProgramadoMs;
  // Las tarjetas de los proyectos guardan su consulta: tras activar o reiniciar se rehace.
  olvidarDisponibilidadSandbox();
}
onMounted(() => void cargar());

// ---- Activar (Pro/Enterprise/Education sin la característica) ----

const dialogoActivar = ref(false);
const entiendeActivar = ref(false);
const resultado = ref<'activado' | 'cancelado' | 'tiempo' | 'fallo' | null>(null);
const pasos = ref<RegistroPaso[]>([]);
const puedeActivar = computed(
  () => estado.value !== null && !estado.value.disponible && estado.value.activable === true,
);

function pedirActivar(): void {
  entiendeActivar.value = false;
  dialogoActivar.value = true;
}

async function activar(): Promise<void> {
  if (!entiendeActivar.value) return;
  dialogoActivar.value = false;
  resultado.value = null;
  const r = await ejecutar('activar', () => api().sandbox.activar(true));
  if (!r) return;
  resultado.value = r.estado;
  pasos.value = r.pasos;
  estado.value = r.diagnostico;
  olvidarDisponibilidadSandbox();
}

// ---- Reiniciar (nunca automático) ----

const dialogoReiniciar = ref(false);
const reinicioMs = ref<number | null>(null);
const reinicioAplazado = ref(false);
const reinicioCancelado = ref(false);
const horaReinicio = computed(() =>
  reinicioMs.value === null ? '' : new Date(reinicioMs.value).toLocaleTimeString(),
);
const mostrarReinicio = computed(
  () => reinicioMs.value !== null || motivo.value === 'reinicio-pendiente',
);

const tipoResultado = computed(() =>
  resultado.value === 'activado'
    ? ('success' as const)
    : resultado.value === 'cancelado'
      ? ('info' as const)
      : resultado.value === 'tiempo'
        ? ('warning' as const)
        : ('error' as const),
);
const textoResultado = computed(() =>
  resultado.value === 'activado'
    ? t.resActivado
    : resultado.value === 'cancelado'
      ? t.resCancelado
      : resultado.value === 'tiempo'
        ? t.resTiempo
        : t.resFallo,
);

/**
 * Pasos de la guía (P3). El estado de cada uno sale de lo que el núcleo acaba de comprobar
 * (`estadosSandbox`), nunca de lo que se pulsó aquí.
 */
const pasosGuia = computed<PasoAsistente[]>(() => {
  const e = estado.value;
  const est = estadosSandbox(e, { activando: ocupado('activar') });
  const queHacer: Record<(typeof PASOS_SANDBOX)[number], string | undefined> = {
    requisitos:
      motivo.value === 'edicion-home'
        ? t.homeTexto
        : motivo.value === 'virtualizacion-apagada'
          ? `${t.motivos['virtualizacion-apagada']} ${t.virtTexto}`
          : motivo.value === 'no-windows'
            ? t.motivos['no-windows']
            : undefined,
    activar: tp.activar.noActivable,
    reiniciar: undefined,
    abrir: undefined,
  };
  return PASOS_SANDBOX.map((id) => ({
    id,
    titulo: tp[id].titulo,
    explicacion:
      id === 'reiniciar' && est.reiniciar === 'reinicio' ? t.reinicioTexto : tp[id].explicacion,
    estado: est[id],
    resumen:
      id === 'requisitos' && e?.producto ? tp.requisitos.hechoProducto(e.producto) : tp[id].hecho,
    ...(queHacer[id] ? { queHacer: queHacer[id] } : {}),
    ...(id === 'activar' ? { accion: t.activar } : {}),
    ...(id === 'reiniciar' ? { accion: t.reiniciarAhora } : {}),
    ...(id === 'abrir' ? { accion: t.abrir } : {}),
  }));
});

async function reiniciarAhora(): Promise<void> {
  dialogoReiniciar.value = false;
  const r = await ejecutar('reiniciar', () => api().sandbox.reiniciar(true));
  if (r) {
    reinicioMs.value = Date.now() + 60_000;
    reinicioCancelado.value = false;
  }
}

async function cancelarReinicio(): Promise<void> {
  const r = await ejecutar('cancelar-reinicio', () => api().sandbox.cancelarReinicio());
  if (r) {
    reinicioMs.value = null;
    reinicioCancelado.value = true;
  }
}

function abrirHomeAPro(): void {
  solicitudes.herramienta = 'edicionWindows';
}

// ---- Características de Windows (la misma ventana y la misma guía que en WSL) ----

const caracteristicasNo = ref(false);
async function abrirCaracteristicas(): Promise<void> {
  const ok = await ejecutar('caracteristicas', () => api().herramientas.wslAbrirCaracteristicas());
  caracteristicasNo.value = ok === false;
}

// ---- Usar ----

const modo = ref<'vacio' | 'carpeta'>('vacio');
const carpeta = ref<string | null>(null);
const escritura = ref(false);
const red = ref(false);
const faltaCarpeta = computed(() => modo.value === 'carpeta' && carpeta.value === null);
watch(modo, () => (escritura.value = false));

async function elegirCarpeta(): Promise<void> {
  const c = await ejecutar('elegir', () => api().sistema.elegirCarpeta());
  if (c) {
    carpeta.value = c;
    escritura.value = false;
  }
}

/** Lo confirmado: el .wsb exacto que se abrirá y con qué opciones se generó. */
const confirmacion = ref<{
  vista: VistaSandbox;
  carpeta: string | null;
  red: boolean;
  escritura: boolean;
} | null>(null);
const aceptaExternas = ref(false);
const puedeAbrir = computed(() => {
  const c = confirmacion.value;
  if (!c || !c.vista.completo) return false;
  return c.vista.externas.length === 0 || aceptaExternas.value;
});
const textoConfirmar = computed(() => {
  const c = confirmacion.value;
  if (!c) return '';
  if (c.carpeta === null) return t.confirmarVacio;
  return c.escritura ? t.confirmarCarpetaEscritura(c.carpeta) : t.confirmarCarpeta(c.carpeta);
});

function abrir(): void {
  if (faltaCarpeta.value) return;
  const o = {
    carpeta: modo.value === 'carpeta' ? carpeta.value : null,
    red: red.value,
    escritura: modo.value === 'carpeta' && escritura.value,
  };
  void ejecutar('abrir', async () => {
    const vista = await api().sandbox.vistaPreviaCarpeta(o.carpeta, o.red, o.escritura);
    aceptaExternas.value = false;
    confirmacion.value = { vista, ...o };
  });
}

function confirmar(): void {
  const c = confirmacion.value;
  if (!c || !puedeAbrir.value) return;
  const externas = c.vista.externas.length > 0 && aceptaExternas.value;
  void ejecutar(
    'abrir',
    async () => {
      await api().sandbox.abrirCarpeta(
        c.carpeta,
        c.red,
        c.escritura,
        c.vista.huella,
        true,
        externas,
      );
      confirmacion.value = null;
    },
    { exito: ts.abriendo },
  );
}
</script>

<template>
  <div class="herr wsb-herr" data-testid="sandbox-herramienta">
    <p class="herr-tenue">{{ t.intro }}</p>

    <div class="herr-fila">
      <NTag v-if="clave" :type="tipoEtiqueta" data-testid="sandbox-etapa">{{
        t.estados[clave]
      }}</NTag>
      <span v-else class="herr-tenue" role="status">{{ t.comprobando }}</span>
    </div>

    <!-- P3: los pasos salen del estado que da el núcleo; al volver o tras reiniciar se recalculan. -->
    <AsistentePasos
      :pasos="pasosGuia"
      :titulo="tp.titulo"
      :comprobando="ocupado('estado')"
      :ocupado="ocupado('activar') || ocupado('abrir')"
      testid="sandbox-asistente"
      @comprobar="cargar"
      @reintentar="cargar"
    >
      <!-- 1. Edición y virtualización. Home: solo la explicación (ningún botón que no funcione). -->
      <template #requisitos>
        <div v-if="motivo === 'edicion-home'" class="herr-fila" data-testid="sandbox-no-incluido">
          <NButton
            type="primary"
            ghost
            size="small"
            data-testid="sandbox-home-a-pro"
            @click="abrirHomeAPro"
            >{{ t.verHomeAPro }}</NButton
          >
        </div>
      </template>

      <!-- 2. Activar la característica (DISM, un permiso de administrador). -->
      <template #activar>
        <div data-testid="sandbox-activar-paso" class="wsb-bloque">
          <p v-if="puedeActivar" class="wsb-aviso" role="note">
            <NIcon aria-hidden="true"><ShieldCheckmarkOutline /></NIcon>
            <span>{{ t.activarIntro }}</span>
          </p>
          <div v-if="puedeActivar" class="herr-fila">
            <NButton
              type="primary"
              ghost
              :loading="ocupado('activar')"
              data-testid="sandbox-activar"
              @click="pedirActivar"
            >
              {{ t.activar }}
            </NButton>
            <NButton
              type="primary"
              ghost
              :loading="ocupado('caracteristicas')"
              data-testid="sandbox-activar-a-mano"
              @click="abrirCaracteristicas"
            >
              {{ tw.abrirCaracteristicas }}
            </NButton>
          </div>
          <p v-if="puedeActivar" class="herr-tenue" data-testid="sandbox-que-marcar">
            {{ t17.guiaMarque }}
          </p>
          <ProgresoInstalacion
            v-if="ocupado('activar')"
            fase="instalando"
            :segundos="segundosActivar"
            data-testid="sandbox-progreso"
          />
          <template v-if="resultado && resultado !== 'activado'">
            <NAlert :type="tipoResultado" data-testid="sandbox-resultado">
              {{ textoResultado }}
            </NAlert>
            <RegistroPasos :pasos="pasos" />
          </template>
        </div>
      </template>

      <!-- 3. Reiniciar (nunca automático). -->
      <template #reiniciar>
        <div class="wsb-bloque" data-testid="sandbox-reinicio">
          <template v-if="resultado === 'activado'">
            <NAlert type="success" data-testid="sandbox-resultado">{{ textoResultado }}</NAlert>
            <RegistroPasos :pasos="pasos" />
          </template>
          <template v-if="mostrarReinicio">
            <div v-if="reinicioMs === null" class="herr-fila">
              <NButton
                ghost
                data-testid="sandbox-reinicio-mastarde"
                @click="
                  reinicioAplazado = true;
                  reinicioCancelado = false;
                "
                >{{ t.masTarde }}</NButton
              >
              <NButton
                type="warning"
                ghost
                :loading="ocupado('reiniciar')"
                data-testid="sandbox-reinicio-ahora"
                @click="dialogoReiniciar = true"
                >{{ t.reiniciarAhora }}</NButton
              >
            </div>
            <div v-else class="herr-fila">
              <span class="herr-ok" role="status" data-testid="sandbox-reinicio-programado">{{
                t.programado
              }}</span>
              <span class="herr-tenue">{{ t.horaReinicio }} {{ horaReinicio }}</span>
              <NButton
                ghost
                :loading="ocupado('cancelar-reinicio')"
                data-testid="sandbox-reinicio-cancelar"
                @click="cancelarReinicio"
                >{{ t.cancelarReinicio }}</NButton
              >
            </div>
            <p v-if="reinicioAplazado && reinicioMs === null" class="herr-tenue" role="status">
              {{ t.recordatorio }}
            </p>
            <p v-if="reinicioCancelado" class="herr-tenue" role="status">
              {{ t.reinicioCancelado }}
            </p>
          </template>
        </div>
      </template>

      <!-- 4. Usar: vacío o con una carpeta. -->
      <template #abrir>
        <div v-if="estado?.disponible" class="wsb-bloque" data-testid="sandbox-usar">
          <strong class="wsb-titulo">{{ t.usarTitulo }}</strong>
          <NRadioGroup v-model:value="modo" name="sandbox-modo" class="wsb-modos">
            <label class="wsb-modo" :class="{ elegido: modo === 'vacio' }">
              <NRadio value="vacio" data-testid="sandbox-modo-vacio" />
              <span>
                <strong>{{ t.vacio }}</strong>
                <small class="herr-tenue">{{ t.vacioAyuda }}</small>
              </span>
            </label>
            <label class="wsb-modo" :class="{ elegido: modo === 'carpeta' }">
              <NRadio value="carpeta" data-testid="sandbox-modo-carpeta" />
              <span>
                <strong>{{ t.conCarpeta }}</strong>
                <small class="herr-tenue">{{ t.conCarpetaAyuda }}</small>
              </span>
            </label>
          </NRadioGroup>

          <template v-if="modo === 'carpeta'">
            <div class="herr-fila">
              <NButton
                ghost
                size="small"
                :loading="ocupado('elegir')"
                data-testid="sandbox-elegir-carpeta"
                @click="elegirCarpeta"
              >
                <template #icon
                  ><NIcon><FolderOpenOutline /></NIcon
                ></template>
                {{ carpeta === null ? t.elegirCarpeta : t.cambiarCarpeta }}
              </NButton>
              <code v-if="carpeta" class="wsb-ruta" data-testid="sandbox-carpeta">{{
                carpeta
              }}</code>
            </div>
            <label class="herr-fila wsb-interruptor">
              <NSwitch
                v-model:value="escritura"
                size="small"
                :disabled="carpeta === null"
                :aria-label="t.escritura"
                data-testid="sandbox-escritura"
              />
              <span>{{ t.escritura }}</span>
            </label>
            <small
              v-if="escritura"
              class="wsb-aviso"
              role="note"
              data-testid="sandbox-aviso-escritura"
            >
              <NIcon aria-hidden="true"><Warning /></NIcon> {{ t.avisoEscritura }}
            </small>
            <small class="herr-tenue">{{ t.dondeEsta }} {{ ts.avisoEnlaces }}</small>
          </template>

          <label class="herr-fila wsb-interruptor">
            <NSwitch
              v-model:value="red"
              size="small"
              :aria-label="ts.red"
              data-testid="sandbox-red"
            />
            <span>{{ ts.red }}</span>
          </label>
          <small v-if="red" class="wsb-aviso" role="note">
            <NIcon aria-hidden="true"><Warning /></NIcon> {{ ts.avisoRed }}
          </small>

          <div class="herr-fila">
            <BotonConMotivo :motivo="faltaCarpeta ? t.faltaCarpeta : null">
              <NButton
                type="primary"
                ghost
                :disabled="faltaCarpeta"
                :loading="ocupado('abrir')"
                data-testid="sandbox-abrir-herramienta"
                @click="abrir"
              >
                <template #icon
                  ><NIcon><CubeOutline /></NIcon
                ></template>
                {{ t.abrir }}
              </NButton>
            </BotonConMotivo>
            <span v-if="faltaCarpeta" class="herr-tenue" aria-hidden="true">{{
              t.faltaCarpeta
            }}</span>
          </div>
        </div>
      </template>
    </AsistentePasos>

    <!-- Siempre a mano, igual que en WSL. En Home la opción no existe: no se ofrece. -->
    <section
      v-if="motivo !== 'edicion-home' && motivo !== 'no-windows'"
      class="wsb-windows"
      data-testid="sandbox-windows"
    >
      <h3 class="wsb-titulo-opciones">{{ tw.windowsTitulo }}</h3>
      <p class="herr-tenue">{{ t17.windowsTexto }}</p>
      <div class="herr-fila">
        <NButton
          type="primary"
          ghost
          :loading="ocupado('caracteristicas')"
          data-testid="sandbox-caracteristicas"
          @click="abrirCaracteristicas"
        >
          {{ tw.abrirCaracteristicas }}
        </NButton>
      </div>
      <div
        class="wsb-guia wc-articulo wc-articulo--en-tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija"
      >
        <strong>{{ t17.guiaTitulo }}</strong>
        <ol>
          <li>{{ t17.guiaMarque }}</li>
          <li>{{ t17.guiaSiGris }}</li>
          <li>{{ textos.p6.wsl.guiaPaso3 }}</li>
        </ol>
        <Callout nivel="aviso">{{ textos.p6.wsl.guiaUac }}</Callout>
      </div>
      <p
        v-if="caracteristicasNo"
        class="herr-error"
        role="alert"
        data-testid="sandbox-caracteristicas-no"
      >
        {{ tw.caracteristicasNo }}
      </p>
    </section>

    <!-- Activar: confirmación firme -->
    <NModal
      :show="dialogoActivar"
      preset="card"
      :title="t.dlgTitulo"
      style="max-width: 560px"
      :auto-focus="false"
      :mask-closable="false"
      @update:show="(v: boolean) => !v && (dialogoActivar = false)"
    >
      <p>{{ t.dlgOrden }}</p>
      <code class="wsb-ruta wsb-orden" data-testid="sandbox-dlg-orden">{{ ORDEN_DISM }}</code>
      <p>{{ t.dlgEfecto }}</p>
      <!-- La otra forma, como en WSL: la ventana de Windows y qué casilla marcar. -->
      <div class="wsb-a-mano" data-testid="sandbox-dlg-a-mano">
        <p>{{ t17.windowsTexto }}</p>
        <p class="herr-tenue">{{ t17.guiaMarque }}</p>
        <NButton
          size="small"
          type="primary"
          ghost
          :loading="ocupado('caracteristicas')"
          data-testid="sandbox-dlg-caracteristicas"
          @click="abrirCaracteristicas"
        >
          {{ tw.abrirCaracteristicas }}
        </NButton>
        <p v-if="caracteristicasNo" class="herr-error" role="alert">{{ tw.caracteristicasNo }}</p>
      </div>
      <NCheckbox v-model:checked="entiendeActivar" data-testid="sandbox-entiendo">{{
        t.dlgEntiendo
      }}</NCheckbox>
      <template #footer>
        <div class="wsb-botones">
          <NButton ghost data-testid="sandbox-activar-cancelar" @click="dialogoActivar = false">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton
            type="primary"
            :disabled="!entiendeActivar"
            data-testid="sandbox-activar-confirmar"
            @click="activar"
            >{{ t.dlgBoton }}</NButton
          >
        </div>
      </template>
    </NModal>

    <!-- Reiniciar ahora: confirmación SEPARADA -->
    <NModal
      :show="dialogoReiniciar"
      preset="card"
      :title="t.dlgReinicioTitulo"
      style="max-width: 520px"
      :auto-focus="false"
      :mask-closable="false"
      @update:show="(v: boolean) => !v && (dialogoReiniciar = false)"
    >
      <p>{{ t.dlgReinicioTexto }}</p>
      <template #footer>
        <div class="wsb-botones">
          <NButton ghost @click="dialogoReiniciar = false">{{ textos.acciones.cancelar }}</NButton>
          <NButton
            type="warning"
            data-testid="sandbox-reinicio-confirmar"
            @click="reiniciarAhora"
            >{{ t.dlgReinicioBoton }}</NButton
          >
        </div>
      </template>
    </NModal>

    <!-- Abrir: el .wsb exacto y los enlaces hacia fuera (misma regla que los proyectos) -->
    <NModal
      :show="confirmacion !== null"
      preset="card"
      :title="ts.confirmarTitulo"
      :style="{ width: '720px', maxWidth: 'calc(100vw - 32px)' }"
      :mask-closable="!ocupado('abrir')"
      :auto-focus="false"
      @update:show="(v: boolean) => !v && (confirmacion = null)"
    >
      <template v-if="confirmacion">
        <p data-testid="sandbox-confirmar-texto">
          {{ textoConfirmar }} {{ confirmacion.red ? ts.confirmarConRed : ts.confirmarSinRed }}
        </p>
        <p class="herr-tenue wsb-etiqueta-xml">{{ ts.configuracionExacta }}</p>
        <pre class="wsb-xml" data-testid="sandbox-confirmar-wsb">{{ confirmacion.vista.wsb }}</pre>
        <NAlert v-if="!confirmacion.vista.completo" type="error" data-testid="sandbox-arbol-grande">
          {{ ts.arbolGrande(confirmacion.vista.limiteEntradas, confirmacion.vista.limiteSegundos) }}
        </NAlert>
        <div v-else-if="confirmacion.vista.externas.length" data-testid="sandbox-externas">
          <p class="wsb-aviso">
            <NIcon aria-hidden="true"><Warning /></NIcon>
            <span
              ><strong>{{ ts.externasTitulo }}</strong> {{ ts.externasTexto }}</span
            >
          </p>
          <ul class="wsb-externas">
            <li v-for="e in confirmacion.vista.externas" :key="e.ruta">
              <code>{{ e.ruta }}</code> → <code>{{ e.destino ?? ts.destinoRoto }}</code>
            </li>
          </ul>
          <NCheckbox v-model:checked="aceptaExternas" data-testid="sandbox-acepta-externas">
            {{ ts.externasConfirmar }}
          </NCheckbox>
        </div>
      </template>
      <template #footer>
        <div class="wsb-botones">
          <NButton ghost :disabled="ocupado('abrir')" @click="confirmacion = null">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton
            type="warning"
            :disabled="!puedeAbrir"
            :loading="ocupado('abrir')"
            data-testid="sandbox-confirmar-herramienta"
            @click="confirmar"
          >
            <template #icon
              ><NIcon><CubeOutline /></NIcon
            ></template>
            {{ t.abrir }}
          </NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.wsb-a-mano {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-4);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.wsb-a-mano p {
  margin: 0;
}
.wsb-windows {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--borde, rgba(var(--wc-tinte-rgb), 0.3));
}
.wsb-titulo-opciones {
  margin: 0;
  font-size: var(--wc-texto-md);
}
.wsb-guia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.wsb-guia ol {
  margin: 0;
  padding-inline-start: 1.4em;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.wsb-herr {
  max-width: 720px;
}
.wsb-bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-grupo);
}
.wsb-bloque:empty {
  display: none;
}
.wsb-titulo {
  font-size: var(--wc-tipo-tarjeta);
}
.wsb-modos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--wc-esp-2);
}
.wsb-modo {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid var(--borde, rgba(var(--wc-tinte-rgb), 0.3));
  border-radius: var(--wc-radio-md);
  cursor: pointer;
}
.wsb-modo.elegido {
  border-color: var(--acento);
}
.wsb-modo span {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.wsb-interruptor {
  cursor: pointer;
}
.wsb-aviso {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-1);
  color: var(--texto-aviso);
  font-weight: 500;
}
.wsb-aviso .n-icon {
  flex: none;
  margin-top: 2px;
}
.wsb-ruta {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--wc-tinte-rgb), 0.15);
  overflow-wrap: anywhere;
}
.wsb-orden {
  display: block;
  margin-bottom: var(--wc-esp-3);
}
.wsb-etiqueta-xml {
  margin: 0 0 var(--wc-esp-1);
  font-size: var(--wc-texto-xs);
}
.wsb-xml {
  margin: 0 0 var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  max-height: 220px;
  overflow: auto;
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre;
}
.wsb-externas {
  margin: 0 0 var(--wc-esp-2);
  padding-left: var(--wc-esp-4);
  max-height: 160px;
  overflow: auto;
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
.wsb-botones {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-3);
}
</style>

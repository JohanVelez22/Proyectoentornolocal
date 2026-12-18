<script setup lang="ts">
import { IMAGEN_PRUEBA } from '@pel/core';
import { Open, PlayOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NModal, NTag } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type {
  EstadoMaquinaPodman,
  EstadoMotor,
  MotorContenedores,
  ProgresoMaquinaPodman,
} from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import type { PasoAsistente } from '../../utilidades/asistentePasos';
import {
  PASOS_CONTENEDORES,
  estadosContenedores,
  motorDetectado,
  motorRecomendado,
} from '../../utilidades/pasosAsistentes';
import InstalarConWinget from '../InstalarConWinget.vue';
import AsistentePasos from '../comun/AsistentePasos.vue';
import BloqueComando from '../comun/BloqueComando.vue';
import LogoTecnologia from '../LogoTecnologia.vue';
import PanelMaquinaPodman from './PanelMaquinaPodman.vue';

/**
 * Guía para empezar con contenedores (P3): elegir el motor (Podman o Docker Desktop), instalarlo,
 * crear y encender la primera máquina de Podman (o abrir Docker Desktop) y comprobarlo con un
 * contenedor de prueba.
 *
 * - Instalar va por winget (catálogo cerrado del núcleo): el manifiesto oficial fija el SHA-256 del
 *   instalador y winget lo comprueba antes de ejecutarlo. Aquí no se descarga nada sin huella.
 * - El estado de cada paso sale del núcleo: motores detectados, máquina de Podman y si la imagen
 *   de prueba ya está en el motor. Solo el paso 1 es una elección (y se da por hecha si ya hay un
 *   motor instalado).
 * - La prueba descarga una imagen diminuta: pide confirmación y manda `true` exacto.
 */
const props = defineProps<{
  /** Motores detectados por la pantalla (null mientras se detecta). */
  motores: readonly EstadoMotor[] | null;
  /** Motor que la pantalla tiene elegido, si hay alguno instalado. */
  motor: MotorContenedores | null;
  comprobando?: boolean;
  /** Motor pedido desde su tarjeta: la guía pasa a ese. */
  preferido?: MotorContenedores | null;
}>();
const emit = defineEmits<{ comprobar: [] }>();

const t = textos.p3.contenedores;
const tm = textos.maquinaPodman;
const { ejecutar, ocupado } = useAccion();

const NOMBRES: Record<MotorContenedores, string> = { docker: 'Docker Desktop', podman: 'Podman' };
const APP_WINGET = { docker: 'dockerDesktop', podman: 'podman' } as const;
const CLI: Record<MotorContenedores, string> = { docker: 'docker', podman: 'podman' };
/** Páginas oficiales, por si se prefiere instalar a mano. */
const URL_OFICIAL: Record<MotorContenedores, string> = {
  docker: 'https://docs.docker.com/get-started/get-docker/',
  podman: 'https://podman.io/docs/installation',
};
const MOTORES: readonly MotorContenedores[] = ['podman', 'docker'];

/** Lo que la persona eligió en el paso 1; si no eligió, el motor que ya está instalado. */
const eleccion = ref<MotorContenedores | null>(null);
const elegido = computed(
  () => eleccion.value ?? props.motor ?? motorDetectado(props.motores) ?? null,
);
const recomendado = computed(() => motorRecomendado(props.motores));
const estadoDe = (m: MotorContenedores): EstadoMotor | null =>
  props.motores?.find((x) => x.motor === m) ?? null;
const actual = computed(() => (elegido.value ? estadoDe(elegido.value) : null));
const responde = computed(() => actual.value?.responde === true);

const maquina = ref<EstadoMaquinaPodman | null>(null);
const pruebaHecha = ref(false);
const pruebaFallo = ref(false);
const salida = ref<string[]>([]);
const confirmarPrueba = ref(false);

/** Lo que no viene en la lista de motores: la máquina de Podman y la imagen de prueba. */
async function leerDetalle(): Promise<void> {
  const m = elegido.value;
  const e = actual.value;
  if (!m || !e || e.ruta === null) {
    maquina.value = null;
    pruebaHecha.value = false;
    return;
  }
  if (m === 'podman') {
    const x = await ejecutar('maquina', () => api().contenedores.maquinaEstado());
    if (x) maquina.value = x;
  } else maquina.value = null;
  const hecha = e.responde
    ? await ejecutar('prueba-estado', () => api().contenedores.pruebaHecha(m))
    : false;
  pruebaHecha.value = hecha === true;
}
watch([() => props.motores, elegido], () => void leerDetalle(), { immediate: true });

let baja: (() => void) | null = null;
function alAvanceMaquina(p: ProgresoMaquinaPodman): void {
  if (p.fase !== 'linea') emit('comprobar');
  else if (maquina.value && maquina.value.operacion === null) {
    maquina.value = { ...maquina.value, operacion: p.operacion };
  }
}
onMounted(() => (baja = api().on('podman:maquina', alAvanceMaquina)));
onBeforeUnmount(() => baja?.());

function elegir(m: MotorContenedores): void {
  eleccion.value = m;
  pruebaFallo.value = false;
  salida.value = [];
}

watch(
  () => props.preferido,
  (m) => m && elegir(m),
  { immediate: true },
);

function abrirPagina(m: MotorContenedores): void {
  void ejecutar('pagina', () => api().sistema.abrirUrl(URL_OFICIAL[m]));
}

async function probar(): Promise<void> {
  const m = elegido.value;
  confirmarPrueba.value = false;
  if (!m) return;
  pruebaFallo.value = false;
  salida.value = [];
  const r = await ejecutar('probar', () => api().contenedores.probar(m, true));
  if (!r) {
    pruebaFallo.value = true;
    return;
  }
  salida.value = r.lineas;
  pruebaHecha.value = await api()
    .contenedores.pruebaHecha(m)
    .catch(() => false);
  emit('comprobar');
}

const comandoPrueba = computed(() =>
  elegido.value ? `${CLI[elegido.value]} run --rm ${IMAGEN_PRUEBA[elegido.value]}` : '',
);

const pasos = computed<PasoAsistente[]>(() => {
  const m = elegido.value;
  const nombre = m ? NOMBRES[m] : '';
  const est = estadosContenedores({
    motores: props.motores,
    elegido: m,
    maquina: maquina.value,
    pruebaHecha: pruebaHecha.value,
    instalando: false,
    probando: ocupado('probar'),
    pruebaFallo: pruebaFallo.value,
  });
  const docker = m === 'docker';
  const version = actual.value?.version;
  const textosPaso: Record<
    (typeof PASOS_CONTENEDORES)[number],
    Omit<PasoAsistente, 'id' | 'estado'>
  > = {
    motor: {
      titulo: t.motor.titulo,
      explicacion: t.motor.explicacion,
      resumen: t.motor.hecho(nombre),
    },
    instalar: {
      titulo: m ? t.instalar.titulo(nombre) : t.instalar.tituloSinMotor,
      explicacion: t.instalar.explicacion,
      resumen: version ? t.instalar.hechoVersion(nombre, version) : t.instalar.hecho(nombre),
      accion: m ? t.instalar.accion(nombre) : t.instalar.tituloSinMotor,
    },
    maquina: {
      titulo: docker ? t.maquina.tituloDocker : t.maquina.titulo,
      explicacion: docker ? t.maquina.explicacionDocker : t.maquina.explicacion,
      resumen: docker ? t.maquina.hechoDocker : t.maquina.hecho,
      ...(docker ? {} : { accion: tm.crear }),
      queHacer: tm.desconocido,
    },
    prueba: {
      titulo: t.prueba.titulo,
      explicacion: t.prueba.explicacion,
      resumen: t.prueba.hecho,
      accion: t.prueba.accion,
      queHacer: t.prueba.fallo,
    },
  };
  return PASOS_CONTENEDORES.map((id) => ({ id, estado: est[id], ...textosPaso[id] }));
});
</script>

<template>
  <div
    class="guia wc-seccion-marca"
    :data-marca="elegido ?? undefined"
    data-testid="contenedores-guia"
  >
    <p class="guia-intro">{{ textos.contenedores.queSon }}</p>
    <AsistentePasos
      :pasos="pasos"
      :titulo="t.titulo"
      :comprobando="comprobando || ocupado('maquina') || ocupado('prueba-estado')"
      :ocupado="ocupado('probar')"
      testid="contenedores-asistente"
      @comprobar="emit('comprobar')"
      @reintentar="(id) => (id === 'prueba' ? (confirmarPrueba = true) : emit('comprobar'))"
    >
      <!-- 1. Elegir el motor: la diferencia en dos líneas y cuál se recomienda. -->
      <template #motor>
        <p class="guia-nota" data-testid="contenedores-recomendacion">
          {{ recomendado === 'docker' ? t.motor.recomendacionDocker : t.motor.recomendacionPodman }}
        </p>
        <div class="guia-motores" role="group" :aria-label="t.motor.titulo">
          <div
            v-for="m in MOTORES"
            :key="m"
            class="guia-motor wc-tarjeta-tema wc-tarjeta--anidada wc-seccion-marca"
            :data-marca="m"
            :class="{ elegido: elegido === m }"
            :data-motor="m"
          >
            <div class="guia-motor-cabeza">
              <LogoTecnologia :id="m" />
              <strong>{{ NOMBRES[m] }}</strong>
              <NTag v-if="estadoDe(m)?.ruta" size="small" type="success">{{
                t.motor.yaInstalado
              }}</NTag>
              <NTag v-else-if="recomendado === m" size="small" type="info">{{
                t.motor.recomendado
              }}</NTag>
            </div>
            <p class="guia-nota">
              {{ m === 'podman' ? t.motor.podmanTexto : t.motor.dockerTexto }}
            </p>
            <div class="guia-fila">
              <NButton
                size="small"
                type="primary"
                ghost
                :aria-pressed="elegido === m"
                :data-testid="`contenedores-elegir-${m}`"
                @click="elegir(m)"
              >
                {{ t.motor.elegir(NOMBRES[m]) }}
              </NButton>
            </div>
          </div>
        </div>
      </template>

      <!-- 2. Instalar con winget (el manifiesto oficial fija la huella SHA-256). -->
      <template #instalar="{ paso }">
        <template v-if="elegido && paso.estado !== 'hecho'">
          <InstalarConWinget
            :key="elegido"
            :app="APP_WINGET[elegido]"
            primario
            :etiqueta="t.instalar.accion(NOMBRES[elegido])"
            @instalado="emit('comprobar')"
          />
          <p class="guia-nota">{{ t.instalar.despues }}</p>
          <div class="guia-fila">
            <NButton
              size="small"
              type="primary"
              ghost
              data-testid="contenedores-pagina-oficial"
              @click="abrirPagina(elegido)"
            >
              <template #icon
                ><NIcon><Open /></NIcon
              ></template>
              {{ t.instalar.paginaOficial }}
            </NButton>
          </div>
        </template>
      </template>

      <!-- 3. Podman: crear y encender la primera máquina. Docker: abrir Docker Desktop. -->
      <template #maquina>
        <PanelMaquinaPodman
          v-if="elegido === 'podman' && actual?.ruta"
          :responde="responde"
          @cambio="emit('comprobar')"
        />
      </template>

      <!-- 4. Contenedor de prueba. -->
      <template #prueba="{ paso }">
        <div v-if="paso.estado !== 'error'" class="guia-fila">
          <NButton
            :type="paso.estado === 'hecho' ? 'default' : 'primary'"
            :ghost="paso.estado === 'hecho'"
            :loading="ocupado('probar')"
            data-testid="contenedores-probar"
            @click="confirmarPrueba = true"
          >
            <template #icon
              ><NIcon><PlayOutline /></NIcon
            ></template>
            {{ paso.estado === 'hecho' ? t.prueba.repetir : t.prueba.accion }}
          </NButton>
        </div>
        <template v-if="salida.length">
          <span class="guia-etiqueta">{{ t.prueba.salida }}</span>
          <pre
            class="guia-salida"
            tabindex="0"
            aria-live="polite"
            data-testid="contenedores-salida"
            >{{ salida.join('\n') }}</pre>
        </template>
        <span class="guia-etiqueta">{{ t.prueba.comando }}</span>
        <BloqueComando :comandos="comandoPrueba" shell="powershell" testid="contenedores-comando" />
      </template>
    </AsistentePasos>

    <NModal
      :show="confirmarPrueba"
      preset="dialog"
      type="info"
      :title="t.prueba.confirmarTitulo"
      :positive-text="t.prueba.accion"
      :negative-text="textos.acciones.cancelar"
      @positive-click="probar"
      @negative-click="confirmarPrueba = false"
      @close="confirmarPrueba = false"
      @mask-click="confirmarPrueba = false"
    >
      <span data-testid="contenedores-probar-texto">{{
        elegido ? t.prueba.confirmar(IMAGEN_PRUEBA[elegido]) : ''
      }}</span>
    </NModal>
  </div>
</template>

<style scoped>
.guia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-grupo);
  max-width: 760px;
}
.guia-intro,
.guia-nota {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-tipo-secundario);
}
.guia-motores {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--wc-ritmo-grupo);
}
.guia-motor {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-par);
  padding: var(--wc-esp-4);
}
.guia-motor.elegido {
  border-color: color-mix(in srgb, var(--wc-marca) 70%, transparent);
  background: color-mix(in srgb, var(--wc-marca) 8%, var(--wc-superficie-tarjeta));
}
/* La guía toma el color del motor elegido: azul la de Docker, morado la de Podman. */
.guia[data-marca] {
  --wc-hecho: var(--wc-marca);
  --wc-sobre-hecho: #fff;
}
.guia-motor-cabeza,
.guia-fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-ritmo-par);
}
.guia-etiqueta {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-tipo-ayuda);
}
.guia-salida {
  margin: 0;
  max-height: 220px;
  overflow: auto;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-codigo-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-codigo-fondo);
  font-family: var(--fuente-mono);
  font-size: var(--wc-tipo-codigo);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>

<script setup lang="ts">
import {
  CloudDownloadOutline,
  CubeOutline,
  FolderOpenOutline,
  Warning,
  TrashOutline,
} from '@vicons/ionicons5';
import {
  NButton,
  NIcon,
  NPopconfirm,
  NProgress,
  NRadio,
  NRadioGroup,
  NSkeleton,
  NSwitch,
  NTag,
} from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import type {
  EstadoDesechables,
  IdDesechable,
  MaquinaDesechable,
  ProgresoDesechable,
} from '@pel/core';
import { api } from '../../api';
import { solicitudes } from '../../composables/solicitudes';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import type { EstadoPaso, PasoAsistente } from '../../utilidades/asistentePasos';
import { formatearTamano } from '../../utilidades/bd';
import AsistentePasos from '../comun/AsistentePasos.vue';
import BloqueComando from '../comun/BloqueComando.vue';
import BotonConMotivo from '../comun/BotonConMotivo.vue';

/**
 * Máquina desechable en Linux y macOS: lo que en Windows hace Windows Sandbox. Los pasos salen de lo
 * que el núcleo acaba de comprobar, y «Abrir» solo aparece cuando todo cumple. La persona elige el
 * sistema; la imagen se descarga una vez, solo al pedirlo, y se comprueba con su huella oficial.
 */
const t = textos.r21.desechable;
const tw = textos.r11.sandbox;
const ts = textos.sandbox;
const { ejecutar, leerDatos, ocupado } = useAccion();

const NOMBRES: Record<IdDesechable, string> = {
  fedora: 'Fedora Workstation',
  ubuntu: 'Ubuntu Desktop',
  debian: 'Debian',
  arch: 'Arch Linux',
};

const estado = ref<EstadoDesechables | null>(null);
const elegida = ref<IdDesechable>('fedora');
const avances = reactive<Partial<Record<IdDesechable, ProgresoDesechable>>>({});
/** Versión y tamaño vigentes, leídos del servidor oficial al elegir un sistema. */
const vigentes = reactive<Partial<Record<IdDesechable, { version: string; bytes: number | null }>>>(
  {},
);

const maquina = computed<MaquinaDesechable | null>(
  () => estado.value?.maquinas.find((m) => m.id === elegida.value) ?? null,
);
const bajando = (id: IdDesechable): boolean => ocupado(`bajar-${id}`);

async function cargar(): Promise<void> {
  const primera = estado.value === null;
  const e = await leerDatos('estado', () => api().sandbox.desechables());
  if (!e) return;
  estado.value = e;
  // Se empieza por una que ya esté descargada.
  const lista = e.maquinas.find((m) => m.descargada);
  if (primera && lista) elegida.value = lista.id;
  void buscar();
}

async function buscar(): Promise<void> {
  const id = elegida.value;
  const m = maquina.value;
  if (vigentes[id] || !m || !m.disponible || m.descargada) return;
  const r = await leerDatos(`buscar-${id}`, () => api().sandbox.desechableBuscar(id));
  if (r) vigentes[id] = r;
}
function elegir(id: IdDesechable): void {
  elegida.value = id;
  void buscar();
}

async function descargar(id: IdDesechable): Promise<void> {
  await ejecutar(`bajar-${id}`, () => api().sandbox.desechableDescargar(id));
  delete avances[id];
  await cargar();
}
async function borrar(id: IdDesechable): Promise<void> {
  await ejecutar(`borrar-${id}`, () => api().sandbox.desechableBorrar(id, true));
  await cargar();
}

let baja: (() => void) | null = null;
onMounted(() => {
  baja = api().on('desechable:progreso', (p) => (avances[p.id] = p));
  void cargar();
});
onBeforeUnmount(() => baja?.());

const porcentaje = (p: ProgresoDesechable | undefined): number =>
  p?.total ? Math.min(100, Math.floor((p.recibidos / p.total) * 100)) : 0;
const detalle = (p: ProgresoDesechable | undefined): string =>
  p?.total ? `${formatearTamano(p.recibidos)} / ${formatearTamano(p.total)}` : '';

// ---- Pasos ----

const pasos = computed<PasoAsistente[]>(() => {
  const e = estado.value;
  const equipo = e?.virtualizacion.estado === 'ok' && e.memoria.estado === 'ok';
  const motivoVirtual = e?.virtualizacion.motivo;
  const queHacer =
    motivoVirtual === 'apagada'
      ? tw.virtTexto
      : motivoVirtual === 'sin-kvm'
        ? t.sinKvm
        : motivoVirtual === 'sin-permiso'
          ? t.sinPermiso
          : e && e.memoria.estado !== 'ok'
            ? t.memoria(e.memoria.gb)
            : undefined;
  const hechoSi = (si: boolean | undefined): EstadoPaso => (si ? 'hecho' : 'pendiente');
  const m = maquina.value;
  return [
    {
      id: 'equipo',
      ...pasoDe('equipo'),
      resumen: t.pasos.equipo.hecho,
      estado: e === null ? 'en-curso' : equipo ? 'hecho' : 'error',
      ...(queHacer ? { queHacer } : {}),
    },
    {
      id: 'programa',
      ...pasoDe('programa'),
      resumen: t.pasos.programa.hecho,
      estado: hechoSi(e?.programa.estado === 'ok'),
    },
    {
      id: 'imagen',
      ...pasoDe('imagen'),
      ...(m?.descargada ? { resumen: `${NOMBRES[m.id]} ${m.descargada.version}` } : {}),
      estado: bajando(elegida.value) ? 'en-curso' : hechoSi(m?.descargada != null),
    },
    { id: 'abrir', ...pasoDe('abrir'), estado: 'pendiente', accion: textos.acciones.abrir },
  ];
});
function pasoDe(id: 'equipo' | 'programa' | 'imagen' | 'abrir') {
  return { titulo: t.pasos[id].titulo, explicacion: t.pasos[id].explicacion };
}

// ---- Abrir ----

/** Proyecto que pidió la máquina desde su tarjeta: su carpeta se usa sin volver a elegirla. */
const proyecto = ref(solicitudes.desechable);
solicitudes.desechable = null;
const modo = ref<'vacio' | 'carpeta'>(proyecto.value ? 'carpeta' : 'vacio');
const carpeta = ref<string | null>(null);
const red = ref(false);
const nombreCarpeta = computed(() => carpeta.value ?? proyecto.value?.nombre ?? null);
const faltaCarpeta = computed(() => modo.value === 'carpeta' && nombreCarpeta.value === null);

async function elegirCarpeta(): Promise<void> {
  const c = await ejecutar('elegir', () => api().sistema.elegirCarpeta());
  if (!c) return;
  carpeta.value = c;
  proyecto.value = null;
}
async function abrir(): Promise<void> {
  if (faltaCarpeta.value) return;
  const con = modo.value === 'carpeta';
  await ejecutar(
    'abrir',
    () =>
      api().sandbox.desechableAbrir(
        elegida.value,
        red.value,
        con ? carpeta.value : null,
        con && carpeta.value === null ? (proyecto.value?.id ?? null) : null,
      ),
    { exito: ts.abriendo },
  );
  delete avances[elegida.value];
  await cargar();
}
</script>

<template>
  <section class="desechable" data-testid="maquina-desechable">
    <p class="herr-tenue">{{ t.intro }}</p>
    <NSkeleton v-if="!estado" text :repeat="4" />
    <AsistentePasos
      v-else
      :pasos="pasos"
      :titulo="t.nombre"
      :comprobando="ocupado('estado')"
      :ocupado="ocupado('abrir') || bajando(elegida)"
      testid="desechable-pasos"
      @comprobar="cargar"
      @reintentar="cargar"
    >
      <template #equipo>
        <BloqueComando
          v-if="estado.virtualizacion.orden"
          :comandos="estado.virtualizacion.orden"
          shell="bash"
          testid="desechable-orden-permiso"
        />
      </template>

      <template #programa>
        <div v-if="estado.programa.estado !== 'ok'" class="bloque">
          <template v-if="estado.programa.orden">
            <small class="herr-tenue">{{ textos.r18.aislado.comando }}</small>
            <BloqueComando
              :comandos="estado.programa.orden"
              shell="bash"
              testid="desechable-orden-qemu"
            />
          </template>
          <small v-else class="herr-tenue">{{ t.sinOrden }}</small>
        </div>
      </template>

      <template #imagen>
        <div class="bloque">
          <NRadioGroup
            :value="elegida"
            name="desechable-sistema"
            class="opciones"
            @update:value="elegir"
          >
            <label
              v-for="m in estado.maquinas"
              :key="m.id"
              class="opcion"
              :class="{ elegida: elegida === m.id, apagada: !m.disponible }"
              :data-maquina="m.id"
            >
              <NRadio :value="m.id" :disabled="!m.disponible" />
              <span>
                <span class="nombre">
                  <strong>{{ NOMBRES[m.id] }}</strong>
                  <NTag v-if="m.descargada" size="small" type="success" :bordered="false">{{
                    t.descargada
                  }}</NTag>
                </span>
                <small class="herr-tenue">{{ m.disponible ? t.sistemas[m.id] : t.noArm }}</small>
              </span>
            </label>
          </NRadioGroup>

          <div v-if="bajando(elegida)" class="avance" role="status" data-testid="desechable-avance">
            <div class="linea">
              <strong>{{
                avances[elegida]?.fase === 'verificando'
                  ? t.verificar
                  : textos.instalaciones.progreso.fases.descargando
              }}</strong>
              <span class="cifras">{{ detalle(avances[elegida]) }}</span>
            </div>
            <NProgress
              type="line"
              :percentage="porcentaje(avances[elegida])"
              :height="8"
              :border-radius="4"
              :processing="avances[elegida]?.fase === 'verificando'"
              :aria-label="textos.instalaciones.progreso.etiqueta"
            />
          </div>

          <div class="botones">
            <NButton
              v-if="bajando(elegida)"
              type="warning"
              ghost
              size="small"
              data-testid="desechable-cancelar"
              @click="ejecutar('cancelar', () => api().sandbox.desechableCancelar(elegida))"
              >{{ textos.acciones.cancelar }}</NButton
            >
            <NButton
              v-else-if="maquina?.disponible && !maquina.descargada"
              type="primary"
              ghost
              size="small"
              :loading="ocupado(`buscar-${elegida}`)"
              data-testid="desechable-descargar"
              @click="descargar(elegida)"
            >
              <template #icon
                ><NIcon><CloudDownloadOutline /></NIcon
              ></template>
              {{
                maquina.aMedias > 0
                  ? t.seguir
                  : t.descargar(
                      vigentes[elegida]?.bytes ? formatearTamano(vigentes[elegida]!.bytes!) : '…',
                    )
              }}
            </NButton>
            <NPopconfirm
              v-if="maquina && !bajando(elegida) && (maquina.descargada || maquina.aMedias > 0)"
              :positive-text="textos.acciones.borrar"
              :negative-text="textos.acciones.cancelar"
              @positive-click="borrar(elegida)"
            >
              <template #trigger>
                <NButton
                  type="error"
                  ghost
                  size="small"
                  :loading="ocupado(`borrar-${elegida}`)"
                  data-testid="desechable-borrar"
                  ><template #icon
                    ><NIcon><TrashOutline /></NIcon></template
                  >{{ textos.acciones.borrar }}</NButton
                >
              </template>
              {{ t.borrar }}
            </NPopconfirm>
          </div>
        </div>
      </template>

      <template #abrir>
        <div class="bloque">
          <p v-if="maquina?.abierta" class="herr-ok" role="status" data-testid="desechable-abierta">
            {{ t.abierta }}
          </p>
          <template v-else>
            <NRadioGroup v-model:value="modo" name="desechable-modo" class="opciones">
              <label class="opcion" :class="{ elegida: modo === 'vacio' }">
                <NRadio value="vacio" />
                <strong>{{ t.vacia }}</strong>
              </label>
              <label class="opcion" :class="{ elegida: modo === 'carpeta' }">
                <NRadio value="carpeta" data-testid="desechable-con-carpeta" />
                <span>
                  <strong>{{ tw.conCarpeta }}</strong>
                  <small class="herr-tenue">{{ t.carpetaAyuda }}</small>
                </span>
              </label>
            </NRadioGroup>
            <div v-if="modo === 'carpeta'" class="botones">
              <NButton
                type="primary"
                ghost
                size="small"
                :loading="ocupado('elegir')"
                data-testid="desechable-elegir"
                @click="elegirCarpeta"
              >
                <template #icon
                  ><NIcon><FolderOpenOutline /></NIcon
                ></template>
                {{ nombreCarpeta === null ? tw.elegirCarpeta : tw.cambiarCarpeta }}
              </NButton>
              <code v-if="nombreCarpeta" class="ruta" data-testid="desechable-carpeta">{{
                nombreCarpeta
              }}</code>
            </div>
            <label class="interruptor">
              <NSwitch
                v-model:value="red"
                size="small"
                :aria-label="ts.red"
                data-testid="desechable-red"
              />
              <span>{{ ts.red }}</span>
            </label>
            <small v-if="red" class="aviso" role="note">
              <NIcon aria-hidden="true"><Warning /></NIcon>
              <span>{{ ts.avisoRed }} {{ t.redAyuda }}</span>
            </small>
            <div class="botones">
              <BotonConMotivo :motivo="faltaCarpeta ? tw.faltaCarpeta : null">
                <NButton
                  type="primary"
                  ghost
                  :disabled="faltaCarpeta"
                  :loading="ocupado('abrir')"
                  data-testid="desechable-abrir"
                  @click="abrir"
                >
                  <template #icon
                    ><NIcon><CubeOutline /></NIcon
                  ></template>
                  {{ textos.acciones.abrir }} {{ NOMBRES[elegida] }}
                </NButton>
              </BotonConMotivo>
            </div>
          </template>
        </div>
      </template>
    </AsistentePasos>

    <!-- Quien ya usa UTM en su Mac puede arrancar allí la misma imagen. -->
    <section
      v-if="estado?.programa.utm"
      class="utm wc-tarjeta-tema wc-tarjeta-tema--fija"
      data-testid="desechable-utm"
    >
      <strong>{{ t.utm.titulo }}</strong>
      <ol>
        <li v-for="p in t.utm.pasos" :key="p">{{ p }}</li>
      </ol>
      <div v-if="maquina?.descargada" class="botones">
        <NButton
          type="info"
          ghost
          size="small"
          @click="ejecutar('mostrar', () => api().sandbox.desechableMostrar(elegida))"
          >{{ t.mostrar }}</NButton
        >
      </div>
    </section>
  </section>
</template>

<style scoped>
.desechable,
.bloque,
.utm {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.opciones {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--wc-esp-2);
}
.opcion {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid var(--borde, rgba(var(--wc-tinte-rgb), 0.3));
  border-radius: var(--wc-radio-md);
  cursor: pointer;
}
.opcion.elegida {
  border-color: var(--acento);
}
.opcion.apagada {
  cursor: default;
  opacity: 0.7;
}
.opcion > span {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.nombre,
.botones,
.interruptor,
.linea {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.linea {
  justify-content: space-between;
}
.avance {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.cifras {
  font-size: var(--wc-texto-xs);
  font-variant-numeric: tabular-nums;
  color: var(--wc-texto-secundario);
}
.interruptor {
  cursor: pointer;
}
.aviso {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-1);
  color: var(--texto-aviso);
  font-weight: 500;
}
.aviso .n-icon {
  flex: none;
  margin-top: 2px;
}
.ruta {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
.utm ol {
  margin: 0;
  padding-inline-start: 1.4em;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
</style>

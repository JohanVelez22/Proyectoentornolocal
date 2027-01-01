<script setup lang="ts">
import {
  Add,
  ChatbubbleEllipses,
  CloudDownload,
  Copy,
  Power,
  Refresh,
  Send,
  Sparkles,
  TrashOutline,
} from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NEmpty,
  NIcon,
  NInput,
  NRadioButton,
  NRadioGroup,
  NSkeleton,
  NSpin,
  NTooltip,
  useDialog,
  useMessage,
  type SelectOption,
} from 'naive-ui';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';
import ErrorConAyuda from '../componentes/comun/ErrorConAyuda.vue';
import Desplegable from '../componentes/Desplegable.vue';
import { computed, h, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type {
  CapacidadModelo,
  EstadoLmStudioLocal,
  ResumenEquipoExplorador,
  CompatibilidadEtiquetada,
  DetalleModelo,
  ModeloOllama,
  ProveedorIaPublico,
  SugerenciaEquipo,
} from '../../shared/api';
import { api } from '../api';
import { useAvisoGuardado } from '../composables/useAvisoGuardado';
import { useAccion } from '../composables/useAccion';
import { useCronometroSegun } from '../composables/useCronometro';
import ProgresoInstalacion from '../componentes/ProgresoInstalacion.vue';
import Agentes from './Agentes.vue';
import ConectarAsistentes from './ConectarAsistentes.vue';
import PestanaChat from '../componentes/PestanaChat.vue';
import PestanaVoz from '../componentes/PestanaVoz.vue';
import PestanaCombos from '../componentes/PestanaCombos.vue';
import HistorialUsoIa from '../componentes/HistorialUsoIa.vue';
import PestanaHabilidades from '../componentes/PestanaHabilidades.vue';
import PestanaReglas from '../componentes/PestanaReglas.vue';
import CapacidadesModelo from '../componentes/CapacidadesModelo.vue';
import DialogoEnvIa from '../componentes/DialogoEnvIa.vue';
import DialogoImportarPlantillas from '../componentes/DialogoImportarPlantillas.vue';
import DialogoProveedorIa from '../componentes/DialogoProveedorIa.vue';
import GuiaNube from '../componentes/GuiaNube.vue';
import SeccionPlegable from '../componentes/SeccionPlegable.vue';
import IlustracionVacia from '../componentes/IlustracionVacia.vue';
import TarjetaProveedorIa from '../componentes/TarjetaProveedorIa.vue';
import InsigniaCalidad from '../componentes/InsigniaCalidad.vue';
import SeccionLmStudio from '../componentes/SeccionLmStudio.vue';
import { nivelPesoModelo } from '../utilidades/calidad';
import { solicitudes } from '../composables/solicitudes';
import { formatearFecha, textos } from '../i18n';
import { destinoInstalar, destinoServicio } from '../utilidades/foco';
import { destinoIa, MOTORES_LOCALES, PESTANAS_IA, type MotorLocal, type PestanaIa } from '../rutas';
import { useIa } from '../stores/ia';
import { useServicios } from '../stores/servicios';
import { formatearTamano } from '../utilidades/bd';
import { explicacionCompat, textoSugerencia } from '../utilidades/equipo';
import EnlaceManual from '../componentes/EnlaceManual.vue';
import ExploradorModelos from '../componentes/ExploradorModelos.vue';
import FranjaEquipoIa from '../componentes/FranjaEquipoIa.vue';
import SubPestanas from '../componentes/SubPestanas.vue';
import {
  espacioDeModelos,
  guardarMotorLocal,
  leerMotorLocal,
  motorLocalPorDefecto,
  type EstadoMotorLocal,
} from '../utilidades/iaLocal';

const { avisarGuardado } = useAvisoGuardado();

const t = textos.iaLocal;
const tn = textos.ia;
const td = t.descargar;
const tc = t.compat;
const router = useRouter();
const route = useRoute();

/** Pestaña activa (ruta `/ia/:pestana?`): sin pestaña, la primera. */
const pestana = computed<PestanaIa>(() => {
  const p = route.params['pestana'];
  return PESTANAS_IA.find((x) => x === p) ?? 'agentes';
});
function etiquetaPestana(p: PestanaIa): string {
  if (p === 'conectar') return textos.asistentes.pestana;
  if (p === 'chat') return textos.chat.pestana;
  if (p === 'voz') return textos.multimedia.pestana;
  if (p === 'combos' || p === 'reglas' || p === 'uso') return textos.iaProyecto.pestanas[p];
  if (p === 'habilidades') return textos.r21.habilidades.pestana;
  return tn.pestanas[p];
}
const opcionesPestanas = computed(() =>
  PESTANAS_IA.map((p) => ({ value: p, label: etiquetaPestana(p) })),
);
function cambiarPestana(p: string): void {
  void router.push({ ...destinoIa(p as PestanaIa), query: route.query });
}
const dialog = useDialog();
const message = useMessage();
const servicios = useServicios();
const ia = useIa();
const { ejecutar, ocupado } = useAccion();

const instaladosListos = ref(false);
const servicio = computed(() => servicios.porId['ollama']);
const servicioEncendido = computed(() => servicio.value?.estado === 'encendido');
/**
 * Un Ollama instalado aparte que ya responde (F49, cierre): sus modelos se ven y se usan igual que
 * con el servicio propio, en vez de decir «no está instalado» mientras el Chat lo está usando.
 */
const externo = computed(() => !servicioEncendido.value && ia.ollamaExterno);
const encendido = computed(() => servicioEncendido.value || externo.value);
const sinInstalar = computed(
  () =>
    instaladosListos.value &&
    !externo.value &&
    !servicio.value &&
    (servicios.instalados['ollama']?.length ?? 0) === 0,
);

onMounted(() => {
  void servicios
    .cargarInstalados('ollama')
    .catch(() => undefined)
    .finally(() => (instaladosListos.value = true));
  void ia.cargarSugeridos();
  void ia.cargarEspacio();
  void cargarBloque();
  void ia.cargarProveedores();
});

// ---- IA local: dos subpestañas, Ollama y LM Studio ----
const tq = textos.q5b.iaLocal;
const almacenUi = (): Storage | undefined => {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
};
const motorRecordado = ref<MotorLocal | null>(leerMotorLocal(almacenUi()));
const equipoLocal = ref<ResumenEquipoExplorador | null>(null);
const lmEstado = ref<EstadoLmStudioLocal | null>(null);

const estadoOllama = computed<EstadoMotorLocal | null>(() => {
  if (!instaladosListos.value && !servicio.value) return null;
  if (encendido.value) return 'encendido';
  return sinInstalar.value ? 'noInstalado' : 'apagado';
});
const estadoLmStudio = computed<EstadoMotorLocal | null>(() => {
  const e = lmEstado.value;
  if (!e) return null;
  if (e.estado === 'encendido') return 'encendido';
  return e.instalado ? 'apagado' : 'noInstalado';
});
const estadosMotor = computed<Record<MotorLocal, EstadoMotorLocal | null>>(() => ({
  ollama: estadoOllama.value,
  lmstudio: estadoLmStudio.value,
}));
/** La subpestaña de la ruta; sin ella, la última elegida o la que está instalada y encendida. */
const motorActivo = computed<MotorLocal | null>(() => {
  const m = route.params['motor'];
  const deRuta = MOTORES_LOCALES.find((x) => x === m);
  return (
    deRuta ??
    motorLocalPorDefecto(
      { ollama: estadoOllama.value, lmstudio: estadoLmStudio.value },
      motorRecordado.value,
    )
  );
});
function elegirMotor(m: string | number): void {
  const motor = MOTORES_LOCALES.find((x) => x === m);
  if (!motor) return;
  motorRecordado.value = motor;
  guardarMotorLocal(almacenUi(), motor);
  void router.push({ ...destinoIa('local', motor), query: route.query });
}
const nombreMotor = (m: MotorLocal): string => (m === 'ollama' ? 'Ollama' : 'LM Studio');

watch(
  pestana,
  (p) => {
    if (p !== 'local') return;
    if (!equipoLocal.value) {
      void api()
        .ia.explorarOllama()
        .then((d) => (equipoLocal.value = d.equipo))
        .catch(() => undefined);
    }
    void api()
      .ia.lmStudioEstado()
      .then((e) => (lmEstado.value = e))
      .catch(() => undefined);
  },
  { immediate: true },
);

// ---- IA en la nube ----
const dialogoProveedor = ref(false);
const dialogoPlantillas = ref(false);

/**
 * Guarda las plantillas de los proveedores (sin ids ni claves) en un archivo .json con el diálogo
 * nativo del proceso principal (G2i, D2b). Cancelar el diálogo no avisa de nada.
 */
async function exportarPlantillas(): Promise<void> {
  const r = await ejecutar('plantillas-exportar', () => api().ia.plantillasExportarArchivo());
  if (r?.guardado) {
    avisarGuardado(r.ruta, tn.plantillas.guardadoArchivo(ia.proveedores?.length ?? 0));
  }
}
const enEdicion = ref<ProveedorIaPublico | null>(null);
const dialogoEnv = ref(false);
const paraEnv = ref<ProveedorIaPublico | null>(null);

const presetInicial = ref<string | null>(null);
function nuevoProveedor(): void {
  enEdicion.value = null;
  presetInicial.value = null;
  dialogoProveedor.value = true;
}
/** Una plantilla de la guía (OpenRouter, NVIDIA): abre el alta con el preset ya elegido. */
function nuevoDesdePlantilla(nombre: string): void {
  enEdicion.value = null;
  presetInicial.value = nombre;
  dialogoProveedor.value = true;
}
function editarProveedor(p: ProveedorIaPublico): void {
  presetInicial.value = null;
  enEdicion.value = p;
  dialogoProveedor.value = true;
}
function usarEnProyecto(p: ProveedorIaPublico): void {
  paraEnv.value = p;
  dialogoEnv.value = true;
}

/** Aviso de costo: el mensaje solo sale con el clic en "Enviar el mensaje". */
function pedirMensaje(p: ProveedorIaPublico, modelo: string): void {
  dialog.warning({
    title: tn.costo.titulo,
    content: tn.costo.texto(modelo, p.nombre),
    positiveText: tn.costo.enviar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: () => {
      void ia.probarMensaje(p.id, modelo);
    },
  });
}

/**
 * Borrar la clave o el proveedor. En el mismo diálogo se ofrece borrar las copias del .env que
 * tienen esa clave en texto plano (desmarcado: borrarlas no se puede deshacer).
 */
async function pedirBorrado(p: ProveedorIaPublico, que: 'clave' | 'proveedor'): Promise<void> {
  let sitiosConCopias: string[] = [];
  if (p.clave.configurada) {
    try {
      sitiosConCopias = (await api().ia.respaldosClave(p.id)).sitios;
    } catch {
      sitiosConCopias = [];
    }
  }
  const limpiar = ref(false);
  const n = sitiosConCopias.length;
  dialog.warning({
    title: que === 'clave' ? tn.borrar.claveTitulo(p.nombre) : tn.borrar.proveedorTitulo(p.nombre),
    content: () =>
      h('div', { class: 'borrar-ia' }, [
        h('p', que === 'clave' ? tn.borrar.claveTexto : tn.borrar.proveedorTexto),
        n > 0
          ? h(
              NCheckbox,
              {
                checked: limpiar.value,
                'onUpdate:checked': (v: boolean) => (limpiar.value = v),
              },
              () => tn.borrar.respaldos(n),
            )
          : null,
        n > 0 ? h('small', { class: 'borrar-ia-ayuda' }, tn.borrar.respaldosAyuda) : null,
      ]),
    positiveText: textos.acciones.borrar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    onPositiveClick: async () => {
      const conCopias = limpiar.value;
      if (que === 'clave') {
        const r = await ejecutar(`borrar-clave-${p.id}`, () => ia.borrarClave(p.id, conCopias), {
          exito: tn.borrar.claveBorrada,
        });
        if (r) message.info(tn.borrar.respaldosBorrados(r));
        if (enEdicion.value?.id === p.id) {
          enEdicion.value = ia.proveedores?.find((x) => x.id === p.id) ?? null;
        }
      } else {
        await ejecutar(`borrar-${p.id}`, () => ia.borrarProveedor(p.id, conCopias), {
          exito: tn.borrar.proveedorBorrado(p.nombre),
        });
      }
    },
  });
}

// La lista se lee al entrar y cada vez que Ollama termina de encender. Con el servicio propio
// apagado o sin instalar se pregunta igual, por si hay un Ollama externo (F49).
watch(
  servicioEncendido,
  (v) => {
    void (v ? ia.cargarModelos() : ia.sondearOllama());
  },
  { immediate: true },
);

function encender(): void {
  if (ocupado('encender')) return;
  void ejecutar('encender', () => api().servicios.iniciar('ollama'));
}
/** Sin instalar lleva a su fila de «Instalar»; ya instalado, a su tarjeta (los dos con el halo). */
function irAServicios(): void {
  void router.push(sinInstalar.value ? destinoInstalar('ollama') : destinoServicio('ollama'));
}
function copiar(texto: string): void {
  void ejecutar('copiar', () => api().sistema.copiar(texto), { exito: textos.acciones.copiado });
}

// ---- Modelos ----
const modelos = computed(() => ia.modelos ?? []);
const fecha = (iso: string): string => formatearFecha(iso, { dateStyle: 'short' });

// ---- Qué cabe en su equipo (D55): solo informa, nunca bloquea una descarga ----
const compat = ref<{ sugerencia: SugerenciaEquipo; modelos: CompatibilidadEtiquetada[] } | null>(
  null,
);
const comprobandoCompat = ref(false);
let pedidoCompat = 0;

async function cargarCompat(): Promise<void> {
  const nombres = [...new Set([...ia.sugeridos, ...modelos.value.map((m) => m.nombre)])].slice(
    0,
    48,
  );
  if (!nombres.length) {
    compat.value = null;
    return;
  }
  const mio = ++pedidoCompat;
  comprobandoCompat.value = true;
  try {
    const r = await api().ia.compatibilidad(nombres);
    if (mio === pedidoCompat) compat.value = r;
  } catch {
    // Es una orientación: si no se pudo comprobar, simplemente no se muestra.
    if (mio === pedidoCompat) compat.value = null;
  } finally {
    if (mio === pedidoCompat) comprobandoCompat.value = false;
  }
}

watch(
  [encendido, () => ia.sugeridos.join('|'), () => modelos.value.map((m) => m.nombre).join('|')],
  // También sin Ollama instalado o apagado: solo hace falta la información del equipo.
  () => void cargarCompat(),
  { immediate: true },
);

interface MarcaCompat {
  nivel: string;
  /** Clave de la etiqueta (liviano, equilibrado, pesado…) para el color de la insignia. */
  clave: string | null;
  etiqueta: string;
  explicacion: string;
  /** D2b: capacidades según Ollama (o estimadas por el nombre), su origen y la ficha corta. */
  capacidades: CapacidadModelo[];
  estimadas: CapacidadModelo[];
  detalle: DetalleModelo | null;
}
/** Marca y explicación de cada modelo comprobado, por nombre. */
const marcas = computed<Record<string, MarcaCompat>>(() => {
  const res: Record<string, MarcaCompat> = {};
  for (const m of compat.value?.modelos ?? []) {
    res[m.nombre] = {
      nivel: m.nivel,
      clave: m.etiqueta,
      // G2l: Recomendado, Liviano, Equilibrado, Pesado o Difícil en este equipo (según RAM y VRAM).
      etiqueta: (m.etiqueta ? tc.etiquetas[m.etiqueta] : tc.niveles[m.nivel]) ?? '',
      explicacion: explicacionCompat(m, tc),
      capacidades: m.capacidades,
      estimadas: m.estimadas,
      detalle: m.detalle,
    };
  }
  return res;
});

/** El modelo que se está borrando ahora (Ollama no informa de avance: barra indeterminada en rojo). */
const modeloBorrando = computed(() => modelos.value.find((m) => ocupado(`borrar-${m.nombre}`)));
const segundosBorrarModelo = useCronometroSegun(() => modeloBorrando.value !== undefined);

function confirmarBorrar(m: ModeloOllama): void {
  if (externo.value) return;
  if (ocupado(`borrar-${m.nombre}`)) return;
  dialog.warning({
    title: t.borrarTitulo(m.nombre),
    content: t.borrarTexto(formatearTamano(m.tamanoBytes)),
    positiveText: textos.acciones.borrar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    onPositiveClick: async () => {
      await ejecutar(`borrar-${m.nombre}`, () => ia.borrar(m.nombre), {
        exito: t.borrado(m.nombre),
      });
      if (modeloPrueba.value === m.nombre) modeloPrueba.value = null;
    },
  });
}

// ---- Probar ----
const modeloPrueba = ref<string | null>(null);
const prompt = ref('');
const respuesta = ref<string | null>(null);
const opcionesModelo = computed<SelectOption[]>(() =>
  modelos.value.map((m) => ({ value: m.nombre, label: m.nombre })),
);
watch(modelos, (lista) => {
  if (modeloPrueba.value && !lista.some((m) => m.nombre === modeloPrueba.value)) {
    modeloPrueba.value = null;
  }
  if (!modeloPrueba.value && lista[0]) modeloPrueba.value = lista[0].nombre;
});
const probando = computed(() => ocupado('probar'));
const puedeProbar = computed(
  () => !!modeloPrueba.value && !!prompt.value.trim() && !probando.value,
);

function elegirParaProbar(m: ModeloOllama): void {
  modeloPrueba.value = m.nombre;
  document.getElementById('ia-prompt')?.focus();
}

async function probar(): Promise<void> {
  const modelo = modeloPrueba.value;
  const texto = prompt.value.trim();
  if (!modelo || !texto || probando.value) return;
  respuesta.value = null;
  const r = await ejecutar('probar', () => ia.probar(modelo, texto));
  if (r !== undefined) respuesta.value = r.trim() || t.prueba.vacia;
}

// ---- Conexión ----
const bloque = ref<string | null>(null);
async function cargarBloque(): Promise<void> {
  try {
    bloque.value = await api().ia.bloqueEnv();
  } catch {
    bloque.value = null;
  }
}
/** URL base y endpoint OpenAI, leídos del mismo bloque que da el núcleo (puerto configurado). */
const valorDe = (variable: string): string | null =>
  bloque.value?.match(new RegExp(`^${variable}=(.+)$`, 'm'))?.[1]?.trim() ?? null;
/**
 * Lo que ocupan los modelos: lo que mide la carpeta de datos (Ollama propio) o, si eso da 0 B porque
 * el Ollama es externo y guarda en otra parte, la suma de la lista; sin ninguno de los dos, no se muestra.
 */
const espacioModelos = computed(() => espacioDeModelos(ia.espacio, ia.modelos));
const filasConexion = computed(() => [
  { clave: 'base', etiqueta: t.conexion.base, valor: valorDe('OLLAMA_BASE_URL') },
  { clave: 'openai', etiqueta: t.conexion.openai, valor: valorDe('OPENAI_BASE_URL') },
]);
</script>

<template>
  <div class="ia">
    <SubPestanas
      :model-value="pestana"
      :opciones="opcionesPestanas"
      :etiqueta="tn.pestanas.etiqueta"
      @update:model-value="cambiarPestana"
    />

    <Agentes v-if="pestana === 'agentes'" />
    <ConectarAsistentes v-else-if="pestana === 'conectar'" />
    <PestanaChat v-else-if="pestana === 'chat'" />
    <PestanaVoz v-else-if="pestana === 'voz'" />
    <PestanaCombos v-else-if="pestana === 'combos'" />
    <PestanaReglas v-else-if="pestana === 'reglas'" />
    <HistorialUsoIa v-else-if="pestana === 'uso'" />
    <PestanaHabilidades v-else-if="pestana === 'habilidades'" />

    <!-- IA en la nube -->
    <template v-else-if="pestana === 'nube'">
      <p class="descripcion">{{ tn.descripcion }}</p>
      <!-- Q10: con proveedores ya conectados la guía se pliega (el novato la ve abierta). -->
      <SeccionPlegable
        :titulo="textos.ia.guia.titulo"
        :resumen="textos.q10.nube.guiaResumen"
        :abierto="!ia.proveedores?.length"
        testid="nube-guia-plegable"
        class="guia-plegable"
      >
        <GuiaNube :proveedores="ia.proveedores" sin-titulo @plantilla="nuevoDesdePlantilla" />
      </SeccionPlegable>
      <section class="nube" :aria-busy="ia.proveedores === null">
        <header class="cabeza">
          <h2>{{ tn.nube.titulo }}</h2>
          <NButton
            type="success"
            size="small"
            ghost
            class="empuja"
            :disabled="!ia.proveedores?.length"
            data-exportar
            @click="exportarPlantillas"
          >
            {{ tn.plantillas.exportar }}
          </NButton>
          <NButton type="info" size="small" ghost data-importar @click="dialogoPlantillas = true">
            {{ tn.plantillas.importar }}
          </NButton>
          <!-- Sin proveedores, el estado vacío ya ofrece «Agregar proveedor»: un solo botón (F09). -->
          <NButton
            v-if="ia.proveedores !== null && ia.proveedores.length > 0"
            size="small"
            type="primary"
            ghost
            class="agregar"
            data-agregar-cabecera
            @click="nuevoProveedor"
          >
            <template #icon
              ><NIcon><Add /></NIcon
            ></template>
            {{ tn.nube.agregar }}
          </NButton>
        </header>
        <p class="ayuda-agregar" data-testid="nube-agregar-ayuda">{{ tn.nube.agregarAyuda }}</p>
        <!-- Errores con ayuda (15 dic): reintentar y, si no basta, la pregunta escrita para Zen-Pas. -->
        <ErrorConAyuda
          v-if="ia.errorProveedores"
          :titulo="tn.nube.errorLista"
          :mensaje="ia.errorProveedores"
          :herramienta="textos.nav.ia"
          reintentar
          @reintentar="ia.cargarProveedores()"
        />
        <NSkeleton v-else-if="ia.proveedores === null" height="120px" class="esqueleto" />
        <EstadoVacio
          v-else-if="!ia.proveedores.length"
          marco
          :icono="Sparkles"
          :titulo="textos.estadosVacios.iaNube.titulo"
          :texto="textos.estadosVacios.iaNube.texto"
        >
          <NButton type="primary" size="small" @click="nuevoProveedor">
            <template #icon
              ><NIcon><Add /></NIcon
            ></template>
            {{ textos.estadosVacios.iaNube.accion }}
          </NButton>
        </EstadoVacio>
        <div v-else class="wc-rejilla-tarjetas wc-rejilla-tarjetas--ancha">
          <TarjetaProveedorIa
            v-for="p in ia.proveedores"
            :key="p.id"
            :proveedor="p"
            :prueba="ia.pruebas[p.id]"
            :mensaje="ia.mensajes[p.id]"
            :modelos="ia.modelosDe(p.id)"
            :modelos-gratis="ia.modelosGratisDe(p.id)"
            @probar="ia.probarConexion(p.id)"
            @probar-mensaje="(m: string) => pedirMensaje(p, m)"
            @usar="usarEnProyecto(p)"
            @editar="editarProveedor(p)"
            @borrar="pedirBorrado(p, 'proveedor')"
          />
        </div>
      </section>
      <DialogoImportarPlantillas v-model:show="dialogoPlantillas" />
      <DialogoProveedorIa
        v-model:show="dialogoProveedor"
        :proveedor="enEdicion"
        :preset-inicial="presetInicial"
        @borrar-clave="(p: ProveedorIaPublico) => pedirBorrado(p, 'clave')"
      />
      <DialogoEnvIa v-if="paraEnv" v-model:show="dialogoEnv" :proveedor="paraEnv" />
    </template>

    <div v-else class="wc-apartado-motor" :data-marca="motorActivo ?? undefined">
      <h2 class="titulo-local">{{ tn.local.titulo }}</h2>
      <p class="wc-descripcion-vista">{{ t.descripcion }} <EnlaceManual /></p>

      <!-- Común a los dos motores: lo que da su equipo y cuál conviene. -->
      <FranjaEquipoIa v-if="equipoLocal" :equipo="equipoLocal" />
      <!-- P6: la guía que instala Ollama, recomienda modelos para este equipo y los deja listos. -->
      <div class="preparar-ia wc-callout" role="note" data-testid="ia-preparar">
        <span>{{ textos.prepararIa.abrirDetalle }}</span>
        <div class="preparar-ia-fila">
          <NButton
            type="primary"
            ghost
            size="small"
            data-testid="ia-preparar-abrir"
            @click="solicitudes.prepararIa = true"
          >
            {{ textos.prepararIa.abrir }}
          </NButton>
        </div>
      </div>
      <div class="cual-uso" role="note" data-testid="ia-cual-uso">
        <strong>{{ tq.cualUso }}</strong>
        <span>{{ tq.cualUsoOllama }}</span>
        <span>{{ tq.cualUsoLmStudio }}</span>
      </div>

      <NRadioGroup
        :value="motorActivo ?? undefined"
        size="medium"
        class="motores"
        :aria-label="tq.motores"
        data-testid="ia-motores"
        @update:value="elegirMotor"
      >
        <NRadioButton
          v-for="m in MOTORES_LOCALES"
          :key="m"
          :value="m"
          :data-motor="m"
          :data-marca="m"
          :data-estado="estadosMotor[m] ?? 'cargando'"
        >
          <span class="motor-opcion">
            <span
              class="motor-punto"
              :class="`motor-${estadosMotor[m] ?? 'cargando'}`"
              role="img"
              :aria-label="estadosMotor[m] ? tq.estados[estadosMotor[m]!] : ''"
              :title="estadosMotor[m] ? tq.estados[estadosMotor[m]!] : ''"
            />
            {{ nombreMotor(m) }}
          </span>
        </NRadioButton>
      </NRadioGroup>

      <NSkeleton v-if="motorActivo === null" height="120px" class="esqueleto" />

      <!-- LM Studio: proveedor local de solo lectura (127.0.0.1:1234) -->
      <SeccionLmStudio
        v-else-if="motorActivo === 'lmstudio'"
        @estado="(e: EstadoLmStudioLocal) => (lmEstado = e)"
      />

      <template v-else>
        <NSkeleton v-if="!instaladosListos && !servicio" height="120px" class="esqueleto" />

        <!-- Sin instalar -->
        <div v-else-if="sinInstalar" class="vacio">
          <NEmpty size="large">
            <template #icon><IlustracionVacia :icono="Sparkles" /></template>
            <template #default>
              <strong class="vacio-titulo">{{ t.sinInstalarTitulo }}</strong>
              <span class="vacio-texto">{{ t.sinInstalar }}</span>
            </template>
            <template #extra>
              <NButton type="primary" @click="irAServicios">{{ t.irAServicios }}</NButton>
            </template>
          </NEmpty>
        </div>

        <!-- Un Ollama instalado aparte ya responde: se usa (F49) -->
        <NAlert
          v-else-if="externo"
          type="info"
          class="aviso-externo"
          data-testid="ia-ollama-externo"
        >
          {{ t.externo }}
        </NAlert>

        <!-- Apagado, encendiéndose o con error -->
        <div v-else-if="!encendido" class="apagado">
          <span class="apagado-icono"
            ><NIcon :size="22"><Power /></NIcon
          ></span>
          <div class="apagado-texto">
            <strong>
              {{
                servicio?.estado === 'iniciando'
                  ? t.iniciando
                  : servicio?.estado === 'error'
                    ? t.errorTitulo
                    : t.apagadoTitulo
              }}
            </strong>
            <span v-if="servicio?.estado === 'error' && servicio.mensaje" class="apagado-mensaje">
              {{ servicio.mensaje }}
            </span>
            <span v-else>{{ t.apagado }}</span>
          </div>
          <div class="apagado-botones">
            <NButton
              size="small"
              type="primary"
              ghost
              :loading="ocupado('encender') || servicio?.estado === 'iniciando'"
              :disabled="servicio?.estado === 'iniciando'"
              @click="encender"
            >
              <template #icon
                ><NIcon><Power /></NIcon
              ></template>
              {{ t.encender }}
            </NButton>
            <NButton size="small" type="info" ghost @click="irAServicios">{{
              t.verServicios
            }}</NButton>
          </div>
        </div>

        <!-- Qué cabe en su equipo -->
        <NAlert v-if="compat" type="info" class="aviso-compat" data-testid="ia-compat-sugerencia">
          <strong>{{ textoSugerencia(compat.sugerencia, tc) }}</strong>
          <br />
          <small>{{ tc.aviso }}</small>
          <ul v-if="!encendido && ia.sugeridos.length" class="sugeridos-lista">
            <li v-for="s in ia.sugeridos" :key="s">
              <span class="mono">{{ s }}</span>
              <span
                v-if="marcas[s]"
                class="marca marca-chip"
                :class="`marca-${marcas[s]!.nivel}`"
                :title="marcas[s]!.explicacion"
                :data-testid="`ia-marca-${s}`"
                >{{ marcas[s]!.etiqueta }}</span
              >
            </li>
          </ul>
        </NAlert>
        <p v-else-if="comprobandoCompat" class="tenue" role="status">
          {{ tc.comprobando }}
        </p>

        <!-- Modelos instalados -->
        <section
          v-if="encendido"
          class="bloque-ui wc-tarjeta-tema wc-tarjeta-tema--fija"
          :aria-busy="ia.cargandoModelos"
        >
          <header class="cabeza">
            <h2>{{ t.modelos }}</h2>
            <span class="tenue">{{ ia.modelos ? t.total(ia.modelos.length) : '' }}</span>
            <NTooltip v-if="espacioModelos !== null">
              <template #trigger>
                <span class="espacio" tabindex="0" data-testid="ia-espacio-usado">
                  {{ t.espacio }}:
                  <strong>{{ formatearTamano(espacioModelos) }}</strong>
                </span>
              </template>
              {{ t.espacioAyuda }}
            </NTooltip>
            <NTooltip>
              <template #trigger>
                <NButton
                  class="wc-boton-herramienta"
                  quaternary
                  circle
                  size="small"
                  :aria-label="t.recargar"
                  :loading="ia.cargandoModelos"
                  @click="ia.cargarModelos()"
                >
                  <template #icon
                    ><NIcon><Refresh /></NIcon
                  ></template>
                </NButton>
              </template>
              {{ t.recargar }}
            </NTooltip>
          </header>

          <ErrorConAyuda
            v-if="ia.errorModelos"
            :titulo="t.errorModelos"
            :mensaje="ia.errorModelos"
            :herramienta="textos.nav.ia"
            reintentar
            @reintentar="ia.cargarModelos()"
          />
          <NSkeleton v-else-if="!ia.modelos" text :repeat="3" />
          <EstadoVacio
            v-else-if="!ia.modelos.length"
            pequena
            :icono="CloudDownload"
            :titulo="textos.estadosVacios.iaSinModelos.titulo"
            :texto="textos.estadosVacios.iaSinModelos.texto"
          />
          <ul v-else class="modelos">
            <li v-for="m in ia.modelos" :key="m.nombre">
              <span class="modelo-nombre"
                ><span class="modelo-texto" :title="m.nombre">{{ m.nombre }}</span>
                <CapacidadesModelo
                  v-if="marcas[m.nombre]"
                  class="modelo-capacidades"
                  :capacidades="marcas[m.nombre]!.capacidades"
                  :estimadas="marcas[m.nombre]!.estimadas"
                  :detalle="marcas[m.nombre]!.detalle"
              /></span>
              <NTooltip v-if="marcas[m.nombre]">
                <template #trigger>
                  <InsigniaCalidad
                    v-if="nivelPesoModelo(marcas[m.nombre]!.clave)"
                    :nivel="nivelPesoModelo(marcas[m.nombre]!.clave)!"
                    :texto="marcas[m.nombre]!.etiqueta"
                    tabindex="0"
                    :data-testid="`ia-marca-${m.nombre}`"
                  />
                  <span
                    v-else
                    class="marca"
                    :class="`marca-${marcas[m.nombre]!.nivel}`"
                    tabindex="0"
                    :data-testid="`ia-marca-${m.nombre}`"
                    >{{ marcas[m.nombre]!.etiqueta }}</span
                  >
                </template>
                {{ marcas[m.nombre]!.explicacion }}
              </NTooltip>
              <span v-else></span>
              <span class="modelo-tamano">{{ formatearTamano(m.tamanoBytes) }}</span>
              <span class="modelo-fecha tenue">{{ fecha(m.modificado) }}</span>
              <span class="modelo-acciones">
                <NTooltip>
                  <template #trigger>
                    <NButton
                      class="wc-boton-herramienta"
                      size="tiny"
                      quaternary
                      circle
                      :aria-label="t.probarDe(m.nombre)"
                      @click="elegirParaProbar(m)"
                    >
                      <template #icon
                        ><NIcon><ChatbubbleEllipses /></NIcon
                      ></template>
                    </NButton>
                  </template>
                  {{ t.probarDe(m.nombre) }}
                </NTooltip>
                <!-- Un Ollama ajeno es de solo lectura: no se borra nada (F49, cierre). -->
                <NTooltip v-if="!externo">
                  <template #trigger>
                    <NButton
                      type="error"
                      size="tiny"
                      quaternary
                      circle
                      :aria-label="t.borrarDe(m.nombre)"
                      :loading="ocupado(`borrar-${m.nombre}`)"
                      @click="confirmarBorrar(m)"
                    >
                      <template #icon
                        ><NIcon><TrashOutline /></NIcon
                      ></template>
                    </NButton>
                  </template>
                  {{ t.borrarDe(m.nombre) }}
                </NTooltip>
              </span>
            </li>
          </ul>
          <ProgresoInstalacion
            v-if="modeloBorrando"
            tipo="desinstalar"
            fase="quitando"
            :segundos="segundosBorrarModelo"
            class="borrado-modelo"
            testid="borrar-modelo-progreso"
          />
        </section>

        <!-- Descargar: UN explorador de modelos (tarjetas iguales, filtros, veredicto y avance). -->
        <!-- Solo en el Ollama propio: el ajeno lo gestiona otro programa (F49, cierre). -->
        <section v-if="servicioEncendido" class="bloque-ui wc-tarjeta-tema wc-tarjeta-tema--fija">
          <header class="cabeza">
            <h2>{{ td.titulo }}</h2>
          </header>
          <ExploradorModelos
            motor="ollama"
            :puede-descargar="true"
            :instalados="modelos.map((m) => m.nombre)"
            sin-equipo
          />
        </section>

        <!-- Probar -->
        <section v-if="encendido" class="bloque-ui wc-tarjeta-tema wc-tarjeta-tema--fija">
          <header class="cabeza">
            <h2>{{ t.prueba.titulo }}</h2>
          </header>
          <p v-if="ia.modelos && !ia.modelos.length" class="sin-modelos">
            {{ t.prueba.sinModelos }}
          </p>
          <form v-else class="probar" @submit.prevent="probar">
            <Desplegable
              v-model:value="modeloPrueba"
              :options="opcionesModelo"
              :placeholder="t.prueba.elegir"
              :aria-label="t.prueba.modelo"
              class="probar-modelo"
            />
            <NInput
              v-model:value="prompt"
              :input-props="{ id: 'ia-prompt', 'aria-label': t.prueba.prompt }"
              :placeholder="t.prueba.placeholder"
              :disabled="probando"
              :maxlength="4000"
              class="probar-prompt"
            />
            <NButton type="primary" attr-type="submit" :disabled="!puedeProbar" :loading="probando">
              <template #icon
                ><NIcon><Send /></NIcon
              ></template>
              {{ t.prueba.enviar }}
            </NButton>
          </form>
          <div v-if="probando || respuesta !== null" class="respuesta" aria-live="polite">
            <span class="campo-etiqueta">{{ t.prueba.respuesta }}</span>
            <NSpin v-if="probando" :size="14" :description="t.prueba.pensando" class="pensando" />
            <pre v-else class="respuesta-texto">{{ respuesta }}</pre>
          </div>
        </section>

        <!-- Conexión -->
        <section v-if="!sinInstalar" class="bloque-ui wc-tarjeta-tema wc-tarjeta-tema--fija">
          <header class="cabeza">
            <h2>{{ t.conexion.titulo }}</h2>
          </header>
          <dl class="datos">
            <div v-for="f in filasConexion" :key="f.clave" class="dato">
              <dt>{{ f.etiqueta }}</dt>
              <dd>
                <code>{{ f.valor ?? textos.inicioExtra.sinDato }}</code>
                <NTooltip v-if="f.valor">
                  <template #trigger>
                    <NButton
                      class="wc-boton-herramienta"
                      size="tiny"
                      quaternary
                      circle
                      :aria-label="t.conexion.copiarDato(f.etiqueta.toLowerCase())"
                      @click="copiar(f.valor)"
                    >
                      <template #icon
                        ><NIcon><Copy /></NIcon
                      ></template>
                    </NButton>
                  </template>
                  {{ t.conexion.copiarDato(f.etiqueta.toLowerCase()) }}
                </NTooltip>
              </dd>
            </div>
          </dl>
          <div class="env-cabeza">
            <span>{{ t.conexion.env }}</span>
            <NButton
              size="tiny"
              type="info"
              ghost
              :disabled="!bloque"
              @click="bloque && copiar(bloque)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
              {{ t.conexion.copiarEnv }}
            </NButton>
          </div>
          <pre class="bloque">{{ bloque ?? textos.inicioExtra.sinDato }}</pre>
          <small class="tenue">{{ t.conexion.envAyuda }}</small>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
.descripcion {
  margin: 0 0 var(--wc-esp-4);
  opacity: 0.75;
}
.nube {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  margin-bottom: 28px;
}
.empuja {
  margin-left: auto;
}
.ayuda-agregar {
  margin: calc(var(--wc-esp-1) * -1) 0 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.cual-uso {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  margin: var(--wc-esp-3) 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.preparar-ia {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2) var(--wc-esp-4);
  margin: var(--wc-esp-3) 0 0;
}
.preparar-ia-fila {
  display: flex;
}
.cual-uso strong {
  color: var(--wc-texto-principal);
}
.motores {
  margin: 0 0 var(--wc-esp-4);
}
.motor-opcion {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.motor-punto {
  width: 9px;
  height: 9px;
  border-radius: var(--wc-radio-completo);
  background: var(--wc-texto-secundario);
  opacity: 0.55;
}
.motor-encendido {
  background: #16a34a;
  opacity: 1;
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.2);
}
.motor-apagado {
  background: var(--wc-texto-secundario);
  opacity: 0.8;
}
.motor-noInstalado {
  background: transparent;
  border: 1.5px solid var(--wc-texto-secundario);
  opacity: 0.8;
}
.titulo-local {
  margin: 0 0 var(--wc-esp-1);
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
:global(.borrar-ia p) {
  margin: 0 0 10px;
}
:global(.borrar-ia-ayuda) {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  opacity: 0.75;
}
.esqueleto {
  border-radius: 12px;
}
.vacio {
  padding: 48px 0 40px;
  border: 1px dashed color-mix(in srgb, var(--wc-borde-control) 70%, transparent);
  border-radius: 12px;
  margin-bottom: var(--wc-esp-4);
}
.vacio-titulo {
  display: block;
  font-size: 15px;
  font-weight: 600;
  margin-bottom: var(--wc-esp-1);
  text-align: center;
}
.vacio-texto {
  display: block;
  max-width: 380px;
  margin: 0 auto;
  text-align: center;
}
.apagado {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  padding: 20px;
  border-radius: 12px;
  border: 1px dashed color-mix(in srgb, var(--wc-borde-control) 70%, transparent);
  margin-bottom: var(--wc-esp-4);
}
.aviso-externo,
.aviso-compat {
  margin-bottom: var(--wc-esp-4);
}
/* «Es solo una orientación…» salía a ~11 px: nunca por debajo de la letra mínima de la escala. */
.aviso-compat small {
  font-size: var(--wc-texto-xs);
}
.apagado-icono {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(var(--wc-tinte-rgb), 0.1);
  flex: none;
}
.apagado-texto {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 220px;
  font-size: 13px;
}
.apagado-texto strong {
  font-size: 14.5px;
}
.apagado-texto span {
  opacity: 0.7;
}
.apagado-mensaje {
  color: var(--texto-error);
  opacity: 1 !important;
  white-space: pre-wrap;
}
.apagado-botones {
  display: flex;
  gap: 6px;
}
.bloque-ui {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  margin-bottom: var(--wc-esp-4);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: 28px;
}
.cabeza h2 {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.espacio {
  margin-left: auto;
  font-size: 12.5px;
  opacity: 0.8;
}
.tenue {
  font-size: 12px;
  opacity: 0.72;
}
.mono,
.mono :deep(input) {
  font-family: var(--fuente-mono);
}
.sin-modelos {
  margin: var(--wc-esp-1) 0;
  opacity: 0.75;
}
/* La lista no es la rejilla: lo es cada fila. Columnas de ancho fijo para que nombre, veredicto,
   tamaño, fecha y acciones queden alineados de una fila a la siguiente. */
.modelos {
  margin: 0;
  padding: 0;
  list-style: none;
}
.modelos li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 140px 84px 104px 56px;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: 10px 0;
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.14);
}
.modelos li:first-child {
  border-top: 0;
}
/* D2b: el nombre arriba y, debajo, la ficha corta y los iconos de capacidades. */
.modelo-nombre {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.modelo-texto {
  max-width: 100%;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.modelo-tamano {
  font-variant-numeric: tabular-nums;
  font-size: 12.5px;
  text-align: right;
}
.modelo-acciones {
  display: inline-flex;
  justify-content: flex-end;
  gap: 2px;
}
.modelos li > :nth-child(2) {
  align-self: center;
  justify-self: start;
}
.campo-etiqueta {
  font-size: 12.5px;
  font-weight: 500;
}
.marca {
  display: inline-block;
  padding: 0 var(--wc-esp-2);
  border: 1px solid currentColor;
  border-radius: 10px;
  font-size: var(--wc-texto-xs);
  line-height: 18px;
  white-space: nowrap;
}
.marca-chip {
  margin-left: 6px;
}
.marca-recomendado {
  color: var(--texto-ok);
}
.marca-lento {
  color: var(--texto-aviso);
}
.marca-no-cabe {
  color: var(--texto-error);
}
.marca-desconocido {
  opacity: 0.7;
}
.sugeridos-lista {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
}
/* Tarjetas de sugerencia: nombre y peso, para qué sirve, capacidades, tamaño y memoria. */
.sugerencia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
  font-size: var(--wc-texto-xs);
}
.sugerencia.instalada {
  border-color: color-mix(in srgb, var(--texto-ok) 45%, transparent);
}
.sug-uso,
.ok {
  color: var(--texto-ok);
}
.error {
  color: var(--texto-error);
}
.probar {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.probar-modelo {
  width: 220px;
}
.probar-prompt {
  flex: 1;
  min-width: 240px;
}
.respuesta {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.pensando {
  align-self: flex-start;
}
.respuesta-texto {
  margin: 0;
  max-height: 320px;
  overflow: auto;
  padding: 10px var(--wc-esp-3);
  border-radius: 8px;
  background: rgba(var(--wc-tinte-rgb), 0.08);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
  user-select: text;
}
.datos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px var(--wc-esp-4);
  margin: 0;
}
.dato dt {
  font-size: var(--wc-texto-xs);
  color: var(--wc-etiqueta-seccion);
}
.dato dd {
  display: flex;
  align-items: center;
  gap: 2px;
  margin: 2px 0 0;
  min-width: 0;
}
.dato code {
  font-family: var(--fuente-mono);
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: var(--wc-esp-1);
}
.env-cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
}
.bloque {
  margin: 0;
  padding: 10px var(--wc-esp-3);
  border-radius: 8px;
  background: rgba(var(--wc-tinte-rgb), 0.1);
  font-family: var(--fuente-mono);
  font-size: 12.5px;
  white-space: pre-wrap;
  word-break: break-all;
  user-select: text;
}
@media (max-width: 900px) {
  .modelos li {
    grid-template-columns: minmax(0, 1fr) 130px 76px 56px;
  }
  .modelo-fecha {
    display: none;
  }
  .datos {
    grid-template-columns: 1fr;
  }
}
.guia-plegable {
  margin-bottom: var(--wc-esp-4);
}
.borrado-modelo {
  margin-top: var(--wc-esp-3);
}
</style>

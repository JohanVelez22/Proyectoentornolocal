<script setup lang="ts">
import {
  Add,
  ChatbubbleEllipses,
  Close,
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
  NProgress,
  NSkeleton,
  NSpin,
  NTab,
  NTabs,
  NTooltip,
  useDialog,
  useMessage,
  type SelectOption,
} from 'naive-ui';
import Desplegable from '../componentes/Desplegable.vue';
import { computed, h, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type {
  CapacidadModelo,
  CompatibilidadEtiquetada,
  DetalleModelo,
  ModeloOllama,
  ProveedorIaPublico,
  SugerenciaEquipo,
} from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import Agentes from './Agentes.vue';
import ConectarAsistentes from './ConectarAsistentes.vue';
import PestanaChat from '../componentes/PestanaChat.vue';
import PestanaVoz from '../componentes/PestanaVoz.vue';
import PestanaCombos from '../componentes/PestanaCombos.vue';
import HistorialUsoIa from '../componentes/HistorialUsoIa.vue';
import PestanaReglas from '../componentes/PestanaReglas.vue';
import CapacidadesModelo from '../componentes/CapacidadesModelo.vue';
import DialogoEnvIa from '../componentes/DialogoEnvIa.vue';
import DialogoImportarPlantillas from '../componentes/DialogoImportarPlantillas.vue';
import DialogoProveedorIa from '../componentes/DialogoProveedorIa.vue';
import GuiaNube from '../componentes/GuiaNube.vue';
import IlustracionVacia from '../componentes/IlustracionVacia.vue';
import TarjetaProveedorIa from '../componentes/TarjetaProveedorIa.vue';
import InsigniaCalidad from '../componentes/InsigniaCalidad.vue';
import SeccionLmStudio from '../componentes/SeccionLmStudio.vue';
import { nivelPesoModelo } from '../utilidades/calidad';
import { formatearFecha, textos } from '../i18n';
import { destinoInstalar, destinoServicio } from '../utilidades/foco';
import { destinoIa, PESTANAS_IA, type PestanaIa } from '../rutas';
import { porcentaje, useIa, veredictoEspacio, type DescargaIa } from '../stores/ia';
import { useServicios } from '../stores/servicios';
import { formatearTamano } from '../utilidades/bd';
import { explicacionCompat, textoSugerencia } from '../utilidades/equipo';
import { conRetardo, filtrarModelos } from '../utilidades/modelosOllama';
import { formatearDuracion, formatearFaseMs } from '../utilidades/progresoIa';
import EnlaceManual from '../componentes/EnlaceManual.vue';

/** Igual que `NOMBRE_MODELO_OLLAMA` del núcleo (que vuelve a validar). */
const NOMBRE_MODELO = /^[a-z0-9][a-z0-9._:/-]{0,127}$/i;

const t = textos.iaLocal;
const tn = textos.ia;
const td = t.descargar;
const tc = t.compat;
const tp = t.progreso;
const ts = textos.sugerenciasIa;
/** Icono de cada capacidad en las sugerencias (va con su nombre: el emoji nunca va solo). */
const EMOJI_CAPACIDAD: Partial<Record<CapacidadModelo, string>> = {
  vision: '👁',
  herramientas: '🛠',
  razonamiento: '🧠',
  codigo: '💻',
  embeddings: '📐',
};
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
  return tn.pestanas[p];
}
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

// ---- IA en la nube ----
const dialogoProveedor = ref(false);
const dialogoPlantillas = ref(false);

/**
 * Guarda las plantillas de los proveedores (sin ids ni claves) en un archivo .json con el diálogo
 * nativo del proceso principal (G2i, D2b). Cancelar el diálogo no avisa de nada.
 */
async function exportarPlantillas(): Promise<void> {
  const r = await ejecutar('plantillas-exportar', () => api().ia.plantillasExportarArchivo());
  if (r?.guardado) message.success(tn.plantillas.guardadoArchivo(ia.proveedores?.length ?? 0));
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
    positiveButtonProps: { type: 'error' },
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
/** "llama3.2" y "llama3.2:latest" son el mismo modelo. */
const sinEtiquetaLatest = (n: string): string => n.toLowerCase().replace(/:latest$/, '');
const instalado = (nombre: string): boolean =>
  modelos.value.some((m) => sinEtiquetaLatest(m.nombre) === sinEtiquetaLatest(nombre));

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

function confirmarBorrar(m: ModeloOllama): void {
  if (externo.value) return;
  if (ocupado(`borrar-${m.nombre}`)) return;
  dialog.warning({
    title: t.borrarTitulo(m.nombre),
    content: t.borrarTexto(formatearTamano(m.tamanoBytes)),
    positiveText: textos.acciones.borrar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    positiveButtonProps: { type: 'error' },
    onPositiveClick: async () => {
      await ejecutar(`borrar-${m.nombre}`, () => ia.borrar(m.nombre), {
        exito: t.borrado(m.nombre),
      });
      if (modeloPrueba.value === m.nombre) modeloPrueba.value = null;
    },
  });
}

// ---- Descargar ----
const nombreNuevo = ref('');
const intentado = ref(false);
const errorNombre = computed(() => {
  const n = nombreNuevo.value.trim();
  if (!n) return null;
  if (!NOMBRE_MODELO.test(n)) return td.invalido;
  if (ia.enCurso(n)) return td.enCurso;
  if (instalado(n)) return td.yaInstalado;
  return null;
});
const puedeDescargar = computed(() => !!nombreNuevo.value.trim() && !errorNombre.value);
const descargas = computed(() => Object.values(ia.descargas));

function elegirSugerencia(n: string): void {
  nombreNuevo.value = n;
}

// Búsqueda mientras se escribe: filtra la lista conocida en el equipo (sin pedir nada a la red en
// cada tecla) y espera un instante tras la última para no recalcular con cada letra.
const coincidencias = ref<string[]>([]);
const buscarModelos = conRetardo((texto: string) => {
  coincidencias.value = filtrarModelos(texto, { instalados: modelos.value.map((m) => m.nombre) });
}, 120);
watch(nombreNuevo, (v) => {
  if (!v.trim()) {
    buscarModelos.cancelar();
    coincidencias.value = [];
  } else buscarModelos(v);
});
onBeforeUnmount(() => buscarModelos.cancelar());
/** Un nombre fuera de la lista de sugerencias: sus capacidades se sabrán al descargarlo. */
const fueraDeLista = computed(() => {
  const n = sinEtiquetaLatest(nombreNuevo.value.trim());
  return (
    n !== '' &&
    errorNombre.value === null &&
    !ia.sugerencias.some((s) => sinEtiquetaLatest(s.nombre) === n)
  );
});
const sinCoincidencias = computed(
  () =>
    nombreNuevo.value.trim() !== '' &&
    coincidencias.value.length === 0 &&
    errorNombre.value === null,
);

const consultando = ref(false);

/** Antes de descargar se consulta el tamaño del modelo y el espacio libre, y se avisa. */
async function pedirDescarga(): Promise<void> {
  if (externo.value) return;
  intentado.value = true;
  if (!puedeDescargar.value || consultando.value) return;
  const n = nombreNuevo.value.trim();
  consultando.value = true;
  const info = await ia.infoDescarga(n).finally(() => {
    consultando.value = false;
  });
  if (veredictoEspacio(info) === 'sin-espacio') {
    dialog.warning({
      title: td.confirmarTitulo(n),
      content: td.sinEspacio(formatearTamano(info.tamanoBytes!), formatearTamano(info.libreBytes!)),
      positiveText: textos.acciones.cerrar,
      autoFocus: false,
    });
    return;
  }
  dialog.info({
    title: td.confirmarTitulo(n),
    content: () =>
      h('div', { class: 'descargar-aviso', 'data-testid': 'ia-aviso-descarga' }, [
        h(
          'p',
          info.tamanoBytes === null
            ? td.tamanoDesconocido
            : td.tamano(formatearTamano(info.tamanoBytes)),
        ),
        h(
          'p',
          info.libreBytes === null
            ? td.libreDesconocido
            : td.libre(formatearTamano(info.libreBytes)),
        ),
        h('small', td.confirmarTexto),
      ]),
    positiveText: td.confirmar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: () => {
      nombreNuevo.value = '';
      intentado.value = false;
      void ia.descargar(n).then(() => {
        const d = ia.descargas[n.toLowerCase()];
        if (d?.estado === 'listo') message.success(tp.listo(d.modelo));
      });
    },
  });
}

function cancelar(d: DescargaIa): void {
  void ejecutar(`cancelar-${d.modelo}`, () => ia.cancelar(d.modelo));
}

function textoProgreso(d: DescargaIa): string {
  const fase = tp.fases[d.fase] ?? '';
  if (d.estado === 'cancelando') return tp.cancelando;
  if (d.fase === 'descargando') {
    // Con el total de todas las capas: lo que pesa el modelo, no solo la capa que se baja ahora.
    const g = d.general ?? (d.total > 0 ? { ...d, bytesPorSegundo: 0 } : null);
    if (g && g.total > 0) {
      const partes = [fase, tp.de(formatearTamano(g.completado), formatearTamano(g.total))];
      if (g.bytesPorSegundo > 0) partes.push(`${formatearTamano(g.bytesPorSegundo)}/s`);
      if (d.segundosRestantes != null)
        partes.push(tp.quedan(formatearDuracion(d.segundosRestantes)));
      return partes.join(' · ');
    }
  }
  return fase;
}

/** Tras terminar: cuánto tardó cada fase (de dónde viene la espera). */
function textoTiempos(d: DescargaIa): string {
  const x = d.tiemposMs;
  if (!x) return '';
  return tp.resumenTiempos(
    formatearDuracion(x.total / 1000),
    formatearFaseMs(x.manifiesto),
    formatearFaseMs(x.descarga),
    formatearFaseMs(x.verificacion),
    formatearFaseMs(x.escritura),
  );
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
const filasConexion = computed(() => [
  { clave: 'base', etiqueta: t.conexion.base, valor: valorDe('OLLAMA_BASE_URL') },
  { clave: 'openai', etiqueta: t.conexion.openai, valor: valorDe('OPENAI_BASE_URL') },
]);
</script>

<template>
  <div class="ia">
    <NTabs
      :value="pestana"
      type="line"
      size="small"
      class="pestanas"
      :aria-label="tn.pestanas.etiqueta"
      @update:value="cambiarPestana"
    >
      <NTab v-for="p in PESTANAS_IA" :key="p" :name="p">{{ etiquetaPestana(p) }}</NTab>
    </NTabs>

    <Agentes v-if="pestana === 'agentes'" />
    <ConectarAsistentes v-else-if="pestana === 'conectar'" />
    <PestanaChat v-else-if="pestana === 'chat'" />
    <PestanaVoz v-else-if="pestana === 'voz'" />
    <PestanaCombos v-else-if="pestana === 'combos'" />
    <PestanaReglas v-else-if="pestana === 'reglas'" />
    <HistorialUsoIa v-else-if="pestana === 'uso'" />

    <!-- IA en la nube -->
    <template v-else-if="pestana === 'nube'">
      <p class="descripcion">{{ tn.descripcion }}</p>
      <GuiaNube :proveedores="ia.proveedores" @plantilla="nuevoDesdePlantilla" />
      <section class="nube" :aria-busy="ia.proveedores === null">
        <header class="cabeza">
          <h2>{{ tn.nube.titulo }}</h2>
          <NButton
            size="small"
            secondary
            class="empuja"
            :disabled="!ia.proveedores?.length"
            data-exportar
            @click="exportarPlantillas"
          >
            {{ tn.plantillas.exportar }}
          </NButton>
          <NButton size="small" secondary data-importar @click="dialogoPlantillas = true">
            {{ tn.plantillas.importar }}
          </NButton>
          <!-- Sin proveedores, el estado vacío ya ofrece «Agregar proveedor»: un solo botón (F09). -->
          <NButton
            v-if="ia.proveedores !== null && ia.proveedores.length > 0"
            size="small"
            type="primary"
            secondary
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
        <NAlert v-if="ia.errorProveedores" type="error" :title="tn.nube.errorLista">
          {{ ia.errorProveedores }}
        </NAlert>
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
        <div v-else class="tarjetas">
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

    <template v-else>
      <h2 class="titulo-local">{{ tn.local.titulo }}</h2>
      <p class="wc-descripcion-vista">{{ t.descripcion }} <EnlaceManual /></p>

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
        :show-icon="false"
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
            :loading="ocupado('encender') || servicio?.estado === 'iniciando'"
            :disabled="servicio?.estado === 'iniciando'"
            @click="encender"
          >
            <template #icon
              ><NIcon><Power /></NIcon
            ></template>
            {{ t.encender }}
          </NButton>
          <NButton size="small" quaternary @click="irAServicios">{{ t.verServicios }}</NButton>
        </div>
      </div>

      <!-- Qué cabe en su equipo -->
      <NAlert
        v-if="compat"
        type="info"
        :show-icon="false"
        class="aviso-compat"
        data-testid="ia-compat-sugerencia"
      >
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
      <section v-if="encendido" class="bloque-ui" :aria-busy="ia.cargandoModelos">
        <header class="cabeza">
          <h2>{{ t.modelos }}</h2>
          <span class="tenue">{{ ia.modelos ? t.total(ia.modelos.length) : '' }}</span>
          <NTooltip>
            <template #trigger>
              <span class="espacio" tabindex="0">
                {{ t.espacio }}:
                <strong>{{
                  ia.espacio === null ? textos.inicioExtra.sinDato : formatearTamano(ia.espacio)
                }}</strong>
              </span>
            </template>
            {{ t.espacioAyuda }}
          </NTooltip>
          <NTooltip>
            <template #trigger>
              <NButton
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

        <NAlert v-if="ia.errorModelos" type="error" :title="t.errorModelos">
          {{ ia.errorModelos }}
        </NAlert>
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
      </section>

      <!-- Descargar -->
      <!-- Descargar solo en el Ollama propio: el ajeno lo gestiona otro programa (F49, cierre). -->
      <section v-if="servicioEncendido || descargas.length" class="bloque-ui">
        <header class="cabeza">
          <h2>{{ td.titulo }}</h2>
        </header>
        <form v-if="servicioEncendido" class="descargar" @submit.prevent="pedirDescarga">
          <label class="campo-etiqueta" for="ia-modelo-nuevo">{{ td.campo }}</label>
          <div class="fila-campo">
            <NInput
              v-model:value="nombreNuevo"
              :input-props="{ id: 'ia-modelo-nuevo', spellcheck: false, autocomplete: 'off' }"
              :placeholder="td.placeholder"
              :status="intentado && errorNombre ? 'error' : undefined"
              class="mono"
              clearable
            />
            <NButton
              type="primary"
              attr-type="submit"
              :disabled="!puedeDescargar"
              :loading="consultando"
            >
              <template #icon
                ><NIcon><CloudDownload /></NIcon
              ></template>
              {{ td.boton }}
            </NButton>
          </div>
          <small v-if="errorNombre" class="error-campo">{{ errorNombre }}</small>
          <small v-else class="tenue">{{ td.ayuda }}</small>
          <ul
            v-if="coincidencias.length"
            class="coincidencias"
            role="listbox"
            :aria-label="td.coincidencias"
            data-testid="ia-coincidencias"
          >
            <li v-for="m in coincidencias" :key="m" role="option">
              <NButton size="small" secondary round class="mono" @click="elegirSugerencia(m)">
                {{ m }}
              </NButton>
            </li>
          </ul>
          <small v-else-if="sinCoincidencias" class="tenue" data-testid="ia-sin-coincidencias">
            {{ td.sinCoincidencias }}
          </small>
          <small v-if="fueraDeLista" class="tenue" data-testid="ia-fuera-de-lista">
            {{ ts.fueraDeLista }}
          </small>
          <div v-if="ia.sugerencias.length" class="sugerencias" data-testid="ia-sugerencias">
            <span class="campo-etiqueta">{{ ts.titulo }}</span>
            <ul class="sugerencias-lista">
              <li
                v-for="s in ia.sugerencias"
                :key="s.nombre"
                class="sugerencia"
                :class="{ instalada: instalado(s.nombre) }"
                :data-testid="`ia-sugerencia-${s.nombre}`"
              >
                <div class="sug-cabeza">
                  <strong class="mono sug-nombre" :title="s.nombre">{{ s.nombre }}</strong>
                  <NTooltip v-if="marcas[s.nombre] && nivelPesoModelo(marcas[s.nombre]!.clave)">
                    <template #trigger>
                      <InsigniaCalidad
                        :nivel="nivelPesoModelo(marcas[s.nombre]!.clave)!"
                        :texto="marcas[s.nombre]!.etiqueta"
                        tabindex="0"
                        :data-testid="`ia-marca-${s.nombre}`"
                      />
                    </template>
                    {{ marcas[s.nombre]!.explicacion }}
                  </NTooltip>
                </div>
                <span class="sug-uso">{{ ts.categorias[s.categoria] }}</span>
                <ul class="sug-capacidades" :aria-label="ts.capacidades">
                  <li v-for="c in s.capacidades" :key="c" class="sug-cap">
                    <span aria-hidden="true">{{ EMOJI_CAPACIDAD[c] }}</span>
                    {{ textos.capacidadesModelo.nombres[c] }}
                  </li>
                </ul>
                <span class="sug-datos">{{
                  ts.datos(formatearTamano(s.bytes), formatearTamano(s.memoriaBytes))
                }}</span>
                <div class="sug-accion">
                  <span v-if="instalado(s.nombre)" class="sug-instalado" data-instalado>
                    ✓ {{ ts.instalado }}
                  </span>
                  <span v-else-if="ia.enCurso(s.nombre)" class="tenue">{{ ts.descargando }}</span>
                  <NButton
                    v-else
                    size="tiny"
                    secondary
                    :aria-label="ts.elegirDe(s.nombre)"
                    @click="elegirSugerencia(s.nombre)"
                  >
                    {{ ts.elegir }}
                  </NButton>
                </div>
              </li>
            </ul>
          </div>
        </form>

        <ul v-if="descargas.length" class="descargas" aria-live="polite">
          <li v-for="d in descargas" :key="d.modelo" :class="`estado-${d.estado}`">
            <div class="descarga-cabeza">
              <strong class="mono">{{ d.modelo }}</strong>
              <span v-if="d.estado === 'descargando' || d.estado === 'cancelando'" class="tenue">
                {{ textoProgreso(d) }}
              </span>
              <span v-else-if="d.estado === 'listo'" class="ok">{{ tp.listo(d.modelo) }}</span>
              <small v-if="d.estado === 'listo' && d.tiemposMs" class="tenue tiempos">{{
                textoTiempos(d)
              }}</small>
              <span v-else-if="d.estado === 'cancelado'" class="tenue">{{
                tp.cancelado(d.modelo)
              }}</span>
              <span v-else class="error">{{ tp.error(d.modelo) }}: {{ d.error }}</span>
              <NButton
                v-if="d.estado === 'descargando' || d.estado === 'cancelando'"
                size="tiny"
                secondary
                class="accion-descarga"
                :aria-label="tp.cancelarDe(d.modelo)"
                :loading="d.estado === 'cancelando'"
                :disabled="d.estado === 'cancelando'"
                @click="cancelar(d)"
              >
                {{ textos.acciones.cancelar }}
              </NButton>
              <NTooltip v-else>
                <template #trigger>
                  <NButton
                    size="tiny"
                    quaternary
                    circle
                    class="accion-descarga"
                    :aria-label="tp.descartarDe(d.modelo)"
                    @click="ia.descartar(d.modelo)"
                  >
                    <template #icon
                      ><NIcon><Close /></NIcon
                    ></template>
                  </NButton>
                </template>
                {{ tp.descartar }}
              </NTooltip>
            </div>
            <NProgress
              v-if="d.estado === 'descargando' || d.estado === 'cancelando'"
              type="line"
              :percentage="porcentaje(d) ?? 0"
              :processing="porcentaje(d) === null"
              :show-indicator="porcentaje(d) !== null"
              :height="8"
              :aria-label="textoProgreso(d)"
            />
          </li>
        </ul>
      </section>

      <!-- Probar -->
      <section v-if="encendido" class="bloque-ui">
        <header class="cabeza">
          <h2>{{ t.prueba.titulo }}</h2>
        </header>
        <p v-if="ia.modelos && !ia.modelos.length" class="sin-modelos">{{ t.prueba.sinModelos }}</p>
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

      <!-- LM Studio: proveedor local de solo lectura (127.0.0.1:1234) -->
      <SeccionLmStudio />

      <!-- Conexión -->
      <section v-if="!sinInstalar" class="bloque-ui">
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
          <NButton size="tiny" secondary :disabled="!bloque" @click="bloque && copiar(bloque)">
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
</template>

<style scoped>
.descripcion {
  margin: 0 0 16px;
  opacity: 0.75;
}
.nube {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 28px;
}
.empuja {
  margin-left: auto;
}
.tarjetas {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 14px;
}
.pestanas {
  margin-bottom: 14px;
}
/*
 * Las nueve pestañas pasan a otra fila cuando no caben (1024 px, alemán: «Lokale Modelle» quedaba
 * fuera sin pista; QA final, M3). La barra deslizante de Naive no sabe de filas: la activa se
 * subraya con su propio borde.
 */
.pestanas :deep(.n-tabs-wrapper) {
  flex-wrap: wrap;
  column-gap: var(--wc-esp-8);
}
/* El hueco entre pestañas lo da el `gap`: así la segunda fila empieza en el mismo borde. */
.pestanas :deep(.n-tabs-tab-pad),
.pestanas :deep(.n-tabs-scroll-padding) {
  display: none;
}
.pestanas :deep(.n-tabs-nav-scroll-content) {
  min-width: 0;
  width: 100%;
}
.pestanas :deep(.n-tabs-bar) {
  display: none;
}
.pestanas :deep(.n-tabs-tab--active) {
  box-shadow: inset 0 -2px 0 var(--acento);
}
.titulo-local {
  margin: 0 0 4px;
  font-size: 16px;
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
  border: 1px dashed rgba(128, 128, 128, 0.3);
  border-radius: 12px;
  margin-bottom: 16px;
}
.vacio-titulo {
  display: block;
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 4px;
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
  border: 1px dashed rgba(128, 128, 128, 0.35);
  margin-bottom: 16px;
}
.aviso-externo,
.aviso-compat {
  margin-bottom: var(--wc-esp-4);
}
.apagado-icono {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(128, 128, 128, 0.1);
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
  gap: 10px;
  padding: 14px 18px 16px;
  margin-bottom: 16px;
  border-radius: 12px;
  border: 1px solid rgba(128, 128, 128, 0.2);
  background: rgba(128, 128, 128, 0.03);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 28px;
}
.cabeza h2 {
  margin: 0;
  font-size: 14.5px;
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
  margin: 4px 0;
  opacity: 0.75;
}
.modelos,
.descargas {
  list-style: none;
  margin: 0;
  padding: 0;
}
.modelos li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto 90px 100px auto;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-top: 1px solid rgba(128, 128, 128, 0.14);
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
  gap: 2px;
}
.descargar {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.campo-etiqueta {
  font-size: 12.5px;
  font-weight: 500;
}
.fila-campo {
  display: flex;
  gap: 8px;
}
.fila-campo .n-input {
  max-width: 420px;
}
.error-campo {
  color: var(--texto-error);
  font-size: 12px;
}
.marca {
  display: inline-block;
  padding: 0 8px;
  border: 1px solid currentColor;
  border-radius: 10px;
  font-size: 11.5px;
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
  gap: 4px 16px;
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
}
.coincidencias {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
}
.sugerencias {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
/* Tarjetas de sugerencia: nombre y peso, para qué sirve, capacidades, tamaño y memoria. */
.sugerencias-lista {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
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
.sug-cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.sug-nombre {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-sm);
}
.sug-uso,
.sug-datos {
  color: var(--wc-texto-secundario);
}
.sug-datos {
  font-variant-numeric: tabular-nums;
}
.sug-capacidades {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-1);
  margin: 0;
  padding: 0;
  list-style: none;
}
.sug-cap {
  padding: 0 var(--wc-esp-2);
  border-radius: var(--wc-radio-completo);
  background: rgba(128, 128, 128, 0.12);
  line-height: 18px;
  white-space: nowrap;
}
.sug-accion {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  min-height: 24px;
  margin-top: auto;
}
.sug-instalado {
  color: var(--texto-ok);
  font-weight: 600;
}
.descargas li {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 0 4px;
  border-top: 1px solid rgba(128, 128, 128, 0.14);
}
.descarga-cabeza {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  font-size: 12.5px;
}
.accion-descarga {
  margin-left: auto;
}
.ok {
  color: var(--texto-ok);
}
.error {
  color: var(--texto-error);
}
.probar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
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
  padding: 10px 12px;
  border-radius: 8px;
  background: rgba(128, 128, 128, 0.08);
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
  gap: 10px 16px;
  margin: 0;
}
.dato dt {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.72;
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
  margin-right: 4px;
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
  padding: 10px 12px;
  border-radius: 8px;
  background: rgba(128, 128, 128, 0.1);
  font-family: var(--fuente-mono);
  font-size: 12.5px;
  white-space: pre-wrap;
  word-break: break-all;
  user-select: text;
}
@media (max-width: 900px) {
  .modelos li {
    grid-template-columns: minmax(0, 1fr) auto 80px auto;
  }
  .modelo-fecha {
    display: none;
  }
  .datos {
    grid-template-columns: 1fr;
  }
}
</style>

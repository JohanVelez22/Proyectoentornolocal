<script setup lang="ts">
import {
  AddOutline,
  CameraOutline,
  CheckmarkCircle,
  CloseCircle,
  Construct,
  CopyOutline,
  FlaskOutline,
  PlayForwardOutline,
  PlayOutline,
  SparklesOutline,
  StopCircleOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NModal, NSpin, NTag, useDialog, useMessage } from 'naive-ui';
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue';
import { routerKey } from 'vue-router';
import type {
  EstadoChat,
  PasoRecorrido,
  ResultadoPasoRecorrido,
  ResultadoRecorrido,
  ResumenRecorrido,
  Sitio,
} from '../../shared/api';
import { api } from '../api';
import { solucionarConIa } from '../composables/solucionar';
import { useAccion } from '../composables/useAccion';
import { idioma, textos } from '../i18n';
import { destinoIa } from '../rutas';
import { mensajeDeError } from '../utilidades/errores';
import { crearPlantillaReutilizable } from '../utilidades/reutilizarPlantilla';
import {
  cargarSeleccion,
  guardarSeleccion,
  seleccionVigente,
  type SeleccionModeloIa,
} from '../utilidades/selectorModelo';
import BotonConMotivo from './comun/BotonConMotivo.vue';
import DialogoNubeChat from './chat/DialogoNubeChat.vue';
import SelectorModeloIa from './SelectorModeloIa.vue';
import SolucionesAplicadas from './SolucionesAplicadas.vue';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';

const props = defineProps<{ sitio: Sitio | null; embebido?: boolean }>();
const emit = defineEmits<{ cerrar: [] }>();

// El contenido se escribe una vez y se usa suelto (en un NModal) o embebido en el paraguas.
const [DefCuerpo, UsaCuerpo] = crearPlantillaReutilizable();

const t = computed(() => textos.r26.recorridos);
const { ejecutar, ocupado } = useAccion();
const dialog = useDialog();
const message = useMessage();

const lista = ref<ResumenRecorrido[]>([]);
const resultado = ref<ResultadoRecorrido | null>(null);
const corriendoNombre = ref<string | null>(null);
/** Cuándo terminó el último que se corrió aquí (el guardado de otro día no lleva fecha). */
const revisado = ref<string | null>(null);
const vivos = ref<ResultadoPasoRecorrido[]>([]);
const abierto = computed(() => props.sitio !== null);
const corriendo = computed(() => corriendoNombre.value !== null);

// «Generar con IA»: mismo motor y consentimiento de nube que el Chat (ver CrearScripts).
const router = inject(routerKey, null);
const CLAVE_MODELO = 'wc-recorridos-modelo';
const panelIa = ref(false);
const modoIa = ref<'generar' | 'probar'>('generar');
const estadoIa = ref<EstadoChat | null>(null);
const modelo = ref<SeleccionModeloIa>(
  cargarSeleccion(typeof localStorage === 'undefined' ? null : localStorage, CLAVE_MODELO, true),
);
const descripcion = ref('');
const enCursoIa = ref<string | null>(null);
const errorIa = ref<string | null>(null);
// Credenciales de prueba del proyecto (login): «Probar con IA» solo las referencia; no ve el valor.
const credsPrueba = ref<string[]>([]);
const nuevoCampo = ref('');
const nuevoValor = ref('');
const avisoNube = ref<{ id: string; nombre: string }[] | null>(null);
const porAceptar = computed<{ id: string; nombre: string }[]>(() => {
  const e = estadoIa.value;
  const s = modelo.value;
  if (!e || (s.tipo !== 'proveedor' && s.tipo !== 'combo')) return [];
  const ids =
    s.tipo === 'proveedor' ? [s.id] : (e.combos.find((c) => c.id === s.id)?.proveedorIds ?? []);
  return e.proveedores.filter((p) => ids.includes(p.id) && p.sale && !p.nubeAceptada);
});

// «Probar con IA»: si el modelo no es local, el contenido de las páginas locales saldría hacia el
// proveedor. Se avisa una vez por proyecto antes de empezar (se recuerda la aceptación).
const CLAVE_NUBE_PAGINAS = 'wc-recorridos-nube-paginas';
const proveedorNubeSel = computed<string | null>(() => {
  const e = estadoIa.value;
  const s = modelo.value;
  if (!e || (s.tipo !== 'proveedor' && s.tipo !== 'combo')) return null;
  const ids =
    s.tipo === 'proveedor' ? [s.id] : (e.combos.find((c) => c.id === s.id)?.proveedorIds ?? []);
  const nube = e.proveedores.filter((p) => ids.includes(p.id) && p.sale);
  return nube.length ? nube.map((p) => p.nombre).join(', ') : null;
});
function nubePaginasRecordada(sitioId: string): boolean {
  if (typeof localStorage === 'undefined') return false;
  return localStorage.getItem(`${CLAVE_NUBE_PAGINAS}:${sitioId}`) === '1';
}
function recordarNubePaginas(sitioId: string): void {
  if (typeof localStorage !== 'undefined')
    localStorage.setItem(`${CLAVE_NUBE_PAGINAS}:${sitioId}`, '1');
}
function confirmarNubePaginas(proveedor: string): Promise<boolean> {
  return new Promise((resolve) => {
    dialog.warning({
      title: t.value.ia.probar,
      content: fmt(t.value.ia.avisoNubePaginas, { proveedor }),
      positiveText: t.value.ia.probar,
      negativeText: textos.acciones.cancelar,
      onPositiveClick: () => resolve(true),
      onNegativeClick: () => resolve(false),
      onClose: () => resolve(false),
      onMaskClick: () => resolve(false),
    });
  });
}

/** Reemplaza {clave} por su valor en un texto del i18n. */
function fmt(txt: string, params: Record<string, string | number>): string {
  return txt.replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? `{${k}}`));
}

/** Descripción legible de un paso, sin revelar nunca el valor de un secreto. */
function describir(p: PasoRecorrido): string {
  const d = t.value.descripcionPaso;
  switch (p.tipo) {
    case 'ir':
      return fmt(d.ir, { ruta: p.ruta });
    case 'pulsar':
      return fmt(d.pulsar, { objetivo: p.objetivo });
    case 'escribir':
      return 'secreto' in p.valor
        ? fmt(d.escribirSecreto, { campo: p.campo })
        : fmt(d.escribir, { campo: p.campo });
    case 'verTexto':
      return fmt(d.verTexto, { texto: p.texto });
    case 'verEstado':
      return fmt(d.verEstado, { codigo: p.codigo });
    case 'esperar':
      return fmt(d.esperar, { ms: p.ms });
  }
}

async function cargar(): Promise<void> {
  const id = props.sitio?.id;
  resultado.value = null;
  revisado.value = null;
  vivos.value = [];
  lista.value = [];
  credsPrueba.value = [];
  if (!id) return;
  const [ls, est, creds] = await Promise.all([
    ejecutar('cargar', () => api().recorridos.listar(id), { soloAbierta: true }),
    ejecutar('cargar', () => api().recorridos.estado(id), { soloAbierta: true }),
    ejecutar('cargar', () => api().recorridos.listarCredencialesPrueba(id), { soloAbierta: true }),
  ]);
  if (props.sitio?.id !== id) return;
  if (ls) lista.value = ls;
  if (est) resultado.value = est.ultimo;
  credsPrueba.value = creds ?? [];
}

async function guardarCredPrueba(): Promise<void> {
  const id = props.sitio?.id;
  const campo = nuevoCampo.value.trim();
  const valor = nuevoValor.value;
  if (!id || !campo || !valor) return;
  await ejecutar('guardar', () => api().recorridos.guardarCredencialPrueba(id, campo, valor));
  nuevoCampo.value = '';
  nuevoValor.value = '';
  if (props.sitio?.id === id) await cargar();
}

async function borrarCredPrueba(campo: string): Promise<void> {
  const id = props.sitio?.id;
  if (!id) return;
  await ejecutar('borrar', () => api().recorridos.borrarCredencialPrueba(id, campo));
  if (props.sitio?.id === id) await cargar();
}
watch(() => props.sitio?.id, cargar, { immediate: true });

let baja: (() => void) | null = null;
watch(
  abierto,
  (v) => {
    baja?.();
    baja = null;
    if (!v) return;
    baja = api().on('recorrido:evento', (e) => {
      if (e.sitioId !== props.sitio?.id) return;
      if (e.fase === 'paso') vivos.value = [...vivos.value, e.paso];
      else if (e.fase === 'fin') resultado.value = e.resultado;
    });
  },
  { immediate: true },
);
onBeforeUnmount(() => baja?.());

/** Capturas totales del último resultado. */
const capturas = computed(() => (resultado.value?.pasos ?? []).filter((p) => p.captura).length);

const pasosMostrados = computed<ResultadoPasoRecorrido[]>(() =>
  corriendo.value ? vivos.value : (resultado.value?.pasos ?? []),
);

async function correr(nombre: string): Promise<void> {
  const id = props.sitio?.id;
  if (!id || corriendo.value) return;
  corriendoNombre.value = nombre;
  resultado.value = null;
  vivos.value = [];
  const r = await ejecutar('correr', () => api().recorridos.correr(id, nombre));
  if (props.sitio?.id === id && r) {
    resultado.value = r;
    revisado.value = new Date().toISOString();
  }
  corriendoNombre.value = null;
}

async function correrTodos(): Promise<void> {
  const id = props.sitio?.id;
  if (!id || corriendo.value || lista.value.every((r) => r.error)) return;
  corriendoNombre.value = '';
  resultado.value = null;
  vivos.value = [];
  const rs = await ejecutar('correr-todos', () => api().recorridos.correrTodos(id));
  const ultimo = rs && rs.length ? rs[rs.length - 1] : null;
  if (props.sitio?.id === id && ultimo) {
    resultado.value = ultimo;
    revisado.value = new Date().toISOString();
  }
  corriendoNombre.value = null;
}

function detener(): void {
  void ejecutar('detener', () => api().recorridos.cancelar());
}

async function nuevo(): Promise<void> {
  const id = props.sitio?.id;
  if (!id) return;
  const r = await ejecutar(
    'nuevo',
    () =>
      api().recorridos.guardar(id, {
        nombre: t.value.nombreNuevo,
        origen: '',
        pasos: [{ tipo: 'ir', ruta: '/' }],
      }),
    { exito: fmt(t.value.nuevoCreado, { archivo: '' }) },
  );
  if (r && props.sitio?.id === id) await cargar();
}

function borrar(nombre: string): void {
  const id = props.sitio?.id;
  if (!id) return;
  dialog.warning({
    title: t.value.borrar,
    content: fmt(t.value.confirmarBorrar, { nombre }),
    positiveText: t.value.borrar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => {
      void (async () => {
        await ejecutar('borrar', () => api().recorridos.borrar(id, nombre));
        if (props.sitio?.id === id) await cargar();
      })();
    },
  });
}

async function borrarCapturas(): Promise<void> {
  const id = props.sitio?.id;
  if (!id) return;
  await ejecutar('borrar-capturas', () => api().recorridos.borrarCapturas(id), {
    exito: t.value.capturasBorradas,
  });
  if (resultado.value)
    resultado.value = {
      ...resultado.value,
      pasos: resultado.value.pasos.map((p) => ({ ...p, captura: undefined })),
    };
}

async function cargarModelos(): Promise<void> {
  let e: EstadoChat | null = null;
  try {
    e = await api().chat.estado();
  } catch {
    /* sin IA disponible: el selector lo explica */
  }
  estadoIa.value = e;
  modelo.value = seleccionVigente(modelo.value, e);
}
function elegirModelo(s: SeleccionModeloIa): void {
  modelo.value = s;
  try {
    guardarSeleccion(localStorage, s, CLAVE_MODELO);
  } catch {
    /* sin almacén: no se recuerda */
  }
}
/** El rótulo del botón de acción del panel según el modo. */
const accionIa = computed(() =>
  modoIa.value === 'probar' ? t.value.ia.probar : t.value.ia.generar,
);

function abrirIa(modo: 'generar' | 'probar'): void {
  modoIa.value = modo;
  panelIa.value = true;
  errorIa.value = null;
  void cargarModelos();
}
function cerrarGenerar(): void {
  if (enCursoIa.value) detenerGenerar();
  panelIa.value = false;
}
async function ejecutarIa(): Promise<void> {
  const id = props.sitio?.id;
  if (!id || enCursoIa.value || descripcion.value.trim().length < 4) return;
  if (porAceptar.value.length) {
    avisoNube.value = porAceptar.value;
    return;
  }
  const probar = modoIa.value === 'probar';
  if (probar && proveedorNubeSel.value && !nubePaginasRecordada(id)) {
    const ok = await confirmarNubePaginas(proveedorNubeSel.value);
    if (!ok) return;
    recordarNubePaginas(id);
  }
  const pid = crypto.randomUUID();
  enCursoIa.value = pid;
  errorIa.value = null;
  try {
    const peticion = {
      id: pid,
      sitioId: id,
      descripcion: descripcion.value.trim(),
      idioma: idioma.value,
      seleccion: modelo.value,
    };
    const r = probar
      ? await api().recorridos.probarIa(peticion)
      : await api().recorridos.generarIa(peticion);
    if (enCursoIa.value !== pid) return;
    if (!r.ok) {
      if (r.motivo !== 'cancelada')
        errorIa.value = probar ? t.value.ia.errorProbar : t.value.ia.errorGenerar;
      return;
    }
    // La propuesta ya viene con las credenciales como referencia (sin valor); guardar no filtra nada.
    await api().recorridos.guardar(id, r.recorrido);
    if (props.sitio?.id === id) {
      panelIa.value = false;
      descripcion.value = '';
      message.success(probar ? t.value.ia.probado : t.value.ia.generado);
      await cargar();
    }
  } catch (e) {
    if (enCursoIa.value === pid) errorIa.value = mensajeDeError(e);
  } finally {
    if (enCursoIa.value === pid) enCursoIa.value = null;
  }
}
function detenerGenerar(): void {
  const pid = enCursoIa.value;
  enCursoIa.value = null;
  if (pid)
    void api()
      .recorridos.cancelarIa(pid)
      .catch(() => undefined);
}
async function decidirNube(acepta: boolean): Promise<void> {
  const ids = (avisoNube.value ?? []).map((p) => p.id);
  avisoNube.value = null;
  if (!acepta) return;
  try {
    await api().chat.aceptarNube(ids, true);
    await cargarModelos();
    if (!porAceptar.value.length) await ejecutarIa();
  } catch (e) {
    errorIa.value = mensajeDeError(e);
  }
}

/** El paso que falló se lleva a «Editar con IA» con todo lo que se hizo antes de llegar a él. */
function solucionar(): void {
  const r = resultado.value;
  const s = props.sitio;
  if (!r || !s) return;
  const pasos = r.pasos.map((p) =>
    [
      `- ${p.ok ? 'OK' : 'ERROR'}: ${describir(p.paso)}`,
      ...(p.ok ? [] : [p.motivo, p.comoArreglar].filter(Boolean).map((x) => `  ${x}`)),
    ].join('\n'),
  );
  emit('cerrar');
  solucionarConIa(router, {
    sitioId: s.id,
    texto: [textos.r27.solucionar.encargoRecorrido(r.nombre), ...pasos].join('\n'),
    origen: {
      seccion: 'recorridos',
      clave: r.nombre.replace(/,/g, ' ').slice(0, 200),
      titulo: r.nombre || t.value.titulo,
    },
  });
}

function informeTexto(r: ResultadoRecorrido): string {
  const estado = r.rechazo
    ? fmt(t.value.rechazado, { motivo: r.rechazo })
    : r.ok
      ? t.value.exito
      : fmt(t.value.falloEn, { n: (r.fallo ?? 0) + 1 });
  const cab = [`WolfCore Dev — ${t.value.titulo}: ${r.nombre}`, estado, ''];
  const cuerpo = r.pasos.map((p) => {
    const marca = p.ok ? 'OK' : '✗';
    const extra = p.ok ? '' : p.motivo ? ` — ${p.motivo}` : '';
    const arreglo = p.comoArreglar ? `\n    ${t.value.comoArreglar}: ${p.comoArreglar}` : '';
    return `[${marca}] ${describir(p.paso)}${extra}${arreglo}`;
  });
  return [...cab, ...cuerpo].join('\n');
}

async function copiar(): Promise<void> {
  const r = resultado.value;
  if (!r) return;
  await ejecutar('copiar', () => api().sistema.copiar(informeTexto(r)), {
    exito: t.value.informeCopiado,
  });
}

function cerrar(): void {
  if (corriendo.value) detener();
  if (enCursoIa.value) detenerGenerar();
  emit('cerrar');
}
</script>

<template>
  <DefCuerpo>
    <div class="recorridos">
      <p class="herr-tenue">{{ t.intro }}</p>
      <p class="herr-tenue aviso">{{ t.aviso }}</p>

      <div class="botonera">
        <NButton
          size="small"
          type="primary"
          ghost
          :disabled="corriendo || !lista.length || lista.every((r) => r.error)"
          :loading="ocupado('correr-todos')"
          data-testid="recorridos-correr-todos"
          @click="correrTodos"
        >
          <template #icon
            ><NIcon><PlayForwardOutline /></NIcon
          ></template>
          {{ t.correrTodos }}
        </NButton>
        <NButton
          size="small"
          type="success"
          ghost
          :disabled="corriendo || panelIa"
          :loading="enCursoIa !== null && modoIa === 'generar'"
          data-testid="recorridos-generar-ia"
          @click="abrirIa('generar')"
        >
          <template #icon
            ><NIcon><SparklesOutline /></NIcon
          ></template>
          {{ t.generarIa }}
        </NButton>
        <NButton
          size="small"
          type="info"
          ghost
          :disabled="corriendo || panelIa"
          :loading="enCursoIa !== null && modoIa === 'probar'"
          data-testid="recorridos-probar-ia"
          @click="abrirIa('probar')"
        >
          <template #icon
            ><NIcon><FlaskOutline /></NIcon
          ></template>
          {{ t.probarIa }}
        </NButton>
        <NButton
          size="small"
          type="success"
          ghost
          :disabled="corriendo"
          :loading="ocupado('nuevo')"
          data-testid="recorridos-nuevo"
          @click="nuevo"
        >
          <template #icon
            ><NIcon><AddOutline /></NIcon
          ></template>
          {{ t.nuevo }}
        </NButton>
        <NButton
          v-if="corriendo"
          size="small"
          type="error"
          ghost
          data-testid="recorridos-detener"
          @click="detener"
        >
          <template #icon
            ><NIcon><StopCircleOutline /></NIcon
          ></template>
          {{ t.detener }}
        </NButton>
      </div>

      <div v-if="panelIa" class="panel-ia" data-testid="recorridos-panel-ia">
        <SelectorModeloIa
          id-control="recorridos-modelo"
          :estado="estadoIa"
          :model-value="modelo"
          :deshabilitado="enCursoIa !== null"
          @update:model-value="elegirModelo"
          @buscar="cargarModelos"
          @ir-a-local="router?.push(destinoIa('local'))"
          @ir-a-gratis="router?.push(destinoIa('nube'))"
        />
        <label class="herr-etiqueta" for="recorridos-descripcion">{{ t.ia.describe }}</label>
        <NInput
          v-model:value="descripcion"
          type="textarea"
          :autosize="{ minRows: 3, maxRows: 7 }"
          :maxlength="2000"
          :placeholder="t.ia.marcador"
          :disabled="enCursoIa !== null"
          :input-props="{ id: 'recorridos-descripcion' }"
        />
        <p v-if="errorIa" class="herr-tenue err" role="alert">{{ errorIa }}</p>
        <div class="acciones-ia">
          <NButton
            size="small"
            type="primary"
            :loading="enCursoIa !== null"
            :disabled="descripcion.trim().length < 4"
            data-testid="recorridos-generar"
            @click="ejecutarIa"
          >
            <template #icon
              ><NIcon
                ><component :is="modoIa === 'probar' ? FlaskOutline : SparklesOutline" /></NIcon
            ></template>
            {{ accionIa }}
          </NButton>
          <NButton v-if="enCursoIa" size="small" type="error" ghost @click="detenerGenerar">
            {{ t.detener }}
          </NButton>
          <NButton v-else size="small" ghost @click="cerrarGenerar">
            {{ textos.acciones.cancelar }}
          </NButton>
        </div>
      </div>

      <details class="creds" data-testid="recorridos-creds">
        <summary>{{ t.credenciales.titulo }}</summary>
        <p class="herr-tenue creds-ayuda">{{ t.credenciales.descripcion }}</p>
        <div class="creds-nueva">
          <NInput
            v-model:value="nuevoCampo"
            size="small"
            :placeholder="t.credenciales.campo"
            data-testid="recorridos-cred-campo"
          />
          <NInput
            v-model:value="nuevoValor"
            type="password"
            show-password-on="click"
            size="small"
            :placeholder="t.credenciales.valor"
            data-testid="recorridos-cred-valor"
          />
          <NButton
            size="small"
            type="success"
            ghost
            data-testid="recorridos-cred-guardar"
            @click="guardarCredPrueba"
          >
            {{ textos.acciones.guardar }}
          </NButton>
        </div>
        <ul v-if="credsPrueba.length" class="creds-lista" data-testid="recorridos-cred-lista">
          <li v-for="c in credsPrueba" :key="c">
            <code>{{ c }}</code>
            <NButton size="tiny" type="error" ghost :data-cred="c" @click="borrarCredPrueba(c)">
              <template #icon
                ><NIcon><TrashOutline /></NIcon
              ></template>
              {{ textos.acciones.quitar }}
            </NButton>
          </li>
        </ul>
        <p v-else class="herr-tenue">{{ t.credenciales.vacias }}</p>
      </details>

      <ul v-if="lista.length" class="lista" data-testid="recorridos-lista">
        <li v-for="r in lista" :key="r.nombre" :data-nombre="r.nombre">
          <div class="datos">
            <strong>{{ r.nombre }}</strong>
            <small v-if="r.error" class="herr-tenue err">{{ t.noSePudoLeer }}</small>
            <small v-else class="herr-tenue"
              >{{ r.pasos }} {{ r.pasos === 1 ? t.paso : t.pasos }}</small
            >
          </div>
          <div class="acciones">
            <NButton
              size="small"
              type="primary"
              ghost
              :disabled="corriendo || !!r.error"
              :loading="corriendoNombre === r.nombre"
              :data-testid="`recorridos-correr`"
              @click="correr(r.nombre)"
            >
              <template #icon
                ><NIcon><PlayOutline /></NIcon
              ></template>
              {{ t.correr }}
            </NButton>
            <BotonConMotivo :motivo="corriendo ? t.noMientrasCorre : null">
              <NButton
                size="small"
                type="error"
                quaternary
                :disabled="corriendo"
                :aria-label="t.borrar"
                @click="borrar(r.nombre)"
              >
                <template #icon
                  ><NIcon><TrashOutline /></NIcon
                ></template>
              </NButton>
            </BotonConMotivo>
          </div>
        </li>
      </ul>
      <div v-else class="vacio" data-testid="recorridos-vacio">
        <p>{{ t.sinRecorridos }}</p>
        <p class="herr-tenue">{{ t.sinRecorridosNota }}</p>
      </div>

      <div v-if="corriendo" class="corriendo" data-testid="recorridos-corriendo">
        <NSpin size="small" />
        <span>{{ fmt(t.corriendo, { nombre: corriendoNombre || '' }) }}</span>
      </div>

      <template v-if="pasosMostrados.length">
        <div v-if="resultado && !corriendo" class="estado" data-testid="recorridos-estado">
          <NTag v-if="resultado.rechazo" type="warning" size="small" round>{{
            fmt(t.rechazado, { motivo: resultado.rechazo })
          }}</NTag>
          <NTag v-else :type="resultado.ok ? 'success' : 'error'" size="small" round>
            {{ resultado.ok ? t.exito : fmt(t.falloEn, { n: (resultado.fallo ?? 0) + 1 }) }}
          </NTag>
          <NTag
            v-if="resultado.agente"
            type="info"
            size="small"
            round
            data-testid="recorridos-agente"
          >
            {{ t.informeAgente }}
          </NTag>
        </div>

        <ul class="pasos" data-testid="recorridos-pasos">
          <li v-for="(p, i) in pasosMostrados" :key="i" :class="{ mal: !p.ok }" :data-ok="p.ok">
            <NIcon :size="18" :color="p.ok ? 'var(--texto-ok)' : 'var(--texto-error)'">
              <CheckmarkCircle v-if="p.ok" />
              <CloseCircle v-else />
            </NIcon>
            <div class="paso-cuerpo">
              <span class="paso-desc">{{ describir(p.paso) }}</span>
              <small v-if="!p.ok && p.motivo" class="herr-tenue motivo">{{ p.motivo }}</small>
              <small v-if="!p.ok && p.comoArreglar" class="herr-tenue arreglo"
                >{{ t.comoArreglar }}: {{ p.comoArreglar }}</small
              >
            </div>
            <NIcon v-if="p.captura" :size="14" class="camara" :aria-label="t.evidenciaTitulo">
              <CameraOutline />
            </NIcon>
          </li>
        </ul>

        <div v-if="capturas" class="evidencia" data-testid="recorridos-evidencia">
          <span>{{ t.evidenciaTitulo }}: {{ capturas }}</span>
          <NButton
            size="tiny"
            type="error"
            quaternary
            :loading="ocupado('borrar-capturas')"
            data-testid="recorridos-borrar-capturas"
            @click="borrarCapturas"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
            {{ t.borrarCapturas }}
          </NButton>
        </div>

        <div v-if="resultado && !corriendo" class="botonera">
          <NButton
            v-if="!resultado.ok && !resultado.rechazo"
            size="small"
            type="success"
            ghost
            :title="textos.r27.solucionar.queHara"
            data-solucionar
            @click="solucionar"
          >
            <template #icon
              ><NIcon><Construct /></NIcon
            ></template>
            {{ textos.r27.solucionar.solucionar }}
          </NButton>
          <NButton size="small" type="info" ghost :loading="ocupado('copiar')" @click="copiar">
            <template #icon
              ><NIcon><CopyOutline /></NIcon
            ></template>
            {{ t.copiarInforme }}
          </NButton>
        </div>
      </template>

      <SolucionesAplicadas
        v-if="sitio && !corriendo"
        :sitio-id="sitio.id"
        seccion="recorridos"
        :vigentes="resultado && !resultado.ok ? [resultado.nombre.replace(/,/g, ' ')] : []"
        :revisado="revisado"
        :comprobados="resultado ? [resultado.nombre.replace(/,/g, ' ')] : []"
        @cerrar="emit('cerrar')"
      />
      <DialogoNubeChat :proveedores="avisoNube" @decidir="decidirNube" />
    </div>
  </DefCuerpo>
  <NModal
    v-if="!embebido"
    :show="abierto"
    preset="card"
    class="recorridos-modal"
    :title="t.titulo"
    :bordered="false"
    size="small"
    :mask-closable="!corriendo"
    :closable="!corriendo"
    data-testid="recorridos"
    @close="cerrar"
    @update:show="(v: boolean) => !v && cerrar()"
  >
    <UsaCuerpo />
  </NModal>
  <UsaCuerpo v-else />
</template>

<style scoped>
.recorridos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
.recorridos > p {
  margin: 0;
}
.aviso {
  font-size: 12px;
}
.panel-ia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.creds {
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  padding: var(--wc-esp-2) var(--wc-esp-4);
  background: var(--wc-superficie-hundida);
}
.creds summary {
  cursor: pointer;
  padding: var(--wc-esp-1) 0;
}
.creds-ayuda {
  margin: var(--wc-esp-1) 0 var(--wc-esp-2);
}
.creds-nueva {
  display: flex;
  gap: var(--wc-esp-2);
  align-items: center;
  flex-wrap: wrap;
}
.creds-lista {
  list-style: none;
  margin: var(--wc-esp-2) 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.creds-lista li {
  display: flex;
  gap: var(--wc-esp-2);
  align-items: center;
  justify-content: space-between;
}
.acciones-ia {
  display: flex;
  gap: var(--wc-esp-2);
}
.botonera {
  display: flex;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.lista > li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.datos {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.datos strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.err {
  color: var(--texto-error);
}
.acciones {
  display: flex;
  gap: var(--wc-esp-2);
  flex-shrink: 0;
}
.vacio {
  padding: var(--wc-esp-6) 0;
  text-align: center;
}
.vacio p {
  margin: 0 0 var(--wc-esp-1);
}
.corriendo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
.estado {
  display: flex;
  gap: var(--wc-esp-2);
}
.pasos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.pasos > li {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm, var(--wc-radio-md));
}
.pasos > li.mal {
  border-color: var(--texto-error);
}
.paso-cuerpo {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.paso-desc {
  overflow-wrap: anywhere;
}
.motivo,
.arreglo {
  font-size: 12px;
}
.camara {
  color: var(--wc-texto-secundario);
  flex-shrink: 0;
}
.evidencia {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
</style>

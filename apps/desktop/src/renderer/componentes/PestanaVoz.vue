<script setup lang="ts">
import { Add, CloudDownloadOutline, MicOutline, VolumeHighOutline } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NIcon,
  NInput,
  NRadioButton,
  NRadioGroup,
  NSwitch,
  useMessage,
} from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { SelectGroupOption, SelectOption } from 'naive-ui';
import type { ConfigDictado } from '../../shared/api';
import { api } from '../api';
import { solicitudes } from '../composables/solicitudes';
import { useAccion } from '../composables/useAccion';
import { useLectura } from '../composables/useLectura';
import { useVoces } from '../composables/useVoces';
import { idioma, textos } from '../i18n';
import { useDictado } from '../stores/dictado';
import {
  esVozNube,
  idVozNeuronal,
  idVozWindows,
  PREFIJO_NEURONAL,
  VOZ_NUBE,
  vozDeProveedor,
} from '../utilidades/colaLecturaNeuronal';
import { vocesDelIdioma } from '../utilidades/lecturaVoz';
import { vozListaParaUsar, type FilaVoz } from '../utilidades/listaVoces';
import { nombreIdioma } from '../utilidades/nombresIdioma';
import { useIa } from '../stores/ia';
import Desplegable from './Desplegable.vue';
import DialogoProveedorIa from './DialogoProveedorIa.vue';
import ListaVoces from './voz/ListaVoces.vue';
import SeccionLecturaNube from './voz/SeccionLecturaNube.vue';
import SeccionProveedoresVoz from './voz/SeccionProveedoresVoz.vue';

/**
 * IA › Voz (G4): cómo se dicta (whisper.cpp local, un proveedor con transcripción o nada) y cómo se
 * leen las respuestas en voz alta (voces naturales o del sistema, o, si se elige, la de un
 * proveedor). «Agregar proveedor» abre el mismo alta que IA › Nube. Aquí no se descarga nada: el
 * programa y los modelos locales se instalan, con su huella oficial, en Herramientas › Voz a texto.
 */
const tm = textos.multimedia;
const t = tm.ajustes;
const dictado = useDictado();
const lectura = useLectura();
const router = useRouter();
const message = useMessage();
const ia = useIa();
const { ejecutar, ocupado } = useAccion();

type Via = ConfigDictado['via'];
const via = ref<Via>('local');
const modeloLocal = ref<string>('auto');
const proveedorId = ref<string | null>(null);
const modelo = ref('');
const idiomaDictado = ref<string>('app');
const aceptoNube = ref(false);

function copiarDeEstado(): void {
  const c = dictado.estado?.config;
  if (!c) return;
  via.value = c.via;
  modeloLocal.value = c.modeloLocal ?? 'auto';
  proveedorId.value = c.proveedorId ?? dictado.estado?.proveedores[0]?.id ?? null;
  modelo.value = c.modelo ?? '';
  idiomaDictado.value = c.idioma;
  aceptoNube.value = false;
}

onMounted(async () => {
  void lectura.cargarNeuronales();
  void ia.cargarProveedores();
  await dictado.cargar(true);
  copiarDeEstado();
});

const estado = computed(() => dictado.estado);
const proveedor = computed(
  () => estado.value?.proveedores.find((p) => p.id === proveedorId.value) ?? null,
);
const modelosInstalados = computed(() => estado.value?.local.modelos ?? []);
const opcionesModeloLocal = computed(() => [
  { label: t.automatico, value: 'auto' },
  ...modelosInstalados.value.map((id) => ({
    label: (textos.herramientas.vozATexto.modelos as Record<string, string>)[id] ?? id,
    value: id,
  })),
]);
const opcionesProveedor = computed(() => [
  ...(estado.value?.proveedores ?? []).map((p) => ({
    label: p.sale ? `${p.nombre} · ${t.nube}` : `${p.nombre} · ${t.enEsteEquipo}`,
    value: p.id,
  })),
  // Los que no transcriben se ven, pero no se pueden elegir.
  ...(estado.value?.sinAudio ?? []).map((p) => ({
    label: `${p.nombre} · ${t.sinAudioEtiqueta}`,
    value: `sin-audio:${p.id}`,
    disabled: true,
  })),
]);
const hayConAudio = computed(() => (estado.value?.proveedores.length ?? 0) > 0);
const nombresSinAudio = computed(() =>
  (estado.value?.sinAudio ?? []).map((p) => p.nombre).join(', '),
);
const opcionesIdioma = computed(() =>
  (estado.value?.idiomas ?? ['app', 'auto']).map((i) => ({
    label:
      i === 'app'
        ? t.idiomaApp.replace('{idioma}', nombreIdioma(idioma.value, idioma.value))
        : i === 'auto'
          ? t.idiomaAuto
          : nombreIdioma(i, idioma.value),
    value: i,
  })),
);
const sugerido = computed(() => proveedor.value?.modeloSugerido ?? '');
/** El aviso de la nube hace falta si el audio sale y ese proveedor aún no se aceptó. */
const pideNube = computed(() => {
  if (via.value !== 'proveedor' || !proveedor.value?.sale) return false;
  const c = estado.value?.config;
  return !(
    c?.via === 'proveedor' &&
    c.proveedorId === proveedor.value.id &&
    estado.value?.motivo !== 'nubeSinAceptar'
  );
});
const puedeGuardar = computed(
  () =>
    !ocupado('guardar') &&
    (via.value !== 'proveedor' ||
      (proveedor.value !== null &&
        (modelo.value.trim() !== '' || sugerido.value !== '') &&
        (!pideNube.value || aceptoNube.value))),
);
/** Lo del formulario no es lo guardado: el estado de abajo aún no lo refleja. */
const cambiado = computed(() => {
  const c = estado.value?.config;
  if (!c) return false;
  const modeloForm =
    via.value === 'proveedor' && modelo.value.trim() !== '' ? modelo.value.trim() : null;
  return (
    c.via !== via.value ||
    (c.modeloLocal ?? 'auto') !== modeloLocal.value ||
    c.idioma !== idiomaDictado.value ||
    (via.value === 'proveedor' &&
      (c.proveedorId !== proveedorId.value || (c.modelo ?? null) !== modeloForm))
  );
});
/** El cuadro azul de arriba ya cuenta qué falta (el motor, el modelo o el proveedor). */
const faltaAlgoALaVista = computed(() => {
  const e = estado.value;
  if (!e) return false;
  if (via.value === 'local') return !e.local.motor || modelosInstalados.value.length === 0;
  return via.value === 'proveedor' && !hayConAudio.value;
});
/** Por qué «Guardar» está apagado: se dice junto al botón en vez de dejarlo mudo. */
const motivoNoGuardar = computed(() => {
  if (puedeGuardar.value || ocupado('guardar') || via.value !== 'proveedor') return '';
  if (proveedor.value === null) return t.guardarSinProveedor;
  if (modelo.value.trim() === '' && sugerido.value === '') return t.guardarSinModelo;
  return pideNube.value && !aceptoNube.value ? t.guardarSinAviso : '';
});
const textoEstado = computed(() => {
  const e = estado.value;
  if (!e) return '';
  if (cambiado.value) return [t.sinGuardar, motivoNoGuardar.value].filter(Boolean).join(' ');
  if (e.disponible) return t.listo.replace('{quien}', e.quien ?? '');
  // Sin cambios y sin nada que lo explique arriba: el motivo (si el cuadro azul ya lo dice, no se repite).
  return faltaAlgoALaVista.value ? '' : tm.motivos[e.motivo ?? 'desconocido'];
});

watch(proveedorId, () => (aceptoNube.value = false));

async function guardar(): Promise<void> {
  if (!puedeGuardar.value) return;
  const r = await ejecutar('guardar', () =>
    api().dictado.guardar(
      {
        via: via.value,
        modeloLocal:
          modeloLocal.value === 'auto' ? null : (modeloLocal.value as ConfigDictado['modeloLocal']),
        proveedorId: via.value === 'proveedor' ? proveedorId.value : null,
        modelo:
          via.value === 'proveedor' && modelo.value.trim() !== '' ? modelo.value.trim() : null,
        idioma: idiomaDictado.value as ConfigDictado['idioma'],
      },
      aceptoNube.value,
    ),
  );
  if (!r) return;
  await dictado.cargar(true);
  copiarDeEstado();
  message.success(t.guardado);
}

// ---- «Agregar proveedor»: el mismo alta que IA › Nube (tipos y plantillas, la clave cifrada) ----

const dialogoProveedor = ref(false);
/** Qué sección pidió el alta: el proveedor nuevo queda elegido en ella si le sirve. */
const pidioAlta = ref<'dictado' | 'lectura'>('dictado');
let idsAntes: string[] = [];
const seccionNube = ref<InstanceType<typeof SeccionLecturaNube> | null>(null);
async function agregarProveedor(desde: 'dictado' | 'lectura'): Promise<void> {
  pidioAlta.value = desde;
  await ia.cargarProveedores();
  idsAntes = (ia.proveedores ?? []).map((p) => p.id);
  dialogoProveedor.value = true;
}
watch(dialogoProveedor, async (abierto) => {
  if (abierto) return;
  const nuevo = (ia.proveedores ?? []).find((p) => !idsAntes.includes(p.id))?.id ?? null;
  await dictado.cargar(true);
  if (
    nuevo &&
    pidioAlta.value === 'dictado' &&
    dictado.estado?.proveedores.some((p) => p.id === nuevo)
  ) {
    proveedorId.value = nuevo;
    modelo.value = '';
  }
  await seccionNube.value?.recargar(pidioAlta.value === 'lectura' ? nuevo : null);
});

function abrirVozATexto(): void {
  solicitudes.herramienta = 'vozATexto';
  void router.push({ name: 'herramientas' });
}

// ---- Lectura en voz alta ----

const voces = computed(() => vocesDelIdioma(lectura.estado.voces, idioma.value));
const tv = textos.vocesTts;
/** La lista única de voces (P4a): las de Windows sin descarga y las de los proveedores de voz. */
const todas = useVoces();
const tg = textos.p4voz.grupos;
/** Voces de Windows o de un proveedor que ya suenan: las del idioma de la app y la elegida. */
function grupoDe(proveedor: FilaVoz['proveedor']): SelectOption[] {
  const base = idioma.value.split('-')[0]!;
  return todas.filas.value
    .filter(
      (v) =>
        v.proveedor === proveedor &&
        v.falta === null &&
        (v.base === base || v.base === '*' || v.clave === dictado.vozLectura),
    )
    .map((v) => ({
      label: v.idioma === '*' ? v.nombre : `${v.nombre} (${v.idioma})`,
      value: v.clave,
    }));
}
/** Las voces naturales se descargan en Texto a voz; un proveedor se configura aquí abajo. */
const seccionProveedores = ref<HTMLElement | null>(null);
function irAProveedores(): void {
  seccionProveedores.value?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
}
/** Voces neuronales instaladas: las del idioma de la app primero, luego por nivel (natural antes). */
const neuronales = computed(() => {
  const base = idioma.value.split('-')[0]!;
  const orden = { natural: 0, alta: 1, media: 2, basica: 3 } as const;
  return [...lectura.estado.neuronales].sort(
    (a, b) =>
      Number(b.idioma.startsWith(`${base}_`)) - Number(a.idioma.startsWith(`${base}_`)) ||
      orden[a.nivel] - orden[b.nivel],
  );
});
/**
 * Q9: el bot de Telegram responde con voz usando esta misma voz natural; el proceso principal no ve
 * esta preferencia (vive en la ventana), así que se le pasa el id (o null si no es natural).
 */
function sincronizarVozTelegram(valor: string): void {
  try {
    void api()
      .telegram.configurar({ vozRespuesta: idVozNeuronal(valor) })
      .catch(() => undefined);
  } catch {
    // Sin Telegram en este puente (pruebas): no hay nada que sincronizar.
  }
}
const etiquetaNeuronal = (v: (typeof neuronales.value)[number]): string =>
  `${v.nombre} · ${nombreIdioma(v.idioma, idioma.value)} · ${tv.niveles[v.nivel]}` +
  (v.retirada ? ` · ${tv.retirada}` : '');
const opcionesVoz = computed(() => {
  const sistema = voces.value.map((v) => ({ label: `${v.name} (${v.lang})`, value: v.name }));
  const lista: (SelectOption | SelectGroupOption)[] = [{ label: t.vozAutomatica, value: '' }];
  const nube = dictado.lecturaNube;
  if (nube?.disponible) {
    lista.push({
      type: 'group',
      label: t.vocesNube,
      key: 'grupo-nube',
      children: [{ label: `${nube.quien ?? ''} · ${t.nube}`, value: VOZ_NUBE }],
    } as SelectGroupOption);
  }
  if (neuronales.value.length > 0) {
    lista.push({
      type: 'group',
      label: t.vocesNaturales,
      key: 'grupo-naturales',
      children: neuronales.value.map((v) => ({
        label: etiquetaNeuronal(v),
        value: `${PREFIJO_NEURONAL}${v.id}`,
      })),
    } as SelectGroupOption);
  }
  for (const p of ['windows', 'azure', 'elevenlabs'] as const) {
    const suyas = grupoDe(p);
    if (suyas.length > 0) {
      lista.push({
        type: 'group',
        label: p === 'windows' ? tg.windows : `${tg[p]} · ${t.nube}`,
        key: `grupo-${p}`,
        children: suyas,
      } as SelectGroupOption);
    }
  }
  if (sistema.length > 0) {
    lista.push({
      type: 'group',
      label: t.vocesSistema,
      key: 'grupo-sistema',
      children: sistema,
    } as SelectGroupOption);
  }
  return lista;
});
const vozElegida = computed({
  get: () => {
    const v = dictado.vozLectura ?? '';
    // Una voz neuronal que ya no está instalada, o la de un proveedor que ya no se puede usar, se
    // ve como «Automática» (al leer se usa la del sistema).
    if (esVozNube(v)) return dictado.lecturaNube?.disponible ? v : '';
    // Una voz de Windows o de un proveedor de voz que ya no puede sonar: «Automática».
    if (idVozWindows(v) !== null || vozDeProveedor(v) !== null) {
      return vozListaParaUsar(todas.filas.value, v) ? v : '';
    }
    return v.startsWith(PREFIJO_NEURONAL) &&
      !neuronales.value.some((n) => `${PREFIJO_NEURONAL}${n.id}` === v)
      ? ''
      : v;
  },
  set: (v: string) => {
    dictado.fijarVozLectura(v === '' ? null : v);
    sincronizarVozTelegram(v);
  },
});
function abrirTextoAVoz(): void {
  solicitudes.herramienta = 'textoAVoz';
  void router.push({ name: 'herramientas' });
}
const puedeLeer = computed(
  () => lectura.disponible || neuronales.value.length > 0 || todas.estado.windows.length > 0,
);
/** «Usar» en la lista: la voz queda elegida (una natural recién instalada se vuelve a cargar). */
async function usarVoz(clave: string): Promise<void> {
  if (clave.startsWith(PREFIJO_NEURONAL)) await lectura.cargarNeuronales();
  vozElegida.value = clave;
}
const probando = computed(() => lectura.estado.leyendo === 'prueba-voz');
function probar(): void {
  if (probando.value) {
    lectura.parar();
    return;
  }
  lectura.leer('prueba-voz', t.muestra, {
    idioma: idioma.value,
    voz: dictado.vozLectura,
    etiquetaCodigo: tm.bloqueCodigo,
    marcadores: tm.marcadoresLectura,
  });
}
</script>

<template>
  <section class="voz" data-testid="pestana-voz">
    <header class="cabecera">
      <h2>{{ t.titulo }}</h2>
      <p class="intro">{{ t.intro }}</p>
    </header>

    <article class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija" data-testid="voz-dictado">
      <h3><NIcon :component="MicOutline" /> {{ t.dictadoTitulo }}</h3>
      <p class="tenue">{{ t.dictadoIntro }}</p>

      <span id="voz-como-transcribe" class="etiqueta">{{ t.comoTranscribe }}</span>
      <NRadioGroup
        v-model:value="via"
        size="small"
        name="via-dictado"
        class="vias"
        aria-labelledby="voz-como-transcribe"
      >
        <NRadioButton value="local" data-tono="ok" data-testid="voz-via-local">{{
          t.viaLocal
        }}</NRadioButton>
        <NRadioButton value="proveedor" data-tono="info" data-testid="voz-via-proveedor">{{
          t.viaProveedor
        }}</NRadioButton>
        <NRadioButton value="ninguna" data-tono="neutro" data-testid="voz-via-ninguna">{{
          t.viaNinguna
        }}</NRadioButton>
      </NRadioGroup>

      <template v-if="via === 'local'">
        <p class="tenue">{{ t.localExplica }}</p>
        <NAlert
          v-if="estado && (!estado.local.motor || modelosInstalados.length === 0)"
          type="info"
          data-testid="voz-falta-local"
        >
          <p class="alerta-texto">{{ !estado.local.motor ? t.faltaMotor : t.faltaModelo }}</p>
          <NButton ghost type="primary" size="small" @click="abrirVozATexto">{{
            t.abrirVozATexto
          }}</NButton>
        </NAlert>
        <label v-else class="campo">
          <span class="etiqueta">{{ t.modeloLocal }}</span>
          <Desplegable v-model:value="modeloLocal" :options="opcionesModeloLocal" size="small" />
        </label>
      </template>

      <template v-else-if="via === 'proveedor'">
        <p class="tenue">{{ t.proveedorExplica }}</p>
        <NAlert v-if="!hayConAudio" type="info" data-testid="voz-sin-proveedores">
          {{ t.sinProveedores }}
        </NAlert>
        <div v-else class="campos">
          <label class="campo">
            <span class="etiqueta">{{ t.proveedor }}</span>
            <Desplegable v-model:value="proveedorId" :options="opcionesProveedor" size="small" />
          </label>
          <label class="campo">
            <span class="etiqueta">{{ t.modelo }}</span>
            <NInput
              v-model:value="modelo"
              size="small"
              :placeholder="sugerido || t.modeloEjemplo"
              :maxlength="200"
              data-testid="voz-modelo"
            />
          </label>
        </div>
        <p v-if="nombresSinAudio" class="tenue" data-testid="voz-sin-audio">
          {{ t.sinAudioNota.replace('{nombres}', nombresSinAudio) }}
        </p>
        <div class="agregar">
          <NButton
            type="primary"
            ghost
            size="small"
            data-testid="voz-agregar-proveedor"
            @click="agregarProveedor('dictado')"
          >
            <template #icon
              ><NIcon><Add /></NIcon
            ></template>
            {{ t.agregarProveedor }}
          </NButton>
          <span class="tenue">{{ t.agregarAyudaDictado }}</span>
        </div>
        <div v-if="pideNube" class="nube" role="note" data-testid="voz-aviso-nube">
          <p>{{ t.avisoNube.replace('{proveedor}', proveedor?.nombre ?? '') }}</p>
          <NCheckbox v-model:checked="aceptoNube" data-testid="voz-acepto-nube">
            {{ t.aceptoNube }}
          </NCheckbox>
        </div>
        <p class="tenue">{{ t.coste }}</p>
      </template>

      <label v-if="via !== 'ninguna'" class="campo corto">
        <span class="etiqueta">{{ t.idioma }}</span>
        <Desplegable v-model:value="idiomaDictado" :options="opcionesIdioma" size="small" />
      </label>

      <div class="pie">
        <p
          v-if="textoEstado"
          class="estado"
          :class="{ ok: estado?.disponible && !cambiado, pendiente: cambiado }"
          role="status"
          data-testid="voz-estado"
        >
          {{ textoEstado }}
        </p>
        <NButton
          type="primary"
          size="small"
          :disabled="!puedeGuardar"
          :loading="ocupado('guardar')"
          data-testid="voz-guardar"
          @click="guardar"
        >
          {{ t.guardar }}
        </NButton>
      </div>
    </article>

    <article class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija" data-testid="voz-lectura">
      <h3><NIcon :component="VolumeHighOutline" /> {{ t.lecturaTitulo }}</h3>
      <p class="tenue">{{ t.lecturaIntroNatural }}</p>
      <template v-if="puedeLeer">
        <label class="interruptor">
          <NSwitch
            :value="dictado.lecturaAuto"
            data-testid="voz-lectura-auto"
            @update:value="dictado.fijarLecturaAuto"
          />
          <span>{{ t.lecturaAuto }}</span>
        </label>
        <div class="campos">
          <label class="campo">
            <span class="etiqueta">{{ t.voz }}</span>
            <Desplegable
              v-model:value="vozElegida"
              :options="opcionesVoz"
              size="small"
              data-testid="voz-selector"
            />
          </label>
          <div class="campo boton-prueba">
            <NButton type="info" size="small" ghost data-testid="voz-probar" @click="probar">
              {{ probando ? tm.parar : t.probar }}
            </NButton>
          </div>
        </div>
        <div class="naturales" data-testid="voz-naturales-ayuda">
          <p class="tenue">{{ t.naturalesAyuda }}</p>
          <div>
            <NButton
              type="success"
              size="small"
              ghost
              data-testid="voz-descargar-naturales"
              @click="abrirTextoAVoz"
            >
              <template #icon
                ><NIcon><CloudDownloadOutline /></NIcon
              ></template>
              {{ t.descargarNaturales }}
            </NButton>
          </div>
        </div>
        <p
          v-if="voces.length === 0 && neuronales.length === 0"
          class="tenue"
          data-testid="voz-sin-voces"
        >
          {{ t.sinVoces }}
        </p>
      </template>
      <p v-else class="tenue">{{ t.sinSintesis }}</p>
      <ListaVoces
        con-usar
        :elegida="vozElegida"
        @usar="usarVoz"
        @descargar="abrirTextoAVoz"
        @configurar="irAProveedores"
      />
      <div ref="seccionProveedores">
        <SeccionProveedoresVoz />
      </div>
      <SeccionLecturaNube ref="seccionNube" @agregar="agregarProveedor('lectura')" />
    </article>
    <DialogoProveedorIa v-model:show="dialogoProveedor" :proveedor="null" />
  </section>
</template>

<style scoped>
.voz {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
.cabecera h2 {
  margin: 0 0 var(--wc-esp-1);
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.intro,
.tenue {
  margin: 0;
  font-size: var(--wc-texto-sm);
  opacity: 0.8;
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.tarjeta h3 {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.vias {
  align-self: flex-start;
}
.campos {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.campo.corto {
  max-width: 320px;
}
.naturales {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.boton-prueba {
  justify-content: flex-end;
  align-items: flex-start;
}
.etiqueta {
  font-size: var(--wc-texto-xs);
  font-weight: 500;
}
.agregar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.alerta-texto {
  margin: 0 0 var(--wc-esp-2);
}
.nube {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: rgba(240, 160, 32, 0.14);
  border: 1px solid rgba(240, 160, 32, 0.5);
  font-size: var(--wc-texto-sm);
}
.nube p {
  margin: 0;
}
/* La casilla sin marcar se ve también sobre el fondo ámbar del tema oscuro. */
.nube :deep(.n-checkbox:not(.n-checkbox--checked) .n-checkbox-box__border) {
  border-color: rgba(240, 160, 32, 0.9);
}
.pie {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde);
}
/* «Guardar» queda a la derecha aunque no haya texto de estado a su izquierda. */
.pie :deep(.n-button) {
  margin-left: auto;
}
.estado {
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--texto-aviso);
}
.estado.ok {
  color: var(--texto-ok);
}
.estado.pendiente {
  color: inherit;
  opacity: 0.8;
}
.interruptor {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
@media (max-width: 720px) {
  .campos {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

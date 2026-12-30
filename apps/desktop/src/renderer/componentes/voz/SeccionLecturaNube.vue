<script setup lang="ts">
import { Add, CloseOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NCheckbox, NIcon, NInput, useMessage } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { useDictado } from '../../stores/dictado';
import { esVozNube, VOZ_NUBE } from '../../utilidades/colaLecturaNeuronal';
import Desplegable from '../Desplegable.vue';

/**
 * IA › Voz › Lectura en voz alta: la voz de un proveedor (opcional). Por omisión se lee en este
 * equipo; aquí se elige un proveedor con `/audio/speech` (OpenAI o un compatible), su modelo y su
 * voz. Si el texto sale del equipo, hace falta aceptar el aviso (el núcleo exige `confirmado`).
 * La clave nunca pasa por aquí: la pone el proceso principal.
 */
const emit = defineEmits<{ agregar: [] }>();
const t = textos.multimedia.ajustes;
const dictado = useDictado();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const proveedorId = ref<string | null>(null);
const modelo = ref('');
const voz = ref('');
const aceptoNube = ref(false);

const estado = computed(() => dictado.lecturaNube);

function copiarDeEstado(): void {
  const e = estado.value;
  if (!e) return;
  proveedorId.value = e.config.proveedorId ?? e.proveedores[0]?.id ?? null;
  modelo.value = e.config.modelo ?? '';
  voz.value = e.config.voz ?? '';
  aceptoNube.value = false;
}

onMounted(async () => {
  await dictado.cargarLecturaNube();
  copiarDeEstado();
});

/** Tras «Agregar proveedor»: si el nuevo da voces, queda elegido aquí. */
async function recargar(nuevo: string | null): Promise<void> {
  const previa = proveedorId.value;
  await dictado.cargarLecturaNube();
  copiarDeEstado();
  if (nuevo && estado.value?.proveedores.some((p) => p.id === nuevo)) {
    proveedorId.value = nuevo;
    modelo.value = '';
    voz.value = '';
  } else if (previa && estado.value?.proveedores.some((p) => p.id === previa)) {
    proveedorId.value = previa;
  }
}
defineExpose({ recargar });

const proveedor = computed(
  () => estado.value?.proveedores.find((p) => p.id === proveedorId.value) ?? null,
);
const opcionesProveedor = computed(() => [
  ...(estado.value?.proveedores ?? []).map((p) => ({
    label: p.sale ? `${p.nombre} · ${t.nube}` : `${p.nombre} · ${t.enEsteEquipo}`,
    value: p.id,
  })),
  // Los que no ofrecen voces se ven, pero no se pueden elegir.
  ...(estado.value?.sinVoz ?? []).map((p) => ({
    label: `${p.nombre} · ${t.sinVozEtiqueta}`,
    value: `sin-voz:${p.id}`,
    disabled: true,
  })),
]);
const nombresSinVoz = computed(() => (estado.value?.sinVoz ?? []).map((p) => p.nombre).join(', '));
const modeloSugerido = computed(() => proveedor.value?.modeloSugerido ?? '');
const vozSugerida = computed(() => proveedor.value?.vozSugerida ?? '');
/** OpenAI y Gemini publican su lista de voces: se elige de ella. Un compatible la escribe a mano. */
const opcionesVoz = computed(
  () => proveedor.value?.voces?.map((v) => ({ label: v, value: v })) ?? null,
);
const vozElegida = computed({
  get: () => voz.value || vozSugerida.value,
  set: (v: string) => (voz.value = v === vozSugerida.value ? '' : v),
});

const configurada = computed(() => estado.value?.config.proveedorId != null);
/** El aviso hace falta si el texto sale y ese proveedor aún no se aceptó. */
const pideNube = computed(() => {
  if (!proveedor.value?.sale) return false;
  const e = estado.value;
  return !(e?.config.proveedorId === proveedor.value.id && e.motivo !== 'nubeSinAceptar');
});
const puedeGuardar = computed(
  () =>
    !ocupado('guardar-nube') &&
    proveedor.value !== null &&
    (modelo.value.trim() !== '' || modeloSugerido.value !== '') &&
    (voz.value.trim() !== '' || vozSugerida.value !== '') &&
    (!pideNube.value || aceptoNube.value),
);
const cambiado = computed(() => {
  const c = estado.value?.config;
  if (!c) return false;
  return (
    c.proveedorId !== proveedorId.value ||
    (c.modelo ?? '') !== modelo.value.trim() ||
    (c.voz ?? '') !== voz.value.trim()
  );
});
const textoEstado = computed(() => {
  const e = estado.value;
  if (!e) return '';
  if (configurada.value && cambiado.value) return t.sinGuardar;
  if (e.disponible) return t.listoLectura.replace('{quien}', e.quien ?? '');
  return t.motivosLectura[e.motivo ?? 'sinConfigurar'];
});

watch(proveedorId, () => (aceptoNube.value = false));

async function guardar(): Promise<void> {
  if (!puedeGuardar.value) return;
  const r = await ejecutar('guardar-nube', () =>
    api().lecturaNube.guardar(
      {
        proveedorId: proveedorId.value,
        modelo: modelo.value.trim() || null,
        voz: voz.value.trim() || null,
      },
      aceptoNube.value,
    ),
  );
  if (!r) return;
  await dictado.cargarLecturaNube();
  copiarDeEstado();
  // Recién elegida con su aviso: las respuestas se leen con ella (se puede volver a otra arriba).
  if (dictado.lecturaNube?.disponible) dictado.fijarVozLectura(VOZ_NUBE);
  message.success(t.vozNubeGuardada);
}

async function quitar(): Promise<void> {
  const r = await ejecutar('quitar-nube', () =>
    api().lecturaNube.guardar({ proveedorId: null, modelo: null, voz: null }),
  );
  if (!r) return;
  if (esVozNube(dictado.vozLectura)) dictado.fijarVozLectura(null);
  await dictado.cargarLecturaNube();
  copiarDeEstado();
  message.success(t.vozNubeQuitada);
}
</script>

<template>
  <section class="lectura-nube" data-testid="voz-lectura-nube">
    <h4>{{ t.nubeLecturaTitulo }}</h4>
    <p class="tenue">{{ textos.r19.ia.lecturaIntro }}</p>

    <NAlert
      v-if="estado && estado.proveedores.length === 0"
      type="info"
      data-testid="voz-lectura-sin-proveedores"
    >
      {{ textos.r19.ia.lecturaSinProveedor }}
    </NAlert>
    <template v-else-if="estado">
      <div class="campos tres">
        <label class="campo">
          <span class="etiqueta">{{ t.proveedor }}</span>
          <Desplegable
            v-model:value="proveedorId"
            :options="opcionesProveedor"
            size="small"
            data-testid="voz-lectura-proveedor"
          />
        </label>
        <label class="campo">
          <span class="etiqueta">{{ t.modeloVoz }}</span>
          <NInput
            v-model:value="modelo"
            size="small"
            :placeholder="modeloSugerido || t.modeloVozEjemplo"
            :maxlength="200"
            data-testid="voz-lectura-modelo"
          />
        </label>
        <label class="campo">
          <span class="etiqueta">{{ t.vozNube }}</span>
          <Desplegable
            v-if="opcionesVoz"
            v-model:value="vozElegida"
            :options="opcionesVoz"
            size="small"
            data-testid="voz-lectura-voz"
          />
          <NInput
            v-else
            v-model:value="voz"
            size="small"
            :placeholder="vozSugerida || t.vozNubeEjemplo"
            :maxlength="64"
            data-testid="voz-lectura-voz"
          />
        </label>
      </div>
      <p v-if="nombresSinVoz" class="tenue" data-testid="voz-lectura-sin-voz">
        {{ t.sinVozNota.replace('{nombres}', nombresSinVoz) }}
      </p>
      <div v-if="pideNube" class="nube" role="note" data-testid="voz-lectura-aviso-nube">
        <p>{{ t.avisoNubeLectura.replace('{proveedor}', proveedor?.nombre ?? '') }}</p>
        <NCheckbox v-model:checked="aceptoNube" data-testid="voz-lectura-acepto-nube">
          {{ t.aceptoNubeLectura }}
        </NCheckbox>
      </div>
      <p class="tenue">
        {{ proveedor?.tipo === 'gemini' ? textos.r19.ia.geminiGratis : t.costeLectura }}
      </p>
    </template>

    <div class="agregar">
      <NButton
        type="primary"
        ghost
        size="small"
        data-testid="voz-lectura-agregar"
        @click="emit('agregar')"
      >
        <template #icon
          ><NIcon><Add /></NIcon
        ></template>
        {{ t.agregarProveedor }}
      </NButton>
      <span class="tenue">{{ textos.r19.ia.lecturaAgregar }}</span>
    </div>

    <div class="pie">
      <p
        class="estado"
        :class="{ ok: estado?.disponible && !cambiado, pendiente: !configurada || cambiado }"
        role="status"
        data-testid="voz-lectura-estado"
      >
        {{ textoEstado }}
      </p>
      <div class="botones">
        <NButton
          v-if="configurada"
          type="error"
          ghost
          size="small"
          :loading="ocupado('quitar-nube')"
          data-testid="voz-lectura-quitar"
          @click="quitar"
        >
          <template #icon
            ><NIcon><CloseOutline /></NIcon
          ></template>
          {{ t.quitarVozNube }}
        </NButton>
        <NButton
          v-if="estado && estado.proveedores.length > 0"
          type="primary"
          size="small"
          :disabled="!puedeGuardar"
          :loading="ocupado('guardar-nube')"
          data-testid="voz-lectura-guardar"
          @click="guardar"
        >
          {{ t.guardarVozNube }}
        </NButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lectura-nube {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde);
}
h4 {
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.tenue {
  margin: 0;
  font-size: var(--wc-texto-sm);
  opacity: 0.8;
}
.campos {
  display: grid;
  gap: var(--wc-esp-3);
}
.campos.tres {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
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
}
.botones {
  display: flex;
  gap: var(--wc-esp-2);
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
@media (max-width: 720px) {
  .campos.tres {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

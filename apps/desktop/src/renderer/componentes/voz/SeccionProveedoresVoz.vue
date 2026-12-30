<script setup lang="ts">
import type { EstadoProveedorVoz } from '@pel/core';
import { NButton, NCheckbox, NInput, NPopconfirm, useMessage, NIcon } from 'naive-ui';
import { CloseOutline } from '@vicons/ionicons5';
import { computed, onMounted, reactive, watch } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useVoces } from '../../composables/useVoces';
import { textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';

/**
 * IA › Voz › Proveedores de voz (P4a): Azure AI Speech (región y clave del recurso del usuario) y
 * ElevenLabs (clave), por su API oficial. Son opcionales: sin ninguno, todo se lee con voces de este
 * equipo. La clave se guarda cifrada en el proceso principal y no vuelve a la ventana; antes de
 * guardar hay que aceptar que el texto que se lee sale del equipo. «Guardar» nunca queda gris: si
 * falta algo, lo dice.
 */
const emit = defineEmits<{ cambiado: [] }>();
const t = textos.p4voz.proveedores;
const voces = useVoces();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

type Id = EstadoProveedorVoz['id'];
const REGION = /^[a-z][a-z0-9]{2,29}$/;
const formulario = reactive<
  Record<Id, { region: string; clave: string; acepto: boolean; falta: string }>
>({
  azure: { region: '', clave: '', acepto: false, falta: '' },
  elevenlabs: { region: '', clave: '', acepto: false, falta: '' },
});

const proveedores = computed(() => voces.estado.proveedores);
const ayuda = (id: Id): string => (id === 'azure' ? t.azureAyuda : t.elevenAyuda);
const regionDe = (id: Id): string => formulario[id].region.trim().toLowerCase();

/** A dónde saldría el texto con lo que hay escrito (el host oficial, o el nombre si aún no se sabe). */
function destino(p: EstadoProveedorVoz): string {
  if (p.id === 'azure') {
    const r = regionDe('azure');
    return REGION.test(r) ? `${r}.tts.speech.microsoft.com` : p.nombre;
  }
  return p.host ?? p.nombre;
}
/** El aviso hay que aceptarlo si no lo está o si la región (el destino) cambia. */
const pideAviso = (p: EstadoProveedorVoz): boolean =>
  !p.aceptado || (p.id === 'azure' && regionDe('azure') !== (p.region ?? ''));
const textoEstado = (p: EstadoProveedorVoz): string =>
  p.listo
    ? t.estado.listo
    : !p.conClave && !p.aceptado && !p.region
      ? t.estado.sinConfigurar
      : t.estado[p.motivo ?? 'sinConfigurar'];

function copiar(): void {
  for (const p of proveedores.value) {
    const f = formulario[p.id];
    f.region = p.region ?? '';
    f.clave = '';
    f.acepto = false;
    f.falta = '';
  }
}

async function recargar(): Promise<void> {
  await voces.cargarNube(true);
  copiar();
  emit('cambiado');
}

async function guardar(p: EstadoProveedorVoz): Promise<void> {
  const f = formulario[p.id];
  const clave = f.clave.trim();
  f.falta =
    p.id === 'azure' && regionDe('azure') === ''
      ? t.motivo.region
      : p.id === 'azure' && !REGION.test(regionDe('azure'))
        ? t.motivo.regionForma
        : !p.conClave && clave === ''
          ? t.motivo.clave
          : pideAviso(p) && !f.acepto
            ? t.motivo.aviso
            : '';
  if (f.falta !== '') return;
  const ok = await ejecutar(`guardar-${p.id}`, async () => {
    if (clave !== '') await api().vocesNube.guardarClave(p.id, clave);
    await api().vocesNube.guardar(
      p.id,
      p.id === 'azure' ? { region: regionDe('azure') } : {},
      f.acepto,
    );
    return true;
  });
  // La clave escrita no se queda en la ventana, haya ido bien o no.
  f.clave = '';
  if (ok) message.success(rellenar(t.guardado, { proveedor: p.nombre }));
  await recargar();
}

async function quitar(p: EstadoProveedorVoz): Promise<void> {
  const ok = await ejecutar(`quitar-${p.id}`, async () => {
    await api().vocesNube.guardar(p.id, null);
    return true;
  });
  if (ok) message.success(rellenar(t.quitado, { proveedor: p.nombre }));
  await recargar();
}

// El estado lo carga la lista de voces (misma pantalla) o, si no la hay, esta sección.
onMounted(() => {
  copiar();
  if (!voces.estado.cargado && !voces.estado.cargando) void voces.cargar();
});
// Al llegar el estado se rellena la región guardada, sin pisar lo que se esté escribiendo.
watch(proveedores, () => {
  const tocado = (['azure', 'elevenlabs'] as const).some(
    (id) => formulario[id].clave !== '' || formulario[id].acepto,
  );
  if (!tocado) copiar();
});
</script>

<template>
  <section v-if="proveedores.length" class="proveedores-voz" data-testid="proveedores-voz">
    <header class="cabeza">
      <h4 class="titulo">{{ t.titulo }}</h4>
      <p class="tenue">{{ t.intro }}</p>
    </header>
    <article
      v-for="p in proveedores"
      :key="p.id"
      class="proveedor"
      :data-proveedor="p.id"
      data-testid="proveedor-voz"
    >
      <div class="encabezado">
        <span class="nombre">{{ p.nombre }}</span>
        <span class="estado" :class="{ ok: p.listo }" data-testid="proveedor-voz-estado">{{
          textoEstado(p)
        }}</span>
      </div>
      <p class="tenue">{{ ayuda(p.id) }}</p>
      <div class="campos">
        <label v-if="p.id === 'azure'" class="campo">
          <span class="etiqueta">{{ t.region }}</span>
          <NInput
            v-model:value="formulario.azure.region"
            size="small"
            placeholder="eastus"
            :maxlength="30"
            data-testid="proveedor-voz-region"
          />
        </label>
        <label class="campo">
          <span class="etiqueta">{{ t.clave }}</span>
          <NInput
            v-model:value="formulario[p.id].clave"
            type="password"
            size="small"
            show-password-on="click"
            :placeholder="p.conClave ? t.claveGuardada : t.claveNueva"
            :maxlength="400"
            :input-props="{ autocomplete: 'off', spellcheck: false }"
            data-testid="proveedor-voz-clave"
          />
        </label>
      </div>
      <div
        v-if="pideAviso(p)"
        class="wc-callout wc-callout--aviso aviso"
        role="note"
        data-testid="proveedor-voz-aviso"
      >
        <p class="texto-aviso">
          {{ rellenar(t.aviso, { proveedor: p.nombre, destino: destino(p) }) }}
        </p>
        <NCheckbox v-model:checked="formulario[p.id].acepto" data-testid="proveedor-voz-acepto">
          {{ t.acepto }}
        </NCheckbox>
      </div>
      <div class="pie">
        <p
          v-if="formulario[p.id].falta"
          class="falta"
          role="status"
          data-testid="proveedor-voz-falta"
        >
          {{ formulario[p.id].falta }}
        </p>
        <div class="botones">
          <NPopconfirm
            v-if="p.conClave || p.aceptado"
            :positive-text="t.quitar"
            :negative-text="textos.acciones.cancelar"
            @positive-click="quitar(p)"
          >
            <template #trigger>
              <NButton
                size="small"
                type="error"
                ghost
                :loading="ocupado(`quitar-${p.id}`)"
                data-testid="proveedor-voz-quitar"
              >
                <template #icon
                  ><NIcon><CloseOutline /></NIcon
                ></template>
                {{ t.quitar }}
              </NButton>
            </template>
            {{ rellenar(t.confirmarQuitar, { proveedor: p.nombre }) }}
          </NPopconfirm>
          <NButton
            size="small"
            type="success"
            ghost
            :loading="ocupado(`guardar-${p.id}`)"
            data-testid="proveedor-voz-guardar"
            @click="guardar(p)"
          >
            {{ t.guardar }}
          </NButton>
        </div>
      </div>
    </article>
  </section>
</template>

<style scoped>
.proveedores-voz {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabeza {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.tenue {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.8;
}
.proveedor {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-sm);
}
.encabezado {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.nombre {
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.estado {
  font-size: var(--wc-texto-xs);
  color: var(--texto-aviso);
}
.estado.ok {
  color: var(--texto-ok);
}
.campos {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  gap: var(--wc-esp-3);
}
.proveedor[data-proveedor='elevenlabs'] .campos {
  grid-template-columns: minmax(0, 1fr);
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
.aviso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
}
.texto-aviso {
  margin: 0;
}
.pie {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--wc-esp-3);
}
.falta {
  margin: 0;
  margin-right: auto;
  font-size: var(--wc-texto-xs);
  color: var(--texto-aviso);
}
.botones {
  display: flex;
  gap: var(--wc-esp-2);
}
@media (max-width: 720px) {
  .campos {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

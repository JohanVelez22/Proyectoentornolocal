<script setup lang="ts">
import { Add, ChevronDown, GitNetwork } from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NModal, NSwitch, NTag, useMessage } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import type { PreviaSubdominios, ResultadoAplicar, Sitio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';

/**
 * Subdominios `*.proyecto.test` del sitio (G3c): el comodín hace que Nginx y el certificado de
 * la CA local acepten cualquier subdominio; como hosts no admite comodines, los nombres concretos
 * de la lista se escriben en hosts, siempre tras mostrar las líneas exactas y confirmarlo.
 */
const props = defineProps<{ sitio: Sitio }>();
const emit = defineEmits<{ aplicado: [resultado: ResultadoAplicar] }>();

const t = textos.subdominiosSitio;
const ETIQUETA = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const MAX = 50;
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const abierto = ref(false);
const idPanel = computed(() => `subdominios-${props.sitio.id}`);
const comodin = ref(false);
const lista = ref<string[]>([]);
const nuevo = ref('');
const errorEtiqueta = ref<string | null>(null);

function desdeSitio(): void {
  comodin.value = props.sitio.subdominios?.comodin ?? false;
  lista.value = [...(props.sitio.subdominios?.lista ?? [])];
  nuevo.value = '';
  errorEtiqueta.value = null;
}
desdeSitio();
// Solo cuando cambia lo guardado (no cada vez que llega otro objeto del sitio con lo mismo).
watch(() => JSON.stringify(props.sitio.subdominios ?? null), desdeSitio);

const guardado = computed(() => ({
  comodin: props.sitio.subdominios?.comodin ?? false,
  lista: props.sitio.subdominios?.lista ?? [],
}));
const cambiado = computed(
  () =>
    JSON.stringify({ comodin: comodin.value, lista: lista.value }) !==
    JSON.stringify(guardado.value),
);
const resumen = computed(() =>
  guardado.value.comodin
    ? `*.${props.sitio.dominio} · ${t.enHosts(guardado.value.lista.length)}`
    : t.desactivados,
);

function agregar(): void {
  const sufijo = `.${props.sitio.dominio}`;
  let l = nuevo.value.trim().toLowerCase();
  if (l.endsWith(sufijo)) l = l.slice(0, -sufijo.length);
  if (l === '') return;
  if (!ETIQUETA.test(l)) {
    errorEtiqueta.value = t.etiquetaInvalida(l);
    return;
  }
  if (lista.value.includes(l)) {
    errorEtiqueta.value = t.repetido(`${l}${sufijo}`);
    return;
  }
  if (lista.value.length >= MAX) {
    errorEtiqueta.value = t.maximo(MAX);
    return;
  }
  lista.value.push(l);
  nuevo.value = '';
  errorEtiqueta.value = null;
}

function quitar(l: string): void {
  lista.value = lista.value.filter((x) => x !== l);
}

// ---- Guardar: vista previa de hosts y confirmación antes de escribirlo ----
const previa = ref<PreviaSubdominios | null>(null);
/** Lo que se pidió en la vista previa: se envía eso mismo (no lo que haya ahora en el campo). */
const datosPrevia = ref<{ comodin: boolean; lista: string[] } | null>(null);
const verConfirmar = ref(false);

async function enviar(confirmado: boolean): Promise<void> {
  const p = previa.value;
  const datos = datosPrevia.value;
  if (!p || !datos) return;
  const r = await ejecutar('guardar', () =>
    api().sitios.subdominios(
      props.sitio.id,
      { ...datos, lista: [...datos.lista] },
      confirmado,
      p.huella,
    ),
  );
  if (!r) return;
  verConfirmar.value = false;
  message.success(t.guardados);
  emit('aplicado', r.aplicar);
}

async function guardar(): Promise<void> {
  if (ocupado('guardar') || ocupado('previa')) return;
  const datos = { comodin: comodin.value, lista: [...lista.value] };
  const p = await ejecutar('previa', () => api().sitios.subdominiosPrevia(props.sitio.id, datos));
  if (!p) return;
  previa.value = p;
  datosPrevia.value = datos;
  // Solo cambia Nginx (y el certificado): no hace falta permiso de administrador.
  if (!p.tocaHosts) await enviar(false);
  else verConfirmar.value = true;
}
</script>

<template>
  <div class="subdominios">
    <div class="cabeza">
      <span class="etiqueta">{{ t.etiqueta }}</span>
      <div class="detalle">
        <span class="tenue">{{ resumen }}</span>
        <NButton
          text
          size="tiny"
          type="primary"
          class="desplegar"
          :aria-expanded="abierto"
          :aria-controls="idPanel"
          @click="abierto = !abierto"
        >
          {{ abierto ? t.ocultar : t.mostrar }}
          <NIcon class="chevron" :class="{ girado: abierto }" aria-hidden="true"
            ><ChevronDown
          /></NIcon>
        </NButton>
      </div>
    </div>

    <div v-if="abierto" :id="idPanel" class="panel">
      <label class="fila-interruptor">
        <NSwitch v-model:value="comodin" size="small" :aria-label="t.interruptor(sitio.dominio)" />
        <span>{{ t.interruptor(sitio.dominio) }}</span>
      </label>
      <small class="tenue">{{ t.ayuda(sitio.dominio) }}</small>

      <section class="bloque" :aria-label="t.lista">
        <h4>{{ t.lista }}</h4>
        <small class="tenue">{{ comodin ? t.hostsAyuda : t.sinComodin }}</small>
        <div class="agregar">
          <NInput
            v-model:value="nuevo"
            size="small"
            class="campo"
            :placeholder="t.placeholder"
            :disabled="!comodin"
            :maxlength="63 + sitio.dominio.length + 1"
            :aria-label="t.nuevo"
            :status="errorEtiqueta ? 'error' : undefined"
            @keydown.enter.prevent="agregar"
          >
            <template #suffix
              ><span class="sufijo">.{{ sitio.dominio }}</span></template
            >
          </NInput>
          <NButton
            size="small"
            type="success"
            ghost
            :disabled="!comodin || nuevo.trim() === ''"
            @click="agregar"
          >
            <template #icon
              ><NIcon><Add /></NIcon
            ></template>
            {{ t.agregar }}
          </NButton>
        </div>
        <p v-if="errorEtiqueta" class="error" role="alert">{{ errorEtiqueta }}</p>
        <ul v-if="lista.length" class="lista" :aria-label="t.lista">
          <li v-for="l in lista" :key="l">
            <NTag
              size="small"
              :bordered="false"
              :closable="comodin"
              :disabled="!comodin"
              :aria-label="`${l}.${sitio.dominio}`"
              @close="quitar(l)"
            >
              {{ l }}.{{ sitio.dominio }}
            </NTag>
          </li>
        </ul>
        <p v-else class="tenue vacia">{{ t.vacia }}</p>
      </section>

      <div class="acciones">
        <NButton
          size="small"
          type="primary"
          :loading="ocupado('guardar') || ocupado('previa')"
          :disabled="!cambiado"
          data-testid="subdominios-guardar"
          @click="guardar"
        >
          <template #icon
            ><NIcon><GitNetwork /></NIcon
          ></template>
          {{ t.guardar }}
        </NButton>
      </div>
    </div>

    <NModal
      v-model:show="verConfirmar"
      preset="card"
      :style="{ width: '640px', maxWidth: 'calc(100vw - 32px)' }"
      :title="t.confirmarTitulo"
      :bordered="false"
    >
      <div v-if="previa" class="previa">
        <p>{{ t.confirmarTexto }}</p>
        <template v-if="previa.hostsAgregar.length">
          <h4>{{ t.seAgregan }}</h4>
          <pre data-testid="subdominios-agregar">{{ previa.hostsAgregar.join('\n') }}</pre>
        </template>
        <template v-if="previa.hostsQuitar.length">
          <h4>{{ t.seQuitan }}</h4>
          <pre data-testid="subdominios-quitar">{{ previa.hostsQuitar.join('\n') }}</pre>
        </template>
        <h4>{{ t.nginx }}</h4>
        <pre>{{ previa.serverName }}</pre>
        <p v-if="previa.certificado.length" class="tenue">
          {{ t.certificado(previa.certificado.join(', ')) }}
        </p>
      </div>
      <template #footer>
        <div class="pie">
          <NButton ghost @click="verConfirmar = false">{{ textos.acciones.cancelar }}</NButton>
          <NButton
            type="primary"
            :loading="ocupado('guardar')"
            data-testid="subdominios-confirmar"
            @click="enviar(true)"
          >
            {{ t.confirmar }}
          </NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.subdominios {
  font-size: var(--wc-texto-sm);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-height: calc(var(--wc-esp-6) + var(--wc-esp-1));
}
.etiqueta {
  font-weight: 500;
  color: var(--wc-texto-secundario);
  flex: none;
}
.detalle {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-3);
  min-width: 0;
  flex: 1;
}
.tenue {
  color: var(--wc-texto-secundario);
}
.desplegar {
  font-size: var(--wc-texto-xs);
}
.chevron {
  margin-left: var(--wc-esp-1);
  transition: transform 0.15s ease;
}
.chevron.girado {
  transform: rotate(180deg);
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  margin: var(--wc-esp-2) 0 var(--wc-esp-1);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  /* El mismo fondo que los paneles de PHP y Nginx de la tarjeta. */
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.fila-interruptor {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-weight: 500;
  cursor: pointer;
}
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.bloque h4,
.previa h4 {
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.agregar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.campo {
  max-width: calc(var(--wc-esp-8) * 10);
}
.sufijo {
  color: var(--wc-texto-secundario);
  font-family: var(--fuente-mono);
}
.campo :deep(input) {
  font-family: var(--fuente-mono);
}
.error {
  margin: 0;
  color: var(--texto-error);
  font-size: var(--wc-texto-xs);
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.lista :deep(.n-tag) {
  font-family: var(--fuente-mono);
}
.vacia {
  margin: 0;
}
.acciones {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.previa {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.previa p {
  margin: 0;
}
.previa pre {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>

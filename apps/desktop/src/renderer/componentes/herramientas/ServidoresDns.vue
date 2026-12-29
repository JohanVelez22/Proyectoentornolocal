<script setup lang="ts">
/**
 * Servidores DNS (Bloque G): cambia el servidor DNS del equipo por interfaz de red física a uno de
 * unos pocos proveedores conocidos (Cloudflare, Google, Quad9) o de vuelta a «automático (DHCP)».
 * LISTA CERRADA: aquí solo se elige un proveedor y unas interfaces; nunca se escribe una IP. El
 * cambio lo confirma un diálogo NATIVO del proceso principal (fail-closed) y eleva (un UAC). Antes
 * de tocar nada se guarda el estado previo: «Deshacer» lo restaura. En el entorno aislado es de solo
 * lectura (lista igual, no cambia nada).
 */
import {
  ArrowUndoOutline,
  GlobeOutline,
  HelpCircleOutline,
  LockClosedOutline,
  ReloadOutline,
  ServerOutline,
} from '@vicons/ionicons5';
import {
  NButton,
  NCheckbox,
  NEmpty,
  NIcon,
  NModal,
  NRadio,
  NRadioGroup,
  NSpace,
  NSpin,
  useMessage,
} from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import IlustracionVacia from '../IlustracionVacia.vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { solicitudes } from '../../composables/solicitudes';
import { textos } from '../../i18n';
import type { ListadoDns, ResultadoDnsSistema } from '@pel/core';

const t = textos.r29.servidoresDns;
const acc = textos.acciones;
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const listado = ref<ListadoDns | null>(null);
const cargada = ref(false);
const guiaAbierta = ref(false);
const proveedorSel = ref<string>('');
const marcadas = ref<Set<string>>(new Set());
const hayDeshacer = ref(false);

const vacia = computed(() => cargada.value && (listado.value?.interfaces.length ?? 0) === 0);
const hayMarcadas = computed(() => marcadas.value.size > 0);

/** Nombre visible de un proveedor por su id (los pone el núcleo; aquí solo se muestran). */
function nombreProveedor(id: string | null): string {
  if (id === null) return t.personalizado;
  return listado.value?.proveedores.find((p) => p.id === id)?.nombre ?? id;
}

async function cargar(): Promise<void> {
  await ejecutar('dns-listar', async () => {
    listado.value = await api().dnsSistema.listar();
    hayDeshacer.value = await api().dnsSistema.hayEstado();
    marcadas.value = new Set();
    cargada.value = true;
  });
}

onMounted(() => void cargar());

function alternar(id: string, valor: boolean): void {
  const s = new Set(marcadas.value);
  if (valor) s.add(id);
  else s.delete(id);
  marcadas.value = s;
}

/** Resultado de aplicar o deshacer: éxito, cancelación nativa/UAC (silenciosa) o entorno aislado. */
function avisar(r: ResultadoDnsSistema, exito: string): boolean {
  if (r.aislado) {
    message.warning(t.aislado);
    return false;
  }
  // «denegado» = se canceló el diálogo nativo; «cancelado» = se cerró el aviso del UAC: sin cambios.
  if (r.denegado || r.motivo === 'cancelado') return false;
  if (r.motivo) {
    message.error(t.fallo);
    return false;
  }
  message.success(exito);
  return true;
}

function aplicar(): void {
  if (proveedorSel.value === '') return void message.warning(t.sinProveedor);
  if (!hayMarcadas.value) return void message.warning(t.ningunaSel);
  const proveedor = proveedorSel.value;
  const ids = [...marcadas.value];
  void ejecutar('dns-aplicar', async () => {
    // El «sí» real lo pide el proceso principal en un diálogo nativo; aquí solo se manda la orden.
    const r = await api().dnsSistema.aplicar(proveedor, ids, true);
    avisar(r, t.hechoOk);
    await cargar();
  });
}

function deshacer(): void {
  void ejecutar('dns-deshacer', async () => {
    const r = await api().dnsSistema.deshacer();
    avisar(r, t.deshechoOk);
    await cargar();
  });
}

/** Vuelve a la pestaña de consulta DNS de «Mi red» (ahí se mira el DNS de un dominio). */
function irAConsulta(): void {
  solicitudes.herramienta = 'dns';
}
</script>

<template>
  <section class="dns-sist wc-tarjeta-tema wc-tarjeta-tema--fija" data-testid="servidores-dns">
    <header class="cabecera">
      <div class="titulo">
        <NIcon :component="ServerOutline" :size="20" />
        <h3>{{ t.titulo }}</h3>
      </div>
      <NSpace :size="8" align="center">
        <NButton
          size="small"
          ghost
          class="wc-boton-herramienta"
          :aria-label="t.recargar"
          :title="t.recargar"
          :loading="ocupado('dns-listar')"
          data-testid="dns-sist-recargar"
          @click="cargar"
        >
          <template #icon><NIcon :component="ReloadOutline" /></template>
        </NButton>
        <NButton
          size="small"
          type="info"
          ghost
          data-testid="dns-sist-guia"
          @click="guiaAbierta = true"
        >
          <template #icon><NIcon :component="HelpCircleOutline" /></template>
          {{ t.guiaTitulo }}
        </NButton>
      </NSpace>
    </header>

    <p class="intro">{{ t.intro }}</p>

    <div v-if="!cargada" class="centro"><NSpin :description="t.cargando" /></div>

    <NEmpty v-else-if="vacia" :description="t.vacio" class="centro">
      <template #icon><IlustracionVacia :icono="ServerOutline" pequena /></template>
    </NEmpty>

    <template v-else>
      <!-- Proveedor: lista CERRADA; nunca una IP escrita a mano -->
      <fieldset class="grupo">
        <legend class="grupo-tit">{{ t.proveedor }}</legend>
        <NRadioGroup
          v-model:value="proveedorSel"
          :disabled="ocupado('dns-aplicar')"
          name="proveedor"
        >
          <NSpace vertical :size="6">
            <NRadio
              v-for="p in listado!.proveedores"
              :key="p.id"
              :value="p.id"
              :data-testid="`dns-prov-${p.id}`"
            >
              {{ p.nombre }}
            </NRadio>
          </NSpace>
        </NRadioGroup>
      </fieldset>

      <!-- Interfaces físicas activas -->
      <fieldset class="grupo">
        <legend class="grupo-tit">{{ t.interfaces }}</legend>
        <ul class="lista">
          <li
            v-for="i in listado!.interfaces"
            :key="i.id"
            class="entrada"
            :data-testid="`dns-if-${i.id}`"
          >
            <NCheckbox
              :checked="marcadas.has(i.id)"
              :disabled="ocupado('dns-aplicar')"
              :data-testid="`dns-cb-${i.id}`"
              @update:checked="(v: boolean) => alternar(i.id, v)"
            >
              {{ i.nombre }}
            </NCheckbox>
            <span class="actual">{{ t.actual }} {{ nombreProveedor(i.proveedor) }}</span>
          </li>
        </ul>
      </fieldset>

      <footer class="pie">
        <NButton
          v-if="hayDeshacer"
          type="warning"
          ghost
          :loading="ocupado('dns-deshacer')"
          :disabled="ocupado('dns-aplicar')"
          data-testid="dns-sist-deshacer"
          @click="deshacer"
        >
          <template #icon><NIcon :component="ArrowUndoOutline" /></template>
          {{ t.deshacer }}
        </NButton>
        <NButton
          type="primary"
          :disabled="!hayMarcadas || proveedorSel === ''"
          :loading="ocupado('dns-aplicar')"
          data-testid="dns-sist-aplicar"
          @click="aplicar"
        >
          <template #icon><NIcon :component="ServerOutline" /></template>
          {{ t.aplicar }}
        </NButton>
      </footer>
    </template>

    <p class="cruce">
      <NButton
        text
        type="primary"
        size="small"
        data-testid="dns-sist-ir-consulta"
        @click="irAConsulta"
      >
        <template #icon><NIcon :component="GlobeOutline" /></template>
        {{ t.accesoAConsulta }}
      </NButton>
    </p>

    <!-- Guía integrada -->
    <NModal
      :show="guiaAbierta"
      preset="card"
      :title="t.guiaTitulo"
      :style="{ width: '600px', maxWidth: '92vw' }"
      @update:show="(v: boolean) => (guiaAbierta = v)"
    >
      <ol class="guia">
        <li>{{ t.guia1 }}</li>
        <li>{{ t.guia2 }}</li>
        <li>{{ t.guia3 }}</li>
        <li>{{ t.guia4 }}</li>
        <li class="guia-seguridad">
          <NIcon :component="LockClosedOutline" :size="14" />
          {{ t.guia5 }}
        </li>
      </ol>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="guiaAbierta = false">{{ acc.cerrar }}</NButton>
        </NSpace>
      </template>
    </NModal>
  </section>
</template>

<style scoped>
.dns-sist {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.titulo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.titulo h3 {
  margin: 0;
}
.intro {
  margin: 0;
  color: var(--wc-texto-secundario);
}
.centro {
  display: flex;
  justify-content: center;
  padding: var(--wc-esp-4) 0;
}
.grupo {
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  padding: var(--wc-esp-3);
  margin: 0;
}
.grupo-tit {
  padding: 0 var(--wc-esp-1);
  font-weight: 600;
  color: var(--wc-texto-principal);
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.entrada {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.actual {
  color: var(--wc-texto-secundario);
  font-size: 0.85em;
  flex-shrink: 0;
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
.cruce {
  margin: 0;
}
.guia {
  margin: 0;
  padding-left: 1.2em;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.guia-seguridad {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
</style>

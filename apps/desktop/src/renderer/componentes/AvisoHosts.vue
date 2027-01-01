<script setup lang="ts">
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';
import { Copy } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NModal, NSpace, NTag, useMessage } from 'naive-ui';
import { computed, ref } from 'vue';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useHosts } from '../stores/hosts';
import PermisoDominios from './PermisoDominios.vue';
import type { FalloHosts } from '../utilidades/sitios';

/**
 * Aviso persistente de dominios que faltan en el archivo hosts, con "Corregir"/"Reintentar con
 * permiso" y las instrucciones para hacerlo a mano. El fallo puede venir de fuera (al guardar un
 * sitio) con `v-model:fallo`; sin enlazarlo, el componente lo guarda por su cuenta. Con `fila` se
 * pinta como una fila del bloque «Problemas detectados» de Inicio (sin su propio recuadro).
 */
defineProps<{ fila?: boolean }>();
const fallo = defineModel<FalloHosts | null>('fallo', { default: null });

const t = textos.inicio.hosts;
const hosts = useHosts();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const verInstrucciones = ref(false);
const visible = computed(() => hosts.pendientes.length > 0 || !!fallo.value);
const textoMotivo = computed(() =>
  fallo.value ? (t.motivos[fallo.value.motivo] ?? fallo.value.motivo) : '',
);

async function corregir(): Promise<void> {
  const r = await ejecutar('hosts', () => hosts.sincronizar(), { tituloError: t.fallo });
  if (!r) return;
  if (r.ok) {
    fallo.value = null;
    message.success(t.corregido);
  } else {
    fallo.value = { motivo: r.motivo, comandoManual: r.comandoManual };
  }
}

function copiar(): void {
  const comando = fallo.value?.comandoManual;
  if (!comando) return;
  void ejecutar('copiar', () => api().sistema.copiar(comando), { exito: textos.acciones.copiado });
}
</script>

<template>
  <component
    :is="fila ? 'div' : NAlert"
    v-if="visible"
    v-bind="
      fila ? { class: 'hosts-fila' } : { type: 'warning', title: t.titulo, class: 'aviso-hosts' }
    "
  >
    <strong v-if="fila" class="hosts-titulo">{{ t.titulo }}</strong>
    <p class="aviso-texto">{{ t.texto }}</p>
    <NSpace v-if="hosts.pendientes.length" size="small" class="dominios">
      <NTag v-for="d in hosts.pendientes" :key="d" size="small" :bordered="false">{{ d }}</NTag>
    </NSpace>
    <NAlert v-if="fallo" type="error" class="fallo">
      {{ textoMotivo }}
      <div class="wc-ayuda-error">
        <BotonPedirAyuda :error="textoMotivo" :herramienta="'hosts'" size="small" />
      </div>
    </NAlert>
    <NSpace size="small">
      <NButton type="warning" ghost :loading="ocupado('hosts')" @click="corregir">
        {{ fallo ? t.reintentarPermiso : t.corregir }}
      </NButton>
      <NButton v-if="fallo?.comandoManual" type="info" ghost @click="verInstrucciones = true">
        {{ t.verInstrucciones }}
      </NButton>
    </NSpace>
    <PermisoDominios solo-falta class="permiso-unico" />

    <NModal
      v-model:show="verInstrucciones"
      preset="card"
      :title="t.modalTitulo"
      :style="{ width: '640px', maxWidth: '92vw' }"
    >
      <p class="aviso-texto">{{ t.modalTexto }}</p>
      <pre class="comando">{{ fallo?.comandoManual }}</pre>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="verInstrucciones = false">{{ textos.acciones.cerrar }}</NButton>
          <NButton type="primary" :loading="ocupado('copiar')" @click="copiar">
            <template #icon
              ><NIcon><Copy /></NIcon
            ></template>
            {{ textos.acciones.copiar }}
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </component>
</template>

<style scoped>
.aviso-hosts {
  margin-bottom: 18px;
}
.hosts-fila {
  flex: 1;
  min-width: 0;
  padding: var(--wc-esp-2) 0;
}
.hosts-titulo {
  display: block;
  margin-bottom: var(--wc-esp-1);
}
.aviso-texto {
  margin: 0 0 10px;
}
.dominios {
  margin: var(--wc-esp-2) 0 var(--wc-esp-3);
}
.fallo {
  margin-bottom: var(--wc-esp-3);
}
.permiso-unico {
  margin-top: var(--wc-esp-3);
}
.comando {
  margin: 0;
  padding: var(--wc-esp-3) 14px;
  max-height: 220px;
  overflow: auto;
  border-radius: 8px;
  background: rgba(var(--wc-tinte-rgb), 0.1);
  font-family: var(--fuente-mono);
  font-size: 12px;
  white-space: pre-wrap;
  word-break: break-all;
  user-select: all;
}
</style>

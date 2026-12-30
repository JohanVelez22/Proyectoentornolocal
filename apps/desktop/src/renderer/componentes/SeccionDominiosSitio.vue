<script setup lang="ts">
import { ChevronDown, Copy, Globe, LockClosed, ShareSocial } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { ResultadoAplicar, Sitio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { destinoTunel } from '../utilidades/foco';
import SeccionSubdominiosSitio from './SeccionSubdominiosSitio.vue';

/**
 * Apartado «Dominios» del proyecto (bloque 3): reúne en un solo sitio el dominio local, los
 * subdominios comodín (se reutiliza `SeccionSubdominiosSitio`) y los accesos a Certificados
 * (HTTPS, autoridad local y Let's Encrypt) y a Túneles (compartir en internet). El vhost siempre
 * escucha en 127.0.0.1; un proyecto con datos de clientes no se puede publicar y así se avisa.
 */
const props = defineProps<{ sitio: Sitio }>();
const emit = defineEmits<{ aplicado: [resultado: ResultadoAplicar] }>();

const t = textos.dominiosSitio;
const router = useRouter();
const { ejecutar, ocupado } = useAccion();

const abierto = ref(false);
const idPanel = computed(() => `dominios-${props.sitio.id}`);

async function copiarDominio(): Promise<void> {
  await ejecutar('copiar', () => api().sistema.copiar(props.sitio.dominio), {
    exito: textos.acciones.copiado,
  });
}

function irCertificados(): void {
  void router.push({ name: 'confianza' });
}
function irTuneles(): void {
  void router.push(destinoTunel(props.sitio.id));
}
</script>

<template>
  <div class="dominios">
    <div class="cabeza">
      <span class="etiqueta">{{ t.etiqueta }}</span>
      <div class="detalle">
        <code class="dominio-resumen">{{ sitio.dominio }}</code>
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
      <section class="local" :aria-label="t.localTitulo">
        <div class="local-fila">
          <NIcon class="icono" aria-hidden="true"><Globe /></NIcon>
          <div class="local-texto">
            <span class="local-titulo">{{ t.localTitulo }}</span>
            <code class="dominio">{{ sitio.dominio }}</code>
          </div>
          <NButton
            class="wc-boton-herramienta"
            quaternary
            circle
            size="tiny"
            :aria-label="t.copiar"
            :loading="ocupado('copiar')"
            @click="copiarDominio"
          >
            <template #icon
              ><NIcon><Copy /></NIcon
            ></template>
          </NButton>
        </div>
        <small class="tenue">{{ t.localAyuda(sitio.dominio) }}</small>
        <small v-if="sitio.datosReales" class="reales" role="note">
          <NIcon class="icono-reales" aria-hidden="true"><LockClosed /></NIcon>
          {{ t.realesAviso }}
        </small>
      </section>

      <SeccionSubdominiosSitio :sitio="sitio" @aplicado="(r) => emit('aplicado', r)" />

      <section class="accesos" :aria-label="t.guiaTitulo">
        <NButton size="small" ghost type="primary" @click="irCertificados">
          <template #icon
            ><NIcon><LockClosed /></NIcon
          ></template>
          {{ t.irCertificados }}
        </NButton>
        <NButton
          size="small"
          type="info"
          ghost
          :disabled="sitio.datosReales === true"
          :title="sitio.datosReales ? t.realesAviso : undefined"
          @click="irTuneles"
        >
          <template #icon
            ><NIcon><ShareSocial /></NIcon
          ></template>
          {{ t.irTuneles }}
        </NButton>
      </section>

      <section class="guia">
        <h4>{{ t.guiaTitulo }}</h4>
        <ul>
          <li>{{ t.guiaLocal }}</li>
          <li>{{ t.guiaSubdominios }}</li>
          <li>{{ t.guiaPublico }}</li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.dominios {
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
.dominio-resumen {
  font-family: var(--fuente-mono);
  color: var(--wc-texto-secundario);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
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
}
.local {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.local-fila {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.icono {
  flex: none;
  color: var(--wc-texto-secundario);
}
.local-texto {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: var(--wc-esp-1) var(--wc-esp-2);
  flex: 1;
  min-width: 0;
}
.local-titulo {
  font-weight: 600;
}
.dominio {
  font-family: var(--fuente-mono);
  overflow-wrap: anywhere;
}
.reales {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  color: var(--texto-error);
}
.icono-reales {
  flex: none;
}
.accesos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.guia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.guia h4 {
  margin: 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.guia ul {
  margin: 0;
  padding-left: var(--wc-esp-4);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>

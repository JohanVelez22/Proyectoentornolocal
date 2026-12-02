<script setup lang="ts">
import { NAlert, NButton, NSpin } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import type { EstadoOmniRoute, ProveedorIaPublico } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useIa } from '../stores/ia';
import {
  COMANDO_INSTALAR_OMNIROUTE,
  DOC_OMNIROUTE,
  idDeNombre,
  URL_BASE_OMNIROUTE,
} from '../utilidades/ia';
import { rellenar } from '../utilidades/equipo';
import TextoLargo from './TextoLargo.vue';

/**
 * Guía para quien empieza con la IA en la nube (G1b): qué es un proveedor y una API key, tres
 * caminos (OpenRouter, NVIDIA y OmniRoute) y cuándo conviene cada uno. De OmniRoute solo se LEE si
 * está instalado y si escucha en 127.0.0.1:20128; nunca se arranca, instala ni configura desde
 * aquí. «Añadir OmniRoute» solo guarda un proveedor con esa URL local, sin clave.
 */
const props = defineProps<{ proveedores: ProveedorIaPublico[] | null }>();
const emit = defineEmits<{
  plantilla: [nombre: string];
  anadido: [proveedor: ProveedorIaPublico];
}>();

const t = textos.ia.guia;
const ia = useIa();
const { ejecutar, ocupado } = useAccion();

const estado = ref<EstadoOmniRoute | null>(null);
const comprobando = ref(false);
const fallo = ref(false);

async function comprobar(): Promise<void> {
  comprobando.value = true;
  fallo.value = false;
  try {
    estado.value = await api().ia.detectarOmniRoute();
  } catch {
    estado.value = null;
    fallo.value = true;
  } finally {
    comprobando.value = false;
  }
}
onMounted(() => void comprobar());

const yaAnadido = computed(() =>
  (props.proveedores ?? []).some(
    (p) => p.tipo === 'compatible' && (p.urlBase ?? '').replace(/\/+$/, '') === URL_BASE_OMNIROUTE,
  ),
);
/** Se ofrece añadirlo si se ve en el equipo (instalado o respondiendo) y aún no está en la lista. */
const puedeAnadir = computed(
  () => !!estado.value && (estado.value.instalado || estado.value.escuchando) && !yaAnadido.value,
);

/** Abre la documentación en el navegador externo (el mismo camino que otros enlaces). */
function abrirDocumentacion(): void {
  void ejecutar('omniroute-doc', () => api().sistema.abrirUrl(DOC_OMNIROUTE));
}

async function anadir(): Promise<void> {
  const existentes = (props.proveedores ?? []).map((p) => p.id);
  const id = idDeNombre('OmniRoute', 'compatible', existentes);
  const ok = await ejecutar('omniroute-anadir', async () => {
    await ia.guardarProveedor({
      id,
      tipo: 'compatible',
      nombre: 'OmniRoute',
      urlBase: URL_BASE_OMNIROUTE,
      modelo: null,
    });
    return true;
  });
  if (!ok) return;
  const creado = ia.proveedores?.find((p) => p.id === id);
  if (creado) emit('anadido', creado);
}
</script>

<template>
  <section class="guia" data-testid="guia-nube" :aria-label="t.titulo">
    <h3>{{ t.titulo }}</h3>
    <p>{{ t.queEs }}</p>
    <p>{{ t.apiKey }}</p>

    <div class="opciones">
      <article class="opcion" data-testid="guia-openrouter">
        <h4>OpenRouter</h4>
        <p>{{ t.openrouter }}</p>
        <div class="acciones">
          <NButton size="small" secondary @click="emit('plantilla', 'OpenRouter')">{{
            t.plantilla
          }}</NButton>
        </div>
      </article>

      <article class="opcion" data-testid="guia-nvidia">
        <h4>NVIDIA</h4>
        <p>{{ t.nvidia }}</p>
        <div class="acciones">
          <NButton size="small" secondary @click="emit('plantilla', 'NVIDIA')">{{
            t.plantilla
          }}</NButton>
        </div>
      </article>

      <article class="opcion" data-testid="guia-omniroute">
        <h4>OmniRoute</h4>
        <p>{{ t.omniroute }}</p>
        <div class="estado" role="status" aria-live="polite">
          <span v-if="comprobando" class="herr-tenue"
            ><NSpin :size="12" /> {{ t.comprobando }}</span
          >
          <template v-else-if="estado">
            <p v-if="estado.instalado" class="ok">
              {{
                estado.version
                  ? rellenar(t.instalado, { version: estado.version })
                  : t.instaladoSinVersion
              }}
            </p>
            <template v-else>
              <p>{{ t.noInstalado }}</p>
              <TextoLargo :texto="COMANDO_INSTALAR_OMNIROUTE" mono />
            </template>
            <p :class="estado.escuchando ? 'ok' : 'tenue'">
              {{ estado.escuchando ? t.enMarcha : t.apagado }}
            </p>
          </template>
          <NAlert v-else-if="fallo" type="warning" :bordered="false" :show-icon="false">{{
            textos.ia.nube.errorLista
          }}</NAlert>
        </div>
        <div class="acciones">
          <NButton
            v-if="puedeAnadir"
            size="small"
            type="primary"
            secondary
            :loading="ocupado('omniroute-anadir')"
            data-testid="omniroute-anadir"
            @click="anadir"
            >{{ t.anadir }}</NButton
          >
          <span v-else-if="yaAnadido" class="herr-tenue">{{ t.anadido }}</span>
          <!-- Con fondo, como «Usar esta plantilla»: se ve que es un botón. -->
          <NButton size="small" secondary :disabled="comprobando" @click="comprobar">{{
            t.comprobar
          }}</NButton>
          <a :href="DOC_OMNIROUTE" @click.prevent="abrirDocumentacion">{{ t.documentacion }}</a>
        </div>
      </article>
    </div>

    <h4>{{ t.cuandoTitulo }}</h4>
    <ul class="cuando">
      <li>{{ t.cuando1 }}</li>
      <li>{{ t.cuando2 }}</li>
      <li>{{ t.cuando3 }}</li>
      <li>{{ t.cuando4 }}</li>
    </ul>
  </section>
</template>

<style scoped>
.guia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-4);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid rgba(128, 128, 128, 0.25);
  border-radius: var(--wc-radio-md);
  font-size: var(--wc-texto-sm);
}
.guia h3,
.guia h4,
.guia p {
  margin: 0;
}
.guia h3 {
  font-size: var(--wc-texto-lg);
}
.guia h4 {
  font-size: var(--wc-texto-md);
}
.opciones {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: var(--wc-esp-3);
}
.opcion {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid rgba(128, 128, 128, 0.25);
  border-radius: var(--wc-radio-sm);
}
.estado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.ok {
  color: var(--texto-ok);
}
.tenue {
  opacity: 0.85;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-top: auto;
}
.acciones a {
  color: var(--texto-enlace);
}
.cuando {
  margin: 0;
  padding-inline-start: var(--wc-esp-6);
}
</style>

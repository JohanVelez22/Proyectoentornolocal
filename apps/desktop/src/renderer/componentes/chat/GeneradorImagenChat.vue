<script lang="ts">
/** Imágenes ya pedidas en esta sesión, por aviso del chat. */
const hechas = new Map<string, Promise<string>>();
</script>

<script setup lang="ts">
/**
 * El Chat crea la imagen que se pidió («créame una imagen de…») con el proveedor ya configurado y la
 * enseña aquí mismo; queda guardada en el proyecto, como en «Crear imágenes». Sin proveedor con clave
 * o sin proyecto, ofrece abrir la herramienta para dejarlo listo. No manda nada a la nube por su
 * cuenta: usa lo que la persona ya guardó.
 */
import { ColorWand, OpenOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NSpin } from 'naive-ui';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../../api';
import { textos } from '../../i18n';
import { useSitios } from '../../stores/sitios';
import { mensajeDeError } from '../../utilidades/errores';
import { pedirHerramienta } from '../../utilidades/accionesZenPas';

const props = defineProps<{ prompt: string; clave?: string }>();
const t = textos.p8.crearImagenes;
const router = useRouter();
const sitios = useSitios();

type Fase = 'cargando' | 'nube' | 'hecha' | 'sinProveedor' | 'error';
const fase = ref<Fase>('cargando');
const url = ref('');
const msgError = ref('');
/** Proveedor y proyecto ya resueltos, a la espera de que se acepte el aviso de la nube. */
const pendiente = ref<{ id: string; proveedor: 'gemini' | 'openai' } | null>(null);

/** Aviso de la nube aceptado para este proyecto (se recuerda; mismo texto que el panel). */
const claveAceptado = (id: string): string => `wc-imagen-nube-aceptada:${id}`;
function nubeAceptada(id: string): boolean {
  try {
    return localStorage.getItem(claveAceptado(id)) === '1';
  } catch {
    return false;
  }
}
const nombreProveedor = (p: 'gemini' | 'openai'): string => t.proveedores[p];
const avisoNube = (p: 'gemini' | 'openai'): string =>
  t.avisoNube.replace('{proveedor}', nombreProveedor(p));

onMounted(async () => {
  try {
    // Ya se pidió (se cambió de conversación y se volvió): se enseña esa, no se paga otra.
    const previa = props.clave ? hechas.get(props.clave) : undefined;
    if (previa) {
      url.value = await previa;
      fase.value = 'hecha';
      return;
    }
    const claves = await api().imagenes.claves();
    const proveedor = claves.gemini ? 'gemini' : claves.openai ? 'openai' : null;
    const id = sitios.lista[0]?.id ?? null;
    if (!proveedor || !id) {
      fase.value = 'sinProveedor';
      return;
    }
    // Gemini y OpenAI salen a la nube: la primera vez en este proyecto se pide confirmación.
    if (!nubeAceptada(id)) {
      pendiente.value = { id, proveedor };
      fase.value = 'nube';
      return;
    }
    await generar(id, proveedor);
  } catch (e) {
    msgError.value = mensajeDeError(e);
    fase.value = 'error';
  }
});

/** La persona acepta el aviso: se recuerda para el proyecto y se genera. */
async function aceptarNube(): Promise<void> {
  const p = pendiente.value;
  if (!p) return;
  try {
    localStorage.setItem(claveAceptado(p.id), '1');
  } catch {
    /* sin localStorage: se vuelve a preguntar la próxima vez */
  }
  fase.value = 'cargando';
  try {
    await generar(p.id, p.proveedor);
  } catch (e) {
    msgError.value = mensajeDeError(e);
    fase.value = 'error';
  }
}

async function generar(id: string, proveedor: 'gemini' | 'openai'): Promise<void> {
  const pedida = (async (): Promise<string> => {
    const im = await api().imagenes.crear({
      sitioId: id,
      proveedor,
      modelo: null,
      prompt: props.prompt,
      tamano: 'cuadrada',
      estilo: 'ninguno',
      base: null,
    });
    const leida = await api().imagenes.leer(id, im.archivo);
    return `data:${leida.tipo};base64,${leida.base64}`;
  })();
  const { clave } = props;
  if (clave) {
    hechas.set(clave, pedida);
    // Si falló, al volver se puede intentar otra vez. Se guardan las últimas, no todas.
    pedida.catch(() => hechas.delete(clave));
    if (hechas.size > 20) hechas.delete(hechas.keys().next().value!);
  }
  url.value = await pedida;
  fase.value = 'hecha';
}

function abrir(): void {
  pedirHerramienta({ id: 'crearImagenes' });
  void router.push({ name: 'herramientas' });
}
</script>

<template>
  <div class="gen-img" data-testid="generador-imagen-chat">
    <div v-if="fase === 'cargando'" class="gen-estado" data-testid="gen-img-estado">
      <NSpin size="small" />
      <span>{{ t.chatGenerando }}</span>
    </div>

    <template v-else-if="fase === 'nube' && pendiente">
      <p class="gen-aviso" data-testid="gen-img-aviso-nube">
        <NIcon :component="ColorWand" />
        <span>{{ avisoNube(pendiente.proveedor) }}</span>
      </p>
      <NButton
        size="small"
        type="primary"
        ghost
        data-testid="gen-img-aceptar-nube"
        @click="aceptarNube"
      >
        {{ t.chatNubeAceptar }}
      </NButton>
    </template>

    <template v-else-if="fase === 'hecha'">
      <img :src="url" :alt="props.prompt" class="gen-imagen" data-testid="gen-img-imagen" />
      <p class="gen-pie">{{ t.chatHecha }}</p>
      <NButton size="small" type="primary" ghost data-testid="gen-img-abrir" @click="abrir">
        <template #icon><NIcon :component="OpenOutline" /></template>
        {{ t.chatAbrir }}
      </NButton>
    </template>

    <template v-else-if="fase === 'sinProveedor'">
      <p class="gen-aviso" data-testid="gen-img-sin-proveedor">
        <NIcon :component="ColorWand" />
        <span>{{ t.chatSinProveedor }}</span>
      </p>
      <NButton size="small" type="primary" ghost data-testid="gen-img-abrir" @click="abrir">
        <template #icon><NIcon :component="OpenOutline" /></template>
        {{ t.chatAbrir }}
      </NButton>
    </template>

    <template v-else>
      <p class="gen-aviso gen-error" data-testid="gen-img-error">{{ msgError }}</p>
      <NButton size="small" type="primary" ghost data-testid="gen-img-abrir" @click="abrir">
        <template #icon><NIcon :component="OpenOutline" /></template>
        {{ t.chatAbrir }}
      </NButton>
    </template>
  </div>
</template>

<style scoped>
.gen-img {
  box-sizing: border-box;
  align-self: stretch;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
}
.gen-estado {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  color: var(--wc-texto-secundario);
}
.gen-imagen {
  max-width: min(100%, 420px);
  border-radius: var(--wc-radio-md);
  border: 1px solid var(--wc-borde);
}
.gen-pie {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.gen-aviso {
  margin: 0;
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  overflow-wrap: anywhere;
}
.gen-error {
  color: var(--wc-etiqueta-error);
}
</style>

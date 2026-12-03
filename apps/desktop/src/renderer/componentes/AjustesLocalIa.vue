<script setup lang="ts">
import { NButton, NInputNumber, NSwitch } from 'naive-ui';
import { onMounted, ref } from 'vue';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';

/**
 * Puerto y «Encender al iniciar WolfCore Dev» de LM Studio u OmniRoute, como los servicios de
 * datos (Ollama). Siempre en 127.0.0.1: el puerto es lo único que se cambia. El núcleo valida el
 * rango (1024–65535), que no lo tenga otro servicio y que esté libre (si no, dice quién lo usa y
 * propone otro); si todo va bien no se avisa de nada más que de que se guardó.
 */
const props = defineProps<{ id: 'lmstudio' | 'omniroute' }>();
const emit = defineEmits<{ cambio: [] }>();
const t = textos.instalaciones.locales;
const { ejecutar, ocupado } = useAccion();

const puerto = ref<number | null>(null);
const guardado = ref<number | null>(null);
const autoIniciar = ref(false);

async function cargar(): Promise<void> {
  const r = await ejecutar('leer', () => api().ia.localesIa());
  if (!r) return;
  puerto.value = r[props.id].puerto;
  guardado.value = r[props.id].puerto;
  autoIniciar.value = r[props.id].autoIniciar;
}
onMounted(() => void cargar());

async function guardarPuerto(): Promise<void> {
  const p = puerto.value;
  if (p === null) return;
  const ok = await ejecutar(
    'puerto',
    async () => {
      await api().ia.cambiarPuertoLocalIa(props.id, p);
      return true;
    },
    { exito: t.puertoGuardado(p) },
  );
  if (!ok) return;
  guardado.value = p;
  emit('cambio');
}

async function cambiarAuto(v: boolean): Promise<void> {
  const ok = await ejecutar('auto', async () => {
    await api().ia.autoIniciarLocalIa(props.id, v);
    return true;
  });
  if (ok) autoIniciar.value = v;
}
</script>

<template>
  <div class="ajustes-local" :data-testid="`ajustes-${id}`">
    <label class="campo">
      <span>{{ t.puerto }}</span>
      <NInputNumber
        v-model:value="puerto"
        size="small"
        :min="1024"
        :max="65535"
        :show-button="false"
        class="numero"
        :data-testid="`ajustes-${id}-puerto`"
      />
      <NButton
        size="small"
        secondary
        :disabled="puerto === null || puerto === guardado"
        :loading="ocupado('puerto')"
        :data-testid="`ajustes-${id}-guardar`"
        @click="guardarPuerto"
      >
        {{ t.guardarPuerto }}
      </NButton>
    </label>
    <label class="campo">
      <NSwitch
        :value="autoIniciar"
        size="small"
        :loading="ocupado('auto')"
        :data-testid="`ajustes-${id}-auto`"
        @update:value="cambiarAuto"
      />
      <span>{{ t.autoIniciar }}</span>
    </label>
    <small class="tenue">{{ t.ayuda }}</small>
  </div>
</template>

<style scoped>
.ajustes-local {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.campo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.numero {
  width: 110px;
}
.tenue {
  opacity: 0.72;
  font-size: var(--wc-texto-xs);
}
</style>

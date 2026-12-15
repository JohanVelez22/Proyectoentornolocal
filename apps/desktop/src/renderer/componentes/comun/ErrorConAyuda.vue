<script setup lang="ts">
import { NAlert, NButton } from 'naive-ui';
import { textos } from '../../i18n';
import { useLobo } from '../../stores/lobo';
import { rellenar } from '../../utilidades/equipo';

/**
 * Un error con salida (P11a): el mensaje claro del núcleo y «Pedir ayuda a Zen-Pas», que abre el
 * asistente con la pregunta ya escrita (sin enviarla: la persona decide). El mensaje nunca lleva
 * contraseñas: el núcleo no las pone en sus errores.
 */
const props = defineProps<{
  /** Texto ya traducido del error. */
  mensaje: string;
  /** Nombre visible de la herramienta, para que la pregunta tenga contexto. */
  herramienta: string;
}>();

const t = textos.p11a.ayuda;
const lobo = useLobo();

function pedir(): void {
  lobo.borrador = rellenar(t.pregunta, { herramienta: props.herramienta, error: props.mensaje });
}
</script>

<template>
  <NAlert type="error" :title="t.errorTitulo" data-testid="error-con-ayuda">
    <div class="cuerpo">
      <span class="mensaje">{{ mensaje }}</span>
      <NButton size="small" ghost data-testid="pedir-ayuda-zenpas" @click="pedir">{{
        t.pedir
      }}</NButton>
    </div>
  </NAlert>
</template>

<style scoped>
.cuerpo {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
}
.mensaje {
  overflow-wrap: anywhere;
}
</style>

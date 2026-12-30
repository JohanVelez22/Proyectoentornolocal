<script setup lang="ts">
import { Checkmark, CopyOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NTooltip } from 'naive-ui';
import { computed, onBeforeUnmount, ref } from 'vue';
import { api } from '../../api';
import { textos } from '../../i18n';

/**
 * Bloque de comando de las guías (ronda del 11 dic, P2, §2.3): sustituye a las cajas oscuras
 * (`.wsl-comando`, el `pre` de las piezas de terminal, el de PromptWsl). Fondo tenue del acento,
 * letra monoespaciada de 13 px y el prompt (`PS>`, `$`, `>`) atenuado y pintado por CSS, así que al
 * seleccionar o copiar nunca va con el comando. Copiar está siempre arriba a la derecha y confirma
 * con ✓ durante 1,5 s.
 */
type Shell = 'powershell' | 'bash' | 'cmd';
const props = defineProps<{
  comandos: string | readonly string[];
  shell?: Shell;
  testid?: string;
}>();

const PROMPT: Record<Shell, string> = { powershell: 'PS>', bash: '$', cmd: '>' };
const NOMBRE: Record<Shell, string> = { powershell: 'PowerShell', bash: 'Bash', cmd: 'CMD' };

const lineas = computed(() =>
  (typeof props.comandos === 'string' ? props.comandos.split('\n') : [...props.comandos]).filter(
    (l, i, a) => l.trim() !== '' || (i > 0 && i < a.length - 1),
  ),
);
const prompt = computed(() => (props.shell ? PROMPT[props.shell] : ''));

const copiado = ref(false);
let temporizador: ReturnType<typeof setTimeout> | undefined;
async function copiar(): Promise<void> {
  try {
    await api().sistema.copiar(lineas.value.join('\n'));
    copiado.value = true;
    clearTimeout(temporizador);
    temporizador = setTimeout(() => (copiado.value = false), 1500);
  } catch {
    copiado.value = false;
  }
}
onBeforeUnmount(() => clearTimeout(temporizador));
</script>

<template>
  <div class="bloque-comando" :class="{ 'con-prompt': !!prompt }">
    <div class="cabeza">
      <span v-if="shell" class="shell">{{ NOMBRE[shell] }}</span>
      <NTooltip>
        <template #trigger>
          <NButton
            quaternary
            size="small"
            class="copiar wc-boton-herramienta"
            :aria-label="textos.acciones.copiar"
            data-copiar-comando
            @click="copiar"
          >
            <template #icon>
              <NIcon :class="{ ok: copiado }"
                ><Checkmark v-if="copiado" /><CopyOutline v-else
              /></NIcon>
            </template>
          </NButton>
        </template>
        {{ textos.acciones.copiar }}
      </NTooltip>
      <span class="solo-lector" aria-live="polite">{{
        copiado ? textos.acciones.copiado : ''
      }}</span>
    </div>
    <pre tabindex="0"><code :data-testid="testid"><span
      v-for="(l, i) in lineas"
      :key="i"
      class="linea"
      :data-prompt="prompt"
    >{{ l }}</span></code></pre>
  </div>
</template>

<style scoped>
.bloque-comando {
  position: relative;
  border: 1px solid var(--wc-codigo-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-codigo-fondo);
}
.cabeza {
  position: absolute;
  inset-block-start: var(--wc-esp-1);
  inset-inline-end: var(--wc-esp-1);
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.shell {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.copiar .ok {
  color: var(--texto-ok, var(--wc-texto-secundario));
}
pre {
  margin: 0;
  /* A la derecha queda sitio para la etiqueta del shell y Copiar. */
  padding: var(--wc-esp-3) calc(var(--wc-esp-8) * 3) var(--wc-esp-3) var(--wc-esp-4);
  overflow: auto;
  font-family: var(--fuente-mono);
  font-size: var(--wc-tipo-codigo, 13px);
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
code {
  font-family: inherit;
}
.linea {
  display: block;
}
/* El prompt lo pinta CSS: no se selecciona ni se copia. */
.con-prompt .linea::before {
  content: attr(data-prompt) ' ';
  color: var(--wc-codigo-prompt);
  user-select: none;
}
.solo-lector {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
</style>

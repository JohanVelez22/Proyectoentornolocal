<script setup lang="ts">
import { useMessage } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { abrirInfoArchivo } from '../composables/abrirInfoArchivo';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { rellenar } from '../utilidades/equipo';
import { instalarSoltarGlobal } from '../utilidades/soltarGlobal';
import { cajonHerramienta, destinoSoltado } from '../utilidades/soltarEnHerramienta';

/**
 * Soltar un archivo o una carpeta en cualquier parte de la ventana abre «Info de archivo» (D55).
 * Solo actúa donde ninguna otra zona de arrastre lo gestiona (ver `soltarGlobal.ts`) y, de paso,
 * evita que Electron navegue al archivo soltado. Muestra una indicación mientras se arrastra.
 *
 * Con el cajón de una herramienta abierto (H-11) no se sale de ella: lo soltado se le entrega si
 * lo admite y, si no, se avisa con suavidad de cómo elegir el archivo.
 */
const t = textos.herramientas.infoArchivo;
const ts = textos.qa022.soltar;
const { ejecutar } = useAccion();
const message = useMessage();
const activo = ref(false);
let quitar: (() => void) | null = null;

const texto = computed(() => {
  const d = destinoSoltado();
  if (d === 'herramienta') return rellenar(ts.enHerramienta, { nombre: cajonHerramienta.nombre });
  if (d === 'ignorar') return rellenar(ts.noAdmite, { nombre: cajonHerramienta.nombre });
  return t.soltarEnVentana;
});

function alSoltar(archivo: File, todos: File[]): void {
  const d = destinoSoltado();
  if (d === 'herramienta') cajonHerramienta.receptor?.(todos);
  else if (d === 'ignorar')
    message.info(rellenar(ts.noAdmite, { nombre: cajonHerramienta.nombre }));
  else void ejecutar('soltar-info', () => abrirInfoArchivo(archivo));
}

onMounted(() => {
  quitar = instalarSoltarGlobal(
    {
      addEventListener: (t, fn) => document.addEventListener(t, fn as unknown as EventListener),
      removeEventListener: (t, fn) =>
        document.removeEventListener(t, fn as unknown as EventListener),
    },
    {
      alSoltar,
      alCambiar: (v) => (activo.value = v),
    },
  );
});
onBeforeUnmount(() => quitar?.());
</script>

<template>
  <Transition name="velo">
    <div v-if="activo" class="velo" aria-hidden="true">
      <div class="caja">{{ texto }}</div>
    </div>
  </Transition>
</template>

<style scoped>
.velo {
  position: fixed;
  inset: 0;
  z-index: 5000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(var(--acento-rgb), 0.12);
  border: 3px dashed rgba(var(--acento-rgb), 0.7);
  border-radius: 12px;
  /* No intercepta el arrastre: el destino real sigue siendo el elemento de debajo. */
  pointer-events: none;
}
.caja {
  padding: 14px 22px;
  border-radius: 10px;
  background: var(--acento);
  color: var(--sobre-acento);
  font-size: 15px;
  font-weight: 600;
}
.velo-enter-active,
.velo-leave-active {
  transition: opacity 0.12s ease;
}
.velo-enter-from,
.velo-leave-to {
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .velo-enter-active,
  .velo-leave-active {
    transition: none;
  }
}
</style>

<script setup lang="ts">
import { NButton, NIcon } from 'naive-ui';
import { ChevronDown } from '@vicons/ionicons5';
import { computed, onMounted, ref, useId } from 'vue';
import { useRouter } from 'vue-router';
import type { MotorContenedores } from '@pel/core';
import type { Sitio } from '../../shared/api';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import { ordenAislada } from '../utilidades/entornoAislado';
import { motoresInstalados } from '../utilidades/motoresInstalados';
import BloqueComando from './comun/BloqueComando.vue';
import EleccionMotor from './comun/EleccionMotor.vue';

/** «Entorno aislado» de un proyecto en Linux y macOS: lo que en Windows hace Windows Sandbox. */
const router = useRouter();
const props = defineProps<{ sitio: Sitio }>();
const t = textos.r20.aislado;
// «Mostrar» y «Ocultar», los mismos de la fila de Windows Sandbox.
const fila = textos.sandbox;
const abierto = ref(false);
const idPanel = `aislado-${useId()}`;

const motor = ref<MotorContenedores>('docker');
const instalado = ref(true);
onMounted(async () => {
  const hay = await motoresInstalados();
  if (!hay) return;
  instalado.value = hay.length > 0;
  if (hay[0]) motor.value = hay[0];
});
/** La máquina con escritorio se abre en Herramientas, con la carpeta de este proyecto ya puesta. */
function irMaquina(): void {
  solicitudes.desechable = { id: props.sitio.id, nombre: props.sitio.nombre };
  solicitudes.herramienta = 'windowsSandbox';
  void router.push({ name: 'herramientas' });
}
const orden = computed(() => ordenAislada(motor.value, props.sitio.carpeta, props.sitio.tipo));
</script>

<template>
  <div class="aislado" data-testid="entorno-aislado">
    <div class="cabeza">
      <span class="etiqueta">{{ t.titulo }}</span>
      <div class="detalle">
        <span class="tenue">{{ motor === 'docker' ? 'Docker' : 'Podman' }}</span>
        <NButton
          text
          size="tiny"
          type="primary"
          class="desplegar"
          :aria-expanded="abierto"
          :aria-controls="idPanel"
          @click="abierto = !abierto"
        >
          {{ abierto ? fila.ocultar : fila.mostrar }}
          <NIcon class="chevron" :class="{ girado: abierto }" aria-hidden="true"
            ><ChevronDown
          /></NIcon>
        </NButton>
      </div>
    </div>
    <div v-if="abierto" :id="idPanel" class="panel">
      <small class="tenue">{{ t.texto }}</small>
      <EleccionMotor v-model="motor" :etiqueta="textos.r20.wa.motor" />
      <small v-if="!instalado" class="aviso" role="note">{{ t.requiere }}</small>
      <BloqueComando :comandos="orden" shell="bash" testid="aislado-orden" />
      <small class="tenue">{{ t.nota }}</small>
      <div>
        <NButton
          type="primary"
          ghost
          size="small"
          data-testid="aislado-maquina"
          @click="irMaquina"
          >{{ textos.r21.desechable.proyecto }}</NButton
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
.aislado {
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
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-2) 0 var(--wc-esp-1);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-md);
  /* El mismo fondo que los paneles de PHP y Nginx de la tarjeta. */
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.aviso {
  color: var(--texto-aviso);
  font-weight: 500;
}
@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>

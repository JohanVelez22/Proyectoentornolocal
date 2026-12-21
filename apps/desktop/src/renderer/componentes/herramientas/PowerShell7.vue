<script setup lang="ts">
import { NAlert, NButton, NSpin, NTag } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import type { EstadoPowerShell7, ResultadoPowerShell7 } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useCronometro } from '../../composables/useCronometro';
import { textos } from '../../i18n';
import AvisoAcuerdosWinget from '../AvisoAcuerdosWinget.vue';
import BloqueArticulo from '../BloqueArticulo.vue';
import Callout from '../Callout.vue';
import ProgresoInstalacion from '../ProgresoInstalacion.vue';

/**
 * PowerShell 7 (Personalizar terminal): versión instalada, la última publicada y si está
 * desactualizado. «Instalar» o «Actualizar» enseña ANTES lo que se ejecutará (el comando de
 * winget, o los pasos del MSI oficial verificado si no hay winget), pide confirmación, lo ejecuta
 * con el progreso a la vista y dice cómo terminó. El núcleo decide y comprueba todo.
 */
const emit = defineEmits<{ cambio: [] }>();
const t = textos.instalaciones.pwsh;
const tw = textos.instalaciones.winget;
const { ejecutar, leerDatos, ocupado } = useAccion();
const { segundos, empezar, parar } = useCronometro();

const estado = ref<EstadoPowerShell7 | null>(null);
const confirmando = ref(false);
const resultado = ref<ResultadoPowerShell7 | null>(null);
const fallo = ref(false);

async function cargar(): Promise<void> {
  const e = await leerDatos('estado', () => api().herramientas.pwsh7Estado());
  if (e) estado.value = e;
}
onMounted(() => void cargar());

const accion = computed(() =>
  !estado.value?.instalado ? t.instalar : estado.value.desactualizado ? t.actualizar : null,
);

function pedir(): void {
  resultado.value = null;
  fallo.value = false;
  confirmando.value = true;
}

async function confirmar(): Promise<void> {
  empezar();
  const r = await ejecutar('instalar', () => api().herramientas.pwsh7Instalar(true));
  parar();
  if (!r) {
    fallo.value = true;
    return;
  }
  confirmando.value = false;
  resultado.value = r;
  emit('cambio');
  await cargar();
}
</script>

<template>
  <section class="pwsh7" data-testid="pwsh7">
    <h4 class="titulo">{{ t.titulo }}</h4>
    <p class="herr-tenue texto">{{ t.intro }}</p>
    <div v-if="!estado && ocupado('estado')" class="fila"><NSpin size="small" /></div>
    <div v-if="estado" class="fila" data-testid="pwsh7-estado">
      <NTag :type="estado.instalado ? 'success' : 'default'" size="small">
        {{
          estado.instalado
            ? estado.version
              ? t.instalada(estado.version)
              : t.instaladaSinVersion
            : t.noInstalada
        }}
      </NTag>
      <NTag v-if="estado.ultima" size="small" :bordered="false">{{ t.ultima(estado.ultima) }}</NTag>
      <NTag
        v-if="estado.instalado && estado.desactualizado"
        type="warning"
        size="small"
        data-testid="pwsh7-desactualizado"
      >
        {{ t.desactualizada }}
      </NTag>
      <NTag
        v-else-if="estado.instalado && estado.version && estado.ultima"
        type="success"
        size="small"
        :bordered="false"
      >
        {{ t.alDia }}
      </NTag>
      <small v-if="!estado.ultima" class="herr-tenue">{{ t.sinUltima }}</small>
    </div>

    <div v-if="estado && accion && !confirmando" class="fila">
      <NButton type="success" size="small" ghost data-testid="pwsh7-pedir" @click="pedir">
        {{ accion }}
      </NButton>
    </div>

    <section
      v-if="estado && confirmando"
      class="panel wc-articulo wc-articulo--en-tarjeta"
      data-testid="pwsh7-confirmar-panel"
    >
      <template v-if="estado.via === 'winget' && estado.comando">
        <p class="texto">{{ t.viaWinget }}</p>
        <pre class="pre" tabindex="0"><code>{{ estado.comando.texto }}</code></pre>
        <AvisoAcuerdosWinget
          v-if="estado.comando.acuerdos"
          :acuerdos="estado.comando.acuerdos"
          sin-comando
        />
      </template>
      <BloqueArticulo v-else tipo="pasos">
        <p class="texto">{{ t.viaMsi }}</p>
        <ol class="pasos" data-testid="pwsh7-pasos-msi">
          <li>{{ t.pasoDescargar }}</li>
          <li>{{ t.pasoHuella }}</li>
          <li>{{ t.pasoMsiexec }}</li>
        </ol>
      </BloqueArticulo>
      <ProgresoInstalacion
        v-if="ocupado('instalar')"
        clave="winget:pwsh"
        :segundos="segundos"
        testid="pwsh7-progreso"
      />
      <div v-else class="fila">
        <NButton type="primary" size="small" data-testid="pwsh7-confirmar" @click="confirmar">
          {{ tw.confirmar }}
        </NButton>
        <NButton ghost size="small" @click="confirmando = false">{{
          textos.acciones.cancelar
        }}</NButton>
      </div>
      <Callout v-if="fallo" nivel="peligro" class="texto error">{{ tw.fallo }}</Callout>
    </section>

    <NAlert v-if="resultado" type="success" role="status" data-testid="pwsh7-resultado">
      {{
        resultado.resultado === 'ya-estaba'
          ? tw.yaEstaba
          : resultado.version
            ? t.hechoMsi(resultado.version)
            : t.hecho
      }}
      <details v-if="resultado.salida.trim()" class="salida">
        <summary>{{ tw.verSalida }}</summary>
        <pre class="pre" tabindex="0">{{ resultado.salida }}</pre>
      </details>
    </NAlert>
  </section>
</template>

<style scoped>
.pwsh7 {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-md);
}
.texto,
.pasos {
  margin: 0;
}
.fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.pre {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  overflow: auto;
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.salida {
  margin-top: var(--wc-esp-2);
}
</style>

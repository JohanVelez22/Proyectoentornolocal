<script setup lang="ts">
/**
 * Docker y Podman, cada uno con su tarjeta y siempre los dos a la vista: si está instalado, si
 * responde, cuál usa la pantalla y el botón para elegirlo o prepararlo.
 */
import { NButton } from 'naive-ui';
import { computed } from 'vue';
import type { EstadoMotor, MotorContenedores } from '../../../shared/api';
import { textos } from '../../i18n';
import EstadoPunto from '../EstadoPunto.vue';
import LogoTecnologia from '../LogoTecnologia.vue';

const props = defineProps<{
  motores: readonly EstadoMotor[];
  motor: MotorContenedores | null;
  ocupado?: boolean;
}>();
const emit = defineEmits<{ elegir: [m: MotorContenedores]; preparar: [m: MotorContenedores] }>();

const t = textos.r17.motores;
const tc = textos.contenedores;
const NOMBRES: Record<MotorContenedores, string> = { docker: 'Docker', podman: 'Podman' };

const tarjetas = computed(() =>
  (['docker', 'podman'] as const).map((motor) => {
    const e = props.motores.find((m) => m.motor === motor) ?? null;
    const instalado = e !== null && e.ruta !== null;
    const responde = instalado && e.responde;
    return {
      motor,
      instalado,
      responde,
      enUso: responde && props.motor === motor,
      version: e?.version ?? null,
      punto: responde ? ('encendido' as const) : ('apagado' as const),
      etiqueta: instalado ? undefined : textos.instalaciones.winget.noInstalado,
    };
  }),
);
</script>

<template>
  <section class="motores" :aria-label="t.titulo" data-testid="panel-motores">
    <article
      v-for="m in tarjetas"
      :key="m.motor"
      class="motor wc-tarjeta-tema wc-tarjeta-tema--fija wc-seccion-marca"
      :data-marca="m.motor"
      :class="{ 'en-uso': m.enUso }"
      :data-testid="`motor-${m.motor}`"
    >
      <header class="cab">
        <span class="wc-icono-tarjeta"><LogoTecnologia :id="m.motor" :tamano="22" /></span>
        <div class="nombre">
          <h3>{{ NOMBRES[m.motor] }}</h3>
          <small v-if="m.version">{{ tc.version(m.version) }}</small>
        </div>
        <EstadoPunto :estado="m.punto" :etiqueta="m.etiqueta" />
      </header>
      <p>{{ t.descripcion[m.motor] }}</p>
      <div class="pie">
        <span v-if="m.enUso" class="usando" data-testid="motor-en-uso">{{ t.enUso }}</span>
        <NButton
          v-else-if="m.responde"
          size="small"
          type="primary"
          ghost
          :loading="ocupado"
          :data-testid="`motor-usar-${m.motor}`"
          @click="emit('elegir', m.motor)"
          >{{ t.usar(NOMBRES[m.motor]) }}</NButton
        >
        <NButton
          v-else
          size="small"
          type="primary"
          ghost
          :data-testid="`motor-preparar-${m.motor}`"
          @click="emit('preparar', m.motor)"
          >{{ m.instalado ? t.ponerEnMarcha : t.instalar(NOMBRES[m.motor]) }}</NButton
        >
      </div>
    </article>
  </section>
</template>

<style scoped>
.motores {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wc-rejilla-hueco);
}
@media (max-width: 760px) {
  .motores {
    grid-template-columns: minmax(0, 1fr);
  }
}
.motor {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4);
}
.motor.en-uso {
  border-color: color-mix(in srgb, var(--wc-marca) 70%, transparent);
}
.cab {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
.nombre {
  flex: 1;
  min-width: 0;
}
.nombre h3,
.motor p {
  margin: 0;
}
.nombre h3 {
  font-size: var(--wc-texto-lg);
}
.nombre small,
.motor p {
  color: var(--wc-texto-secundario);
}
.motor p {
  font-size: var(--wc-texto-sm);
}
.pie {
  display: flex;
  align-items: center;
  min-height: 28px;
  margin-top: auto;
}
.usando {
  color: var(--wc-marca-texto);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
</style>

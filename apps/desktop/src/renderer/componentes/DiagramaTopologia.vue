<script setup lang="ts">
/**
 * Topología de UN proyecto (sección «Topología» de su tarjeta): el mismo bloque `BloqueSitio` que
 * la vista «Diagrama» de Proyectos, para que ambos se vean idénticos. Sin `soloSitio` pinta el
 * bloque de cada proyecto, uno bajo otro.
 */
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { useMovimiento } from '../composables/useMovimiento';
import { usePhpPorDefecto } from '../composables/usePhpPorDefecto';
import { useHosts } from '../stores/hosts';
import { useHttps } from '../stores/https';
import { useProblemas } from '../stores/problemas';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import { useTopologia } from '../stores/topologia';
import { derivarBloques } from '../utilidades/topologia';
import BloqueSitio from './BloqueSitio.vue';

const props = defineProps<{ soloSitio?: string }>();
const emit = defineEmits<{ abrirSitio: [id: string] }>();

const sitios = useSitios();
const servicios = useServicios();
const hosts = useHosts();
const https = useHttps();
const problemas = useProblemas();
const topologia = useTopologia();
const animar = useMovimiento();
const php = usePhpPorDefecto();

const bloques = computed(() =>
  derivarBloques({
    sitios: sitios.lista,
    servicios: servicios.porId,
    usados: topologia.usados,
    problemas: problemas.lista,
    hostsPendientes: hosts.pendientes,
    puertoHttps: https.estado?.puerto ?? 443,
    ...(props.soloSitio ? { soloSitio: props.soloSitio } : {}),
  }),
);

/** Lo que se apagó mientras no se miraba se ve al abrir el diagrama y al volver a la ventana. */
const refrescar = (): void => void servicios.recargarEstados().catch(() => undefined);
onBeforeUnmount(() => window.removeEventListener('focus', refrescar));
onMounted(() => {
  refrescar();
  window.addEventListener('focus', refrescar);
  void topologia.cargar();
  if (!servicios.instaladosListos) void servicios.cargarInstalados('php').catch(() => undefined);
  void php.cargar();
});
</script>

<template>
  <section class="topologia" data-testid="topologia">
    <BloqueSitio
      v-for="b in bloques"
      :key="b.id"
      :bloque="b"
      :animar="animar"
      :rama-php="php.efectiva.value"
      :cargando="!topologia.cargado"
      @abrir-sitio="emit('abrirSitio', $event)"
    />
  </section>
</template>

<style scoped>
.topologia {
  display: flex;
  flex-direction: column;
  gap: var(--wc-rejilla-hueco, var(--wc-esp-3));
}
</style>

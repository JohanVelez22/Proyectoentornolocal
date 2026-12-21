<script setup lang="ts">
/**
 * Servicios › «Lenguajes y herramientas»: lo instalado que no es un proceso (Node.js, Python, Go,
 * Java, Bun, cloudflared…). Cada tarjeta dice la versión activa y lleva a su pestaña de Versiones
 * para cambiarla; no hay iniciar ni detener porque no se encienden. Los datos los da el núcleo
 * (`catalogo.herramientas`), los mismos que usa Versiones. Un hueco con el nombre del servicio
 * (`#composer`) cambia su tarjeta gestionada por la que ponga la vista.
 *
 * Lo instalado en el sistema por fuera de WolfCore Dev (`catalogo.lenguajesSistema`) también
 * sale: «Instalado en el sistema», con su versión y su ruta, y la opción de instalar además una
 * versión gestionada. La app nunca cambia la del sistema. Si hay gestionada y del sistema, una
 * sola tarjeta muestra las dos.
 */
import { CloudDownloadOutline, CodeSlashOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NSkeleton } from 'naive-ui';
import { computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { ServicioVersiones } from '../../shared/api';
import { textos as tx } from '../i18n';
import { useServicios } from '../stores/servicios';
import { coincideServicio } from '../utilidades/buscarServicio';
import { herramientasInstaladas } from '../utilidades/gruposServicios';
import CabeceraGrupo from './CabeceraGrupo.vue';
import EstadoPunto from './EstadoPunto.vue';
import EstadoVacio from './EstadoVacio.vue';
import LogoTecnologia from './LogoTecnologia.vue';

const props = defineProps<{ busqueda?: string }>();
/** Cuántas tarjetas coinciden con lo buscado. */
const emit = defineEmits<{ total: [n: number] }>();

const t = tx.p11b.lenguajes;
const servicios = useServicios();
const router = useRouter();

const instaladas = computed(() =>
  herramientasInstaladas(servicios.herramientas, servicios.lenguajesSistema),
);
const vistas = computed(() =>
  instaladas.value.filter((h) =>
    coincideServicio(
      props.busqueda ?? '',
      h.servicio,
      tx.versiones.servicios[h.servicio],
      t.titulo,
    ),
  ),
);
watch(
  () => vistas.value.length,
  (n) => emit('total', n),
  { immediate: true },
);
const cargando = computed(() => servicios.herramientas === null && !servicios.errorHerramientas);

function irAVersiones(servicio: ServicioVersiones): void {
  void router.push({ name: 'servicios.versiones', params: { servicio } });
}
function reintentar(): void {
  void servicios.cargarHerramientas();
}

onMounted(() => {
  void servicios.cargarHerramientas();
  void servicios.cargarLenguajesSistema();
});
</script>

<template>
  <section class="lenguajes" aria-labelledby="grupo-lenguajes" data-testid="grupo-lenguajes">
    <CabeceraGrupo
      id="grupo-lenguajes"
      :titulo="t.titulo"
      :ayuda="t.ayuda"
      :contador="cargando ? undefined : t.contador(instaladas.length)"
    />

    <!-- No se pudo leer: una línea que lo dice y la acción para resolverlo. -->
    <p v-if="servicios.errorHerramientas" class="error" role="alert" data-testid="lenguajes-error">
      <span>{{ t.errorCarga }}</span>
      <NButton size="small" type="primary" ghost @click="reintentar">
        {{ tx.acciones.reintentar }}
      </NButton>
    </p>

    <div
      v-if="cargando"
      class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha"
      aria-busy="true"
      data-testid="lenguajes-cargando"
    >
      <NSkeleton v-for="n in 2" :key="n" :height="148" :sharp="false" class="esqueleto" />
    </div>

    <div
      v-else-if="instaladas.length"
      class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha"
      aria-live="polite"
    >
      <template v-for="h in vistas" :key="h.servicio">
        <!-- Con tarjeta propia (Composer: actualizar y PHP por defecto), la pone la vista. -->
        <slot v-if="h.versiones.length && $slots[h.servicio]" :name="h.servicio" />
        <article
          v-else
          class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija"
          :data-foco="`lenguaje:${h.servicio}`"
          data-testid="tarjeta-lenguaje"
        >
          <header class="cabeza">
            <span class="wc-icono-tarjeta"><LogoTecnologia :id="h.servicio" :tamano="20" /></span>
            <div class="titulo">
              <h3 :title="tx.versiones.servicios[h.servicio]">
                {{ tx.versiones.servicios[h.servicio] }}
              </h3>
              <EstadoPunto
                estado="encendido"
                :etiqueta="h.versiones.length ? t.listo : t.enSistema"
              />
            </div>
          </header>
          <dl class="datos">
            <div v-if="h.versiones.length">
              <dt>{{ t.versionActiva }}</dt>
              <dd data-testid="version-activa">{{ h.activa ?? h.versiones.at(-1) }}</dd>
            </div>
            <template v-if="h.sistema">
              <div>
                <dt>{{ t.versionSistema }}</dt>
                <dd
                  data-testid="version-sistema"
                  :class="{ desconocida: h.sistema.version === null }"
                >
                  {{ h.sistema.version ?? t.versionDesconocida }}
                </dd>
              </div>
              <div>
                <dt>{{ t.ruta }}</dt>
                <dd class="ruta" data-testid="ruta-sistema" :title="h.sistema.ruta">
                  {{ h.sistema.ruta }}
                </dd>
              </div>
            </template>
          </dl>
          <p class="nota">
            {{
              !h.versiones.length
                ? t.notaSistema
                : h.versiones.length > 1
                  ? t.instaladas(h.versiones.length)
                  : t.versionActivaAyuda
            }}
          </p>
          <footer class="pie">
            <NButton
              v-if="h.versiones.length"
              size="small"
              type="warning"
              ghost
              @click="irAVersiones(h.servicio)"
            >
              {{ t.cambiar }}
            </NButton>
            <!-- Solo en el sistema: acción secundaria (verde sin relleno), nunca cambia lo del sistema. -->
            <NButton
              v-else
              size="small"
              type="success"
              ghost
              data-testid="instalar-gestionada"
              @click="irAVersiones(h.servicio)"
            >
              <template #icon
                ><NIcon><CloudDownloadOutline /></NIcon
              ></template>
              {{ t.instalarGestionada }}
            </NButton>
          </footer>
        </article>
      </template>
    </div>

    <EstadoVacio
      v-else-if="!servicios.errorHerramientas"
      pequena
      marco
      :icono="CodeSlashOutline"
      :titulo="t.vacioTitulo"
      :texto="t.vacioTexto"
      data-testid="lenguajes-vacio"
    />
  </section>
</template>

<style scoped>
.error {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
  color: var(--texto-error);
}
.esqueleto {
  border-radius: var(--wc-radio-lg);
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  /* Instalado y listo: borde en el verde de «todo bien» del tema. */
  border-color: color-mix(in srgb, var(--wc-etiqueta-ok) 40%, transparent);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
}
.titulo {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.titulo h3 {
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.datos {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--wc-esp-2);
  margin: 0;
}
.datos dt {
  font-size: var(--wc-texto-xs);
  color: var(--wc-etiqueta-seccion);
}
.datos dd {
  margin: var(--wc-esp-1) 0 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
}
.datos dd.desconocida {
  font-family: inherit;
  color: var(--wc-texto-secundario);
}
/* La ruta se recorta por el principio visible: completa en `title`. */
.datos dd.ruta {
  font-size: var(--wc-texto-xs);
}
.nota {
  margin: 0;
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.pie {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: 28px;
  margin-top: auto;
}
</style>

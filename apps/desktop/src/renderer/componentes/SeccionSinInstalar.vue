<script setup lang="ts">
/**
 * Servicios › «Sin instalar»: todo lo que falta, en tarjetas compactas con una línea de para qué
 * sirve y un «Instalar» que lleva a la pantalla exacta (la pestaña Versiones de ese servicio o
 * lenguaje). Apache y mongosh no tienen pestaña de Versiones: se instalan en un diálogo con el
 * mismo selector de siempre. Lo ya instalado no se repite aquí, tampoco lo que está en el sistema.
 */
import { CloudDownloadOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NModal, NSkeleton } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { ProgresoInstalacion } from '../../shared/api';
import { textos as tx } from '../i18n';
import { useServicios, type InstalableCatalogo } from '../stores/servicios';
import { esServicioConVersiones } from '../stores/versiones';
import { instaladosCargados, TODOS_INSTALABLES } from '../utilidades/agregarServicio';
import { focoInstalar } from '../utilidades/foco';
import { gruposSinInstalar, totalSinInstalar } from '../utilidades/gruposServicios';
import CabeceraGrupo from './CabeceraGrupo.vue';
import FilaInstalar from './FilaInstalar.vue';
import LogoTecnologia from './LogoTecnologia.vue';

const emit = defineEmits<{ versiones: [] }>();

const t = tx.p11b.sinInstalar;
const servicios = useServicios();
const router = useRouter();

/**
 * Listo cuando se sabe qué servicios hay, qué lenguajes gestiona la app (o que falló la lectura)
 * y cuáles están en el sistema: así no asoma un lenguaje que luego resulta estar instalado.
 */
const listo = computed(
  () =>
    instaladosCargados(servicios.instalados) &&
    (servicios.herramientas !== null || servicios.errorHerramientas) &&
    servicios.lenguajesSistema !== null,
);
const candidatos = computed<string[]>(() => [
  ...TODOS_INSTALABLES,
  ...(servicios.herramientas ?? []).map((h) => h.servicio),
]);
/** Lo que se está descargando o falló ahora mismo sigue a la vista hasta que termine. */
const enCurso = computed(
  () =>
    new Set<string>(
      candidatos.value.filter((s) => servicios.progresoDe(s).some((p) => p.fase !== 'listo')),
    ),
);
const grupos = computed(() =>
  gruposSinInstalar(
    servicios.instalados,
    servicios.herramientas,
    enCurso.value,
    servicios.lenguajesSistema,
  ),
);
const total = computed(() => totalSinInstalar(grupos.value));

const tituloGrupo = (clave: (typeof grupos.value)[number]['clave']): string =>
  clave === 'lenguajes' ? t.lenguajes : tx.instalar.grupos[clave];
const nombre = (id: string): string =>
  (tx.instalar.servicios as Record<string, { nombre: string } | undefined>)[id]?.nombre ??
  (tx.versiones.servicios as Record<string, string | undefined>)[id] ??
  id;
const paraQue = (id: string): string =>
  (tx.q5b.agregar.paraQue as Record<string, string | undefined>)[id] ??
  (t.paraQue as Record<string, string | undefined>)[id] ??
  '';

/** La descarga en marcha de ese servicio, si la hay. */
const descarga = (id: string): ProgresoInstalacion | null =>
  servicios.progresoDe(id).find((p) => p.fase !== 'listo' && p.fase !== 'error') ?? null;
/** El último intento falló: la tarjeta dice por qué y ofrece reintentar. */
const fallo = (id: string): ProgresoInstalacion | null =>
  descarga(id) ? null : (servicios.progresoDe(id).find((p) => p.fase === 'error') ?? null);

/** Sin pestaña de Versiones (Apache, mongosh): se instala aquí, en un diálogo. */
const enDialogo = ref<InstalableCatalogo | null>(null);

function instalar(id: string): void {
  if (esServicioConVersiones(id)) {
    void router.push({ name: 'servicios.versiones', params: { servicio: id } });
  } else {
    enDialogo.value = id as InstalableCatalogo;
  }
}

onMounted(() => {
  for (const s of TODOS_INSTALABLES) {
    if (servicios.instalados[s] === undefined) {
      void servicios.cargarInstalados(s).catch(() => undefined);
    }
  }
  void servicios.cargarHerramientas();
  void servicios.cargarLenguajesSistema();
});
</script>

<template>
  <section class="sin-instalar" aria-labelledby="grupo-sin-instalar" data-testid="sin-instalar">
    <CabeceraGrupo
      id="grupo-sin-instalar"
      :titulo="t.titulo"
      :ayuda="t.ayuda"
      :contador="listo ? t.contador(total) : undefined"
    />

    <div
      v-if="!listo"
      class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha"
      aria-busy="true"
      data-testid="sin-instalar-cargando"
    >
      <NSkeleton v-for="n in 3" :key="n" :height="116" :sharp="false" class="esqueleto" />
    </div>

    <!-- Con todo instalado: una sola línea amable, sin tarjetas. -->
    <p v-else-if="!grupos.length" class="linea" data-testid="sin-instalar-vacio">
      <span>{{ tx.q5b.agregar.todoInstalado }}</span>
    </p>

    <template v-else>
      <div v-for="g in grupos" :key="g.clave" class="bloque" :data-foco="g.foco">
        <h3 class="subtitulo">{{ tituloGrupo(g.clave) }}</h3>
        <div class="wc-rejilla-tarjetas wc-rejilla-tarjetas--estrecha">
          <article
            v-for="s in g.servicios"
            :key="s"
            class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija"
            :data-foco="focoInstalar(s)"
            data-testid="tarjeta-sin-instalar"
          >
            <header class="cabeza">
              <span class="wc-icono-tarjeta"><LogoTecnologia :id="s" :tamano="20" /></span>
              <h4 :title="nombre(s)">{{ nombre(s) }}</h4>
            </header>
            <p class="para-que" data-testid="para-que">{{ paraQue(s) }}</p>
            <p v-if="descarga(s)" class="avance" role="status" data-testid="instalando">
              {{ t.instalando(Math.round(descarga(s)!.porcentaje)) }}
            </p>
            <!-- Un fallo se explica en una línea y trae su acción: volver a intentarlo. -->
            <p v-else-if="fallo(s)" class="fallo" role="alert" data-testid="fallo-instalar">
              {{ fallo(s)!.mensaje || t.fallo }}
            </p>
            <footer class="pie">
              <NButton
                v-if="fallo(s)"
                size="small"
                type="primary"
                ghost
                data-testid="reintentar-instalar"
                @click="instalar(s)"
              >
                {{ tx.acciones.reintentar }}
              </NButton>
              <NButton
                v-else
                size="small"
                type="success"
                ghost
                :loading="!!descarga(s)"
                data-testid="instalar"
                @click="instalar(s)"
              >
                <template #icon
                  ><NIcon><CloudDownloadOutline /></NIcon
                ></template>
                {{ tx.acciones.instalar }}
              </NButton>
            </footer>
          </article>
        </div>
      </div>
    </template>

    <p v-if="listo" class="linea otra" data-testid="otra-version">
      <span class="otra-version">{{ tx.q5b.agregar.otraVersion }}</span>
      <NButton text type="primary" size="small" @click="emit('versiones')">
        {{ tx.q5b.agregar.irVersiones }}
      </NButton>
    </p>

    <NModal
      :show="enDialogo !== null"
      preset="card"
      size="small"
      :bordered="false"
      :title="enDialogo ? t.dialogo(nombre(enDialogo)) : ''"
      :style="{ width: '640px', maxWidth: 'calc(100vw - 32px)' }"
      @update:show="(v: boolean) => (enDialogo = v ? enDialogo : null)"
    >
      <FilaInstalar v-if="enDialogo" :servicio="enDialogo" :para-que="paraQue(enDialogo)" />
    </NModal>
  </section>
</template>

<style scoped>
.esqueleto {
  border-radius: var(--wc-radio-lg);
}
.bloque + .bloque {
  margin-top: var(--wc-esp-4);
}
.subtitulo {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  opacity: 0.75;
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.cabeza {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  min-width: 0;
}
.cabeza h4 {
  flex: 1 1 0;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.para-que {
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.avance {
  margin: 0;
  font-size: var(--wc-texto-xs);
  font-variant-numeric: tabular-nums;
}
.fallo {
  margin: 0;
  overflow-wrap: anywhere;
  font-size: var(--wc-texto-xs);
  color: var(--texto-error);
}
.pie {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: 28px;
  margin-top: auto;
}
.linea {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-2);
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.otra {
  margin-top: var(--wc-esp-4);
}
.otra-version {
  color: var(--wc-texto-secundario);
}
</style>

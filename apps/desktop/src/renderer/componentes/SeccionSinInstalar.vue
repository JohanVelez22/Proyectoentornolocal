<script setup lang="ts">
/**
 * Servicios › «Sin instalar»: todo lo que falta, en tarjetas compactas con una línea de para qué
 * sirve. «Instalar la última» busca la versión estable más nueva con huella segura y la instala aquí
 * mismo, con su barra y «Cancelar»; «Elegir versión» lleva a la pestaña Versiones de ese servicio o
 * lenguaje (Apache y mongosh no la tienen: abren un diálogo con el selector de siempre). Lo ya instalado no se repite aquí, tampoco lo que está en el sistema.
 */
import { CheckmarkCircle, CloudDownloadOutline, ListOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NModal, NProgress, NSkeleton, useMessage } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { ProgresoInstalacion } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos as tx } from '../i18n';
import { useInstalarUltima } from '../stores/instalarUltima';
import { useServicios, type InstalableCatalogo } from '../stores/servicios';
import { esServicioConVersiones } from '../stores/versiones';
import { instaladosCargados, TODOS_INSTALABLES } from '../utilidades/agregarServicio';
import { focoInstalar } from '../utilidades/foco';
import { gruposSinInstalar, totalSinInstalar } from '../utilidades/gruposServicios';
import { coincideServicio } from '../utilidades/buscarServicio';
import { nombreSistema, programasSinVersion } from '../utilidades/programasSistema';
import { rellenar } from '../utilidades/avisosTraslado';
import BuscadorServicios from './BuscadorServicios.vue';
import CabeceraGrupo from './CabeceraGrupo.vue';
import FilaInstalar from './FilaInstalar.vue';
import LogoTecnologia from './LogoTecnologia.vue';

const emit = defineEmits<{ versiones: [] }>();

const t = tx.p11b.sinInstalar;
const t18 = tx.r18.sinInstalar;
const servicios = useServicios();
const router = useRouter();
const ultima = useInstalarUltima();
const { ejecutar } = useAccion();
const message = useMessage();

/** Instalado desde esta pantalla: la tarjeta lo dice hasta que se sale de ella. */
const recien = ref(new Set<string>());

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
/** Lo que se descarga, falló o se acaba de instalar aquí sigue a la vista, con su resultado. */
const enCurso = computed(
  () =>
    new Set<string>(
      candidatos.value.filter(
        (s) =>
          ultima.enMarcha.has(s) ||
          recien.value.has(s) ||
          servicios.progresoDe(s).some((p) => p.fase !== 'listo'),
      ),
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
const total = computed(() => totalSinInstalar(grupos.value) - recien.value.size);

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

/** Lo que no se ofrece porque no existe para este sistema: se dice, no se calla. */
const sinVersion = programasSinVersion();
const notaSinVersion = sinVersion.length
  ? rellenar(tx.r21.unix.noDisponibles, {
      sistema: nombreSistema(),
      nombres: sinVersion.map(nombre).join(', '),
    })
  : '';

const busqueda = ref('');
const gruposVistos = computed(() =>
  grupos.value
    .map((g) => ({
      ...g,
      servicios: g.servicios.filter((s) =>
        coincideServicio(busqueda.value, s, nombre(s), paraQue(s), tituloGrupo(g.clave)),
      ),
    }))
    .filter((g) => g.servicios.length > 0),
);

/** La descarga en marcha de ese servicio, si la hay. */
const descarga = (id: string): ProgresoInstalacion | null =>
  servicios.progresoDe(id).find((p) => p.fase !== 'listo' && p.fase !== 'error') ?? null;
/** El último intento falló: la tarjeta dice por qué y ofrece reintentar. */
const fallo = (id: string): ProgresoInstalacion | null =>
  descarga(id) ? null : (servicios.progresoDe(id).find((p) => p.fase === 'error') ?? null);

/** Sin pestaña de Versiones (Apache, mongosh): se instala aquí, en un diálogo. */
const enDialogo = ref<InstalableCatalogo | null>(null);

function elegirVersion(id: string): void {
  if (esServicioConVersiones(id)) {
    void router.push({ name: 'servicios.versiones', params: { servicio: id } });
  } else {
    enDialogo.value = id as InstalableCatalogo;
  }
}

async function instalar(id: string): Promise<void> {
  const version = await ejecutar(`ultima-${id}`, () => ultima.instalar(id));
  if (version === undefined) return;
  if (version === null) {
    message.warning(t18.sinHuella, { duration: 8000 });
    elegirVersion(id);
    return;
  }
  recien.value = new Set([...recien.value, id]);
  if ((TODOS_INSTALABLES as readonly string[]).includes(id)) {
    await ejecutar(`leer-${id}`, () => servicios.cargarInstalados(id as InstalableCatalogo));
  }
  void servicios.cargarHerramientas();
  // ngrok no abre túneles sin la cuenta: su diálogo trae ese paso.
  if (id === 'ngrok') enDialogo.value = 'ngrok';
}

type Seleccion = Parameters<ReturnType<typeof api>['instalador']['cancelar']>[0];
const cancelar = (p: ProgresoInstalacion): Promise<unknown> =>
  ejecutar(`cancelar-${p.servicio}`, () =>
    api().instalador.cancelar({
      servicio: p.servicio as Seleccion['servicio'],
      version: p.version,
    }),
  );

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
      :ayuda="t18.ayuda"
      :contador="listo ? t.contador(total) : undefined"
    />

    <div
      v-if="!listo"
      class="wc-rejilla-tarjetas wc-rejilla-tarjetas--ancha"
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
      <BuscadorServicios v-model="busqueda" :total="totalSinInstalar(gruposVistos)" />
      <div v-for="g in gruposVistos" :key="g.clave" class="bloque" :data-foco="g.foco">
        <h3 class="subtitulo">{{ tituloGrupo(g.clave) }}</h3>
        <div class="wc-rejilla-tarjetas wc-rejilla-tarjetas--ancha">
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
            <!-- Con cifras, barra y porcentaje; mientras se busca la versión, barra en movimiento. -->
            <div
              v-if="descarga(s) || ultima.enMarcha.has(s)"
              class="avance"
              role="status"
              data-testid="instalando"
            >
              <span class="avance-texto">
                <span>{{
                  descarga(s)
                    ? `${tx.instalar.fases[descarga(s)!.fase]} · ${descarga(s)!.version}`
                    : s === 'composer'
                      ? tx.instalaciones.progreso.fases.instalando
                      : t18.buscando
                }}</span>
                <span v-if="descarga(s)" class="porcentaje"
                  >{{ Math.round(descarga(s)!.porcentaje) }} %</span
                >
              </span>
              <NProgress
                type="line"
                :percentage="descarga(s) ? Math.round(descarga(s)!.porcentaje) : 100"
                :class="{ buscando: !descarga(s) }"
                :show-indicator="false"
                :height="6"
                processing
                data-testid="barra-instalar"
              />
            </div>
            <p v-else-if="recien.has(s)" class="hecho" role="status" data-testid="instalado-ahora">
              <NIcon :size="16" aria-hidden="true"><CheckmarkCircle /></NIcon>
              {{ ultima.hechas[s] ? t18.hecha(ultima.hechas[s]!) : tx.instalar.instalados }}
            </p>
            <!-- Un fallo se explica en una línea y trae su acción: volver a intentarlo. -->
            <p v-else-if="fallo(s)" class="fallo" role="alert" data-testid="fallo-instalar">
              {{ fallo(s)!.mensaje || t.fallo }}
            </p>
            <footer v-if="descarga(s)?.fase === 'descargando'" class="pie">
              <NButton
                size="small"
                ghost
                data-testid="cancelar-instalar"
                @click="cancelar(descarga(s)!)"
              >
                {{ tx.acciones.cancelar }}
              </NButton>
            </footer>
            <footer
              v-else-if="!descarga(s) && !ultima.enMarcha.has(s) && !recien.has(s)"
              class="pie"
            >
              <NButton
                size="small"
                type="primary"
                ghost
                data-testid="elegir-version"
                @click="elegirVersion(s)"
              >
                <template #icon
                  ><NIcon><ListOutline /></NIcon
                ></template>
                {{ t18.elegir }}
              </NButton>
              <NButton
                v-if="fallo(s)"
                size="small"
                type="success"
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
                data-testid="instalar"
                @click="instalar(s)"
              >
                <template #icon
                  ><NIcon><CloudDownloadOutline /></NIcon
                ></template>
                {{ t18.ultima }}
              </NButton>
            </footer>
          </article>
        </div>
      </div>
    </template>

    <p v-if="listo && notaSinVersion" class="linea otra" data-testid="sin-version-sistema">
      <span class="otra-version">{{ notaSinVersion }}</span>
    </p>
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
  color: var(--wc-etiqueta-seccion);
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
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin-top: auto;
  font-size: var(--wc-texto-xs);
}
.avance-texto {
  display: flex;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  color: var(--wc-texto-secundario);
}
.porcentaje {
  flex: none;
  font-variant-numeric: tabular-nums;
}
/* Sin cifras todavía: la barra llena y suave dice «en marcha», no un porcentaje inventado. */
.buscando {
  opacity: 0.45;
}
.hecho {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  min-height: 28px;
  margin: auto 0 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  color: var(--texto-ok);
}
.fallo {
  margin: 0;
  overflow-wrap: anywhere;
  font-size: var(--wc-texto-xs);
  color: var(--texto-error);
}
.pie {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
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

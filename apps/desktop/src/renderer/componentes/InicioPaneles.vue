<script setup lang="ts">
/**
 * PROTOTIPO (G5c) de Inicio en paneles, para que el usuario elija entre esta disposición y la
 * actual. Solo se ve con `#/?disposicion=paneles`; el Inicio por omisión no cambia. Reutiliza los
 * almacenes y componentes de siempre (servicios, sitios, métricas, copias, avisos): no pide nada
 * nuevo al núcleo.
 */
import { Add, ArrowForward, CloudDone, CloudOffline, CloudUploadOutline } from '@vicons/ionicons5';
import { NButton, NIcon, NTag } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { textoAviso } from '../../shared/textosAvisos';
import { solicitudes } from '../composables/solicitudes';
import { formatearFecha, idioma, localeIntl, textos } from '../i18n';
import { useAvisos } from '../stores/avisos';
import { useCopias } from '../stores/copias';
import { useMetricas } from '../stores/metricas';
import { useProblemas } from '../stores/problemas';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import { haceTiempo, tonoCopias } from '../utilidades/copias';
import { destinoServicio, destinoSitio } from '../utilidades/foco';
import { formatoBps, formatoPorcentaje } from '../utilidades/metricas';
import { nombreServicio } from '../utilidades/nombreServicio';
import EnlaceManual from './EnlaceManual.vue';
import EstadoPunto from './EstadoPunto.vue';
import GraficaLinea from './GraficaLinea.vue';

const t = textos.inicio;
const tp = textos.inicio.paneles;
const tr = textos.panel;
const router = useRouter();
const servicios = useServicios();
const sitios = useSitios();
const metricas = useMetricas();
const copias = useCopias();
const avisos = useAvisos();
const problemas = useProblemas();

onMounted(() => {
  metricas.entrar();
  copias.iniciar();
});
onBeforeUnmount(() => metricas.salir());

/** Servicios propios (los externos los gestiona otro programa): encendidos primero. */
const ORDEN = { error: 0, iniciando: 1, encendido: 2, apagado: 3, externo: 4 } as const;
const listaServicios = computed(() =>
  servicios.visibles
    // Los mismos que cuenta el resumen: sin externos y FTP solo si está encendido.
    .filter((s) => s.estado !== 'externo' && (s.id !== 'ftp' || s.estado === 'encendido'))
    .slice()
    .sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado])
    .slice(0, 7),
);

/** Los últimos agregados primero (el núcleo los guarda en orden de alta). */
const recientes = computed(() => sitios.lista.slice(-6).reverse());

const m = computed(() => metricas.ultima);
const ramPct = computed(() =>
  m.value && m.value.ramTotal > 0 ? (m.value.ramUsada / m.value.ramTotal) * 100 : 0,
);
const serieCpu = computed(() => metricas.serie.map((x) => x.cpu));
const serieRam = computed(() =>
  metricas.serie.map((x) => (x.ramTotal > 0 ? (x.ramUsada / x.ramTotal) * 100 : 0)),
);

const tonoCopia = computed(() => tonoCopias(copias.estado));
const lineaCopias = computed(() => {
  const e = copias.estado;
  if (!e) return textos.copias.inicio.sin;
  const tc = textos.copias.inicio;
  switch (tonoCopia.value) {
    case 'ok':
      return tc.ok(haceTiempo(e.ultima!.fecha, localeIntl.value));
    case 'error':
      return tc.error(haceTiempo(e.ultima!.fecha, localeIntl.value));
    case 'incompleta':
      return textos.p11c.respaldo.tituloCopia;
    case 'curso':
      return tc.curso;
    case 'nunca':
      return tc.nunca;
    default:
      return tc.sin;
  }
});

/** Primero los problemas vigentes (los mismos de Inicio) y luego los últimos avisos; 5 como mucho. */
const ultimosAvisos = computed(() =>
  [
    ...problemas.lista.map((p) => ({
      id: `p:${p.clave}`,
      texto: p.texto,
      fecha: '',
      tono: p.tipo,
    })),
    ...avisos.lista.map((a) => ({
      id: a.id,
      texto: textoAviso(idioma.value, a).titulo,
      fecha: formatearFecha(a.fecha, { dateStyle: 'short', timeStyle: 'short' }),
      tono: a.nivel,
    })),
  ].slice(0, 5),
);

function nuevoProyecto(): void {
  solicitudes.nuevoProyecto = true;
  void router.push({ name: 'proyectos' });
}
</script>

<template>
  <div class="inicio-paneles">
    <div class="wc-cabecera-vista">
      <p class="wc-descripcion-vista">
        <NTag size="small" type="info" :bordered="false" class="marca">{{ tp.prototipo }}</NTag>
        {{ tp.nota }} <EnlaceManual />
      </p>
      <NButton size="small" type="primary" ghost class="nuevo-proyecto" @click="nuevoProyecto">
        <template #icon
          ><NIcon><Add /></NIcon
        ></template>
        {{ textos.nuevoProyecto.boton }}
      </NButton>
    </div>

    <div class="rejilla">
      <!-- Servicios -->
      <section class="panel p-servicios" :aria-label="textos.nav.servicios">
        <header class="cabeza">
          <h2>{{ textos.nav.servicios }}</h2>
          <span class="cifra"
            >{{ servicios.resumen.encendidos }}
            <small>{{ t.tiles.serviciosDe(servicios.resumen.propios) }}</small></span
          >
        </header>
        <ul v-if="listaServicios.length" class="filas">
          <li v-for="s in listaServicios" :key="s.id">
            <button type="button" class="fila" @click="router.push(destinoServicio(s.id))">
              <EstadoPunto :estado="s.estado" solo-punto />
              <span class="nombre">{{ nombreServicio(s.nombre) }}</span>
              <span class="meta">{{ s.puertos[0] ?? '' }}</span>
            </button>
          </li>
        </ul>
        <p v-else class="vacio">{{ tp.sinServicios }}</p>
        <footer class="pie">
          <NButton
            size="small"
            quaternary
            class="wc-boton-neutro"
            icon-placement="right"
            @click="router.push({ name: 'servicios' })"
          >
            <template #icon
              ><NIcon><ArrowForward /></NIcon
            ></template>
            {{ tp.verTodo }}
          </NButton>
        </footer>
      </section>

      <!-- Proyectos recientes -->
      <section class="panel p-proyectos" :aria-label="tp.proyectosRecientes">
        <header class="cabeza">
          <h2>{{ tp.proyectosRecientes }}</h2>
          <span class="cifra">{{ sitios.lista.length }}</span>
        </header>
        <ul v-if="recientes.length" class="filas">
          <li v-for="s in recientes" :key="s.id">
            <button type="button" class="fila" @click="router.push(destinoSitio(s.id))">
              <span class="nombre">{{ s.nombre || s.dominio }}</span>
              <span class="meta">{{ s.dominio }}</span>
              <NTag size="small" :bordered="false" class="tipo">{{
                textos.sitios.tipos[s.tipo] ?? s.tipo
              }}</NTag>
            </button>
          </li>
        </ul>
        <p v-else class="vacio">{{ tp.sinProyectos }}</p>
        <footer class="pie">
          <NButton
            size="small"
            quaternary
            class="wc-boton-neutro"
            icon-placement="right"
            @click="router.push({ name: 'proyectos' })"
          >
            <template #icon
              ><NIcon><ArrowForward /></NIcon
            ></template>
            {{ tp.verTodo }}
          </NButton>
        </footer>
      </section>

      <!-- Recursos del sistema -->
      <section class="panel p-recursos" :aria-label="tr.titulo">
        <header class="cabeza">
          <h2>{{ tr.titulo }}</h2>
          <span class="nota">{{ metricas.muestreando ? tr.ventana : tr.pausado }}</span>
        </header>
        <div class="metricas">
          <div class="metrica">
            <div class="metrica-cabeza">
              <span>{{ tr.cpu }}</span>
              <strong>{{ m ? formatoPorcentaje(m.cpu) : '—' }}</strong>
            </div>
            <GraficaLinea
              :series="[{ valores: serieCpu, color: '#6470e0' }]"
              :max="100"
              :alto="44"
              :etiqueta="tr.graficaCpu(m ? formatoPorcentaje(m.cpu) : '—')"
            />
          </div>
          <div class="metrica">
            <div class="metrica-cabeza">
              <span>{{ tr.ram }}</span>
              <strong>{{ m ? formatoPorcentaje(ramPct) : '—' }}</strong>
            </div>
            <GraficaLinea
              :series="[{ valores: serieRam, color: '#0ea5e9' }]"
              :max="100"
              :alto="44"
              :etiqueta="tr.graficaRam(m ? formatoPorcentaje(ramPct) : '—')"
            />
          </div>
        </div>
        <p class="red">
          <span>{{ tr.red }}</span>
          <span class="meta"
            >{{ tr.bajada }} {{ m ? formatoBps(m.red.rxBps) : '—' }} · {{ tr.subida }}
            {{ m ? formatoBps(m.red.txBps) : '—' }}</span
          >
        </p>
      </section>

      <!-- Copias y avisos -->
      <div class="columna">
        <section class="panel p-copias" :aria-label="tp.copias">
          <header class="cabeza">
            <h2>{{ tp.copias }}</h2>
          </header>
          <button
            type="button"
            class="fila copia"
            :class="`tono-${tonoCopia}`"
            @click="router.push({ name: 'ajustes', query: { foco: 'copias' } })"
          >
            <NIcon :size="16" aria-hidden="true"
              ><CloudDone v-if="tonoCopia === 'ok'" /><CloudOffline
                v-else-if="tonoCopia === 'error'" /><CloudUploadOutline v-else
            /></NIcon>
            <span class="nombre">{{ lineaCopias }}</span>
          </button>
        </section>

        <section class="panel p-avisos" :aria-label="tp.avisosRecientes">
          <header class="cabeza">
            <h2>{{ tp.avisosRecientes }}</h2>
            <NTag v-if="problemas.total" size="small" type="warning" :bordered="false">{{
              problemas.total
            }}</NTag>
          </header>
          <ul v-if="ultimosAvisos.length" class="filas">
            <li v-for="a in ultimosAvisos" :key="a.id" class="aviso" :class="`tono-${a.tono}`">
              <span class="nombre">{{ a.texto }}</span>
              <span class="meta">{{ a.fecha }}</span>
            </li>
          </ul>
          <p v-else class="vacio">{{ tp.sinAvisos }}</p>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nuevo-proyecto {
  flex: none;
}
.marca {
  margin-right: var(--wc-esp-2);
  vertical-align: 1px;
}
/* 12 columnas: servicios 5 + proyectos 7; recursos 7 + copias y avisos 5. */
.rejilla {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: var(--wc-esp-4);
  align-items: stretch;
}
.p-servicios {
  grid-column: span 5;
}
.p-proyectos {
  grid-column: span 7;
}
.p-recursos {
  grid-column: span 7;
}
.columna {
  grid-column: span 5;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
  min-width: 0;
}
.columna .p-avisos {
  flex: 1;
}
.panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-lg);
  background: var(--wc-superficie-tarjeta);
}
.cabeza {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  margin-bottom: var(--wc-esp-3);
}
.cabeza h2 {
  margin: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.cifra {
  font-size: var(--wc-texto-xl);
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}
.cifra small {
  font-size: var(--wc-texto-xs);
  font-weight: 400;
  color: var(--wc-texto-secundario);
}
.nota,
.meta {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.meta {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.filas {
  list-style: none;
  margin: 0;
  padding: 0;
  flex: 1;
}
.filas li + li {
  border-top: 1px solid var(--wc-borde-suave);
}
.fila {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  width: 100%;
  padding: var(--wc-esp-2) var(--wc-esp-1);
  border: 0;
  border-radius: var(--wc-radio-md);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.fila:hover {
  background: var(--wc-superficie-hundida);
}
.fila:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.nombre {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-sm);
}
.tipo {
  flex: none;
}
.pie {
  display: flex;
  justify-content: flex-end;
  margin-top: var(--wc-esp-2);
}
.vacio {
  flex: 1;
  margin: var(--wc-esp-2) 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.metricas {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wc-esp-4);
}
.metrica-cabeza {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
}
.metrica-cabeza strong {
  font-variant-numeric: tabular-nums;
}
.red {
  display: flex;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  margin: var(--wc-esp-3) 0 0;
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde-suave);
  font-size: var(--wc-texto-sm);
}
.copia.tono-ok .n-icon {
  color: var(--texto-ok);
}
.copia.tono-error {
  color: var(--texto-error);
}
.aviso {
  display: flex;
  align-items: baseline;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-1);
}
.aviso .nombre {
  white-space: normal;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.aviso.tono-error .nombre {
  color: var(--texto-error);
}
.aviso.tono-aviso .nombre {
  color: var(--texto-aviso);
}
@media (max-width: 1080px) {
  .p-servicios,
  .p-recursos {
    grid-column: span 6;
  }
  .p-proyectos,
  .columna {
    grid-column: span 6;
  }
}
@media (max-width: 760px) {
  .p-servicios,
  .p-proyectos,
  .p-recursos,
  .columna {
    grid-column: 1 / -1;
  }
}
</style>

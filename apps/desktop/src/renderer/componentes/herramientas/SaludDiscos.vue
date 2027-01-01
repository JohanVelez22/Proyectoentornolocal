<script setup lang="ts">
import { Refresh, ShieldCheckmark } from '@vicons/ionicons5';
import { NButton, NCollapse, NCollapseItem, NIcon, NSpin, NTag, NTooltip } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { UMBRALES_DISCO } from '@pel/core';
import type { DiscoSalud, FormatoUnidad, ResultadoSalud } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { formatearFecha, textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';
import { rutaConFoco } from '../../utilidades/foco';
import { estiloDeDisco, NOMBRE_ESTILO } from '../../utilidades/formatoDisco';
import EventosDisco from './EventosDisco.vue';
import {
  TONO_VEREDICTO,
  type FilaContador,
  etiquetasDisco,
  fichaDeDisco,
  filasContadores,
  hayDatosDeAdministrador,
  nombreDisco,
  pideRespaldo,
  textoDatoConservado,
  textoMotivo,
  textoUnidades,
  textoVeredicto,
} from '../../utilidades/saludDiscos';
import { nivelSaludDisco } from '../../utilidades/calidad';
import InsigniaCalidad from '../InsigniaCalidad.vue';

/**
 * «Salud de los discos» (D57): solo lectura y sin instalar nada. La lectura con permisos de
 * administrador (UAC) es opcional y SOLO ocurre al pulsar su botón.
 */
const t = textos.herramientas.entorno.discos;
const { ejecutar, leerDatos, ocupado } = useAccion();
const router = useRouter();
const textoRespaldo = textos.avisos.hacerRespaldo;
const fechaCorta = (iso: string): string =>
  formatearFecha(iso, { dateStyle: 'short', timeStyle: 'short' });

const resultado = ref<ResultadoSalud | null>(null);
/** Formato de las unidades (GPT/MBR, NTFS…); vacío si no se pudo leer: entonces no se muestra. */
const formatos = ref<FormatoUnidad[]>([]);

const criterios = computed(() => {
  const n = {
    desgaste: UMBRALES_DISCO.desgasteAtencion,
    ssd: UMBRALES_DISCO.temperaturaSsdAtencion,
    hdd: UMBRALES_DISCO.temperaturaHddAtencion,
  };
  return [
    t.criterios.critico,
    rellenar(t.criterios.atencion, n),
    t.criterios.bien,
    t.criterios.noDisponible,
  ];
});

const discos = computed(() =>
  (resultado.value?.discos ?? []).map((d) => ({
    d,
    nombre: nombreDisco(d, t),
    etiquetas: etiquetasDisco(d, t),
    unidades: textoUnidades(d, t, formatos.value),
    estilo: estiloDeDisco(formatos.value, d),
    veredicto: textoVeredicto(d, t),
    motivos: d.motivos.map((m) => textoMotivo(d, m, t)),
    conservado: textoDatoConservado(d, t, fechaCorta),
    respaldo: pideRespaldo(d),
    pideAdmin: !resultado.value?.conAdmin && d.motivoSinContadores === 'admin',
    ficha: fichaDeDisco(d, resultado.value?.prediccion ?? 'no_disponible', t),
    ...resumirFilas(d),
  })),
);

/**
 * Sin ningún contador (USB, RAID o falta de permisos) no se repite ocho veces el mismo «No
 * disponible»: va una sola línea con el motivo y, aparte, la predicción de fallo.
 */
function resumirFilas(d: DiscoSalud): { sinContadores: string | null; filas: FilaContador[] } {
  const todas = filasContadores(d, resultado.value?.prediccion ?? 'no_disponible', t);
  if (d.contadores !== null) return { sinContadores: null, filas: todas };
  // En un HDD el desgaste «No aplica»: es una respuesta, no una falta de datos.
  const desgasteHdd = d.medio === 'hdd' ? todas.filter((f) => f.clave === 'desgaste') : [];
  return {
    sinContadores: todas[0]?.valor ?? t.noDisponible,
    filas: [...desgasteHdd, ...todas.slice(-1)],
  };
}

const pideAdmin = computed(
  () =>
    !!resultado.value &&
    !resultado.value.conAdmin &&
    hayDatosDeAdministrador(resultado.value.discos),
);

/** El formato es un dato aparte y nunca falla: si no llega, simplemente no se muestra. */
function cargarFormato(): void {
  void Promise.resolve()
    .then(() => api().herramientas.formatoUnidades())
    .then((l) => (formatos.value = l))
    .catch(() => undefined);
}

async function cargar(): Promise<void> {
  // La lectura de administrador va primero en el núcleo: esta llegaría después y la pisaría.
  if (ocupado('discosAdmin')) return;
  cargarFormato();
  const r = await leerDatos('discos', () => api().herramientas.saludDiscos());
  if (r) resultado.value = r;
}

/** «Hacer respaldo ahora»: Ajustes › Respaldo y perfiles (siempre tiene contenido, a diferencia de Bases de datos sin motor). */
function irARespaldos(): void {
  void router.push(rutaConFoco('ajustes', 'perfiles'));
}

/** Pide el UAC de Windows: solo por este clic, nunca por su cuenta. */
async function leerAdmin(): Promise<void> {
  const r = await ejecutar('discosAdmin', () => api().herramientas.saludDiscosAdmin());
  if (r) resultado.value = r;
}

onMounted(() => void cargar());
</script>

<template>
  <div data-testid="salud-discos">
    <!-- El título «Salud de discos» ya lo lleva la cabecera del cajón: no se repite (F17). -->
    <p class="herr-tenue intro">{{ t.intro }}</p>
    <div class="herr-fila acciones">
      <NButton
        type="info"
        ghost
        size="small"
        :loading="ocupado('discos')"
        :disabled="ocupado('discosAdmin')"
        data-testid="discos-actualizar"
        @click="cargar"
      >
        <template #icon
          ><NIcon><Refresh /></NIcon
        ></template>
        {{ t.actualizar }}
      </NButton>
      <NButton
        type="warning"
        ghost
        size="small"
        :loading="ocupado('discosAdmin')"
        :disabled="ocupado('discos')"
        data-testid="discos-admin"
        @click="leerAdmin"
      >
        <template #icon
          ><NIcon><ShieldCheckmark /></NIcon
        ></template>
        {{ t.leerAdmin }}
      </NButton>
    </div>
    <p class="herr-tenue">{{ t.leerAdminAyuda }}</p>

    <NSpin v-if="!resultado && ocupado('discos')" :size="18" />
    <p v-else-if="resultado && discos.length === 0" class="herr-tenue">{{ t.sinDiscos }}</p>

    <ul v-if="discos.length" class="lista" data-testid="discos-lista">
      <li v-for="x in discos" :key="x.d.clave" class="disco" :data-veredicto="x.d.veredicto">
        <div class="cabecera">
          <strong class="nombre">{{ x.nombre }}</strong>
          <NTag size="small" :type="TONO_VEREDICTO[x.d.veredicto]" :bordered="false" round>
            {{ x.veredicto }}
          </NTag>
        </div>
        <div class="herr-fila etiquetas">
          <NTag v-for="e in x.etiquetas" :key="e" size="small" :bordered="false">{{ e }}</NTag>
          <NTooltip v-if="x.estilo" :style="{ maxWidth: '320px' }">
            <template #trigger>
              <NTag
                size="small"
                :bordered="false"
                tabindex="0"
                :aria-label="`${t.formato.particion}: ${NOMBRE_ESTILO[x.estilo]}. ${t.formato.ayuda[x.estilo]}`"
                data-testid="disco-particion"
              >
                {{ NOMBRE_ESTILO[x.estilo] }}
              </NTag>
            </template>
            <strong>{{ t.formato.particion }}: {{ NOMBRE_ESTILO[x.estilo] }}</strong
            ><br />{{ t.formato.ayuda[x.estilo] }}
          </NTooltip>
          <NTag v-if="x.d.contieneDatos" size="small" type="info" :bordered="false">
            {{ t.datosWolf }}
          </NTag>
          <NTag v-if="x.d.contieneProyectos" size="small" type="info" :bordered="false">
            {{ t.proyectos }}
          </NTag>
        </div>
        <p class="herr-tenue" data-testid="disco-unidades">{{ x.unidades }}</p>
        <ul v-if="x.motivos.length" class="motivos">
          <li v-for="(m, i) in x.motivos" :key="i">{{ m }}</li>
        </ul>
        <p v-if="x.conservado" class="herr-tenue" data-testid="dato-conservado">
          {{ x.conservado }}
        </p>
        <div v-if="x.respaldo" class="herr-fila">
          <NButton
            type="primary"
            size="small"
            ghost
            data-testid="disco-respaldo"
            @click="irARespaldos"
          >
            {{ textoRespaldo }}
          </NButton>
        </div>
        <div class="ficha" data-testid="disco-ficha">
          <div class="barras">
            <div class="barra-bloque">
              <div class="barra-cab">
                <span>{{ t.ficha.salud }}</span>
                <strong data-testid="disco-salud-pct">{{
                  x.ficha.saludPct === null ? t.noDisponible : `${x.ficha.saludPct} %`
                }}</strong>
                <InsigniaCalidad
                  v-if="nivelSaludDisco(x.ficha.nivel)"
                  :nivel="nivelSaludDisco(x.ficha.nivel)!"
                  :texto="x.ficha.nivelTexto"
                />
                <span v-else class="nivel">{{ x.ficha.nivelTexto }}</span>
                <span class="herr-tenue" data-testid="disco-estimacion">{{
                  t.ficha.estimadoWolf
                }}</span>
              </div>
              <div
                class="barra"
                role="progressbar"
                :aria-label="t.ficha.salud"
                aria-valuemin="0"
                aria-valuemax="100"
                :aria-valuenow="x.ficha.saludPct ?? undefined"
                :aria-valuetext="
                  x.ficha.saludPct === null
                    ? t.noDisponible
                    : `${x.ficha.saludPct} % · ${x.ficha.nivelTexto}`
                "
              >
                <span
                  class="relleno"
                  :class="`nivel-${x.ficha.nivel}`"
                  :style="{ width: `${x.ficha.saludPct ?? 0}%` }"
                />
              </div>
            </div>
            <div class="barra-bloque">
              <div class="barra-cab">
                <span>{{ t.ficha.rendimiento }}</span>
                <strong data-testid="disco-rendimiento-pct">{{
                  x.ficha.rendimientoPct === null ? t.noDisponible : `${x.ficha.rendimientoPct} %`
                }}</strong>
                <span class="herr-tenue">{{ t.ficha.estimado }}</span>
              </div>
              <div
                class="barra"
                role="progressbar"
                :aria-label="t.ficha.rendimiento"
                aria-valuemin="0"
                aria-valuemax="100"
                :aria-valuenow="x.ficha.rendimientoPct ?? undefined"
              >
                <span
                  class="relleno neutro"
                  :style="{ width: `${x.ficha.rendimientoPct ?? 0}%` }"
                />
              </div>
              <small v-if="x.ficha.rendimientoNota" class="herr-tenue">{{
                x.ficha.rendimientoNota
              }}</small>
            </div>
          </div>
          <p class="explicacion">{{ x.ficha.explicacion }}</p>
          <p class="recomendacion">
            <strong>{{ x.ficha.recomendacion }}</strong>
          </p>
          <dl class="datos-ficha">
            <div v-for="f in x.ficha.datos" :key="f.clave" class="dato">
              <dt>{{ f.etiqueta }}</dt>
              <dd :class="{ sin: !f.disponible }">
                {{ f.valor }}
                <small v-if="f.nota" class="herr-tenue">{{ f.nota }}</small>
              </dd>
            </div>
          </dl>
          <NCollapse>
            <NCollapseItem :title="t.ficha.atributos" name="atributos">
              <table class="wc-tabla atributos">
                <thead>
                  <tr>
                    <th>{{ t.ficha.colAtributo }}</th>
                    <th>{{ t.ficha.colValor }}</th>
                    <th>{{ t.ficha.colEstado }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="a in x.ficha.atributos" :key="a.clave">
                    <td>{{ a.etiqueta }}</td>
                    <td :class="{ sin: a.estado === 'sinDato' }">{{ a.valor }}</td>
                    <td>
                      <span class="estado" :class="`estado-${a.estado}`">{{ a.estadoTexto }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </NCollapseItem>
          </NCollapse>
          <p class="herr-tenue">{{ t.ficha.estimacion }}</p>
        </div>
        <div v-if="x.pideAdmin" class="aviso-admin" role="note" data-testid="disco-sin-admin">
          <div class="aviso-admin-texto">
            <strong>{{ t.sinAdmin.titulo }}</strong>
            <p>{{ t.sinAdmin.texto }}</p>
            <p class="herr-tenue">{{ t.sinAdmin.conocido }}</p>
          </div>
          <NButton
            type="primary"
            size="medium"
            :loading="ocupado('discosAdmin')"
            :disabled="ocupado('discos')"
            data-testid="disco-leer-admin"
            @click="leerAdmin"
          >
            <template #icon
              ><NIcon><ShieldCheckmark /></NIcon
            ></template>
            {{ t.leerAdmin }}
          </NButton>
        </div>
        <p
          v-else-if="x.sinContadores"
          class="herr-tenue sin-contadores"
          data-testid="sin-contadores"
        >
          {{ x.sinContadores }}
        </p>
      </li>
    </ul>

    <p v-if="pideAdmin" class="herr-tenue" data-testid="discos-pide-admin">
      {{ t.requiereAdminAviso }}
    </p>
    <p v-if="resultado?.conAdmin" class="herr-tenue">{{ t.leidoAdmin }}</p>
    <p v-if="resultado" class="herr-tenue">
      {{ formatearFecha(resultado.leidoEn, { dateStyle: 'short', timeStyle: 'short' }) }}
    </p>

    <!-- Los eventos del disco son parte de la salud de los discos (G2i), no del resto del entorno. -->
    <div class="eventos-bajo">
      <EventosDisco />
    </div>

    <NCollapse class="criterios">
      <NCollapseItem :title="t.criterios.titulo" name="criterios">
        <ul class="motivos">
          <li v-for="(c, i) in criterios" :key="i">{{ c }}</li>
        </ul>
      </NCollapseItem>
    </NCollapse>
    <p class="herr-tenue">{{ t.nota }}</p>
    <p class="herr-tenue">{{ t.privacidad }}</p>
  </div>
</template>

<style scoped>
.titulo {
  margin: 0 0 var(--wc-esp-1);
  font-size: 14px;
  font-weight: 600;
}
.intro {
  margin-bottom: var(--wc-esp-2);
}
.acciones {
  margin-bottom: 6px;
}
.eventos-bajo {
  margin: var(--wc-esp-3) 0;
  padding-top: var(--wc-esp-3);
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
}
.lista {
  list-style: none;
  margin: var(--wc-esp-3) 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.disco {
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-left-width: 4px;
  border-radius: 10px;
  padding: 10px var(--wc-esp-3);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.disco[data-veredicto='bien'] {
  border-left-color: var(--texto-ok, #18a058);
}
.disco[data-veredicto='atencion'] {
  border-left-color: #f0a020;
}
.disco[data-veredicto='critico'] {
  border-left-color: var(--texto-error, #d03050);
}
.cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
.nombre {
  font-size: 14px;
  word-break: break-word;
}
.motivos {
  margin: 0;
  padding-left: 18px;
  font-size: 12.5px;
}
.contadores {
  font-size: 12.5px;
}
.contadores dd {
  font-family: inherit;
  word-break: normal;
  overflow-wrap: break-word;
}
.contadores dd.sin {
  opacity: 0.7;
  font-style: italic;
}
.sin-contadores {
  font-style: italic;
}
.aviso-admin {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3) var(--wc-esp-4);
  flex-wrap: wrap;
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-left: 4px solid var(--acento);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.aviso-admin-texto {
  flex: 1 1 320px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: 13px;
}
.aviso-admin-texto p {
  margin: 0;
}
.criterios {
  margin-top: var(--wc-esp-1);
}
.ficha {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.barras {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--wc-esp-3);
}
.barra-cab {
  display: flex;
  align-items: baseline;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
  font-size: 13px;
}
.barra {
  height: 10px;
  margin: var(--wc-esp-1) 0;
  border-radius: 6px;
  background: rgba(var(--wc-tinte-rgb), 0.22);
  overflow: hidden;
}
.relleno {
  display: block;
  height: 100%;
  border-radius: 6px;
  background: var(--acento);
}
.relleno.nivel-excelente,
.relleno.nivel-buena {
  background: var(--wc-calidad-alta);
}
.relleno.nivel-regular {
  background: var(--wc-calidad-media);
}
.relleno.nivel-mala {
  background: var(--wc-calidad-baja);
}
.nivel {
  font-weight: 600;
}
.nivel-excelente,
.nivel-buena {
  color: var(--texto-ok);
}
.nivel-regular {
  color: var(--texto-aviso);
}
.nivel-mala {
  color: var(--texto-error);
}
.explicacion,
.recomendacion {
  margin: 0;
  font-size: 13px;
}
.datos-ficha {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--wc-esp-2) var(--wc-esp-4);
  margin: 0;
}
.dato dt {
  font-size: 12px;
  opacity: 0.8;
}
.dato dd {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
}
.dato dd.sin {
  font-weight: 400;
  font-style: italic;
}
.dato dd small {
  display: block;
  font-weight: 400;
  font-style: normal;
}
.atributos {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.atributos th,
.atributos td {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  text-align: start;
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
}
.atributos td.sin {
  font-style: italic;
  opacity: 0.8;
}
.estado {
  font-weight: 600;
}
.estado-ok {
  color: var(--texto-ok);
}
.estado-atencion {
  color: var(--texto-aviso);
}
.estado-critico {
  color: var(--texto-error);
}
.estado-sinDato {
  opacity: 0.8;
}
</style>

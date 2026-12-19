<script setup lang="ts">
import { Medkit, Pulse, ShieldCheckmark } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NIcon,
  NModal,
  NSpace,
  NSwitch,
  NTag,
  useMessage,
} from 'naive-ui';
import { ACUERDOS_WINGET_VCREDIST } from '@pel/core';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { Hallazgo, Reparacion } from '../../shared/api';
import { api } from '../api';
import ProyectosPorArreglar from '../componentes/ProyectosPorArreglar.vue';
import AvisoAcuerdosWinget from '../componentes/AvisoAcuerdosWinget.vue';
import EstadoVacio from '../componentes/EstadoVacio.vue';
import SubPestanas from '../componentes/SubPestanas.vue';
import TarjetaHallazgo from '../componentes/TarjetaHallazgo.vue';
import { useAccion } from '../composables/useAccion';
import { useFoco } from '../composables/useFoco';
import { textos } from '../i18n';
import { useDoctor } from '../stores/doctor';
import { rutaConFoco } from '../utilidades/foco';
import { textoReparacion } from '../utilidades/doctor';
import type { AccesoDoctor } from '../utilidades/accesosDoctor';
import { irDesde, restaurarDesplazamiento, tomarRetorno } from '../composables/origenNavegacion';
import { solicitudes } from '../composables/solicitudes';
import { traducirError } from '../utilidades/errores';
import EnlaceManual from '../componentes/EnlaceManual.vue';

const t = textos.doctor;
/** Q10: la revisión y la confianza de certificados son cosas distintas: sub-pestañas, no un scroll largo. */
const tq = textos.q10.doctor;
const subpestana = ref<'revision' | 'confianza'>('revision');
const opcionesSub = computed(() => [
  { value: 'revision', label: tq.revision },
  { value: 'confianza', label: tq.confianza },
]);
const tv = textos.estadosVacios;
const router = useRouter();
const tc = textos.doctor.confianza;
const doctor = useDoctor();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();
useFoco();

// Desde un error («Buscar la causa con Doctor»): llega ya con la revisión pedida.
function revisarSiSePidio(): void {
  if (!router.currentRoute?.value?.query?.['revisar']) return;
  void router.replace({ name: 'doctor' });
  if (!doctor.revisando) void ejecutar('revisar', () => doctor.revisar());
}

onMounted(() => {
  // Al volver de un acceso («Volver a Doctor»): el mismo desplazamiento y el elemento desde el que
  // se salió a la vista (su detalle sigue abierto: el estado vive en el store).
  const retorno = tomarRetorno('doctor');
  void ejecutar('cargar', () => doctor.cargar()).then(() => {
    revisarSiSePidio();
    if (!retorno) return;
    restaurarDesplazamiento(retorno.scroll);
    if (retorno.scroll <= 0 && retorno.foco) {
      void nextTick(() =>
        document
          .querySelector(`[data-foco="${retorno.foco}"]`)
          ?.scrollIntoView({ block: 'center' }),
      );
    }
  });
  void doctor.cargarConfianza().catch(() => undefined);
});

/* ───────────── Reparación con diálogo ───────────── */

interface Pedido {
  hallazgo: Hallazgo;
  reparacion: Reparacion;
  alternativa: boolean;
}
const pedido = ref<Pedido | null>(null);

function pedir(h: Hallazgo, alternativa: boolean): void {
  const reparacion = alternativa ? h.alternativa : h.reparacion;
  if (!reparacion || reparacion.soloInforma) return;
  pedido.value = { hallazgo: h, reparacion, alternativa };
  // Reglas del cortafuegos: todas empiezan marcadas; el usuario desmarca las que no quiere tocar.
  marcadas.value = new Set((h.elementos ?? []).map((e) => e.clave));
}

/** Elementos que el usuario puede marcar o desmarcar en el diálogo (D46). */
const marcadas = ref<Set<string>>(new Set());
function alternar(clave: string, v: boolean): void {
  const n = new Set(marcadas.value);
  if (v) n.add(clave);
  else n.delete(clave);
  marcadas.value = n;
}

const puertoNuevo = computed(() => {
  const p = pedido.value;
  if (!p || p.reparacion.id !== 'cambiar-puerto') return null;
  return p.hallazgo.datos['alternativo'] ?? null;
});

/** Hallazgo con elementos (reglas del cortafuegos, D46): el diálogo los lista, uno por uno, con casilla. */
const conLista = computed(() => (pedido.value?.hallazgo.elementos?.length ?? 0) > 0);
const sinSeleccion = computed(() => conLista.value && marcadas.value.size === 0);

/** Única vía a `reparar`: el botón "Aplicar" del diálogo, que pasa la confirmación explícita. */
function aplicar(): void {
  const p = pedido.value;
  if (!p) return;
  pedido.value = null;
  const alternativa = p.alternativa ? 'cambiar-puerto' : undefined;
  if (p.hallazgo.elementos?.length) {
    // Solo lo marcado, en el orden en que se mostró.
    const marcado = p.hallazgo.elementos.filter((e) => marcadas.value.has(e.clave));
    if (marcado.length === 0) return;
    void doctor.reparar(
      p.hallazgo.id,
      true,
      alternativa,
      marcado.map((e) => e.clave),
    );
    return;
  }
  void doctor.reparar(p.hallazgo.id, true, alternativa);
}

/**
 * Lleva a la herramienta, la tarjeta o el ajuste exactos de un hallazgo (D41) dejando el estado del
 * Doctor para «Volver a Doctor»: el mismo hallazgo abierto y el mismo desplazamiento.
 */
function ir(h: Hallazgo, a: AccesoDoctor): void {
  const d = a.destino;
  if (d.tipo === 'ancla') {
    subpestana.value = 'confianza';
    void nextTick(() => document.querySelector('.confianza')?.scrollIntoView({ block: 'start' }));
    return;
  }
  const retorno = { nombre: 'doctor', datos: { hallazgo: h.id }, foco: `hallazgo:${h.id}` };
  if (d.tipo === 'herramienta') {
    solicitudes.herramienta = d.herramienta;
    void irDesde(router, { name: 'herramientas' }, retorno);
    return;
  }
  void irDesde(router, d.ruta, retorno);
}
/** «Ir a Ajustes» del aviso de la CA: lleva a la fila de la autoridad y la resalta; «Volver» la deja como estaba. */
function irAAjustesCa(): void {
  void irDesde(router, rutaConFoco('ajustes', 'https:ca'), { nombre: 'doctor', datos: {} });
}
function copiar(comando: string): void {
  void ejecutar('copiar', () => api().sistema.copiar(comando), { exito: t.copiado });
}

/* ───────────── Confianza de la CA ───────────── */

type Confirmacion = { tipo: 'node'; activar: boolean } | { tipo: 'firefox'; activar: boolean };
const confirmacion = ref<Confirmacion | null>(null);

const textoConfirmacion = computed(() => {
  const c = confirmacion.value;
  if (!c) return '';
  if (c.tipo === 'node') return c.activar ? tc.node.confirmarActivar : tc.node.confirmarDesactivar;
  return c.activar ? tc.firefox.confirmarActivar : tc.firefox.confirmarQuitar;
});

/** Casilla aparte para los perfiles fuera de la carpeta de Firefox (siempre empieza apagada). */
const incluirFuera = ref(false);
const perfilesFuera = computed(
  () => conf.value?.firefox.filter((p) => p.fuera).map((p) => p.perfil) ?? [],
);

function pedirConfianza(c: Confirmacion): void {
  incluirFuera.value = false;
  confirmacion.value = c;
}

function confirmarConfianza(): void {
  const c = confirmacion.value;
  if (!c) return;
  confirmacion.value = null;
  if (c.tipo === 'node') {
    void ejecutar('node', async () => {
      await doctor.cambiarNode(c.activar, true);
      const aviso = doctor.confianza?.aviso;
      if (aviso) message.warning(traducirError({ codigo: aviso }), { duration: 10000 });
    });
    return;
  }
  const fuera = incluirFuera.value ? (true as const) : undefined;
  void ejecutar('firefox', async () => {
    const r = await doctor.cambiarFirefox(c.activar, true, fuera);
    const ok = r.filter((x) => x.ok).length;
    const abiertos = r.filter((x) => x.codigo === 'firefox.abierto').length;
    const saltados = r.filter((x) => x.codigo === 'firefox.fuera').length;
    const errores = r.length - ok - abiertos - saltados;
    if (ok) message.success(tc.firefox.resultadoOk(ok));
    if (abiertos) message.warning(tc.firefox.resultadoAbiertos(abiertos), { duration: 8000 });
    if (saltados) message.info(tc.firefox.resultadoFuera(saltados), { duration: 8000 });
    if (errores) message.error(tc.firefox.resultadoError(errores));
  });
}

/**
 * La revisión tarda lo que tarda su área más lenta (el cortafuegos o el antivirus, hasta unos 15 s):
 * pasados 3 s se dice cuánto lleva y por qué, para que no parezca colgada (G8).
 */
const segundosRevisando = ref(0);
let relojRevision: ReturnType<typeof setInterval> | null = null;
watch(
  () => doctor.revisando,
  (r) => {
    if (relojRevision) clearInterval(relojRevision);
    relojRevision = null;
    segundosRevisando.value = 0;
    if (!r) return;
    const inicio = Date.now();
    relojRevision = setInterval(() => {
      segundosRevisando.value = Math.floor((Date.now() - inicio) / 1000);
    }, 1000);
  },
);
onBeforeUnmount(() => {
  if (relojRevision) clearInterval(relojRevision);
});

const conf = computed(() => doctor.confianza);
const firefoxInactivos = computed(() => conf.value?.firefox.some((p) => !p.activo) ?? false);
const firefoxActivos = computed(() => conf.value?.firefox.some((p) => p.activo) ?? false);
</script>

<template>
  <div class="doctor">
    <div class="wc-cabecera-vista">
      <p class="wc-descripcion-vista">{{ t.descripcion }} <EnlaceManual /></p>
      <div class="wc-acciones-vista">
        <!-- Si el Doctor no lo resuelve: el reporte guiado (no envía nada, solo copia y abre). -->
        <NButton
          type="info"
          ghost
          data-testid="doctor-reportar"
          @click="solicitudes.reporte = { paso: '' }"
        >
          {{ textos.reporte.boton }}
        </NButton>
        <!-- Sin hallazgos, el botón está en el centro de la pantalla: aquí sería el mismo dos veces. -->
        <NButton
          v-if="doctor.revisando || doctor.hallazgos.length > 0 || subpestana !== 'revision'"
          type="primary"
          ghost
          :loading="doctor.revisando"
          @click="ejecutar('revisar', () => doctor.revisar())"
        >
          <template #icon
            ><NIcon><Pulse /></NIcon
          ></template>
          {{ doctor.revisando ? t.revisando : t.revisarAhora }}
        </NButton>
      </div>
    </div>

    <p v-if="doctor.revisando && segundosRevisando >= 3" class="revisando-lento" role="status">
      {{ t.revisandoLento(segundosRevisando) }}
    </p>

    <SubPestanas
      :model-value="subpestana"
      :opciones="opcionesSub"
      :etiqueta="tq.pestanas"
      @update:model-value="(v: string) => (subpestana = v as 'revision' | 'confianza')"
    />

    <ProyectosPorArreglar v-if="subpestana === 'revision'" />

    <!-- Mientras revisa no se afirma nada: «Todo en orden» solo tras una revisión terminada. -->
    <EstadoVacio
      v-if="subpestana === 'revision' && doctor.hallazgos.length === 0 && doctor.revisando"
      marco
      :icono="Medkit"
      :titulo="t.revisando"
      :texto="t.descripcion"
    />
    <EstadoVacio
      v-else-if="subpestana === 'revision' && doctor.hallazgos.length === 0"
      marco
      :icono="doctor.revisado ? ShieldCheckmark : Medkit"
      :titulo="doctor.revisado ? tv.doctorSinHallazgos.titulo : tv.doctorSinRevision.titulo"
      :texto="doctor.revisado ? tv.doctorSinHallazgos.texto : tv.doctorSinRevision.texto"
    >
      <NButton
        :type="doctor.revisado ? 'default' : 'primary'"
        size="small"
        @click="ejecutar('revisar', () => doctor.revisar())"
      >
        {{ doctor.revisado ? tv.doctorSinHallazgos.accion : tv.doctorSinRevision.accion }}
      </NButton>
    </EstadoVacio>
    <section
      v-for="g in subpestana === 'revision' ? doctor.porGravedad : []"
      :key="g.gravedad"
      class="grupo"
    >
      <h3>{{ t.gravedades[g.gravedad] }} ({{ g.hallazgos.length }})</h3>
      <TarjetaHallazgo
        v-for="h in g.hallazgos"
        :key="h.id"
        :hallazgo="h"
        :reparacion="doctor.reparaciones[h.id]"
        @pedir="(alt) => pedir(h, alt)"
        @copiar="copiar"
        @ir="(a) => ir(h, a)"
      />
    </section>

    <section v-if="subpestana === 'confianza'" class="confianza">
      <h3>
        <NIcon><ShieldCheckmark /></NIcon> {{ tc.titulo }}
      </h3>
      <!-- Sin CA solo se dice que falta: «Windows ya confía…» la contradecía (QA final, I3). -->
      <p v-if="conf?.caCreada" class="descripcion">{{ tc.texto }}</p>
      <NAlert v-if="conf && !conf.caCreada" type="info">
        {{ tc.sinCa }}
        <div class="sin-ca-accion">
          <NButton size="small" type="primary" @click="irAAjustesCa">
            {{ textos.acciones.irA(textos.nav.ajustes) }}
          </NButton>
        </div>
      </NAlert>
      <template v-else-if="conf">
        <div class="bloque">
          <strong>{{ tc.node.titulo }}</strong>
          <p>{{ conf.node.ajena ? tc.node.ajena : tc.node.proyectos }}</p>
          <label class="interruptor">
            <NSwitch
              :value="conf.node.global"
              :loading="ocupado('node')"
              :disabled="conf.node.ajena"
              @update:value="(v: boolean) => pedirConfianza({ tipo: 'node', activar: v })"
            />
            {{ tc.node.global }}
          </label>
        </div>
        <div class="bloque">
          <strong>{{ tc.python.titulo }}</strong>
          <p>{{ tc.python.texto }}</p>
        </div>
        <div class="bloque">
          <strong>{{ tc.firefox.titulo }}</strong>
          <p v-if="conf.firefox.length === 0">{{ tc.firefox.sinPerfiles }}</p>
          <ul v-else class="perfiles">
            <li v-for="p in conf.firefox" :key="p.perfil">
              <code>{{ p.perfil }}</code>
              <NTag size="small" :type="p.activo ? 'success' : 'default'" :bordered="false">
                {{ p.activo ? tc.firefox.activo : tc.firefox.inactivo }}
              </NTag>
              <NTag v-if="p.abierto" size="small" type="warning" :bordered="false">
                {{ tc.firefox.abierto }}
              </NTag>
              <NTag v-if="p.fuera" size="small" type="info" :bordered="false">
                {{ tc.firefox.fuera }}
              </NTag>
            </li>
          </ul>
          <NSpace v-if="conf.firefox.length" size="small">
            <NButton
              v-if="firefoxInactivos"
              size="small"
              type="primary"
              :loading="ocupado('firefox')"
              @click="pedirConfianza({ tipo: 'firefox', activar: true })"
            >
              {{ tc.firefox.activar }}
            </NButton>
            <NButton
              v-if="firefoxActivos"
              type="error"
              size="small"
              ghost
              :loading="ocupado('firefox')"
              @click="pedirConfianza({ tipo: 'firefox', activar: false })"
            >
              {{ tc.firefox.quitar }}
            </NButton>
          </NSpace>
        </div>
      </template>
    </section>

    <NModal
      :show="pedido !== null"
      preset="card"
      :title="t.dialogo.titulo"
      :style="{ width: '560px', maxWidth: '92vw' }"
      @update:show="(v: boolean) => !v && (pedido = null)"
    >
      <template v-if="pedido">
        <p class="hallazgo-dialogo">
          {{ traducirError({ codigo: pedido.hallazgo.codigo, datos: pedido.hallazgo.datos }) }}
        </p>
        <p>{{ t.dialogo.queHara }}</p>
        <p class="que-hara">{{ textoReparacion(pedido.reparacion.codigo) }}</p>
        <AvisoAcuerdosWinget
          v-if="pedido.reparacion.id === 'instalar-vcredist'"
          :acuerdos="ACUERDOS_WINGET_VCREDIST"
        />
        <template v-if="conLista">
          <p>{{ t.dialogo.reglas }}</p>
          <ul class="lista-exacta">
            <li v-for="e in pedido.hallazgo.elementos" :key="e.clave">
              <NCheckbox
                :checked="marcadas.has(e.clave)"
                @update:checked="(v: boolean) => alternar(e.clave, v)"
              >
                <code>{{ e.texto }}</code>
              </NCheckbox>
            </li>
          </ul>
          <NAlert v-if="sinSeleccion" type="warning">
            {{ t.dialogo.sinSeleccion }}
          </NAlert>
          <p>{{ t.dialogo.reglasNota }}</p>
        </template>
        <p v-if="puertoNuevo !== null">{{ t.dialogo.puerto(puertoNuevo) }}</p>
        <NAlert v-if="pedido.reparacion.requiereAdmin" type="warning">
          {{ t.dialogo.admin }}
        </NAlert>
      </template>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="pedido = null">{{ t.dialogo.cancelar }}</NButton>
          <NButton type="primary" :disabled="sinSeleccion" @click="aplicar">
            {{ t.dialogo.aplicar }}
          </NButton>
        </NSpace>
      </template>
    </NModal>

    <NModal
      :show="confirmacion !== null"
      preset="card"
      :title="tc.titulo"
      :style="{ width: '520px', maxWidth: '92vw' }"
      @update:show="(v: boolean) => !v && (confirmacion = null)"
    >
      <p>{{ textoConfirmacion }}</p>
      <div v-if="confirmacion?.tipo === 'firefox' && perfilesFuera.length" class="fuera">
        <p>{{ tc.firefox.avisoFuera(perfilesFuera.join(', ')) }}</p>
        <NCheckbox v-model:checked="incluirFuera">{{ tc.firefox.incluirFuera }}</NCheckbox>
      </div>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="confirmacion = null">{{ tc.cancelar }}</NButton>
          <NButton type="primary" @click="confirmarConfianza">{{ tc.confirmar }}</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.descripcion {
  margin: 0 0 16px;
  opacity: 0.75;
}
.vacio {
  padding: 32px 0;
  border: 1px dashed color-mix(in srgb, var(--wc-borde-control) 70%, transparent);
  border-radius: 12px;
}
.grupo {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 20px;
}
h3 {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 15px;
}
.revisando-lento {
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
  opacity: 0.8;
}
.sin-ca-accion {
  margin-top: var(--wc-esp-2);
}
.confianza {
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid rgba(var(--wc-tinte-rgb), 0.2);
}
.bloque {
  margin: 12px 0;
}
.bloque p {
  margin: 4px 0 8px;
  line-height: 1.5;
}
.interruptor {
  display: flex;
  align-items: center;
  gap: 8px;
}
.perfiles {
  list-style: none;
  padding: 0;
  margin: 6px 0 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.perfiles li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.fuera {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  background: rgba(var(--wc-tinte-rgb), 0.1);
}
.fuera p {
  margin: 0 0 6px;
}
.hallazgo-dialogo {
  font-weight: 600;
}
.que-hara {
  line-height: 1.5;
}
.lista-exacta {
  max-height: 220px;
  overflow: auto;
  margin: 0 0 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(var(--wc-tinte-rgb), 0.14);
  color: inherit;
  font-size: 12px;
  line-height: 1.5;
  list-style: none;
  overflow-wrap: anywhere;
}
.lista-exacta li {
  padding: 4px 0;
}
.lista-exacta code {
  white-space: pre-wrap;
}
</style>

<script setup lang="ts">
import { Medkit, Pulse, ShieldCheckmark } from '@vicons/ionicons5';
import { NAlert, NButton, NCheckbox, NIcon, NModal, NSpace, useMessage } from 'naive-ui';
import { ACUERDOS_WINGET_VCREDIST } from '@pel/core';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { Hallazgo, Reparacion } from '../../shared/api';
import { api } from '../api';
import ProyectosPorArreglar from '../componentes/ProyectosPorArreglar.vue';
import AvisoAcuerdosWinget from '../componentes/AvisoAcuerdosWinget.vue';
import EstadoVacio from '../componentes/EstadoVacio.vue';
import NotaPermiso from '../componentes/comun/NotaPermiso.vue';
import TarjetaHallazgo from '../componentes/TarjetaHallazgo.vue';
import { useAccion } from '../composables/useAccion';
import { useFoco } from '../composables/useFoco';
import { textos } from '../i18n';
import { useDoctor } from '../stores/doctor';
import { textoReparacion } from '../utilidades/doctor';
import type { AccesoDoctor } from '../utilidades/accesosDoctor';
import { irDesde, restaurarDesplazamiento, tomarRetorno } from '../composables/origenNavegacion';
import { solicitudes } from '../composables/solicitudes';
import { traducirError } from '../utilidades/errores';
import EnlaceManual from '../componentes/EnlaceManual.vue';

const t = textos.doctor;
const tv = textos.estadosVacios;
const router = useRouter();
const doctor = useDoctor();
const message = useMessage();
const { ejecutar } = useAccion();
useFoco();

// Desde un error («Buscar la causa con Doctor»): llega ya con la revisión pedida.
function revisarSiSePidio(): void {
  if (!router.currentRoute?.value?.query?.['revisar']) return;
  void router.replace({ name: 'doctor' });
  if (!doctor.revisando) void ejecutar('revisar', () => doctor.revisar());
}

/** Margen para no repetir la revisión en cada cambio de ventana. */
const MARGEN_REVISION_MS = 20_000;
/** Vuelve a mirar si los problemas de la lista siguen ahí (sin tapar los que ya se ven). */
function volverAMirar(margenMs = MARGEN_REVISION_MS): void {
  // En silencio: nadie lo pidió, así que ni gira ningún botón ni un fallo pasajero molesta.
  if (doctor.hayQueVolverAMirar(margenMs)) void doctor.revisar(true).catch(() => undefined);
}
const alVolverALaVentana = (): void => volverAMirar();
onMounted(() => window.addEventListener('focus', alVolverALaVentana));
onBeforeUnmount(() => window.removeEventListener('focus', alVolverALaVentana));

onMounted(() => {
  // Al volver de un acceso («Volver a Doctor»): el mismo desplazamiento y el elemento desde el que
  // se salió a la vista (su detalle sigue abierto: el estado vive en el store).
  const retorno = tomarRetorno('doctor');
  void ejecutar('cargar', () => doctor.cargar()).then(() => {
    revisarSiSePidio();
    volverAMirar();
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
});

/** «Volver a comprobar» de una tarjeta: solo esa, y dice qué encontró. */
async function comprobarUno(h: Hallazgo): Promise<void> {
  const r = await ejecutar(`comprobar-${h.id}`, async () => ({ sigue: await doctor.comprobar(h) }));
  if (!r) return;
  if (r.sigue) message.warning(textos.r27.comprobado.sigue);
  else message.success(textos.r27.comprobado.resuelto);
}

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
  const retorno = { nombre: 'doctor', datos: { hallazgo: h.id }, foco: `hallazgo:${h.id}` };
  if (d.tipo === 'herramienta') {
    solicitudes.herramienta = d.herramienta;
    void irDesde(router, { name: 'herramientas' }, retorno);
    return;
  }
  void irDesde(router, d.ruta, retorno);
}
/** Abre la pantalla exacta de Windows donde se agregan las exclusiones del antivirus. */
async function abrirAntivirus(): Promise<void> {
  const r = await ejecutar(
    'antivirus',
    async () => (await api().sistema.abrirExclusionesAntivirus?.()) ?? { abierta: false },
  );
  if (r && !r.abierta) message.warning(t.comandoManual);
}
function copiar(comando: string): void {
  void ejecutar('copiar', () => api().sistema.copiar(comando), { exito: t.copiado });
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
          size="small"
          data-testid="doctor-reportar"
          @click="solicitudes.reporte = { paso: '' }"
        >
          {{ textos.reporte.boton }}
        </NButton>
        <!-- Sin hallazgos, el botón está en el centro de la pantalla: aquí sería el mismo dos veces. -->
        <NButton
          v-if="doctor.revisando || doctor.hallazgos.length > 0"
          type="primary"
          ghost
          size="small"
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

    <ProyectosPorArreglar />

    <!-- Mientras revisa no se afirma nada: «Todo en orden» solo tras una revisión terminada. -->
    <EstadoVacio
      v-if="doctor.hallazgos.length === 0 && doctor.revisando"
      marco
      :icono="Medkit"
      :titulo="t.revisando"
      :texto="t.descripcion"
    />
    <EstadoVacio
      v-else-if="doctor.hallazgos.length === 0"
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
    <section v-for="g in doctor.porGravedad" :key="g.gravedad" class="grupo">
      <h3>{{ t.gravedades[g.gravedad] }} ({{ g.hallazgos.length }})</h3>
      <TarjetaHallazgo
        v-for="h in g.hallazgos"
        :key="h.id"
        :hallazgo="h"
        :reparacion="doctor.reparaciones[h.id]"
        @pedir="(alt) => pedir(h, alt)"
        @copiar="copiar"
        @comprobar="comprobarUno(h)"
        @antivirus="abrirAntivirus"
        @ir="(a) => ir(h, a)"
      />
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
        <NotaPermiso v-if="pedido.reparacion.requiereAdmin" />
      </template>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="pedido = null">{{ t.dialogo.cancelar }}</NButton>
          <NButton
            :type="pedido?.reparacion.requiereAdmin ? 'success' : 'primary'"
            :disabled="sinSeleccion"
            data-aplicar
            @click="aplicar"
          >
            {{ pedido?.reparacion.requiereAdmin ? textos.r27.permiso.permitir : t.dialogo.aplicar }}
          </NButton>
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

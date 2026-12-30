<script setup lang="ts">
import { Notifications, TrashOutline } from '@vicons/ionicons5';
import { NButton, NCheckbox, NInput, NModal, NSwitch, NTag, NIcon } from 'naive-ui';
import { computed, ref } from 'vue';
import { AVISOS_PREVIOS_MIN, LIMITES_AGENDA, type SonidoReloj } from '@pel/core';
import type { Recordatorio } from '../../../../shared/api';
import { api } from '../../../api';
import { useAccion } from '../../../composables/useAccion';
import { localeIntl, textos } from '../../../i18n';
import { rellenar } from '../../../utilidades/equipo';
import { useAgenda } from '../../../stores/agenda';
import { useSitios } from '../../../stores/sitios';
import Desplegable from '../../Desplegable.vue';
import EstadoVacio from '../../EstadoVacio.vue';
import SelectorTono from '../reloj/SelectorTono.vue';
import CampoFechaHora from './CampoFechaHora.vue';

const t = textos.agenda.recordatorios;
const c = textos.agenda.comunes;
const tp = textos.p4.recordatorio;
const agenda = useAgenda();
const sitios = useSitios();
const { ejecutar, ocupado } = useAccion();

const fecha = (ms: number): string =>
  new Intl.DateTimeFormat(localeIntl.value, { dateStyle: 'full', timeStyle: 'short' }).format(ms);

const lista = computed(() =>
  [...(agenda.estado?.recordatorios ?? [])].sort(
    (a, b) => (a.proximo ?? Infinity) - (b.proximo ?? Infinity) || a.cuando - b.cuando,
  ),
);
const pendientes = computed(() => agenda.estado?.pendientes ?? []);

const nombreProyecto = (id: string | null): string | null =>
  id ? (sitios.porId(id)?.nombre ?? c.proyectoYaNoExiste) : null;

// ---- formulario
const abierto = ref(false);
const editando = ref<Recordatorio | null>(null);
const titulo = ref('');
const cuando = ref<number | null>(null);
const repetir = ref<Recordatorio['repetir']>('ninguna');
const proyectoId = ref<string | null>(null);
/** P4b: por qué se pone el recordatorio, cuándo avisar antes y con qué tono suena. */
const motivo = ref('');
type AvisoPrevio = (typeof AVISOS_PREVIOS_MIN)[number];
const avisosPrevios = ref<AvisoPrevio[]>([]);
const sonido = ref<SonidoReloj>('marimba');
/** 17-dic: enseñarlo desde la víspera, al abrir el programa y cada pocas horas. */
const insistir = ref(true);
const error = ref<string | null>(null);

function alternarPrevio(min: AvisoPrevio, marcado: boolean): void {
  avisosPrevios.value = marcado
    ? [...new Set([...avisosPrevios.value, min])]
    : avisosPrevios.value.filter((m) => m !== min);
}
const opcionesRepetir = computed(() =>
  (['ninguna', 'diaria', 'semanal', 'mensual'] as const).map((v) => ({
    label: t.repeticion[v],
    value: v,
  })),
);
const opcionesProyecto = computed(() => [
  { label: c.sinProyecto, value: '' },
  ...sitios.lista.map((s) => ({ label: s.nombre, value: s.id })),
]);

function abrirForm(r: Recordatorio | null): void {
  editando.value = r;
  titulo.value = r?.titulo ?? '';
  // Por omisión, dentro de una hora en punto.
  cuando.value = r?.cuando ?? Math.ceil((Date.now() + 60_000) / 3_600_000) * 3_600_000;
  repetir.value = r?.repetir ?? 'ninguna';
  proyectoId.value = r?.proyectoId ?? null;
  motivo.value = r?.motivo ?? '';
  // Uno nuevo avisa 1 hora y 10 minutos antes; la persona quita lo que no quiera.
  const previos = r?.avisosPrevios ?? [60, 10];
  avisosPrevios.value = AVISOS_PREVIOS_MIN.filter((m) => previos.includes(m));
  sonido.value = r?.sonido ?? 'marimba';
  insistir.value = r?.insistir ?? true;
  error.value = null;
  abierto.value = true;
}

async function guardar(): Promise<void> {
  error.value = null;
  if (!titulo.value.trim()) {
    error.value = textos.agenda.evento.tituloRequerido;
    return;
  }
  if (cuando.value === null) {
    error.value = textos.agenda.evento.fechaRequerida;
    return;
  }
  if (repetir.value === 'ninguna' && cuando.value <= Date.now()) {
    error.value = t.fechaPasada;
    return;
  }
  const datos = {
    titulo: titulo.value.trim(),
    cuando: cuando.value,
    repetir: repetir.value,
    proyectoId: proyectoId.value || null,
    motivo: motivo.value.trim(),
    avisosPrevios: [...avisosPrevios.value],
    sonido: sonido.value,
    insistir: insistir.value,
  };
  const id = editando.value?.id;
  const r = await ejecutar('rec-guardar', () =>
    id ? api().agenda.editarRecordatorio(id, datos) : api().agenda.crearRecordatorio(datos),
  );
  if (r) abierto.value = false;
}

const borrando = ref<string | null>(null);
async function borrar(id: string): Promise<void> {
  await ejecutar('rec-borrar', () => api().agenda.borrarRecordatorio(id));
  borrando.value = null;
}

const estadoDe = (r: Recordatorio): string => {
  if (r.aplazadoHasta !== null && (r.proximo === null || r.aplazadoHasta < r.proximo))
    return rellenar(t.aplazado, { fecha: fecha(r.aplazadoHasta) });
  return r.proximo === null ? t.terminado : rellenar(t.proximo, { fecha: fecha(r.proximo) });
};

const posponer = (id: string, min: number): Promise<unknown> =>
  ejecutar('rec-posponer', () => api().agenda.posponer(id, min));
const descartar = (id?: string): Promise<unknown> =>
  ejecutar('rec-descartar', () => api().agenda.descartar(id));
</script>

<template>
  <div class="herr">
    <div class="herr-fila">
      <NButton type="primary" ghost @click="abrirForm(null)">{{ t.nuevo }}</NButton>
    </div>
    <p class="herr-tenue">{{ t.nota }}</p>

    <section v-if="pendientes.length > 0" class="bloque" aria-live="polite">
      <div class="cabeza">
        <strong>{{ t.pendientes }}</strong>
        <NButton v-if="pendientes.length > 1" ghost size="small" @click="descartar()">{{
          t.descartarTodos
        }}</NButton>
      </div>
      <div class="wc-rejilla-tarjetas">
        <article
          v-for="p in pendientes"
          :key="p.id"
          class="wc-tarjeta-tema wc-tarjeta-tema--fija tarjeta"
        >
          <strong class="nombre">{{ p.titulo }}</strong>
          <span v-if="p.motivo" class="motivo">{{ p.motivo }}</span>
          <span class="herr-tenue">
            <NTag v-if="p.perdido" size="small" type="warning" :bordered="false">{{
              t.perdido
            }}</NTag>
            {{ rellenar(t.programadoPara, { fecha: fecha(p.programado) }) }}
          </span>
          <div class="herr-fila">
            <NButton type="info" ghost size="small" @click="posponer(p.id, 5)"
              >{{ t.posponer }} {{ rellenar(t.posponerMin, { n: 5 }) }}</NButton
            >
            <NButton type="primary" ghost size="small" @click="posponer(p.id, 10)"
              >{{ t.posponer }} {{ rellenar(t.posponerMin, { n: 10 }) }}</NButton
            >
            <NButton type="warning" ghost size="small" @click="posponer(p.id, 60)"
              >{{ t.posponer }} {{ t.posponerHora }}</NButton
            >
            <NButton ghost size="small" @click="descartar(p.id)">{{ t.descartar }}</NButton>
          </div>
        </article>
      </div>
    </section>

    <EstadoVacio
      v-if="lista.length === 0"
      :icono="Notifications"
      :titulo="t.vacioTitulo"
      :texto="t.vacioTexto"
    />
    <div v-else class="wc-rejilla-tarjetas">
      <article v-for="r in lista" :key="r.id" class="wc-tarjeta-tema wc-tarjeta-tema--fija tarjeta">
        <strong class="nombre">{{ r.titulo }}</strong>
        <span v-if="r.motivo" class="motivo" data-testid="rec-motivo">{{ r.motivo }}</span>
        <span class="herr-tenue">{{ estadoDe(r) }}</span>
        <div class="herr-fila">
          <NTag size="small" :bordered="false">{{ t.repeticion[r.repetir] }}</NTag>
          <NTag v-if="nombreProyecto(r.proyectoId)" size="small" type="info" :bordered="false">{{
            nombreProyecto(r.proyectoId)
          }}</NTag>
        </div>
        <div class="herr-fila acciones">
          <template v-if="borrando !== r.id">
            <NButton type="warning" ghost size="small" @click="abrirForm(r)">{{
              c.editar
            }}</NButton>
            <NButton ghost size="small" type="error" @click="borrando = r.id"
              ><template #icon
                ><NIcon><TrashOutline /></NIcon></template
              >{{ c.eliminar }}</NButton
            >
          </template>
          <template v-else>
            <span class="herr-tenue">{{ t.confirmarEliminar }}</span>
            <NButton
              ghost
              size="small"
              type="error"
              :loading="ocupado('rec-borrar')"
              @click="borrar(r.id)"
              ><template #icon
                ><NIcon><TrashOutline /></NIcon></template
              >{{ textos.agenda.evento.confirmarSi }}</NButton
            >
            <NButton ghost size="small" @click="borrando = null">{{
              textos.agenda.evento.confirmarNo
            }}</NButton>
          </template>
        </div>
      </article>
    </div>

    <NModal
      v-model:show="abierto"
      preset="card"
      :title="editando ? t.tituloEditar : t.tituloNuevo"
      :style="{ width: 'min(480px, calc(100vw - 32px))' }"
      :bordered="false"
    >
      <div class="form">
        <div>
          <div class="herr-etiqueta">{{ c.titulo }}</div>
          <NInput v-model:value="titulo" :placeholder="t.tituloMarcador" maxlength="200" />
        </div>
        <div>
          <div class="herr-etiqueta">{{ tp.motivo }}</div>
          <NInput
            v-model:value="motivo"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 4 }"
            :placeholder="tp.motivoMarcador"
            :maxlength="LIMITES_AGENDA.motivo"
            data-testid="rec-campo-motivo"
          />
        </div>
        <CampoFechaHora v-model="cuando" />
        <div>
          <div class="herr-etiqueta">{{ tp.avisosPrevios }}</div>
          <div class="herr-fila">
            <NCheckbox
              v-for="m in AVISOS_PREVIOS_MIN"
              :key="m"
              :checked="avisosPrevios.includes(m)"
              :data-testid="`rec-previo-${m}`"
              @update:checked="(v: boolean) => alternarPrevio(m, v)"
            >
              {{ tp.antes(m) }}
            </NCheckbox>
          </div>
        </div>
        <div v-if="repetir !== 'diaria'" class="insistir">
          <div>
            <span id="rec-insistir" class="insistir-nombre">{{
              textos.r19.cercanos.insistir
            }}</span>
            <p class="herr-tenue">{{ textos.r19.cercanos.insistirAyuda }}</p>
          </div>
          <NSwitch
            v-model:value="insistir"
            aria-labelledby="rec-insistir"
            data-testid="rec-insistir"
          />
        </div>
        <div>
          <div class="herr-etiqueta">{{ tp.tono }}</div>
          <SelectorTono v-model="sonido" />
        </div>
        <div>
          <div class="herr-etiqueta">{{ t.repetir }}</div>
          <Desplegable v-model:value="repetir" :options="opcionesRepetir" :filterable="false" />
        </div>
        <div>
          <div class="herr-etiqueta">{{ c.proyecto }}</div>
          <Desplegable
            :value="proyectoId ?? ''"
            :options="opcionesProyecto"
            @update:value="(v: string) => (proyectoId = v || null)"
          />
        </div>
        <p v-if="error" class="herr-error">{{ error }}</p>
      </div>
      <template #footer>
        <div class="herr-fila pie">
          <NButton ghost @click="abierto = false">{{ c.cancelar }}</NButton>
          <NButton type="primary" :loading="ocupado('rec-guardar')" @click="guardar">{{
            c.guardar
          }}</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  height: 100%;
}
.nombre {
  font-size: var(--wc-texto-md);
  overflow-wrap: anywhere;
}
.motivo {
  font-size: var(--wc-texto-sm);
  overflow-wrap: anywhere;
  white-space: pre-line;
}
.acciones {
  margin-top: auto;
}
.insistir {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.insistir p {
  margin: 0;
}
.insistir-nombre {
  font-weight: 600;
}
.form {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.pie {
  justify-content: flex-end;
}
</style>

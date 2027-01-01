<script setup lang="ts">
import { NButton, NInput, NInputNumber, NModal, NSwitch, NIcon } from 'naive-ui';
import { TrashOutline } from '@vicons/ionicons5';
import { computed, ref, watch } from 'vue';
import type { Evento } from '../../../../shared/api';
import { api } from '../../../api';
import { useAccion } from '../../../composables/useAccion';
import { textos } from '../../../i18n';
import { DURACIONES_MIN, inicioPropuesto } from '../../../utilidades/agenda';
import { enlaceGoogleCalendar } from '../../../utilidades/googleCalendar';
import { rellenar } from '../../../utilidades/equipo';
import { useSitios } from '../../../stores/sitios';
import Desplegable from '../../Desplegable.vue';
import CampoFechaHora from './CampoFechaHora.vue';

const props = defineProps<{ show: boolean; evento: Evento | null; dia: number }>();
const emit = defineEmits<{ 'update:show': [boolean] }>();
const t = textos.agenda.evento;
const c = textos.agenda.comunes;
const { ejecutar, ocupado } = useAccion();
const sitios = useSitios();

const titulo = ref('');
const inicio = ref<number | null>(null);
const todoElDia = ref(false);
const duracionMin = ref(60);
const dias = ref(1);
const notas = ref('');
const avisar = ref(true);
const proyectoId = ref<string | null>(null);
const confirmando = ref(false);
const errorTexto = ref<string | null>(null);

watch(
  () => props.show,
  (v) => {
    if (!v) return;
    confirmando.value = false;
    errorTexto.value = null;
    const e = props.evento;
    titulo.value = e?.titulo ?? '';
    // Un evento nuevo propone las 9:00 del día elegido, o la siguiente hora en punto si es hoy y
    // las 9:00 ya pasaron (H-19).
    inicio.value = e?.inicio ?? inicioPropuesto(props.dia);
    todoElDia.value = e?.todoElDia ?? false;
    duracionMin.value = e ? (e.todoElDia ? 60 : e.duracionMin) : 60;
    dias.value = e?.todoElDia ? Math.max(1, Math.round(e.duracionMin / 1440)) : 1;
    notas.value = e?.notas ?? '';
    avisar.value = e?.avisar ?? true;
    proyectoId.value = e?.proyectoId ?? null;
  },
  { immediate: true },
);

const etiquetaDuracion = (m: number): string => {
  if (m === 0) return t.sinDuracion;
  if (m < 60) return rellenar(c.minutos, { n: m });
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r === 0
    ? rellenar(c.horas, { n: h })
    : `${rellenar(c.horas, { n: h })} ${rellenar(c.minutos, { n: r })}`;
};

const opcionesDuracion = computed(() => {
  const valores: number[] = [...DURACIONES_MIN];
  if (!valores.includes(duracionMin.value)) valores.push(duracionMin.value);
  return valores.sort((a, b) => a - b).map((m) => ({ label: etiquetaDuracion(m), value: m }));
});

const opcionesProyecto = computed(() => {
  const o = [
    { label: c.sinProyecto, value: '' },
    ...sitios.lista.map((s) => ({ label: s.nombre, value: s.id })),
  ];
  const actual = proyectoId.value;
  if (actual && !sitios.porId(actual)) o.push({ label: c.proyectoYaNoExiste, value: actual });
  return o;
});

/** Abre Google Calendar con lo que hay en el formulario (aunque no se haya guardado aún). */
const puedeAGoogle = computed(() => titulo.value.trim() !== '' && inicio.value !== null);
function aGoogle(): void {
  if (inicio.value === null) return;
  void ejecutar('evento-google', () =>
    api().sistema.abrirUrl(
      enlaceGoogleCalendar({
        titulo: titulo.value.trim(),
        inicio: inicio.value as number,
        duracionMin: todoElDia.value ? dias.value * 1440 : duracionMin.value,
        todoElDia: todoElDia.value,
        notas: notas.value,
      }),
    ),
  );
}

function cerrar(): void {
  emit('update:show', false);
}

async function guardar(): Promise<void> {
  errorTexto.value = null;
  if (!titulo.value.trim()) {
    errorTexto.value = t.tituloRequerido;
    return;
  }
  if (inicio.value === null) {
    errorTexto.value = t.fechaRequerida;
    return;
  }
  const datos = {
    titulo: titulo.value.trim(),
    inicio: inicio.value,
    duracionMin: todoElDia.value ? Math.max(1, dias.value) * 1440 : duracionMin.value,
    todoElDia: todoElDia.value,
    notas: notas.value,
    proyectoId: proyectoId.value || null,
    avisar: avisar.value,
  };
  const id = props.evento?.id;
  const r = await ejecutar('evento-guardar', () =>
    id ? api().agenda.editarEvento(id, datos) : api().agenda.crearEvento(datos),
  );
  if (r) cerrar();
}

async function eliminar(): Promise<void> {
  const id = props.evento?.id;
  if (!id) return;
  const r = await ejecutar('evento-borrar', () =>
    api()
      .agenda.borrarEvento(id)
      .then(() => true),
  );
  if (r) cerrar();
}
</script>

<template>
  <NModal
    :show="show"
    preset="card"
    :title="evento ? t.tituloEditar : t.tituloNuevo"
    :style="{ width: 'min(520px, calc(100vw - 32px))' }"
    :bordered="false"
    @update:show="(v: boolean) => emit('update:show', v)"
  >
    <div class="form">
      <div>
        <div class="herr-etiqueta">{{ c.titulo }}</div>
        <NInput v-model:value="titulo" :placeholder="t.tituloMarcador" maxlength="200" />
      </div>
      <CampoFechaHora v-model="inicio" :solo-fecha="todoElDia" />
      <div class="herr-fila">
        <NSwitch v-model:value="todoElDia" />
        <span>{{ t.todoElDia }}</span>
      </div>
      <div v-if="todoElDia">
        <div class="herr-etiqueta">{{ t.diasDuracion }}</div>
        <NInputNumber v-model:value="dias" :min="1" :max="60" :precision="0" />
      </div>
      <div v-else>
        <div class="herr-etiqueta">{{ t.duracion }}</div>
        <Desplegable v-model:value="duracionMin" :options="opcionesDuracion" :filterable="false" />
      </div>
      <div class="avisar">
        <div>
          <span id="evento-avisar" class="avisar-nombre">{{ textos.r19.cercanos.evento }}</span>
          <p class="herr-tenue">{{ textos.r19.cercanos.eventoAyuda }}</p>
        </div>
        <NSwitch
          v-model:value="avisar"
          aria-labelledby="evento-avisar"
          data-testid="evento-avisar"
        />
      </div>
      <div>
        <div class="herr-etiqueta">{{ c.proyecto }}</div>
        <Desplegable
          :value="proyectoId ?? ''"
          :options="opcionesProyecto"
          @update:value="(v: string) => (proyectoId = v || null)"
        />
        <p class="herr-tenue">{{ c.proyectoAyuda }}</p>
      </div>
      <div>
        <div class="herr-etiqueta">{{ c.notas }}</div>
        <NInput
          v-model:value="notas"
          type="textarea"
          :placeholder="t.notasMarcador"
          :autosize="{ minRows: 3, maxRows: 8 }"
          maxlength="5000"
        />
      </div>
      <p v-if="errorTexto" class="herr-error">{{ errorTexto }}</p>
      <p v-if="confirmando" class="herr-tenue">{{ t.confirmarEliminar }}</p>
    </div>
    <template #footer>
      <div class="pie">
        <div class="herr-fila">
          <template v-if="!confirmando">
            <NButton v-if="evento" ghost type="error" @click="confirmando = true"
              ><template #icon
                ><NIcon><TrashOutline /></NIcon></template
              >{{ c.eliminar }}</NButton
            >
            <NButton
              ghost
              type="info"
              :disabled="!puedeAGoogle"
              :title="t.aGoogleAyuda"
              data-a-google
              @click="aGoogle"
              >{{ t.aGoogle }}</NButton
            >
          </template>
          <template v-else-if="evento">
            <NButton ghost type="error" :loading="ocupado('evento-borrar')" @click="eliminar"
              ><template #icon
                ><NIcon><TrashOutline /></NIcon></template
              >{{ t.confirmarSi }}</NButton
            >
            <NButton ghost @click="confirmando = false">{{ t.confirmarNo }}</NButton>
          </template>
        </div>
        <div class="herr-fila">
          <NButton ghost @click="cerrar">{{ c.cancelar }}</NButton>
          <NButton
            type="primary"
            :disabled="confirmando"
            :loading="ocupado('evento-guardar')"
            @click="guardar"
            >{{ c.guardar }}</NButton
          >
        </div>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.avisar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.avisar p {
  margin: 0;
}
.avisar-nombre {
  font-weight: 600;
}
.pie {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
</style>

<script setup lang="ts">
import { GitCommitOutline, Sparkles } from '@vicons/ionicons5';
import { NAlert, NButton, NFormItem, NIcon, NInput, NModal } from 'naive-ui';
import type { SelectGroupOption, SelectOption } from 'naive-ui';
import Desplegable from './Desplegable.vue';
import { computed, ref, watch } from 'vue';
import type { AsistenteDisponible, OrigenCommitIa, Sitio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { useIa } from '../stores/ia';
import { TIPOS_CON_CLAVE } from '../utilidades/ia';

/**
 * "Sugerir commit": un proveedor guardado, un modelo de este equipo o un asistente de suscripción
 * propone un mensaje para lo preparado (`git diff --cached` filtrado en el núcleo), el usuario lo
 * edita y "Hacer commit" hace commit SOLO de lo preparado. La clave nunca pasa por aquí: la pone
 * el proceso principal.
 */
const props = defineProps<{ sitio: Sitio }>();
const mostrar = defineModel<boolean>('show', { required: true });
const emit = defineEmits<{ hecho: [] }>();

const t = textos.proyectos.git.commitIa;
const ia = useIa();
const { ejecutar, ocupado } = useAccion();

type MotorLocal = Extract<OrigenCommitIa, { origen: 'local' }>['motor'];
/** Ollama sirve algunos modelos desde su nube: no son «de este equipo» (el núcleo tampoco). */
const MODELO_EN_NUBE = /[:-]cloud$/i;

/** Lo elegido en el desplegable: `p:<id>`, `l:<motor>:<modelo>` o `a:<id>`. */
const eleccion = ref<string | null>(null);
const modelo = ref<string | null>(null);
const mensaje = ref('');
const locales = ref<{ motor: MotorLocal; modelo: string }[]>([]);
const asistentes = ref<AsistenteDisponible[]>([]);
const cargado = ref(false);

/** Proveedores usables: con clave guardada, o de un tipo que no la necesita. */
const usables = computed(() =>
  (ia.proveedores ?? []).filter((p) => p.clave.configurada || !TIPOS_CON_CLAVE.has(p.tipo)),
);
const nombreMotor = (m: MotorLocal): string => (m === 'ollama' ? 'Ollama' : 'LM Studio');
/** Solo los grupos que tienen algo que ofrecer. */
const opciones = computed<SelectGroupOption[]>(() => {
  const grupos: [string, string, SelectOption[]][] = [
    [
      'proveedores',
      t.grupoProveedores,
      usables.value.map((p) => ({ value: `p:${p.id}`, label: p.nombre })),
    ],
    [
      'locales',
      t.grupoLocales,
      locales.value.map((l) => ({
        value: `l:${l.motor}:${l.modelo}`,
        label: `${l.modelo} · ${nombreMotor(l.motor)}`,
      })),
    ],
    [
      'asistentes',
      t.grupoAsistentes,
      asistentes.value.map((a) => ({ value: `a:${a.id}`, label: a.nombre })),
    ],
  ];
  return grupos
    .filter(([, , hijos]) => hijos.length > 0)
    .map(([key, label, children]) => ({ type: 'group', key, label, children }));
});
const valores = computed(() =>
  opciones.value.flatMap((g) => (g.children ?? []).map((o) => String(o.value))),
);
const proveedor = computed(() => usables.value.find((p) => `p:${p.id}` === eleccion.value) ?? null);
const local = computed(
  () => locales.value.find((l) => `l:${l.motor}:${l.modelo}` === eleccion.value) ?? null,
);
const asistente = computed(
  () => asistentes.value.find((a) => `a:${a.id}` === eleccion.value) ?? null,
);
const opcionesModelo = computed<SelectOption[]>(() => {
  const p = proveedor.value;
  const lista = new Set(p ? ia.modelosDe(p.id) : []);
  if (p?.modelo) lista.add(p.modelo);
  return [...lista].sort().map((m) => ({ value: m, label: m }));
});
const privacidad = computed(() =>
  local.value ? t.privacidadLocal : asistente.value ? t.privacidadAsistente : t.privacidad,
);
const origen = computed<OrigenCommitIa | null>(() => {
  if (local.value) {
    return { origen: 'local', motor: local.value.motor, modelo: local.value.modelo };
  }
  if (asistente.value) return { origen: 'asistente', id: asistente.value.id };
  const m = modelo.value?.trim();
  return proveedor.value && m ? { origen: 'proveedor', id: proveedor.value.id, modelo: m } : null;
});
const puedeSugerir = computed(() => !!origen.value && !ocupado('sugerir') && !ocupado('commit'));
const puedeHacerCommit = computed(
  () => mensaje.value.trim() !== '' && !ocupado('commit') && !ocupado('sugerir'),
);

/** Mantiene lo elegido mientras siga disponible; si no, lo primero de la lista. */
function revisarEleccion(): void {
  if (!eleccion.value || !valores.value.includes(eleccion.value)) {
    eleccion.value = valores.value[0] ?? null;
  }
}

/** Lo que haya disponible ahora: proveedores, modelos locales y asistentes instalados. */
async function cargar(): Promise<void> {
  cargado.value = false;
  await Promise.all([
    ia.cargarProveedores().then(revisarEleccion),
    api()
      .chat.estado()
      .then((e) => {
        locales.value = e.locales.filter((l) => !MODELO_EN_NUBE.test(l.modelo));
      })
      .catch(() => {
        locales.value = [];
      }),
    api()
      .agente.asistentes()
      .then((a) => {
        asistentes.value = a.filter((x) => x.instalado);
      })
      .catch(() => {
        asistentes.value = [];
      }),
  ]);
  revisarEleccion();
  modelo.value = proveedor.value?.modelo ?? modelo.value;
  cargado.value = true;
}

watch(
  mostrar,
  (v) => {
    if (!v) return;
    mensaje.value = '';
    void cargar();
  },
  { immediate: true },
);
watch(eleccion, () => {
  modelo.value = proveedor.value?.modelo ?? null;
});

async function sugerir(): Promise<void> {
  const con = origen.value;
  if (!con) return;
  const r = await ejecutar('sugerir', () => api().git.sugerirCommit(props.sitio.id, con));
  if (r !== undefined) mensaje.value = r;
}

async function hacerCommit(): Promise<void> {
  const texto = mensaje.value;
  if (!texto.trim()) return;
  const ok = await ejecutar(
    'commit',
    async () => {
      await api().git.commitPreparado(props.sitio.id, texto);
      return true;
    },
    { exito: t.hecho },
  );
  if (ok) {
    mostrar.value = false;
    emit('hecho');
  }
}
</script>

<template>
  <NModal
    v-model:show="mostrar"
    preset="card"
    :title="t.titulo"
    :style="{ width: '620px', maxWidth: 'calc(100vw - 32px)' }"
    :auto-focus="false"
  >
    <NAlert v-if="cargado && opciones.length === 0" type="warning">
      {{ t.sinProveedores }}
    </NAlert>
    <template v-else>
      <div class="fila">
        <NFormItem :label="t.con" :show-feedback="false" class="campo">
          <Desplegable
            v-model:value="eleccion"
            :options="opciones"
            :loading="!cargado"
            :aria-label="t.con"
            :consistent-menu-width="false"
          />
        </NFormItem>
        <NFormItem v-if="proveedor" :label="t.modelo" :show-feedback="false" class="campo">
          <Desplegable v-model:value="modelo" :options="opcionesModelo" filterable tag />
        </NFormItem>
      </div>
      <p class="tenue">{{ privacidad }}</p>
      <NButton
        type="info"
        ghost
        :loading="ocupado('sugerir')"
        :disabled="!puedeSugerir"
        @click="sugerir"
      >
        <template #icon
          ><NIcon><Sparkles /></NIcon
        ></template>
        {{ t.sugerir }}
      </NButton>
    </template>
    <NFormItem :label="t.mensaje" :show-feedback="false" class="mensaje">
      <NInput
        v-model:value="mensaje"
        type="textarea"
        :autosize="{ minRows: 4, maxRows: 12 }"
        :maxlength="10000"
        class="mono"
      />
    </NFormItem>
    <template #footer>
      <div class="pie">
        <span class="tenue">{{ t.commitAyuda }}</span>
        <NButton ghost @click="mostrar = false">{{ textos.acciones.cancelar }}</NButton>
        <NButton
          type="primary"
          :loading="ocupado('commit')"
          :disabled="!puedeHacerCommit"
          @click="hacerCommit"
        >
          <template #icon
            ><NIcon><GitCommitOutline /></NIcon
          ></template>
          {{ t.commit }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.fila {
  display: flex;
  gap: var(--wc-esp-3);
  flex-wrap: wrap;
}
.campo {
  flex: 1;
  min-width: 200px;
}
.tenue {
  font-size: 12.5px;
  opacity: 0.76;
}
.mensaje {
  margin-top: var(--wc-esp-3);
}
.mono :deep(textarea) {
  font-family: var(--fuente-mono);
  font-size: 12.5px;
}
.pie {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  justify-content: flex-end;
}
.pie .tenue {
  flex: 1;
}
</style>

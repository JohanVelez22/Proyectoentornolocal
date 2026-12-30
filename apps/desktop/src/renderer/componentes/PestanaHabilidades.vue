<script setup lang="ts">
import {
  Add,
  BulbOutline,
  CopyOutline,
  CreateOutline,
  DocumentTextOutline,
  ExtensionPuzzleOutline,
  LinkOutline,
  LogoGithub,
  SaveOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCard,
  NForm,
  NFormItem,
  NIcon,
  NInput,
  NModal,
  NSkeleton,
  NSwitch,
  NTag,
  useDialog,
  useMessage,
} from 'naive-ui';
import {
  leerSkillMd,
  MAX_CONTEXTO_IA,
  MAX_DESCRIPCION_HABILIDAD,
  MAX_NOMBRE_HABILIDAD,
  MAX_TEXTO_HABILIDAD,
} from '@pel/core';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { DatosHabilidad, EstadoHabilidades, Habilidad } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { destinoIa } from '../rutas';
import ExtensionesIa from './ExtensionesIa.vue';
import TituloSeccion from './TituloSeccion.vue';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';

/**
 * Habilidades de la IA (guías `SKILL.md`), contexto compartido y acceso a las herramientas MCP.
 * Son textos que se ponen delante del modelo: no ejecutan nada ni dan permisos.
 */
const DESCUBRIR = 'https://github.com/anthropics/skills';
const t = textos.r21.habilidades;
const router = useRouter();
const dialog = useDialog();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const estado = ref<EstadoHabilidades | null>(null);
const contexto = ref('');
const contextoCambiado = computed(
  () => estado.value !== null && contexto.value.trim() !== estado.value.contexto,
);

function aplicar(e: EstadoHabilidades | undefined, conContexto = false): boolean {
  if (!e) return false;
  estado.value = e;
  if (conContexto) contexto.value = e.contexto;
  return true;
}
async function cargar(): Promise<void> {
  aplicar(await ejecutar('cargar', () => api().ia.habilidades()), true);
}
onMounted(cargar);
/** Un plugin puso o quitó habilidades: el contexto a medio escribir no se toca. */
async function recargarLista(): Promise<void> {
  aplicar(await ejecutar('cargar', () => api().ia.habilidades()));
}

/** Las incluidas se nombran en el idioma de la ventana; las propias, como las escribió la persona. */
const ficha = (h: Habilidad): { nombre: string; descripcion: string } =>
  (h.incluida && t.incluidas[h.id as keyof typeof t.incluidas]) || h;

/* ───── Crear, editar, copiar, importar ───── */
const abierto = ref(false);
const importada = ref(false);
const VACIA: DatosHabilidad = { nombre: '', descripcion: '', texto: '', siempre: false };
const datos = ref<DatosHabilidad>({ ...VACIA });
const falta = computed(() =>
  !datos.value.nombre.trim() ? t.nombre : !datos.value.texto.trim() ? t.instrucciones : null,
);

function abrir(d: Partial<DatosHabilidad> = {}, deArchivo = false): void {
  datos.value = { ...VACIA, ...d };
  importada.value = deArchivo;
  abierto.value = true;
}
function editar(h: Habilidad): void {
  const { id, nombre, descripcion, texto, siempre } = h;
  abrir({ id, nombre, descripcion, texto, siempre });
}
function copiar(h: Habilidad): void {
  abrir({ ...ficha(h), texto: h.texto, siempre: h.siempre });
}
const selector = ref<HTMLInputElement | null>(null);
async function importar(e: Event): Promise<void> {
  const el = e.target as HTMLInputElement;
  const archivo = el.files?.[0];
  if (!archivo) return;
  // Un SKILL.md normal ocupa unos KB: de uno enorme solo interesa el principio.
  const crudo = await archivo.slice(0, 200_000).text();
  el.value = '';
  const l = leerSkillMd(crudo);
  abrir(
    {
      nombre: l.nombre || archivo.name.replace(/\.[^.]+$/, ''),
      descripcion: l.descripcion,
      texto: l.texto.slice(0, MAX_TEXTO_HABILIDAD),
    },
    true,
  );
}
async function guardar(): Promise<void> {
  const d = { ...datos.value };
  if (falta.value) return;
  if (aplicar(await ejecutar('guardar', () => api().ia.habilidadGuardar(d)))) {
    abierto.value = false;
    message.success(t.guardado);
  }
}
async function activar(h: Habilidad, activa: boolean): Promise<void> {
  aplicar(await ejecutar(`activar:${h.id}`, () => api().ia.habilidadActivar(h.id, activa)));
}
function borrar(h: Habilidad): void {
  dialog.error({
    title: t.borrarTitulo,
    content: h.nombre,
    positiveText: textos.acciones.borrar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: async () => {
      aplicar(await ejecutar(`borrar:${h.id}`, () => api().ia.habilidadBorrar(h.id)));
    },
  });
}
async function guardarContexto(): Promise<void> {
  const c = contexto.value;
  if (aplicar(await ejecutar('contexto', () => api().ia.contextoGuardar(c)), true))
    message.success(t.guardado);
}
function descubrir(): void {
  void ejecutar('web', () => api().sistema.abrirUrl(DESCUBRIR));
}
</script>

<template>
  <section class="habilidades" data-testid="ia-habilidades">
    <NCard size="small">
      <template #header><TituloSeccion :icono="BulbOutline" :texto="t.pestana" /></template>
      <div class="pila">
        <p class="tenue">{{ t.intro }}</p>
        <div class="acciones">
          <NButton type="primary" ghost data-nueva @click="abrir()">
            <template #icon
              ><NIcon><Add /></NIcon
            ></template>
            {{ t.nueva }}
          </NButton>
          <NButton type="info" ghost data-importar @click="selector?.click()">
            <template #icon
              ><NIcon><DocumentTextOutline /></NIcon
            ></template>
            {{ t.importar }}
          </NButton>
          <NButton type="primary" ghost data-descubrir @click="descubrir">
            <template #icon
              ><NIcon><LogoGithub /></NIcon
            ></template>
            {{ t.descubrir }}
          </NButton>
          <input
            ref="selector"
            type="file"
            accept=".md,.txt,text/markdown,text/plain"
            hidden
            data-archivo
            @change="importar"
          />
        </div>
        <NSkeleton v-if="!estado" text :repeat="4" />
        <ul v-else class="lista">
          <li v-for="h in estado.lista" :key="h.id" :class="{ apagada: !h.activa }">
            <span class="datos">
              <span class="linea">
                <strong>{{ ficha(h).nombre }}</strong>
                <NTag v-if="h.incluida" size="small" round :bordered="false">{{ t.incluida }}</NTag>
                <NTag v-if="h.complemento" size="small" round :bordered="false">{{
                  h.complemento
                }}</NTag>
                <NTag v-if="h.siempre" size="small" round type="info" :bordered="false">{{
                  t.siempre
                }}</NTag>
              </span>
              <small>{{ ficha(h).descripcion }}</small>
            </span>
            <span class="botones">
              <NButton
                v-if="h.incluida || h.complemento"
                size="small"
                type="info"
                ghost
                @click="copiar(h)"
              >
                <template #icon
                  ><NIcon><CopyOutline /></NIcon
                ></template>
                {{ t.copiar }}
              </NButton>
              <template v-else>
                <NButton size="small" type="info" ghost data-editar @click="editar(h)">
                  <template #icon
                    ><NIcon><CreateOutline /></NIcon
                  ></template>
                  {{ textos.acciones.editar }}
                </NButton>
                <NButton size="small" type="error" ghost data-borrar @click="borrar(h)">
                  <template #icon
                    ><NIcon><TrashOutline /></NIcon
                  ></template>
                  {{ textos.acciones.borrar }}
                </NButton>
              </template>
              <NSwitch
                :value="h.activa"
                :loading="ocupado(`activar:${h.id}`)"
                :aria-label="ficha(h).nombre"
                @update:value="(v: boolean) => activar(h, v)"
              />
            </span>
          </li>
        </ul>
      </div>
    </NCard>

    <NCard size="small">
      <template #header
        ><TituloSeccion :icono="DocumentTextOutline" :texto="t.contexto"
      /></template>
      <div class="pila">
        <p class="tenue">{{ t.contextoAyuda }}</p>
        <NInput
          v-model:value="contexto"
          type="textarea"
          :autosize="{ minRows: 3, maxRows: 10 }"
          :maxlength="MAX_CONTEXTO_IA"
          show-count
          :placeholder="t.contextoEjemplo"
          :input-props="{ 'aria-label': t.contexto }"
          data-contexto
        />
        <div v-if="contextoCambiado" class="acciones">
          <NButton
            type="primary"
            ghost
            :loading="ocupado('contexto')"
            data-guardar-contexto
            @click="guardarContexto"
          >
            <template #icon
              ><NIcon><SaveOutline /></NIcon
            ></template>
            {{ textos.acciones.guardar }}
          </NButton>
        </div>
      </div>
    </NCard>

    <ExtensionesIa @cambio="recargarLista" />

    <NCard size="small">
      <template #header
        ><TituloSeccion :icono="ExtensionPuzzleOutline" :texto="t.conectar"
      /></template>
      <div class="pila">
        <p class="tenue">{{ t.conectarAyuda }}</p>
        <div class="acciones">
          <NButton type="info" ghost data-conectar @click="router.push(destinoIa('conectar'))">
            <template #icon
              ><NIcon><LinkOutline /></NIcon
            ></template>
            {{ t.conectarBoton }}
          </NButton>
        </div>
      </div>
    </NCard>

    <NModal
      v-model:show="abierto"
      preset="card"
      :title="datos.id ? t.editarTitulo : t.nueva"
      style="width: min(680px, 94vw)"
      :bordered="false"
    >
      <NForm label-placement="top" @submit.prevent="guardar">
        <NAlert v-if="importada" type="info" class="aviso">{{ t.importada }}</NAlert>
        <NFormItem :label="t.nombre">
          <NInput v-model:value="datos.nombre" :maxlength="MAX_NOMBRE_HABILIDAD" data-nombre />
        </NFormItem>
        <NFormItem :label="t.cuando">
          <NInput v-model:value="datos.descripcion" :maxlength="MAX_DESCRIPCION_HABILIDAD" />
        </NFormItem>
        <NFormItem :label="t.instrucciones">
          <NInput
            v-model:value="datos.texto"
            type="textarea"
            :autosize="{ minRows: 8, maxRows: 18 }"
            :maxlength="MAX_TEXTO_HABILIDAD"
            show-count
            data-texto
          />
        </NFormItem>
        <NFormItem :label="t.siempre" label-placement="left" :show-feedback="false">
          <NSwitch v-model:value="datos.siempre" :aria-label="t.siempre" />
        </NFormItem>
      </NForm>
      <template #footer>
        <div class="pie">
          <NButton ghost @click="abierto = false">{{ textos.acciones.cancelar }}</NButton>
          <NButton
            type="primary"
            ghost
            :disabled="falta !== null"
            :title="falta ?? undefined"
            :loading="ocupado('guardar')"
            data-guardar
            @click="guardar"
          >
            {{ textos.acciones.guardar }}
          </NButton>
        </div>
      </template>
    </NModal>
  </section>
</template>

<style scoped>
.habilidades,
.pila {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-width: 0;
}
.tenue {
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
.acciones,
.botones,
.linea {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.apagada .datos {
  opacity: 0.6;
}
.datos {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.botones {
  justify-content: flex-end;
}
small {
  color: var(--wc-texto-secundario);
  overflow-wrap: anywhere;
}
.aviso {
  margin-bottom: var(--wc-esp-3);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
@media (max-width: 760px) {
  li {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>

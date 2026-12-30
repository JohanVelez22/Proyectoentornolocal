<script setup lang="ts">
import {
  Add,
  CubeOutline,
  EyeOutline,
  FolderOpenOutline,
  GitNetworkOutline,
  LogoGithub,
  TrashOutline,
} from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCard,
  NIcon,
  NInput,
  NModal,
  NSkeleton,
  NSwitch,
  NTag,
  useDialog,
  useMessage,
} from 'naive-ui';
import { EVENTOS_GANCHO, programaDeArchivo } from '@pel/core';
import { onMounted, ref } from 'vue';
import type { Complemento, EstadoExtensiones, EventoGancho, Gancho } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import Desplegable from './Desplegable.vue';
import AbrirPlugin from './AbrirPlugin.vue';
import TituloSeccion from './TituloSeccion.vue';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';

/**
 * Hooks y plugins de la IA. Es código ajeno: se enseña siempre lo que va a correr antes de aprobarlo,
 * y lo aprobado es ese contenido exacto (si cambia, vuelve a pedir permiso).
 */
const emit = defineEmits<{ cambio: [] }>();
const t = textos.r21.extensiones;
const dialog = useDialog();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();
const estado = ref<EstadoExtensiones | null>(null);

async function hacer(que: string, fn: () => Promise<EstadoExtensiones>): Promise<boolean> {
  const e = await ejecutar(que, fn);
  if (!e) return false;
  estado.value = e;
  return true;
}
onMounted(() => hacer('cargar', () => api().ia.extensiones()));

/* ───── Hooks ───── */
const nuevo = ref<{ nombre: string; evento: EventoGancho; archivo: string } | null>(null);
const cuando = EVENTOS_GANCHO.map((e) => ({ value: e, label: t.cuando[e] }));
const nombreDe = (ruta: string): string => ruta.split(/[\\/]/).at(-1) ?? ruta;
async function elegirArchivo(): Promise<void> {
  const archivo = await ejecutar('archivo', () => api().sistema.elegirArchivo());
  if (!archivo) return;
  if (!programaDeArchivo(archivo)) return void message.warning(t.archivo);
  nuevo.value = { nombre: nombreDe(archivo), evento: 'pregunta', archivo };
}
async function guardar(): Promise<void> {
  const d = nuevo.value;
  if (!d?.nombre.trim()) return;
  if (await hacer('guardar', () => api().ia.ganchoGuardar({ ...d }))) nuevo.value = null;
}

const revision = ref<{ gancho: Gancho; huella: string; texto: string } | null>(null);
async function revisar(gancho: Gancho): Promise<void> {
  const c = await ejecutar(`ver:${gancho.id}`, () => api().ia.ganchoContenido(gancho.id));
  if (c) revision.value = { gancho, ...c };
}
async function aprobar(): Promise<void> {
  const r = revision.value;
  if (!r) return;
  await hacer('aprobar', () => api().ia.ganchoAprobar(r.gancho.id, r.huella, true));
  revision.value = null;
}
const TIPO_PERMISO = {
  pendiente: 'warning',
  aprobado: 'success',
  cambio: 'warning',
  falta: 'error',
} as const;

function quitar(titulo: string, contenido: string, alSi: () => Promise<unknown>): void {
  dialog.error({
    title: titulo,
    content: contenido,
    positiveText: textos.acciones.quitar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: async () => {
      await alSi();
    },
  });
}

/* ───── Plugins ───── */
const plugin = ref<InstanceType<typeof AbrirPlugin> | null>(null);
function trasInstalar(e: EstadoExtensiones): void {
  estado.value = e;
  emit('cambio');
}
async function activar(c: Complemento, activo: boolean): Promise<void> {
  await hacer(`activar:${c.id}`, () => api().ia.complementoActivar(c.id, activo));
  emit('cambio');
}
async function borrar(c: Complemento): Promise<void> {
  await hacer(`borrar:${c.id}`, () => api().ia.complementoBorrar(c.id));
  emit('cambio');
}
</script>

<template>
  <div class="secciones">
    <NCard size="small" data-testid="ia-plugins">
      <template #header><TituloSeccion :icono="CubeOutline" :texto="t.plugins" /></template>
      <div class="pila">
        <p class="tenue">{{ t.pluginsAyuda }}</p>
        <div class="acciones">
          <NButton
            type="primary"
            ghost
            :loading="plugin?.ocupada"
            data-plugin-carpeta
            @click="plugin?.deCarpeta()"
          >
            <template #icon
              ><NIcon><FolderOpenOutline /></NIcon
            ></template>
            {{ t.deCarpeta }}
          </NButton>
          <NButton type="info" ghost data-plugin-github @click="plugin?.porDireccion()">
            <template #icon
              ><NIcon><LogoGithub /></NIcon
            ></template>
            {{ t.deGithub }}
          </NButton>
        </div>
        <NSkeleton v-if="!estado" text :repeat="2" />
        <p v-else-if="estado.complementos.length === 0" class="tenue">{{ t.pluginsVacio }}</p>
        <ul v-else class="lista">
          <li v-for="c in estado.complementos" :key="c.id" :class="{ apagada: !c.activo }">
            <span class="datos">
              <span class="linea">
                <strong>{{ c.nombre }}</strong>
                <NTag v-if="c.version" size="small" round :bordered="false">{{ c.version }}</NTag>
                <NTag v-if="c.alterado" size="small" round type="error" :bordered="false">{{
                  t.alterado
                }}</NTag>
              </span>
              <small v-if="c.descripcion">{{ c.descripcion }}</small>
              <small>{{ t.trae(c.habilidades, c.ganchos) }}</small>
            </span>
            <span class="botones">
              <NButton
                size="small"
                type="error"
                ghost
                @click="quitar(t.quitarPlugin, c.nombre, () => borrar(c))"
              >
                <template #icon
                  ><NIcon><TrashOutline /></NIcon
                ></template>
                {{ textos.acciones.quitar }}
              </NButton>
              <NSwitch
                v-if="!c.alterado"
                :value="c.activo"
                :loading="ocupado(`activar:${c.id}`)"
                :aria-label="c.nombre"
                @update:value="(v: boolean) => activar(c, v)"
              />
            </span>
          </li>
        </ul>
      </div>
    </NCard>

    <NCard size="small" data-testid="ia-hooks">
      <template #header><TituloSeccion :icono="GitNetworkOutline" :texto="t.hooks" /></template>
      <template #header-extra>
        <label v-if="estado" class="linea">
          <small>{{ t.encender }}</small>
          <NSwitch
            :value="estado.encendidos"
            :loading="ocupado('encender')"
            :aria-label="t.encender"
            data-hooks-encender
            @update:value="(v: boolean) => hacer('encender', () => api().ia.extensionesEncender(v))"
          />
        </label>
      </template>
      <div class="pila">
        <p class="tenue">{{ t.hooksAyuda }}</p>
        <div class="acciones">
          <NButton
            type="primary"
            ghost
            :loading="ocupado('archivo')"
            data-hook-nuevo
            @click="elegirArchivo"
          >
            <template #icon
              ><NIcon><Add /></NIcon
            ></template>
            {{ t.nuevo }}
          </NButton>
        </div>
        <p v-if="estado && estado.ganchos.length === 0" class="tenue">{{ t.hooksVacio }}</p>
        <ul v-else-if="estado" class="lista">
          <li v-for="g in estado.ganchos" :key="g.id" :data-hook="g.permiso">
            <span class="datos">
              <span class="linea">
                <strong>{{ g.nombre }}</strong>
                <NTag size="small" round :type="TIPO_PERMISO[g.permiso]" :bordered="false">{{
                  t.permiso[g.permiso]
                }}</NTag>
                <NTag v-if="g.complemento" size="small" round :bordered="false">{{
                  g.complemento
                }}</NTag>
              </span>
              <small>{{ t.cuando[g.evento] }}</small>
              <small v-if="g.ultima" :title="g.ultima.salida">{{
                g.ultima.bien ? t.ultimaBien : t.ultimaMal(g.ultima.salida.slice(0, 160))
              }}</small>
            </span>
            <span class="botones">
              <NButton
                v-if="g.permiso === 'pendiente' || g.permiso === 'cambio'"
                size="small"
                type="success"
                ghost
                :loading="ocupado(`ver:${g.id}`)"
                data-hook-revisar
                @click="revisar(g)"
              >
                <template #icon
                  ><NIcon><EyeOutline /></NIcon
                ></template>
                {{ t.revisar }}
              </NButton>
              <NButton
                v-else-if="g.permiso === 'aprobado'"
                size="small"
                type="warning"
                ghost
                @click="hacer(`retirar:${g.id}`, () => api().ia.ganchoRetirar(g.id))"
              >
                {{ t.retirar }}
              </NButton>
              <NButton
                v-if="!g.complemento"
                size="small"
                type="error"
                ghost
                @click="
                  quitar(t.quitarHook, g.nombre, () =>
                    hacer(`borrar:${g.id}`, () => api().ia.ganchoBorrar(g.id)),
                  )
                "
              >
                <template #icon
                  ><NIcon><TrashOutline /></NIcon
                ></template>
                {{ textos.acciones.quitar }}
              </NButton>
            </span>
          </li>
        </ul>
      </div>
    </NCard>

    <NModal
      :show="nuevo !== null"
      preset="card"
      :title="t.nuevo"
      style="width: min(520px, 94vw)"
      @update:show="nuevo = null"
    >
      <div v-if="nuevo" class="pila">
        <NInput
          v-model:value="nuevo.nombre"
          :maxlength="80"
          :input-props="{ 'aria-label': textos.r21.habilidades.nombre }"
        />
        <Desplegable v-model:value="nuevo.evento" :options="cuando" :aria-label="t.hooks" />
        <code class="ruta">{{ nuevo.archivo }}</code>
        <p v-if="nuevo.evento === 'cambio'" class="tenue">{{ t.cambioNota }}</p>
      </div>
      <template #footer>
        <div class="pie">
          <NButton ghost @click="nuevo = null">{{ textos.acciones.cancelar }}</NButton>
          <NButton
            v-if="nuevo?.nombre.trim()"
            type="primary"
            ghost
            :loading="ocupado('guardar')"
            data-hook-guardar
            @click="guardar"
          >
            {{ textos.acciones.guardar }}
          </NButton>
        </div>
      </template>
    </NModal>

    <NModal
      :show="revision !== null"
      preset="card"
      :title="t.aprobarTitulo"
      style="width: min(760px, 94vw)"
      :auto-focus="false"
      @update:show="revision = null"
    >
      <div v-if="revision" class="pila">
        <NAlert type="warning">{{ t.aprobarNota }}</NAlert>
        <code class="ruta">{{
          [revision.gancho.programa, revision.gancho.archivo, ...revision.gancho.args].join(' ')
        }}</code>
        <pre class="codigo" tabindex="0">{{ revision.texto }}</pre>
      </div>
      <template #footer>
        <div class="pie">
          <NButton ghost @click="revision = null">{{ textos.acciones.cancelar }}</NButton>
          <NButton
            type="success"
            ghost
            :loading="ocupado('aprobar')"
            data-hook-aprobar
            @click="aprobar"
          >
            {{ t.aprobar }}
          </NButton>
        </div>
      </template>
    </NModal>

    <AbrirPlugin ref="plugin" @instalado="trasInstalar" />
  </div>
</template>

<style scoped>
.secciones {
  display: flex;
  flex-direction: column;
  gap: var(--wc-ritmo-seccion);
  min-width: 0;
}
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
.lista,
.puntos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.lista li {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.opciones {
  max-height: 55vh;
  margin-top: var(--wc-esp-3);
  overflow-y: auto;
}
.puntos {
  max-height: 30vh;
  overflow-y: auto;
}
.puntos li {
  overflow-wrap: anywhere;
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
.ruta {
  font-size: var(--wc-texto-sm);
  overflow-wrap: anywhere;
}
.codigo {
  max-height: 45vh;
  margin: 0;
  padding: var(--wc-esp-3);
  overflow: auto;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  font-size: var(--wc-texto-sm);
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
@media (max-width: 760px) {
  .lista li {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>

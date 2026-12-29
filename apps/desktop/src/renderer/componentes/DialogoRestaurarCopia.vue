<script setup lang="ts">
import { CheckmarkCircle, Folder } from '@vicons/ionicons5';
import { NAlert, NButton, NCheckbox, NIcon, NInput, NModal, NSpin, useDialog } from 'naive-ui';
import { computed, h, ref, watch } from 'vue';
import type { ItemCopia, ResultadoRestaurarCopia, VistaPreviaRestaurar } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { formatearFecha, localeIntl, textos } from '../i18n';
import { useCopias } from '../stores/copias';
import { tamanoCopia } from '../utilidades/copias';

/**
 * Restaurar una copia (G3d): se baja, se descifra y se verifica entera (SHA-256 de cada archivo)
 * antes de enseñar nada; después se elige qué restaurar y dónde, y se confirma en un diálogo.
 * Los proyectos van siempre a carpetas NUEVAS y las bases solo a instancias de WolfCore Dev.
 * Al cerrar, lo descargado y descifrado se borra.
 */
const props = defineProps<{ copia: ItemCopia | null }>();
const mostrar = defineModel<boolean>('show', { required: true });

const t = textos.copias;
const copias = useCopias();
const dialog = useDialog();
const { ejecutar, ocupado } = useAccion();

const contrasena = ref('');
const vista = ref<VistaPreviaRestaurar | null>(null);
const proyectos = ref<string[]>([]);
const bases = ref<string[]>([]);
const config = ref(false);
const carpeta = ref<string | null>(null);
const resultado = ref<ResultadoRestaurarCopia | null>(null);

/** La contraseña recordada no es la de esta copia (se cifró con otra): se pide a mano. */
const otraContrasena = ref(false);
const pideContrasena = computed(
  () =>
    !!props.copia?.cifrada &&
    (!copias.estado?.contrasenaRecordada || otraContrasena.value) &&
    !vista.value,
);
const claveBase = (b: { instancia: string; base: string }): string => `${b.instancia}/${b.base}`;
const necesitaCarpeta = computed(() => proyectos.value.length > 0 || config.value);
const puedeRestaurar = computed(
  () =>
    !!vista.value &&
    (proyectos.value.length > 0 || bases.value.length > 0 || config.value) &&
    (!necesitaCarpeta.value || !!carpeta.value),
);
const marca = computed(() => {
  const f = vista.value ? new Date(vista.value.fecha) : null;
  if (!f) return '';
  const d = (n: number): string => String(n).padStart(2, '0');
  return `${f.getFullYear()}${d(f.getMonth() + 1)}${d(f.getDate())}-${d(f.getHours())}${d(f.getMinutes())}${d(f.getSeconds())}`;
});

watch(mostrar, (v) => {
  if (v) {
    vista.value = null;
    resultado.value = null;
    proyectos.value = [];
    bases.value = [];
    config.value = false;
    carpeta.value = null;
    contrasena.value = '';
    otraContrasena.value = false;
    if (!pideContrasena.value) void abrir();
  } else {
    contrasena.value = '';
    // Lo descargado y descifrado no se queda en el disco.
    void api()
      .copias.descartar()
      .catch(() => undefined);
  }
});

async function abrir(aceptarSinCifrar = false): Promise<void> {
  const c = props.copia;
  if (!c) return;
  const clave = contrasena.value;
  // Con el cifrado activo, una copia sin cifrar solo se abre con una confirmación aparte.
  if (!c.cifrada && copias.estado?.config.cifrar && !aceptarSinCifrar) {
    dialog.warning({
      title: t.sinCifrarTitulo,
      content: t.sinCifrarTexto,
      positiveText: t.sinCifrarAbrir,
      negativeText: textos.acciones.cancelar,
      onPositiveClick: () => void abrir(true),
      onNegativeClick: () => {
        mostrar.value = false;
      },
    });
    return;
  }
  const v = await ejecutar('abrir', async () => {
    try {
      return await (aceptarSinCifrar
        ? api().copias.preparar(c.nombre, clave || undefined, { aceptarSinCifrar: true })
        : clave
          ? api().copias.preparar(c.nombre, clave)
          : api().copias.preparar(c.nombre));
    } catch (e) {
      if ((e as { codigo?: unknown } | null)?.codigo === 'copias.contrasena_incorrecta')
        otraContrasena.value = true;
      throw e;
    }
  });
  contrasena.value = '';
  if (!v) return;
  vista.value = v;
  proyectos.value = v.proyectos.map((p) => p.id);
  bases.value = v.bases.filter((b) => b.instanciaLista).map(claveBase);
  config.value = false;
}

async function elegirCarpeta(): Promise<void> {
  const r = await ejecutar('carpeta', () => api().copias.elegirCarpetaRestaurar());
  if (r) carpeta.value = r;
}

function alternar(lista: string[], valor: string, si: boolean): string[] {
  return si ? [...new Set([...lista, valor])] : lista.filter((x) => x !== valor);
}

function confirmar(): void {
  const v = vista.value;
  if (!v || !puedeRestaurar.value) return;
  const lineas: string[] = [];
  if (proyectos.value.length) lineas.push(t.confirmarProyectos(proyectos.value.length));
  if (bases.value.length) lineas.push(t.confirmarBases(bases.value.length));
  if (config.value) lineas.push(t.confirmarConfig);
  dialog.warning({
    title: t.confirmarTitulo,
    content: () =>
      h(
        'div',
        lineas.map((l) => h('p', { style: 'margin: 0 0 8px' }, l)),
      ),
    positiveText: t.confirmar,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => void restaurar(v),
  });
}

async function restaurar(v: VistaPreviaRestaurar): Promise<void> {
  const r = await ejecutar('restaurar', () =>
    api().copias.restaurar({
      id: v.id,
      carpeta: necesitaCarpeta.value ? carpeta.value : null,
      proyectos: [...proyectos.value],
      bases: v.bases
        .filter((b) => bases.value.includes(claveBase(b)))
        .map((b) => ({ instancia: b.instancia, base: b.base })),
      config: config.value,
      confirmado: true,
    }),
  );
  if (r) resultado.value = r;
}

const nombreProyecto = (id: string): string =>
  vista.value?.proyectos.find((p) => p.id === id)?.nombre ?? id;
const fecha = (iso: string): string =>
  formatearFecha(iso, { dateStyle: 'medium', timeStyle: 'short' });
</script>

<template>
  <NModal
    :show="mostrar"
    preset="card"
    :title="copia ? t.restaurarTitulo(fecha(copia.creada)) : ''"
    size="small"
    :bordered="false"
    :style="{ width: '620px', maxWidth: 'calc(100vw - 32px)' }"
    :closable="!ocupado('restaurar')"
    :mask-closable="!ocupado('restaurar')"
    :close-on-esc="!ocupado('restaurar')"
    @update:show="(x: boolean) => (mostrar = x)"
  >
    <div class="cuerpo" data-testid="dialogo-restaurar-copia">
      <!-- Contraseña de una copia cifrada -->
      <template v-if="pideContrasena">
        <p class="ayuda">{{ t.contrasenaCopia }}</p>
        <NInput
          v-model:value="contrasena"
          type="password"
          show-password-on="click"
          size="small"
          :placeholder="t.contrasena"
          :aria-label="t.contrasena"
          :input-props="{ autocomplete: 'off', spellcheck: false }"
          maxlength="1024"
          @keyup.enter="abrir()"
        />
      </template>
      <p v-else-if="ocupado('abrir')" class="cargando">
        <NSpin :size="16" />
        <span>{{ t.abriendo }}</span>
      </p>

      <!-- Resultado -->
      <template v-if="resultado">
        <NAlert type="success">{{ t.restaurado }}</NAlert>
        <ul class="lista">
          <li v-for="p in resultado.proyectos" :key="p.id">
            <code>{{ t.restauradoProyecto(nombreProyecto(p.id), p.carpeta) }}</code>
          </li>
          <li v-for="b in resultado.bases" :key="claveBase(b)">{{ t.restauradoBase(b.base) }}</li>
          <li v-if="resultado.config">
            <code>{{ t.restauradoConfig(resultado.config) }}</code>
          </li>
        </ul>
      </template>

      <!-- Vista previa -->
      <template v-else-if="vista">
        <p class="verificada">
          <NIcon :size="16"><CheckmarkCircle /></NIcon>
          <span>{{ vista.cifrada ? t.verificada : t.integra }}</span>
        </p>
        <template v-if="vista.proyectos.length">
          <p class="subtitulo">{{ t.proyectos }}</p>
          <NCheckbox
            v-for="p in vista.proyectos"
            :key="p.id"
            :checked="proyectos.includes(p.id)"
            @update:checked="(si: boolean) => (proyectos = alternar(proyectos, p.id, si))"
          >
            <span class="elemento">
              <strong>{{ p.nombre }}</strong>
              <small class="ayuda">{{
                t.archivos(p.archivos, tamanoCopia(p.bytes, localeIntl))
              }}</small>
              <small v-if="carpeta && proyectos.includes(p.id)" class="ayuda ruta">
                {{ `${carpeta}\\${p.id}-${marca}` }}
              </small>
            </span>
          </NCheckbox>
        </template>
        <template v-if="vista.bases.length">
          <p class="subtitulo">{{ t.bases }}</p>
          <NCheckbox
            v-for="b in vista.bases"
            :key="claveBase(b)"
            :checked="bases.includes(claveBase(b))"
            :disabled="!b.instanciaLista"
            @update:checked="(si: boolean) => (bases = alternar(bases, claveBase(b), si))"
          >
            <span class="elemento">
              <strong>{{ b.base }}</strong>
              <small class="ayuda">{{ b.instancia }}</small>
              <small
                class="ayuda"
                :class="{ aviso: b.instanciaLista && b.existe, error: !b.instanciaLista }"
              >
                {{ !b.instanciaLista ? t.baseApagada : b.existe ? t.baseReemplaza : t.baseNueva }}
              </small>
            </span>
          </NCheckbox>
        </template>
        <template v-if="vista.config">
          <div class="separador" />
          <NCheckbox v-model:checked="config">
            <span class="elemento">
              <strong>{{ t.config }}</strong>
              <small class="ayuda">{{ t.configAyuda }}</small>
            </span>
          </NCheckbox>
        </template>
        <template v-if="necesitaCarpeta">
          <p class="subtitulo">{{ t.carpeta }}</p>
          <div class="ruta-destino">
            <NIcon :size="18"><Folder /></NIcon>
            <code>{{ carpeta ?? t.sinCarpeta }}</code>
            <NButton
              type="info"
              ghost
              size="small"
              :loading="ocupado('carpeta')"
              @click="elegirCarpeta"
            >
              {{ t.elegirCarpeta }}
            </NButton>
          </div>
          <small class="ayuda">{{ t.carpetaAyuda }}</small>
        </template>
        <small v-if="!puedeRestaurar && !necesitaCarpeta" class="ayuda">{{ t.nadaElegido }}</small>
      </template>
    </div>
    <template #action>
      <div class="pie">
        <NButton ghost size="small" :disabled="ocupado('restaurar')" @click="mostrar = false">
          {{ resultado ? textos.acciones.cerrar : textos.acciones.cancelar }}
        </NButton>
        <NButton
          v-if="pideContrasena"
          size="small"
          type="primary"
          :disabled="contrasena === ''"
          :loading="ocupado('abrir')"
          @click="abrir()"
        >
          {{ t.abrir }}
        </NButton>
        <NButton
          v-else-if="!resultado"
          size="small"
          type="warning"
          :disabled="!puedeRestaurar"
          :loading="ocupado('restaurar')"
          data-testid="copias-restaurar"
          @click="confirmar"
        >
          {{ t.confirmar }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.ayuda {
  display: block;
  margin: 0;
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado);
  color: var(--wc-texto-secundario);
}
.ayuda.aviso {
  color: var(--texto-aviso);
}
.ayuda.error {
  color: var(--texto-error);
}
.ruta {
  font-family: var(--fuente-mono);
  overflow-wrap: anywhere;
}
.cargando,
.verificada {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.verificada {
  color: var(--texto-ok);
}
.subtitulo {
  margin: var(--wc-esp-3) 0 0;
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde-suave);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.separador {
  margin-top: var(--wc-esp-2);
  border-top: 1px solid var(--wc-borde-suave);
}
/* La casilla, a la altura de la primera línea de su texto (no centrada en el bloque). */
.cuerpo :deep(.n-checkbox) {
  align-items: flex-start;
}
.cuerpo :deep(.n-checkbox-box-wrapper) {
  margin-top: var(--wc-esp-1);
}
.elemento {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.ruta-destino {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
}
.ruta-destino code {
  flex: 1;
  min-width: 0;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
.lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: 0;
  padding-inline-start: var(--wc-esp-4);
  font-size: var(--wc-texto-sm);
}
.lista code {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
.pie {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>

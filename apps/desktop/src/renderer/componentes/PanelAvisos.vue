<script setup lang="ts">
import { Notifications, TrashOutline, Warning } from '@vicons/ionicons5';
import { NButton, NDrawer, NDrawerContent, NIcon, NTag, useDialog, useMessage } from 'naive-ui';
import { api } from '../api';
import { mensajeDeError } from '../composables/useAccion';
import EstadoVacio from './EstadoVacio.vue';
import type { Aviso } from '../../shared/api';
import { computed, h, ref, watch, type VNodeChild } from 'vue';
import { useRouter } from 'vue-router';
import { solicitudes } from '../composables/solicitudes';
import AvisoHosts from './AvisoHosts.vue';
import Desplegable from './Desplegable.vue';
import { formatearFecha, idioma, textos } from '../i18n';
import { textoAviso } from '../../shared/textosAvisos';
import { useAvisos } from '../stores/avisos';
import { useProblemas } from '../stores/problemas';
import { argsDeAviso } from '../stores/versiones';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';

/** Historial de avisos en un panel lateral; cada aviso con acción lleva a su pantalla. */
const visible = defineModel<boolean>('visible', { required: true });
const emit = defineEmits<{ abrir: [aviso: Aviso] }>();

const router = useRouter();
const avisos = useAvisos();
const problemas = useProblemas();
const t = textos.avisos;

const TONO = { info: 'info', aviso: 'warning', error: 'error' } as const;

/** Texto traducido del aviso en el idioma activo (se vuelve a calcular al cambiar de idioma). */
const filas = computed(() =>
  avisos.lista.map((a) => ({ aviso: a, texto: textoAviso(idioma.value, a) })),
);

// ---- filtro: qué clase de notificaciones se ven
type FiltroAvisos = 'todos' | Aviso['nivel'] | 'sinLeer';
const tf = textos.r19.avisos;
const filtro = ref<FiltroAvisos>('todos');
const pasa = (a: Aviso, f: FiltroAvisos): boolean =>
  f === 'todos' || (f === 'sinLeer' ? !a.leido : a.nivel === f);
/** Solo las clases que hay ahora, con cuántas son; una clase vacía no ocupa sitio. */
const filtros = computed(() =>
  (['todos', 'error', 'aviso', 'info', 'sinLeer'] as const)
    .map((value) => ({
      value,
      label: tf[value],
      conteo: avisos.lista.filter((a) => pasa(a, value)).length,
    }))
    .filter((f) => f.conteo > 0 || f.value === filtro.value),
);
/** Cada clase con el color de su etiqueta en la lista: un punto, el nombre y cuántas hay. */
function pintarFiltro(o: { value?: unknown; label?: unknown; conteo?: unknown }): VNodeChild {
  return h('span', { class: 'opcion-filtro', 'data-nivel': String(o.value) }, [
    h('span', { class: 'punto-filtro', 'aria-hidden': 'true' }),
    h('span', { class: 'nombre-filtro' }, String(o.label)),
    h('span', { class: 'conteo-filtro' }, String(o.conteo)),
  ]);
}
const visibles = computed(() => filas.value.filter((f) => pasa(f.aviso, filtro.value)));
// Cada vez que se abre se ve todo: un filtro olvidado no esconde un error nuevo.
watch(visible, (v) => {
  if (v) filtro.value = 'todos';
});

/**
 * Texto del botón: "Actualizar" en un aviso de versión nueva con huella fuerte (abre el diálogo
 * de actualización, nunca actualiza solo); "Ver versiones" si no hay atajo; "Ver" en el resto.
 */
/** El aviso de que los correos quedaron en pausa: su botón reintenta, no navega. */
const CORREO_PAUSADO = 'avisos.correo_pausado';

function textoBoton(a: Aviso): string {
  if (a.codigo === CORREO_PAUSADO) return textos.p11c.correo.reintentar;
  // Salud de un disco: abre la herramienta «Salud de discos»; no respalda por sí sola.
  if (a.tipo === 'salud-disco') return t.verSaludDiscos;
  // P4b: commits nuevos en el remoto de un proyecto, y versión nueva de la propia app.
  if (a.codigo === 'git.cambios_remotos' || a.codigo === 'git.novedades_github')
    return textos.p4.avisos.verEnGit;
  if (a.codigo === 'app.version_nueva') return textos.p4.avisos.verActualizacion;
  if (a.tipo !== 'version-nueva') return t.ver;
  return argsDeAviso(a.accion?.args)?.actualizar ? t.actualizar : t.verVersiones;
}

/** «Ver puertos» de un problema: Herramientas → Puertos y procesos (y se cierra el panel). */
function verPuertos(): void {
  visible.value = false;
  solicitudes.herramienta = 'puertos';
  void router.push({ name: 'herramientas' });
}

const dialogo = useDialog();
/** Borrar el historial no se puede deshacer: se confirma antes (QA final, M8). */
function pedirLimpiar(): void {
  dialogo.warning({
    title: t.limpiar,
    content: t.limpiarConfirmar,
    positiveText: t.limpiar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => {
      avisos.limpiar().catch(() => undefined);
    },
  });
}

const tgh = textos.github.avisos;
const mensaje = useMessage();

/** Aviso de GitHub: abre su enlace (el proceso principal solo deja https://github.com). */
function abrirGithub(a: Aviso): void {
  void avisos.marcarLeidos([a.id]).catch(() => undefined);
  api()
    .github.abrirAviso(a.id)
    .catch((e: unknown) => mensaje.error(mensajeDeError(e)));
}

/** «Marcar como leído en GitHub»: la única escritura en GitHub, solo al pulsarlo. */
function marcarGithub(a: Aviso): void {
  api()
    .github.marcarAvisoLeido(a.id)
    .then(() => {
      mensaje.success(tgh.marcado);
      return avisos.marcarLeidos([a.id]);
    })
    .catch((e: unknown) => mensaje.error(mensajeDeError(e)));
}

function ver(a: Aviso): void {
  void avisos.marcarLeidos([a.id]).catch(() => undefined);
  if (a.codigo === CORREO_PAUSADO) {
    api()
      .avisosCorreo.reintentar()
      .then(() => mensaje.success(textos.p11c.correo.reanudado))
      .catch((e: unknown) => mensaje.error(mensajeDeError(e)));
    return;
  }
  emit('abrir', a);
}
</script>

<template>
  <NDrawer v-model:show="visible" :width="400" placement="right">
    <NDrawerContent :title="t.titulo" closable :native-scrollbar="false">
      <!-- Los mismos problemas que ve Inicio (almacén compartido): cuentan en la insignia. -->
      <section
        v-if="problemas.total"
        class="problemas"
        :class="{ 'con-error': problemas.hayError }"
        :aria-label="textos.panel.alertas.grupo(problemas.total)"
      >
        <h3>
          <NIcon :size="16" aria-hidden="true"><Warning /></NIcon>
          {{ textos.panel.alertas.grupo(problemas.total) }}
        </h3>
        <ul>
          <li v-for="p in problemas.lista" :key="p.clave" class="problema">
            <!-- Los dominios que faltan en hosts: el mismo bloque que en Inicio, con su «Corregir». -->
            <AvisoHosts v-if="p.clave === 'hosts'" fila />
            <template v-else>
              <span class="problema-texto">{{ p.texto }}</span>
              <NButton
                v-if="p.alerta"
                size="small"
                type="info"
                ghost
                data-ver-puertos
                @click="verPuertos"
              >
                {{ textos.panel.alertas.verPuertos }}
              </NButton>
            </template>
          </li>
        </ul>
      </section>
      <!-- Sin avisos no hay nada que marcar ni limpiar: los botones no se muestran. -->
      <div v-if="avisos.lista.length > 0" class="acciones">
        <Desplegable
          v-if="filas.length > 1"
          v-model:value="filtro"
          size="small"
          class="filtro"
          :options="filtros"
          :filterable="false"
          :render-label="pintarFiltro"
          :aria-label="tf.filtrar"
          data-testid="avisos-filtro"
        />
        <NButton type="error" size="small" ghost data-limpiar-avisos @click="pedirLimpiar">
          <template #icon
            ><NIcon><TrashOutline /></NIcon
          ></template>
          {{ t.limpiar }}
        </NButton>
        <NButton
          v-if="avisos.noLeidos > 0"
          type="info"
          size="small"
          ghost
          @click="avisos.marcarLeidos().catch(() => undefined)"
        >
          {{ t.marcarTodos }}
        </NButton>
      </div>
      <EstadoVacio
        v-if="filas.length === 0 && problemas.total === 0"
        pequena
        :icono="Notifications"
        :titulo="textos.estadosVacios.avisos.titulo"
        :texto="textos.estadosVacios.avisos.texto"
      />
      <p v-else-if="filas.length && visibles.length === 0" class="nada" role="status">
        {{ tf.nada }}
      </p>
      <ul v-else-if="filas.length" class="lista">
        <li
          v-for="f in visibles"
          :key="f.aviso.id"
          class="aviso"
          :class="{ nuevo: !f.aviso.leido }"
          :data-nivel="f.aviso.nivel"
        >
          <div class="cabecera">
            <NTag size="small" :type="TONO[f.aviso.nivel]" :bordered="false">
              {{ t.niveles[f.aviso.nivel] }}
            </NTag>
            <time :datetime="f.aviso.fecha">
              {{ formatearFecha(f.aviso.fecha, { dateStyle: 'short', timeStyle: 'short' }) }}
            </time>
          </div>
          <strong>{{ f.texto.titulo }}</strong>
          <p>{{ f.texto.cuerpo }}</p>
          <NButton v-if="f.aviso.accion" size="small" ghost type="primary" @click="ver(f.aviso)">
            {{ textoBoton(f.aviso) }}
          </NButton>
          <div
            v-if="f.aviso.tipo === 'github' && !f.aviso.codigo.startsWith('git.')"
            class="botones-github"
          >
            <NButton size="small" ghost type="primary" @click="abrirGithub(f.aviso)">
              {{ tgh.abrir }}
            </NButton>
            <NButton
              v-if="!f.aviso.leido"
              type="info"
              size="small"
              ghost
              @click="marcarGithub(f.aviso)"
            >
              {{ tgh.marcarLeido }}
            </NButton>
          </div>
        </li>
      </ul>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped>
.botones-github {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-3);
}
.filtro {
  flex: 1 1 170px;
  width: auto;
  min-width: 0;
}
.nada {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.problemas {
  margin-bottom: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-tarjeta);
  font-size: 13px;
}
/* Como en Inicio: el rojo solo cuando algo impide trabajar (segunda pasada del 15 dic). */
.problemas.con-error {
  border-color: color-mix(in srgb, var(--texto-error) 45%, transparent);
  background: color-mix(in srgb, var(--texto-error) 7%, var(--wc-superficie-tarjeta));
}
.problemas h3 {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0 0 var(--wc-esp-1);
  font-size: 13px;
  font-weight: 600;
}
.problemas ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.problema {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  padding-block: var(--wc-esp-1);
}
.problema-texto {
  min-width: 0;
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.aviso {
  padding: 10px var(--wc-esp-3);
  border: 1px solid var(--n-border-color, rgba(var(--wc-tinte-rgb), 0.25));
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.aviso[data-nivel='error'] {
  --tono-nivel: var(--texto-error);
}
.aviso[data-nivel='aviso'] {
  --tono-nivel: var(--texto-aviso);
}
.aviso[data-nivel='info'] {
  --tono-nivel: var(--texto-info);
}
.aviso.nuevo {
  border-inline-start: 3px solid var(--tono-nivel, var(--acento));
}
.cabecera {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  opacity: 0.8;
}
.aviso p {
  margin: 0;
  font-size: 13px;
  opacity: 0.85;
}
.vacio {
  margin-top: 40px;
}
</style>

<!-- Sin `scoped`: el menú del desplegable se pinta fuera del componente. -->
<style>
.opcion-filtro[data-nivel='error'] {
  --tono-nivel: var(--texto-error);
}
.opcion-filtro[data-nivel='aviso'] {
  --tono-nivel: var(--texto-aviso);
}
.opcion-filtro[data-nivel='info'] {
  --tono-nivel: var(--texto-info);
}
.opcion-filtro[data-nivel='sinLeer'] {
  --tono-nivel: var(--acento);
}
.opcion-filtro {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  color: var(--tono-nivel, inherit);
}
.punto-filtro {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: var(--wc-radio-completo);
  background: currentColor;
}
.nombre-filtro {
  flex: 1;
  min-width: 0;
}
.conteo-filtro {
  font-variant-numeric: tabular-nums;
  opacity: 0.8;
}
</style>

<script setup lang="ts">
import { DocumentText, Open, Play, Refresh, Stop, Trash } from '@vicons/ionicons5';
import { NButton, NIcon, NSpace, NTag, NTooltip } from 'naive-ui';
import { computed, type Component } from 'vue';
import type { AccionContenedor, Contenedor, UsoContenedor } from '../../shared/api';
import { textos } from '../i18n';
import { formatoBytes, formatoPorcentaje } from '../utilidades/metricas';

/** Una fila de la tabla de contenedores: todo se muestra como texto (nunca HTML). */
const props = defineProps<{
  contenedor: Contenedor;
  /** Acción en curso sobre este contenedor (deshabilita los botones). */
  ocupado: boolean;
  /** ¿Es el que tiene el registro abierto? */
  conRegistro: boolean;
  /** CPU y memoria de la última muestra (solo los que están en marcha). */
  uso?: UsoContenedor | undefined;
}>();
const emit = defineEmits<{
  accion: [a: AccionContenedor];
  registros: [];
  borrar: [];
  abrir: [url: string];
}>();

const t = textos.contenedores;

const TIPO_ESTADO = {
  corriendo: 'success',
  detenido: 'default',
  pausado: 'warning',
  otro: 'info',
} as const;

const enMarcha = computed(() => props.contenedor.estado === 'corriendo');
const detenido = computed(() => props.contenedor.estado === 'detenido');
const salida = computed(() =>
  props.contenedor.codigoSalida !== null ? t.codigoSalida(props.contenedor.codigoSalida) : null,
);

const usoTexto = computed(() => {
  const u = props.uso;
  if (!enMarcha.value || !u) return '—';
  return t.usoCelda(
    u.cpu !== null ? formatoPorcentaje(u.cpu) : '—',
    u.memoria !== null ? formatoBytes(u.memoria) : '—',
  );
});

interface Boton {
  clave: AccionContenedor;
  icono: Component;
  texto: string;
  visible: boolean;
}
/**
 * «Iniciar» solo con el contenedor detenido (cierre, F53): antes salía también en pausa y en otros
 * estados («Restarting»…), donde `docker start` falla («cannot start a paused container»). En pausa
 * se puede detener o reiniciar; en un estado transitorio no se ofrece nada hasta que termine.
 */
const enPausa = computed(() => props.contenedor.estado === 'pausado');
const botones = computed<Boton[]>(() => [
  { clave: 'iniciar', icono: Play, texto: t.iniciar, visible: detenido.value },
  { clave: 'detener', icono: Stop, texto: t.detener, visible: enMarcha.value || enPausa.value },
  {
    clave: 'reiniciar',
    icono: Refresh,
    texto: t.reiniciar,
    visible: enMarcha.value || enPausa.value,
  },
]);
</script>

<template>
  <tr :class="{ elegido: conRegistro }">
    <td class="nombre">
      <strong>{{ contenedor.nombre || contenedor.id }}</strong>
      <code class="id">{{ contenedor.id.slice(0, 12) }}</code>
      <span v-if="contenedor.proyectoCompose" class="compose"
        >{{ t.columnas.compose }}: {{ contenedor.proyectoCompose }}</span
      >
    </td>
    <td class="larga imagen">{{ contenedor.imagen }}</td>
    <td>
      <NTag size="small" :type="TIPO_ESTADO[contenedor.estado]" :bordered="false">
        {{ t.estados[contenedor.estado] }}
      </NTag>
      <div v-if="contenedor.detalle || salida" class="detalle">
        {{ contenedor.detalle || salida }}
      </div>
    </td>
    <td class="uso">{{ usoTexto }}</td>
    <td class="puertos">
      <div v-for="p in contenedor.puertos" :key="p">
        <code>{{ p }}</code>
      </div>
      <NButton
        v-for="u in contenedor.enlaces"
        :key="u"
        type="primary"
        size="tiny"
        ghost
        class="abrir"
        :title="t.abrirEn(u)"
        :aria-label="t.abrirEn(u)"
        @click="emit('abrir', u)"
      >
        <template #icon
          ><NIcon><Open /></NIcon
        ></template>
        {{ t.abrir }}
      </NButton>
    </td>
    <td>
      <NSpace :size="4" :wrap="false">
        <template v-for="b in botones" :key="b.clave">
          <NTooltip v-if="b.visible">
            <template #trigger>
              <NButton
                size="small"
                quaternary
                :type="b.clave === 'detener' ? 'error' : 'default'"
                :aria-label="b.texto"
                :disabled="ocupado"
                @click="emit('accion', b.clave)"
              >
                <template #icon
                  ><NIcon><component :is="b.icono" /></NIcon
                ></template>
              </NButton>
            </template>
            {{ b.texto }}
          </NTooltip>
        </template>
        <NTooltip>
          <template #trigger>
            <NButton
              size="small"
              quaternary
              :type="conRegistro ? 'primary' : 'default'"
              :aria-label="t.registros"
              @click="emit('registros')"
            >
              <template #icon
                ><NIcon><DocumentText /></NIcon
              ></template>
            </NButton>
          </template>
          {{ t.registros }}
        </NTooltip>
        <NTooltip>
          <template #trigger>
            <span class="envoltorio">
              <NButton
                type="error"
                size="small"
                quaternary
                :aria-label="t.borrar"
                :disabled="ocupado || !detenido"
                @click="emit('borrar')"
              >
                <template #icon
                  ><NIcon><Trash /></NIcon
                ></template>
              </NButton>
            </span>
          </template>
          {{ detenido ? t.borrar : t.borrarSoloDetenido }}
        </NTooltip>
      </NSpace>
    </td>
  </tr>
</template>

<style scoped>
td {
  padding: var(--wc-esp-2);
  vertical-align: top;
  border-bottom: 1px solid var(--n-border-color, rgba(var(--wc-tinte-rgb), 0.2));
}
tr.elegido td {
  background: rgba(var(--wc-tinte-rgb), 0.08);
}
.nombre strong {
  display: block;
  min-width: 96px;
  overflow-wrap: anywhere;
}
.id,
.compose {
  display: block;
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
/* Parte primero en los guiones y la barra; dentro de una palabra, solo si no cabe entera. */
.imagen {
  min-width: 96px;
  overflow-wrap: anywhere;
}
.detalle {
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
  margin-top: var(--wc-esp-1);
}
.uso {
  font-size: var(--wc-texto-xs);
}
.puertos code {
  font-size: var(--wc-texto-xs);
}
.abrir {
  margin: var(--wc-esp-1) var(--wc-esp-1) 0 0;
}
.envoltorio {
  display: inline-block;
}
</style>

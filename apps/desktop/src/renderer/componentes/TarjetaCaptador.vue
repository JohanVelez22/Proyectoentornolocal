<script setup lang="ts">
import { CheckmarkCircle, CloudDownloadOutline, Open, Power } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NTag } from 'naive-ui';
import { computed } from 'vue';
import type { EstadoCaptador } from '../../shared/api';
import { textos } from '../i18n';
import { ICONOS_CATEGORIA } from '../utilidades/iconosServicio';
import EstadoPunto from './EstadoPunto.vue';

const IconoCorreo = ICONOS_CATEGORIA.correo;

const props = defineProps<{
  captador: EstadoCaptador;
  /** Hay una acción en curso sobre este captador. */
  ocupado: boolean;
}>();
const emit = defineEmits<{
  usar: [];
  apagar: [];
  abrir: [];
  instalar: [];
}>();

const t = textos.correo;
const estado = computed(() => (props.captador.encendido ? 'encendido' : 'apagado'));
</script>

<template>
  <article class="tarjeta" :class="{ elegida: captador.elegido }">
    <!-- Misma cabecera que TarjetaServicio: icono, nombre con elipsis y estado a la derecha. -->
    <header class="cabeza">
      <span class="icono"
        ><NIcon :size="18"><component :is="IconoCorreo" /></NIcon
      ></span>
      <div class="titulo">
        <strong class="nombre" :title="captador.nombre">{{ captador.nombre }}</strong>
        <span class="etiquetas">
          <NTag v-if="captador.opcional" size="small" :bordered="false">{{
            t.captador.opcional
          }}</NTag>
        </span>
      </div>
      <EstadoPunto
        class="estado"
        :estado="captador.instalado ? estado : 'apagado'"
        :etiqueta="captador.instalado ? undefined : t.captador.noInstalado"
      />
    </header>

    <NAlert v-if="captador.avisoMantenimiento" type="warning" :show-icon="false" class="aviso">
      {{ t.captador.avisoMantenimiento }}
    </NAlert>

    <dl class="datos">
      <div class="dato">
        <dt>{{ t.smtp }}</dt>
        <dd>
          <code>127.0.0.1:{{ captador.puertoSmtp }}</code>
        </dd>
      </div>
      <div class="dato">
        <dt>{{ t.buzon }}</dt>
        <dd>
          <code>127.0.0.1:{{ captador.puertoWeb }}</code>
        </dd>
      </div>
    </dl>

    <!--
      «Recibe el correo…» entero y ENCIMA de los botones (ronda usuario): así «Instalar» queda al pie
      y a la misma altura que en las demás tarjetas, sin que el aviso lo empuje (F03: sin cortar).
    -->
    <p v-if="captador.elegido" class="elegido" data-testid="captador-elegido">
      <NIcon :size="14" aria-hidden="true"><CheckmarkCircle /></NIcon>
      {{ t.captador.elegido }}
    </p>
    <footer class="botones">
      <NButton v-if="!captador.instalado" size="small" secondary @click="emit('instalar')">
        <template #icon
          ><NIcon><CloudDownloadOutline /></NIcon
        ></template>
        {{ t.captador.instalar }}
      </NButton>
      <template v-else>
        <NButton
          v-if="!captador.encendido"
          size="small"
          type="primary"
          :loading="ocupado"
          @click="emit('usar')"
        >
          <template #icon
            ><NIcon><Power /></NIcon
          ></template>
          {{ t.captador.usar }}
        </NButton>
        <template v-else>
          <NButton size="small" type="primary" @click="emit('abrir')">
            <template #icon
              ><NIcon><Open /></NIcon
            ></template>
            {{ t.abrirBuzon }}
          </NButton>
          <NButton size="small" secondary :loading="ocupado" @click="emit('apagar')">
            {{ t.captador.apagar }}
          </NButton>
        </template>
      </template>
    </footer>
  </article>
</template>

<style scoped>
.tarjeta {
  box-sizing: border-box;
  height: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: var(--wc-radio-lg);
  border: 1px solid rgba(128, 128, 128, 0.2);
  background: rgba(128, 128, 128, 0.04);
}
.tarjeta.elegida {
  border-color: rgba(var(--acento-rgb), 0.55);
}
.cabeza {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: var(--wc-esp-3);
}
.icono {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--wc-radio-md);
  background: rgba(var(--acento-rgb), 0.12);
  color: var(--texto-enlace);
  flex: none;
}
.titulo {
  flex: 1 1 0;
  min-width: 0;
}
.nombre {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-md);
}
/* La etiqueta (opcional, elegido) va bajo el nombre; la fila reserva su alto en todas las tarjetas. */
.etiquetas {
  overflow: hidden;
  display: flex;
  flex-wrap: nowrap;
  gap: var(--wc-esp-2);
  min-height: 22px;
  margin-top: 2px;
}
.etiquetas :deep(.n-tag) {
  min-width: 0;
  max-width: 100%;
}
.etiquetas :deep(.n-tag__content) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.estado {
  flex: none;
  white-space: nowrap;
}
.tenue {
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
.aviso {
  font-size: var(--wc-texto-sm);
}
.datos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wc-esp-2) var(--wc-esp-4);
  margin: 0;
}
.dato dt {
  font-size: var(--wc-texto-xs);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.72;
}
.dato dd {
  margin: var(--wc-esp-1) 0 0;
}
.dato code {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
}
.botones {
  margin-top: auto;
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
/* El aviso se pega a los botones: él toma el espacio libre y los botones siguen al pie. */
.elegido {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
  margin: auto 0 0;
  font-size: var(--wc-texto-xs);
  font-weight: 500;
  color: var(--texto-ok);
}
.elegido + .botones {
  margin-top: 0;
}
</style>

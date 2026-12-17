<script setup lang="ts">
import { MODULOS_ESENCIALES, MODULOS_OPCIONALES } from '@pel/core';
import { LockClosed } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, useNotification } from 'naive-ui';
import { computed } from 'vue';
import { mensajeDeError } from '../composables/useAccion';
import { textos } from '../i18n';
import { usePreferencias } from '../stores/preferencias';
import {
  SECCIONES_HERRAMIENTAS,
  TARJETAS_POR_SECCION,
  tarjetaDelSistema,
} from '../utilidades/herramientasSecciones';

/**
 * Casillas del perfil de uso (P5): una por módulo opcional del menú y una por tarjeta de
 * Herramientas. Marcar o desmarcar pasa el perfil a Personalizado y se guarda al momento; los
 * módulos esenciales van en una línea con candado (no se pueden ocultar). «Restablecer» vuelve al
 * perfil del que se partió. Con `solo="herramientas"` (la acción de la pantalla Herramientas) solo
 * salen las tarjetas.
 */
defineProps<{ solo?: 'herramientas' }>();

const t = textos.p5;
const preferencias = usePreferencias();
const notification = useNotification();

type SeccionMenu = keyof typeof textos.nav;
const esenciales = computed(() =>
  MODULOS_ESENCIALES.map((m) => textos.nav[m as SeccionMenu]).join(' · '),
);
const th = textos.herramientas;
function nombreTarjeta(id: string): string {
  const propias = th.tarjetas as Record<string, { nombre: string } | undefined>;
  const lista = th.lista as Record<string, { nombre: string } | undefined>;
  return propias[id]?.nombre ?? lista[id]?.nombre ?? id;
}

async function guardar(accion: () => Promise<void>): Promise<void> {
  try {
    await accion();
  } catch (e) {
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  }
}
const alternar = (tipo: 'modulo' | 'herramienta', id: string, visible: boolean): Promise<void> =>
  guardar(() => preferencias.cambiarVisibilidad(tipo, id, visible));
const restablecer = (): Promise<void> => guardar(() => preferencias.restablecerPerfilUso());
</script>

<template>
  <div class="casillas-perfil" data-casillas-perfil>
    <section v-if="!solo" class="grupo" aria-labelledby="perfil-modulos">
      <h4 id="perfil-modulos" class="titulo-grupo">{{ t.modulos }}</h4>
      <p class="esenciales" :title="t.motivoEsencial" data-esenciales>
        <NIcon :size="14" aria-hidden="true"><LockClosed /></NIcon>
        <span
          ><strong>{{ t.siempreVisible }}:</strong> {{ esenciales }}. {{ t.motivoEsencial }}</span
        >
      </p>
      <div class="rejilla">
        <NCheckbox
          v-for="m in MODULOS_OPCIONALES"
          :key="m"
          :checked="preferencias.moduloVisible(m)"
          :data-modulo="m"
          @update:checked="(v: boolean) => alternar('modulo', m, v)"
        >
          {{ textos.nav[m] }}
        </NCheckbox>
      </div>
    </section>
    <section class="grupo" aria-labelledby="perfil-herramientas">
      <h4 v-if="!solo" id="perfil-herramientas" class="titulo-grupo">{{ t.herramientas }}</h4>
      <div
        v-for="s in SECCIONES_HERRAMIENTAS"
        :key="s"
        class="subgrupo"
        role="group"
        :aria-label="th.secciones[s]"
      >
        <span class="titulo-subgrupo">{{ th.secciones[s] }}</span>
        <div class="rejilla">
          <NCheckbox
            v-for="c in TARJETAS_POR_SECCION[s].filter((x) => tarjetaDelSistema(x))"
            :key="c"
            :checked="preferencias.herramientaVisible(c)"
            :data-tarjeta="c"
            @update:checked="(v: boolean) => alternar('herramienta', c, v)"
          >
            {{ nombreTarjeta(c) }}
          </NCheckbox>
        </div>
      </div>
    </section>
    <div class="pie-casillas">
      <small class="nota-casillas">{{ t.notaPersonalizar }}</small>
      <NButton
        v-if="preferencias.perfilUso === 'personalizado'"
        size="small"
        type="warning"
        ghost
        :title="t.restablecerAyuda(t.perfiles[preferencias.perfilUsoBase].nombre)"
        data-restablecer-perfil
        @click="restablecer"
      >
        {{ t.restablecer }}
      </NButton>
    </div>
  </div>
</template>

<style scoped>
.casillas-perfil,
.grupo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.casillas-perfil {
  gap: var(--wc-esp-4);
}
.titulo-grupo {
  margin: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.esenciales {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  margin: 0;
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
  line-height: var(--wc-interlineado-compacto);
}
.esenciales .n-icon {
  flex: none;
  margin-top: 2px;
}
.subgrupo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.titulo-subgrupo {
  font-size: var(--wc-texto-sm);
  font-weight: 600;
  color: var(--wc-texto-secundario);
}
.rejilla {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--wc-esp-2) var(--wc-esp-4);
}
.pie-casillas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2) var(--wc-esp-3);
}
.nota-casillas {
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
</style>

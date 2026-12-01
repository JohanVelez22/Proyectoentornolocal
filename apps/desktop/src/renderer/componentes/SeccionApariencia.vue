<script setup lang="ts">
import { ColorPaletteOutline } from '@vicons/ionicons5';
import TituloSeccion from './TituloSeccion.vue';
import { Checkmark, RocketOutline } from '@vicons/ionicons5';
import { NButton, NCard, NForm, NFormItem, NIcon, NSwitch, useNotification } from 'naive-ui';
import { computed } from 'vue';
import { mensajeDeError } from '../composables/useAccion';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import { usePreferencias } from '../stores/preferencias';
import { ACENTOS, acentoDe } from '../tema';
import SelectorIdioma from './SelectorIdioma.vue';
import SelectorTema from './SelectorTema.vue';

/** Ajustes → Apariencia e idioma: tema, idioma, acento y el asistente de primer uso. */
const t = textos.preferencias;
const preferencias = usePreferencias();
const notification = useNotification();

async function cambiarAvanzadas(v: boolean): Promise<void> {
  try {
    await preferencias.cambiarSeccionesAvanzadas(v);
  } catch (e) {
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  }
}

async function cambiarAnimacion(v: boolean): Promise<void> {
  try {
    await preferencias.cambiarAnimacionInicio(v);
  } catch (e) {
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  }
}

async function cambiarCristal(v: boolean): Promise<void> {
  try {
    await preferencias.cambiarEfectoCristal(v);
  } catch (e) {
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  }
}

/** Acento elegido: el de la tabla, o null si es un color propio puesto a mano. */
const actual = computed(() => acentoDe(preferencias.acento));

async function elegirAcento(claro: string): Promise<void> {
  try {
    // El índigo es el predeterminado: se guarda como null.
    await preferencias.cambiarAcento(claro === ACENTOS[0].claro ? null : claro);
  } catch (e) {
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  }
}
</script>

<template>
  <section id="ajustes-apariencia" class="seccion-ajustes">
    <NCard size="small" class="tarjeta">
      <template #header><TituloSeccion :icono="ColorPaletteOutline" :texto="t.titulo" /></template>
      <p class="ayuda-tarjeta">{{ t.descripcion }}</p>
      <NForm label-placement="top" :show-feedback="false">
        <NFormItem :label="t.tema">
          <SelectorTema />
        </NFormItem>
        <NFormItem :label="t.idioma" class="separado">
          <SelectorIdioma />
        </NFormItem>
        <NFormItem :label="t.acento" class="separado">
          <div class="acentos" role="radiogroup" :aria-label="t.acento">
            <button
              v-for="a in ACENTOS"
              :key="a.id"
              type="button"
              role="radio"
              class="acento"
              :class="{ activo: actual?.id === a.id }"
              :aria-checked="actual?.id === a.id"
              :aria-label="t.acentos[a.id]"
              :title="t.acentos[a.id]"
              :style="{ '--muestra': a.claro }"
              @click="elegirAcento(a.claro)"
            >
              <NIcon v-if="actual?.id === a.id" :size="14"><Checkmark /></NIcon>
            </button>
            <span v-if="!actual && preferencias.acento" class="propio">
              {{ t.acentoPropio(preferencias.acento) }}
            </span>
          </div>
        </NFormItem>
      </NForm>
      <div class="opciones">
        <div class="fila-opcion">
          <div>
            <span id="etiqueta-cristal" class="nombre">{{ t.efectoCristal }}</span>
            <small class="ayuda">{{ t.efectoCristalAyuda }}</small>
          </div>
          <NSwitch
            :value="preferencias.efectoCristal"
            aria-labelledby="etiqueta-cristal"
            data-efecto-cristal-interruptor
            @update:value="cambiarCristal"
          />
        </div>
        <div class="fila-opcion">
          <div>
            <span id="etiqueta-avanzadas" class="nombre">{{ t.avanzadas }}</span>
            <small class="ayuda">{{ t.avanzadasAyuda }}</small>
          </div>
          <NSwitch
            :value="preferencias.seccionesAvanzadas"
            aria-labelledby="etiqueta-avanzadas"
            @update:value="cambiarAvanzadas"
          />
        </div>
        <div class="fila-opcion">
          <div>
            <span id="etiqueta-animacion" class="nombre">{{ t.animacionInicio }}</span>
            <small class="ayuda">{{ t.animacionInicioAyuda }}</small>
          </div>
          <NSwitch
            :value="preferencias.animacionInicio"
            aria-labelledby="etiqueta-animacion"
            data-animacion-inicio-interruptor
            @update:value="cambiarAnimacion"
          />
        </div>
        <div class="fila-opcion">
          <div>
            <span class="nombre">{{ t.asistente }}</span>
            <small class="ayuda">{{ t.asistenteAyuda }}</small>
          </div>
          <NButton secondary size="small" @click="solicitudes.asistente = true">
            <template #icon
              ><NIcon><RocketOutline /></NIcon
            ></template>
            {{ t.asistenteAbrir }}
          </NButton>
        </div>
      </div>
    </NCard>
  </section>
</template>

<style scoped>
/* Tarjeta, descripción, ayuda y filas de opción: sistema común de Ajustes (Ajustes.vue). */
.acentos {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  flex-wrap: wrap;
}
.acento {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--wc-radio-completo);
  border: 2px solid transparent;
  background: var(--muestra);
  color: #fff;
  cursor: pointer;
  outline-offset: 2px;
  transition:
    transform var(--transicion) ease,
    box-shadow var(--transicion) ease;
}
.acento:hover {
  transform: scale(1.08);
}
.acento.activo {
  box-shadow:
    0 0 0 2px var(--wc-superficie-tarjeta),
    0 0 0 4px var(--muestra);
}
.acento:focus-visible {
  outline: 2px solid var(--muestra);
}
.propio {
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
}
/* Las opciones de abajo, separadas del bloque de tema, idioma y acento. */
.opciones {
  margin-top: var(--wc-esp-6);
  border-top: 1px solid var(--wc-borde-suave);
}
@media (prefers-reduced-motion: reduce) {
  .acento {
    transition: none;
  }
}
</style>

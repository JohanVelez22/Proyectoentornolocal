<script setup lang="ts">
import { ColorPaletteOutline } from '@vicons/ionicons5';
import TituloSeccion from './TituloSeccion.vue';
import { Checkmark, RocketOutline } from '@vicons/ionicons5';
import {
  NButton,
  NCard,
  NForm,
  NFormItem,
  NIcon,
  NSwitch,
  useNotification,
  useOsTheme,
} from 'naive-ui';
import { esTemaPropio } from '@pel/core';
import { computed } from 'vue';
import { mensajeDeError } from '../composables/useAccion';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import { usePreferencias } from '../stores/preferencias';
import { ACENTOS, acentoDe, admiteCristal, resolverTema } from '../tema';
import GaleriaTemas from './GaleriaTemas.vue';
import SelectorFormatoHora from './SelectorFormatoHora.vue';
import SelectorIdioma from './SelectorIdioma.vue';

/** Ajustes → Apariencia e idioma: tema, idioma, acento y el asistente de primer uso. */
const t = textos.preferencias;
const tp = textos.p6.apariencia;
const preferencias = usePreferencias();
const notification = useNotification();

async function cambiarForzadas(v: boolean): Promise<void> {
  try {
    await preferencias.cambiarAnimacionesForzadas(v);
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

const osTheme = useOsTheme();
/** Tema que se está viendo (con «Seguir al sistema», el del modo actual). */
const temaVisto = computed(() => preferencias.temaActivo(osTheme.value === 'dark'));
/** El acento propio del tema que se ve (la muestra de «Del tema»). */
const acentoDelTema = computed(() => resolverTema(temaVisto.value, null).primario);
/** Un tema propio trae su color principal: aquí no se elige otro. */
const temaPropio = computed(() => esTemaPropio(temaVisto.value));
/** El efecto de cristal solo existe en los temas WolfCore. */
const cristalDisponible = computed(() => admiteCristal(temaVisto.value));

/** Acento elegido: null = el del tema; uno de la tabla; o un color propio puesto a mano. */
const actual = computed(() =>
  preferencias.acento === null ? null : acentoDe(preferencias.acento),
);

async function elegirAcento(color: string | null): Promise<void> {
  try {
    await preferencias.cambiarAcento(color);
  } catch (e) {
    notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });
  }
}
</script>

<template>
  <section id="ajustes-apariencia" class="seccion-ajustes" data-foco="apariencia">
    <NCard size="small" class="tarjeta">
      <template #header><TituloSeccion :icono="ColorPaletteOutline" :texto="t.titulo" /></template>
      <p class="ayuda-tarjeta">{{ t.descripcion }}</p>
      <NForm label-placement="top" :show-feedback="false">
        <NFormItem :label="t.idioma">
          <SelectorIdioma />
        </NFormItem>
        <NFormItem :label="t.tema" class="separado">
          <GaleriaTemas />
        </NFormItem>
        <NFormItem :label="t.acento" class="separado">
          <p v-if="temaPropio" class="wc-ayuda acento-propio" data-acento-en-el-tema>
            {{ textos.r19.temas.acentoAqui }}
          </p>
          <div v-else class="acentos" role="radiogroup" :aria-label="t.acento">
            <button
              type="button"
              role="radio"
              class="acento"
              :class="{ activo: preferencias.acento === null }"
              :aria-checked="preferencias.acento === null"
              :aria-label="textos.temasUi.acentoDelTema"
              :title="textos.temasUi.acentoDelTema"
              :style="{ '--muestra': acentoDelTema }"
              data-acento-del-tema
              @click="elegirAcento(null)"
            >
              <NIcon v-if="preferencias.acento === null" :size="14"><Checkmark /></NIcon>
            </button>
            <span class="etiqueta-del-tema" aria-hidden="true">{{
              textos.temasUi.acentoDelTema
            }}</span>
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
            <span v-if="!actual && preferencias.acento !== null" class="propio">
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
            <small v-if="!cristalDisponible" class="ayuda" data-cristal-solo-wolfcore>{{
              textos.temasUi.cristalSoloWolfcore
            }}</small>
          </div>
          <NSwitch
            :value="preferencias.efectoCristal"
            :disabled="!cristalDisponible"
            aria-labelledby="etiqueta-cristal"
            data-efecto-cristal-interruptor
            @update:value="cambiarCristal"
          />
        </div>
        <div class="fila-opcion">
          <div>
            <span class="nombre">{{ textos.r19.hora.formato }}</span>
            <small class="ayuda">{{ textos.r19.hora.formatoAyuda }}</small>
          </div>
          <SelectorFormatoHora />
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
            <span id="etiqueta-animaciones-forzadas" class="nombre">{{ tp.forzarTitulo }}</span>
            <small class="ayuda">{{ tp.forzarAyuda }}</small>
          </div>
          <NSwitch
            :value="preferencias.animacionesForzadas"
            aria-labelledby="etiqueta-animaciones-forzadas"
            data-animaciones-forzadas-interruptor
            @update:value="cambiarForzadas"
          />
        </div>
        <div class="fila-opcion">
          <div>
            <span class="nombre">{{ t.asistente }}</span>
            <small class="ayuda">{{ t.asistenteAyuda }}</small>
          </div>
          <NButton type="primary" ghost size="small" @click="solicitudes.asistente = true">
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
  outline-offset: -1px;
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
.acento-propio {
  margin: 0;
}
.etiqueta-del-tema {
  margin-right: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  color: var(--wc-texto-secundario);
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

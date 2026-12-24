<script setup lang="ts">
/**
 * Contenido del diálogo «Informe de la reparación»: cada cosa que encontró «Reparar todo», lo que
 * hizo con ella (o por qué no pudo) y si el proyecto ya abre.
 */
import { CheckmarkCircle, CloseCircle } from '@vicons/ionicons5';
import { NButton, NIcon, useMessage } from 'naive-ui';
import type { InformeReparacion } from '../utilidades/informeReparacion';
import { textoInformeReparacion } from '../utilidades/informeReparacion';
import { textos } from '../i18n';

const props = defineProps<{ informe: InformeReparacion }>();
const t = textos.r19.abre.informe;
const message = useMessage();

async function copiar(): Promise<void> {
  try {
    await navigator.clipboard.writeText(textoInformeReparacion(props.informe));
    message.success(t.copiado);
  } catch {
    message.error(textos.errores.desconocido);
  }
}
</script>

<template>
  <div class="informe" data-testid="informe-reparacion">
    <p class="intro">{{ t.intro }}</p>
    <ul class="lineas">
      <li
        v-for="(l, i) in informe.lineas"
        :key="i"
        :class="l.ok ? 'ok' : 'mal'"
        data-testid="informe-linea"
      >
        <NIcon class="icono" :aria-hidden="true">
          <CheckmarkCircle v-if="l.ok" />
          <CloseCircle v-else />
        </NIcon>
        <span>
          {{ l.texto }}
          <span v-if="l.detalle" class="detalle">{{ l.detalle }}</span>
        </span>
      </li>
    </ul>
    <p
      class="resultado"
      :class="informe.abre ? 'ok' : 'mal'"
      role="status"
      data-testid="informe-resultado"
    >
      {{ informe.abre ? t.abre(informe.url) : t.noAbre }}
    </p>
    <ul v-if="informe.pendientes.length" class="pendientes">
      <li v-for="(p, i) in informe.pendientes" :key="i">
        {{ p.texto }}
        <span v-if="p.ayuda" class="detalle">{{ p.ayuda }}</span>
      </li>
    </ul>
    <div class="acciones">
      <NButton type="info" ghost size="small" data-testid="informe-copiar" @click="copiar">
        {{ t.copiar }}
      </NButton>
    </div>
  </div>
</template>

<style scoped>
.informe {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.intro {
  margin: 0;
  opacity: 0.85;
}
.lineas,
.pendientes {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.lineas li {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  line-height: 1.45;
}
.icono {
  flex: none;
  margin-top: 2px;
}
.ok .icono,
.resultado.ok {
  color: var(--wc-etiqueta-ok);
}
.mal .icono,
.resultado.mal {
  color: var(--wc-etiqueta-aviso);
}
.detalle {
  display: block;
  font-size: 0.92em;
  opacity: 0.8;
}
.resultado {
  margin: 4px 0 0;
  font-weight: 600;
}
.pendientes {
  padding-left: 18px;
  list-style: disc;
}
.acciones {
  display: flex;
  justify-content: flex-end;
}
</style>

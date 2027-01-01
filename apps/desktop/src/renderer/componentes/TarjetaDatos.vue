<script setup lang="ts">
/**
 * Tarjeta de una herramienta del bloque «Herramientas para ver sus datos» (Bases de datos, 1.0.1):
 * el Explorador integrado, phpMyAdmin, Adminer, pgAdmin y DBeaver, todas con el mismo aspecto y los
 * mismos estados (Instalar / Abrir / Reparar, «Instalando…» con progreso, o un aviso claro). La
 * tarjeta es presentacional: el padre decide el estado y la etiqueta, y recibe un único evento
 * `accion`. El logo se recolorea con el tema (claro y oscuro) desde `LogoTecnologia`.
 */
import { NButton, NIcon } from 'naive-ui';
import { OpenOutline, CloudDownloadOutline, RefreshOutline, FlashOutline } from '@vicons/ionicons5';
import LogoTecnologia from './LogoTecnologia.vue';
import ProgresoInstalacion from './ProgresoInstalacion.vue';

type AccionTipo = 'abrir' | 'instalar' | 'reparar' | 'bloqueado' | 'sitio' | 'ninguna';

defineProps<{
  /** id para `LogoTecnologia` (adminer, phpmyadmin, postgresql…); desconocido usa el logo genérico. */
  logo: string;
  nombre: string;
  descripcion: string;
  /** Motores con los que sirve, ya formateados: «MySQL · MariaDB · PostgreSQL». */
  motores: string;
  accionTipo: AccionTipo;
  accionEtiqueta: string;
  /** Etiqueta mientras `ocupado` (p. ej. «Abriendo pgAdmin…»); si falta, se mantiene la normal. */
  accionOcupadoEtiqueta?: string | null;
  /** Mostrado bajo la acción cuando algo falta (phpMyAdmin/Adminer sin PHP, aviso de Linux/Mac). */
  aviso?: string | null;
  /** Mientras instala o repara: barra de progreso del catálogo filtrada por `servicio`. */
  ocupado?: boolean;
  servicio?: string;
  version?: string | null;
}>();

const emit = defineEmits<{ accion: [] }>();

const TIPO_BOTON: Record<
  Exclude<AccionTipo, 'ninguna'>,
  'primary' | 'success' | 'warning' | 'info'
> = {
  abrir: 'primary',
  instalar: 'success',
  reparar: 'warning',
  bloqueado: 'warning',
  sitio: 'info',
};

const ICONO = {
  abrir: OpenOutline,
  instalar: CloudDownloadOutline,
  reparar: RefreshOutline,
  bloqueado: FlashOutline,
  sitio: OpenOutline,
} as const;
</script>

<template>
  <div class="tarjeta" :data-tool="logo">
    <div class="icono"><LogoTecnologia :id="logo" :tamano="24" /></div>
    <div class="cuerpo">
      <p class="nombre">
        {{ nombre }}
        <span v-if="version" class="version">{{ version }}</span>
      </p>
      <p class="desc">{{ descripcion }}</p>
      <p class="motores">{{ motores }}</p>
    </div>
    <div class="lado">
      <NButton
        v-if="accionTipo !== 'ninguna'"
        size="small"
        ghost
        :type="TIPO_BOTON[accionTipo]"
        :loading="
          ocupado &&
          (accionTipo === 'abrir' || accionTipo === 'instalar' || accionTipo === 'reparar')
        "
        @click="emit('accion')"
      >
        <template #icon
          ><NIcon><component :is="ICONO[accionTipo]" /></NIcon
        ></template>
        {{ ocupado && accionOcupadoEtiqueta ? accionOcupadoEtiqueta : accionEtiqueta }}
      </NButton>
      <ProgresoInstalacion v-if="ocupado && servicio" :servicio="servicio" class="progreso" />
      <p v-if="aviso && !ocupado" class="aviso">{{ aviso }}</p>
    </div>
  </div>
</template>

<style scoped>
.tarjeta {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-elevada);
}
.icono {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cuerpo {
  flex: 1 1 auto;
  min-width: 0;
}
.nombre {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--wc-texto-principal);
  display: flex;
  align-items: baseline;
  gap: var(--wc-esp-2);
}
.version {
  font-size: 12px;
  font-weight: 400;
  color: var(--wc-texto-secundario);
}
.desc {
  margin: var(--wc-esp-1) 0 0;
  font-size: 13px;
  color: var(--wc-texto-secundario);
}
.motores {
  margin: var(--wc-esp-1) 0 0;
  font-size: 12px;
  color: var(--wc-texto-secundario);
}
.lado {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--wc-esp-2);
}
.progreso {
  width: 180px;
}
.aviso {
  margin: 0;
  max-width: 200px;
  font-size: 12px;
  color: var(--texto-aviso);
  text-align: right;
}
</style>

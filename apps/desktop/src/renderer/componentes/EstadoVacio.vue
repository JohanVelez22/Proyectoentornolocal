<script setup lang="ts">
import type { Component } from 'vue';
import IlustracionVacia from './IlustracionVacia.vue';

/**
 * Estado vacío que guía: la ilustración, qué es esto y por qué está vacío (título y texto) y, en
 * el espacio por defecto, la acción principal (un botón). `marco` lo enmarca con borde punteado
 * (vistas enteras); `pequena` lo achica para paneles y listas.
 */
withDefaults(
  defineProps<{
    icono: Component;
    titulo: string;
    texto: string;
    pequena?: boolean;
    marco?: boolean;
  }>(),
  { pequena: false, marco: false },
);
</script>

<template>
  <div class="estado-vacio" :class="{ pequena, marco }" role="status">
    <IlustracionVacia :icono="icono" :pequena="pequena" />
    <strong class="titulo">{{ titulo }}</strong>
    <span v-if="texto" class="texto">{{ texto }}</span>
    <div v-if="$slots.default" class="accion"><slot /></div>
  </div>
</template>

<style scoped>
/*
 * Un solo estado vacío para toda la app (F06): mismo tamaño de título y de texto, mismo color
 * secundario y mismo relleno en Proyectos, Bases de datos, Túneles, Depuración, Registros…
 */
.estado-vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-8) var(--wc-esp-4);
  text-align: center;
}
.estado-vacio.pequena {
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-4) var(--wc-esp-3);
}
.estado-vacio.marco {
  /* Como las tarjetas con tema (`.wc-tarjeta-tema`): superficie de tarjeta con el degradado suave del
     acento y borde punteado del acento (visible en claro y en oscuro), sin la caja negra hundida. */
  border: 1px dashed rgba(var(--acento-rgb), 0.45);
  border-radius: var(--wc-radio-lg);
  background-color: var(--wc-superficie-tarjeta);
  background-image: linear-gradient(
    135deg,
    rgba(var(--acento-rgb), var(--wc-tarjeta-tinte-a)) 0%,
    rgba(var(--acento-rgb), var(--wc-tarjeta-tinte-b)) 55%,
    rgba(var(--acento-rgb), var(--wc-tarjeta-tinte-c)) 100%
  );
  box-shadow: inset 0 1px 0 var(--wc-tarjeta-brillo);
}
.titulo {
  margin-top: var(--wc-esp-1);
  font-size: var(--wc-texto-lg);
  font-weight: 600;
  line-height: var(--wc-interlineado-compacto);
}
.pequena .titulo {
  font-size: var(--wc-texto-md);
}
.texto {
  max-width: 420px;
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
  color: var(--wc-texto-secundario);
}
.accion {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-3);
}
</style>

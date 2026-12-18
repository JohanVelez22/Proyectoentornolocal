<script setup lang="ts">
import { MedkitOutline } from '@vicons/ionicons5';
import { NButton, NIcon } from 'naive-ui';
import { textos } from '../../i18n';
import { irADoctor } from '../../utilidades/irADoctor';

/** «Buscar la causa con Doctor»: lo abre y lanza la revisión, sin más pasos. */
withDefaults(defineProps<{ size?: 'tiny' | 'small' }>(), { size: 'small' });
</script>

<template>
  <NButton :size="size" type="primary" ghost data-testid="ir-a-doctor" @click="irADoctor">
    <template #icon
      ><NIcon><MedkitOutline /></NIcon
    ></template>
    {{ textos.r19.doctor.buscarCausa }}
  </NButton>
</template>

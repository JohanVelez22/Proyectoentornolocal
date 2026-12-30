<script setup lang="ts">
import { CodeSlashOutline, RemoveCircleOutline } from '@vicons/ionicons5';
import TituloSeccion from './TituloSeccion.vue';
import { NButton, NCard, NSkeleton, useDialog, useNotification, NIcon } from 'naive-ui';
import { onMounted, ref } from 'vue';
import type { EstadoCliPath } from '../../shared/api';
import { api } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import EstadoPunto from './EstadoPunto.vue';

/**
 * El cliente `wolf` de la terminal (D32). Agregarlo al PATH copia el cliente a la carpeta de datos,
 * agrega esa carpeta al PATH del usuario (con copia del original) y enciende el servidor de órdenes
 * (127.0.0.1 con token). Quitarlo lo deshace todo. El token nunca llega a la interfaz.
 */
const t = textos.cli;
const { ejecutar, ocupado } = useAccion();
const dialog = useDialog();
const notification = useNotification();

const estado = ref<EstadoCliPath | null>(null);
const errorCarga = ref<string | null>(null);

async function cargar(): Promise<void> {
  try {
    estado.value = await api().cli.estado();
    errorCarga.value = null;
  } catch (e) {
    errorCarga.value = t.errorCargar(mensajeDeError(e));
  }
}

onMounted(() => void cargar());

function cambiar(): void {
  const e = estado.value;
  if (!e || e.aislado) return;
  const incompleta = e.enPath && !e.instalado;
  if (e.enPath && !incompleta) {
    dialog.warning({
      title: t.quitarTitulo,
      content: t.quitarTexto,
      positiveText: t.quitar,
      negativeText: textos.acciones.cancelar,
      onPositiveClick: () => void aplicar(false),
    });
    return;
  }
  // Agregar cambia el PATH del usuario y abre un servidor local: siempre se confirma.
  dialog.warning({
    title: incompleta ? t.repararTitulo : t.agregarTitulo,
    content: incompleta ? t.repararTexto : t.agregarTexto,
    positiveText: incompleta ? t.reparar : t.agregar,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => void aplicar(true),
  });
}

async function aplicar(agregar: boolean): Promise<void> {
  const r = await ejecutar('cli-path', async () => {
    const res = await api().cli.cambiarPath(agregar);
    estado.value = await api().cli.estado();
    return res;
  });
  if (r) {
    notification.success({
      title: t.listoTitulo,
      content: t.avisoTerminalNueva,
      duration: 12000,
      keepAliveOnHover: true,
    });
  }
}
</script>

<template>
  <section id="ajustes-cli" class="seccion-ajustes">
    <NCard size="small" class="tarjeta">
      <template #header><TituloSeccion :icono="CodeSlashOutline" :texto="t.titulo" /></template>
      <p class="ayuda-tarjeta">{{ t.descripcion }}</p>
      <div class="fila-estado">
        <span v-if="errorCarga && !estado" class="ayuda error con-boton">
          {{ errorCarga }}
          <NButton size="small" type="info" ghost @click="cargar">{{
            textos.acciones.reintentar
          }}</NButton>
        </span>
        <NSkeleton v-else-if="!estado" text :width="140" />
        <EstadoPunto
          v-else
          :estado="estado.enPath && estado.activo ? 'encendido' : 'apagado'"
          :etiqueta="
            estado.enPath
              ? !estado.instalado
                ? t.enPathSinCliente
                : estado.activo
                  ? t.activo
                  : t.enPathSinServidor
              : t.inactivo
          "
        />
        <NButton
          size="small"
          :type="estado?.enPath && estado.instalado ? 'error' : 'primary'"
          :ghost="!!estado?.enPath && estado.instalado"
          :disabled="!estado || estado.aislado"
          :loading="ocupado('cli-path')"
          @click="cambiar"
        >
          <template v-if="estado?.enPath && estado.instalado" #icon
            ><NIcon><RemoveCircleOutline /></NIcon
          ></template>
          {{ estado?.enPath ? (estado.instalado ? t.quitarBoton : t.reparar) : t.agregarBoton }}
        </NButton>
      </div>
      <small v-if="estado?.aislado" class="ayuda ayuda-bajo">{{ t.aislado }}</small>
      <small v-else class="ayuda ayuda-bajo">{{ t.ayuda }}</small>
    </NCard>
  </section>
</template>

<style scoped>
/* Tarjeta, ayuda y filas: sistema común de Ajustes (Ajustes.vue). */
.con-boton {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.ayuda-bajo {
  margin-top: var(--wc-esp-2);
}
</style>

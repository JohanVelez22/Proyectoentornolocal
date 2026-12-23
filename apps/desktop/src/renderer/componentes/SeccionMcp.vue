<script setup lang="ts">
import { CalendarOutline, Copy, ExtensionPuzzleOutline, Key, LinkOutline } from '@vicons/ionicons5';
import TituloSeccion from './TituloSeccion.vue';
import {
  NButton,
  NCard,
  NForm,
  NFormItem,
  NIcon,
  NInput,
  NInputNumber,
  NSkeleton,
  NSwitch,
  useDialog,
  useMessage,
} from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { EstadoMcp } from '../../shared/api';
import { api } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { textos } from '../i18n';
import { destinoIa } from '../rutas';
import EstadoPunto from './EstadoPunto.vue';

/** Ajustes del servidor MCP. El token nunca llega a la interfaz: solo se copia o se regenera. */
const t = textos.mcp;
const p = textos.p11c.mcp;
const router = useRouter();
const { ejecutar, ocupado } = useAccion();
const dialog = useDialog();
const message = useMessage();

const estado = ref<EstadoMcp | null>(null);
/** Puerto guardado en la configuración (el estado solo lo trae con el servidor activo). */
const puertoGuardado = ref<number | null>(null);
const puerto = ref<number | null>(null);

const puertoValido = computed(
  () =>
    puerto.value !== null &&
    Number.isInteger(puerto.value) &&
    puerto.value >= 1024 &&
    puerto.value <= 65535,
);
const puertoCambiado = computed(() => puerto.value !== puertoGuardado.value);
const direccion = computed(
  () => estado.value?.url ?? `http://127.0.0.1:${puertoGuardado.value ?? '—'}`,
);

/** Error al leer el estado: se muestra en la tarjeta con "Reintentar" (no solo en un aviso). */
const errorCarga = ref<string | null>(null);
const cargando = ref(false);

async function cargar(): Promise<void> {
  cargando.value = true;
  try {
    const [e, c] = await Promise.all([api().mcp.estado(), api().config.leer()]);
    errorCarga.value = null;
    aplicar(e, c.mcp.puerto);
    sinPreguntar.value = c.mcp.sinPreguntar === true;
  } catch (e) {
    errorCarga.value = t.errorCargar(mensajeDeError(e));
  } finally {
    cargando.value = false;
  }
}

onMounted(() => void cargar());

function aplicar(e: EstadoMcp, puertoConfig?: number): void {
  estado.value = e;
  const p = e.puerto ?? puertoConfig ?? puertoGuardado.value;
  puertoGuardado.value = p;
  puerto.value = p;
}

async function cambiarActivo(valor: boolean): Promise<void> {
  await ejecutar(
    'mcp-activo',
    async () => {
      if (valor) aplicar(await api().mcp.iniciar());
      else {
        await api().mcp.detener();
        aplicar(await api().mcp.estado());
      }
    },
    { exito: valor ? t.activado : t.detenido },
  );
}

/** «Permitir sin preguntar»: apagado por omisión; el interruptor refleja lo que quedó guardado. */
const sinPreguntar = ref(false);
async function cambiarSinPreguntar(valor: boolean): Promise<void> {
  const r = await ejecutar('mcp-sin-preguntar', () => api().mcp.permitirSinPreguntar(valor));
  if (r !== undefined && r !== null) sinPreguntar.value = r === true;
}

async function guardarPuerto(): Promise<void> {
  const p = puerto.value;
  if (p === null || !puertoValido.value) return;
  const r = await ejecutar('mcp-puerto', () => api().mcp.cambiarPuerto(p), {
    exito: t.puertoGuardado(p),
  });
  if (r) {
    puertoGuardado.value = p;
    aplicar(r, p);
  }
}

function copiarConfiguracion(): void {
  void ejecutar('mcp-copiar', () => api().mcp.configuracion(), { exito: t.configCopiada });
}

function regenerar(): void {
  dialog.warning({
    title: t.regenerarTitulo,
    content: t.regenerarTexto,
    positiveText: t.regenerar,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: async () => {
      const ok = await ejecutar('mcp-token', async () => {
        await api().mcp.regenerarToken();
        return true;
      });
      if (ok) message.success(p.regenerado);
    },
  });
}

/** El token cambió (arranque o regeneración): «Conectar asistentes» vuelve a dejar cada uno listo. */
function reconectar(): void {
  void router.push(destinoIa('conectar'));
}
</script>

<template>
  <section id="ajustes-mcp" class="seccion-ajustes" data-foco="mcp">
    <NCard size="small" class="tarjeta">
      <template #header
        ><TituloSeccion :icono="ExtensionPuzzleOutline" :texto="t.titulo"
      /></template>
      <p class="ayuda-tarjeta">{{ t.descripcion }}</p>
      <NForm label-placement="top" :show-feedback="false">
        <NFormItem :label="t.estado">
          <div class="fila-estado">
            <span v-if="errorCarga && !estado" class="ayuda error con-boton">
              {{ errorCarga }}
              <NButton size="small" type="info" ghost :loading="cargando" @click="cargar">
                {{ textos.acciones.reintentar }}
              </NButton>
            </span>
            <NSkeleton v-else-if="!estado" text :width="140" />
            <EstadoPunto
              v-else
              :estado="estado.activo ? 'encendido' : 'apagado'"
              :etiqueta="estado.activo ? t.activo : t.inactivo"
            />
            <NSwitch
              :value="estado?.activo ?? false"
              :disabled="!estado"
              :loading="ocupado('mcp-activo')"
              :aria-label="estado?.activo ? t.detener : t.activar"
              @update:value="cambiarActivo"
            />
          </div>
        </NFormItem>
        <div class="dos">
          <NFormItem :label="t.puerto">
            <div class="campo">
              <div class="fila-campo">
                <NInputNumber
                  v-model:value="puerto"
                  size="small"
                  :min="1024"
                  :max="65535"
                  :disabled="!estado"
                  :status="puertoValido ? undefined : 'error'"
                  class="numero"
                />
                <NButton
                  size="small"
                  type="primary"
                  class="boton-guardar"
                  :disabled="!puertoCambiado || !puertoValido"
                  :loading="ocupado('mcp-puerto')"
                  @click="guardarPuerto"
                >
                  {{ textos.acciones.guardar }}
                </NButton>
              </div>
              <small class="ayuda" :class="{ error: !puertoValido }">
                {{ puertoValido ? t.puertoAyuda : t.puertoRango }}
              </small>
            </div>
          </NFormItem>
          <NFormItem :label="t.direccion">
            <NInput size="small" :value="direccion" readonly class="ruta" />
          </NFormItem>
        </div>
        <!-- Fila de opción común de Ajustes: nombre y ayuda a la izquierda, interruptor a la derecha
             (antes el interruptor quedaba suelto en el centro de la tarjeta). -->
        <div class="fila-opcion sin-preguntar">
          <span>
            <span class="nombre">{{ p.sinPreguntar }}</span>
            <small class="ayuda">{{ p.sinPreguntarAyuda }}</small>
          </span>
          <NSwitch
            :value="sinPreguntar"
            :disabled="!estado"
            :loading="ocupado('mcp-sin-preguntar')"
            :aria-label="p.sinPreguntar"
            data-prueba="mcp-sin-preguntar"
            @update:value="cambiarSinPreguntar"
          />
        </div>
        <!-- Lo que los asistentes conectados pueden leer sin pedir permiso: la agenda (también lo que
             viene de Google Calendar). -->
        <p class="aviso-agenda" data-mcp-aviso-agenda>
          <NIcon :size="16"><CalendarOutline /></NIcon>
          <span>{{ p.avisoAgenda }}</span>
        </p>
        <NFormItem class="separado" :show-label="false">
          <div class="campo">
            <div class="botones">
              <NButton
                size="small"
                type="info"
                ghost
                :loading="ocupado('mcp-copiar')"
                @click="copiarConfiguracion"
              >
                <template #icon
                  ><NIcon><Copy /></NIcon
                ></template>
                {{ t.copiarConfig }}
              </NButton>
              <NButton
                size="small"
                type="warning"
                ghost
                :loading="ocupado('mcp-token')"
                @click="regenerar"
              >
                <template #icon
                  ><NIcon><Key /></NIcon
                ></template>
                {{ t.regenerar }}
              </NButton>
              <NButton size="small" type="primary" ghost @click="reconectar">
                <template #icon
                  ><NIcon><LinkOutline /></NIcon
                ></template>
                {{ p.reconectar }}
              </NButton>
            </div>
            <small class="ayuda">{{ p.copiarAyudaPuente }}</small>
            <small class="ayuda">{{ p.tokenCambiaPuente }}</small>
          </div>
        </NFormItem>
      </NForm>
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
.fila-estado {
  width: 100%;
}
/* Separada de la rejilla de puerto y dirección que tiene encima. */
.sin-preguntar {
  margin-top: var(--wc-esp-4);
}
.aviso-agenda {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-3) 0 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  line-height: 1.45;
}
.aviso-agenda :deep(.n-icon) {
  flex: none;
  margin-top: 2px;
  color: var(--wc-etiqueta-aviso);
}
.ruta :deep(input) {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
}
</style>

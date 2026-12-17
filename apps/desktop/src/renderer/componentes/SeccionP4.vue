<script setup lang="ts">
/**
 * Ajustes → Historial, repositorios y correo (P4b):
 *  - guardar o no el historial del Chat y de Zen-Pas (apagado, lo nuevo no se escribe en disco);
 *  - avisar de commits nuevos en el remoto de los proyectos (git fetch cada 30 minutos como poco);
 *  - avisos por correo, apagados por omisión, con un proveedor SMTP de la pantalla Correo. La
 *    contraseña vive cifrada en el almacén de ese proveedor: aquí nunca se escribe ni se ve.
 */
import { MailOutline } from '@vicons/ionicons5';
import { NButton, NCard, NInput, NSkeleton, NSwitch, useDialog, useNotification } from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { CambiosP4, EstadoRemotos } from '@pel/core';
import type { ConfigP4, ProveedorSmtpPublico } from '../../shared/api';
import { api } from '../api';
import { mensajeDeError } from '../composables/useAccion';
import { formatearFecha, textos } from '../i18n';
import { CATEGORIAS_CORREO_UI, correoValido, MINUTOS_REMOTOS } from '../utilidades/p4';
import Desplegable from './Desplegable.vue';
import TituloSeccion from './TituloSeccion.vue';

const t = textos.p4.ajustes;
const notification = useNotification();
const dialog = useDialog();
const router = useRouter();

const cfg = ref<ConfigP4 | null>(null);
const remotos = ref<EstadoRemotos | null>(null);
const proveedores = ref<ProveedorSmtpPublico[]>([]);
const pausado = ref(false);
const guardando = ref(false);
const comprobando = ref(false);
const probando = ref(false);
const para = ref('');
let baja: (() => void) | null = null;

const fallo = (e: unknown): void =>
  void notification.error({ title: t.errorGuardar, content: mensajeDeError(e), duration: 6000 });

async function guardar(cambios: CambiosP4): Promise<boolean> {
  if (guardando.value) return false;
  guardando.value = true;
  try {
    cfg.value = await api().p4.configurar(cambios);
    para.value = cfg.value.correo.para;
    if (cambios.correo) pausado.value = false;
    return true;
  } catch (e) {
    fallo(e);
    return false;
  } finally {
    guardando.value = false;
  }
}

async function cargarRemotos(): Promise<void> {
  try {
    remotos.value = await api().remotos.estado();
  } catch {
    // El estado es informativo: sin él la sección sigue sirviendo.
  }
}

async function comprobar(): Promise<void> {
  comprobando.value = true;
  try {
    remotos.value = await api().remotos.revisar();
  } catch (e) {
    fallo(e);
  } finally {
    comprobando.value = false;
  }
}

const opcionesMinutos = computed(() =>
  MINUTOS_REMOTOS.map((m) => ({ label: m < 60 ? `${m} min` : `${m / 60} h`, value: m })),
);
const conCambios = computed(
  () => remotos.value?.repos.filter((r) => r.estado === 'cambios').length ?? 0,
);
const resumenRemotos = computed(() => {
  const r = remotos.value;
  if (!r || r.ultima === null) return t.nunca;
  const cuando = t.ultima(formatearFecha(r.ultima, { dateStyle: 'medium', timeStyle: 'short' }));
  return `${cuando} ${conCambios.value > 0 ? t.conCambios(conCambios.value) : t.sinCambios}`;
});

// ---- correo
const opcionesProveedor = computed(() =>
  proveedores.value.map((p) => ({ label: p.nombre, value: p.id })),
);
const proveedor = computed(
  () => proveedores.value.find((p) => p.id === cfg.value?.correo.proveedorId) ?? null,
);
const paraCambiado = computed(() => para.value.trim() !== (cfg.value?.correo.para ?? ''));
const paraValido = computed(() => para.value.trim() === '' || correoValido(para.value));
/** Qué falta para poder enviar (se dice junto a los botones desactivados). */
const falta = computed<string | null>(() => {
  if (proveedores.value.length === 0) return t.sinProveedores;
  if (!proveedor.value) return t.faltaProveedor;
  if (!proveedor.value.clave.configurada) return t.sinClave;
  if (!cfg.value?.correo.para) return t.faltaPara;
  return null;
});

function guardarPara(): void {
  if (!paraValido.value) return;
  void guardar({ correo: { para: para.value.trim() } }).then((ok) => {
    if (ok) notification.success({ title: t.guardado, duration: 3000 });
  });
}

function pedirPrueba(): void {
  const destino = cfg.value?.correo.para ?? '';
  dialog.warning({
    title: t.probarTitulo,
    content: t.probarTexto(destino),
    positiveText: t.probarEnviar,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => void enviarPrueba(destino),
  });
}

async function enviarPrueba(destino: string): Promise<void> {
  probando.value = true;
  try {
    const r = await api().avisosCorreo.probar(true);
    if (r.ok) {
      pausado.value = false;
      notification.success({ title: t.probarOk(destino), duration: 5000 });
    } else {
      notification.error({
        title: t.probarFallo,
        content: textos.correo.proveedores.tarjeta.fallos[r.codigo],
        duration: 8000,
      });
    }
  } catch (e) {
    notification.error({ title: t.probarFallo, content: mensajeDeError(e), duration: 8000 });
  } finally {
    probando.value = false;
  }
}

onMounted(async () => {
  baja = api().on('remotos:cambio', () => void cargarRemotos());
  try {
    cfg.value = await api().p4.leer();
    para.value = cfg.value.correo.para;
    proveedores.value = await api().correo.proveedores();
    pausado.value = (await api().avisosCorreo.estado()).pausado;
  } catch (e) {
    fallo(e);
  }
  void cargarRemotos();
});
onBeforeUnmount(() => baja?.());
</script>

<template>
  <section id="ajustes-funciones" class="seccion-ajustes" data-foco="funciones">
    <NCard size="small" class="tarjeta">
      <template #header><TituloSeccion :icono="MailOutline" :texto="t.titulo" /></template>
      <p class="ayuda-tarjeta">{{ t.descripcion }}</p>
      <NSkeleton v-if="!cfg" text :repeat="4" />
      <template v-else>
        <p class="subtitulo">{{ t.historialTitulo }}</p>
        <label class="fila-opcion" data-testid="p4-historial">
          <span>
            <span class="nombre">{{ t.historial }}</span>
            <small class="ayuda">{{ t.historialAyuda }}</small>
          </span>
          <NSwitch
            :value="cfg.historial"
            :disabled="guardando"
            :aria-label="t.historial"
            @update:value="(v: boolean) => guardar({ historial: v })"
          />
        </label>

        <p class="subtitulo">{{ t.remotosTitulo }}</p>
        <label class="fila-opcion" data-testid="p4-remotos">
          <span>
            <span class="nombre">{{ t.remotos }}</span>
            <small class="ayuda">{{ t.remotosAyuda }}</small>
          </span>
          <NSwitch
            :value="cfg.remotos.activo"
            :disabled="guardando"
            :aria-label="t.remotos"
            @update:value="(v: boolean) => guardar({ remotos: { activo: v } })"
          />
        </label>
        <div class="fila-campo">
          <span class="nombre">{{ t.cada }}</span>
          <Desplegable
            class="corto"
            :value="cfg.remotos.minutos"
            :options="opcionesMinutos"
            :filterable="false"
            :disabled="guardando || !cfg.remotos.activo"
            :aria-label="t.cada"
            @update:value="(v: number) => guardar({ remotos: { minutos: v } })"
          />
          <NButton
            type="info"
            ghost
            :loading="comprobando"
            data-testid="p4-remotos-comprobar"
            @click="comprobar"
          >
            {{ t.comprobar }}
          </NButton>
        </div>
        <small class="ayuda" data-testid="p4-remotos-resumen">{{ resumenRemotos }}</small>

        <p class="subtitulo">{{ t.correoTitulo }}</p>
        <small class="ayuda">{{ t.correoAyuda }}</small>
        <label class="fila-opcion" data-testid="p4-correo">
          <span>
            <span class="nombre">{{ t.correo }}</span>
            <small v-if="pausado" class="ayuda aviso" data-testid="p4-correo-pausado">{{
              t.pausado
            }}</small>
            <small v-else-if="cfg.correo.activo && falta" class="ayuda aviso">{{ falta }}</small>
          </span>
          <NSwitch
            :value="cfg.correo.activo"
            :disabled="guardando"
            :aria-label="t.correo"
            @update:value="(v: boolean) => guardar({ correo: { activo: v } })"
          />
        </label>
        <div v-if="proveedores.length === 0" class="fila-campo">
          <span class="ayuda">{{ t.sinProveedores }}</span>
          <NButton
            type="primary"
            ghost
            data-testid="p4-abrir-correo"
            @click="router.push({ name: 'correo' })"
          >
            {{ t.abrirCorreo }}
          </NButton>
        </div>
        <template v-else>
          <div class="fila-campo">
            <span class="nombre">{{ t.proveedor }}</span>
            <Desplegable
              class="largo"
              :value="cfg.correo.proveedorId"
              :options="opcionesProveedor"
              :filterable="false"
              :disabled="guardando"
              :placeholder="t.faltaProveedor"
              :aria-label="t.proveedor"
              @update:value="(v: string) => guardar({ correo: { proveedorId: v } })"
            />
          </div>
          <div class="fila-campo">
            <span class="nombre">{{ t.para }}</span>
            <NInput
              v-model:value="para"
              class="largo"
              :placeholder="t.paraMarcador"
              :status="paraValido ? undefined : 'error'"
              :aria-label="t.para"
              maxlength="254"
              data-testid="p4-correo-para"
              @keydown.enter="guardarPara"
            />
            <NButton
              type="success"
              ghost
              :loading="guardando"
              :disabled="!paraCambiado || !paraValido"
              :title="!paraValido ? t.paraInvalido : !paraCambiado ? t.sinCambiosPara : undefined"
              data-testid="p4-correo-guardar"
              @click="guardarPara"
            >
              {{ t.guardar }}
            </NButton>
          </div>
          <div class="rejilla-opciones">
            <label v-for="c in CATEGORIAS_CORREO_UI" :key="c" class="fila-opcion">
              <span class="nombre">{{ t.categorias[c] }}</span>
              <NSwitch
                :value="cfg.correo[c]"
                :disabled="guardando"
                :aria-label="t.categorias[c]"
                :data-testid="`p4-correo-${c}`"
                @update:value="(v: boolean) => guardar({ correo: { [c]: v } })"
              />
            </label>
          </div>
          <div class="fila-campo">
            <NButton
              type="info"
              ghost
              :loading="probando"
              :disabled="falta !== null"
              :title="falta ?? undefined"
              data-testid="p4-correo-probar"
              @click="pedirPrueba"
            >
              {{ t.probar }}
            </NButton>
          </div>
        </template>
      </template>
    </NCard>
  </section>
</template>

<style scoped>
/* Tarjeta, subtítulos, ayuda y filas de opción: sistema común de Ajustes (Ajustes.vue). */
.fila-opcion {
  cursor: pointer;
}
.fila-campo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) 0;
}
.corto {
  width: 180px;
}
.largo {
  flex: 1;
  min-width: 220px;
  max-width: 420px;
}
.rejilla-opciones {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  column-gap: var(--wc-esp-8);
}
.rejilla-opciones .fila-opcion {
  padding: var(--wc-esp-2) 0;
  border-top: 0;
}
.aviso {
  color: var(--texto-aviso);
  opacity: 1;
}
</style>

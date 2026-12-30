<script setup lang="ts">
import ErrorConAyuda from './comun/ErrorConAyuda.vue';
import { Add, Sparkles, TrashOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NSkeleton, NTag, useDialog } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import type { ComboIa, ResultadoCombo } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { useRouter } from 'vue-router';
import { destinoIa } from '../rutas';
import { textos } from '../i18n';
import { useIa } from '../stores/ia';
import { nombreAgenteCombo } from '../utilidades/ia';
import DialogoAplicarCombo from './DialogoAplicarCombo.vue';
import DialogoCombo from './DialogoCombo.vue';
import EstadoVacio from './EstadoVacio.vue';
import IndicadorSalud from './IndicadorSalud.vue';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';

/**
 * Combos de IA: proveedor + modelo + agente (y hasta 3 proveedores de respaldo). Se aplican de una
 * vez al .env de un proyecto (sin claves) y se pueden probar con un mensaje fijo por la cadena.
 */
const t = textos.iaProyecto.combos;
const dialog = useDialog();
const ia = useIa();
const router = useRouter();
const { ejecutar, ocupado } = useAccion();

onMounted(() => {
  void ia.cargarCombos();
  void ia.cargarProveedores();
  void ia.cargarSalud();
});

const proveedores = computed(() => ia.proveedores ?? []);
const nombreProveedor = (id: string): string | null =>
  proveedores.value.find((p) => p.id === id)?.nombre ?? null;

const dialogoCombo = ref(false);
const enEdicion = ref<ComboIa | null>(null);
const dialogoAplicar = ref(false);
const paraAplicar = ref<ComboIa | null>(null);
const resultados = ref<Record<string, ResultadoCombo>>({});

function nuevo(): void {
  enEdicion.value = null;
  dialogoCombo.value = true;
}
function editar(c: ComboIa): void {
  enEdicion.value = c;
  dialogoCombo.value = true;
}
function aplicar(c: ComboIa): void {
  paraAplicar.value = c;
  dialogoAplicar.value = true;
}

/** Mide cada proveedor de la cadena con la lista de modelos: no envía nada del usuario ni gasta tokens. */
async function medirCadena(c: ComboIa): Promise<void> {
  await ejecutar(`medir-${c.id}`, async () => {
    for (const id of [c.proveedorId, ...c.respaldos]) await ia.medir(id);
    return true;
  });
}

function pedirBorrado(c: ComboIa): void {
  dialog.warning({
    title: t.borrarTitulo(c.nombre),
    content: t.borrarTexto,
    positiveText: t.borrar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: async () => {
      await ejecutar('borrar', () => ia.borrarCombo(c.id));
    },
  });
}

/** El mensaje de prueba gasta tokens: solo sale con el clic de este aviso. */
function pedirPrueba(c: ComboIa): void {
  dialog.warning({
    title: t.prueba.titulo,
    content: t.prueba.texto,
    positiveText: t.prueba.enviar,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: async () => {
      const r = await ejecutar(`probar-${c.id}`, () =>
        api().ia.comboProbar(c.id, { confirmado: true }),
      );
      if (r) resultados.value = { ...resultados.value, [c.id]: r };
    },
  });
}
</script>

<template>
  <section class="combos" :aria-busy="ia.combos === null">
    <header class="cabeza">
      <h2>{{ t.titulo }}</h2>
      <NButton size="small" type="primary" ghost :disabled="!proveedores.length" @click="nuevo">
        <template #icon
          ><NIcon><Add /></NIcon
        ></template>
        {{ t.nuevo }}
      </NButton>
    </header>
    <p v-if="ia.combos && ia.combos.length" class="intro">{{ t.intro }}</p>

    <ErrorConAyuda v-if="ia.errorCombos" :mensaje="ia.errorCombos" :herramienta="t.titulo" />
    <NSkeleton v-else-if="ia.combos === null" height="96px" />
    <EstadoVacio
      v-else-if="!ia.combos.length"
      marco
      :icono="Sparkles"
      :titulo="t.vacio"
      :texto="proveedores.length ? t.intro : t.sinProveedores"
    >
      <!-- Sin proveedor no hay nada que combinar: el botón lleva a Nube. -->
      <NButton
        v-if="!proveedores.length"
        size="small"
        type="primary"
        @click="router.push(destinoIa('nube'))"
      >
        {{ textos.acciones.irA(textos.ia.pestanas.nube) }}
      </NButton>
    </EstadoVacio>
    <ul v-else class="lista">
      <li v-for="c in ia.combos" :key="c.id" class="combo">
        <div class="resumen">
          <strong class="nombre">{{ c.nombre }}</strong>
          <span class="datos">
            <NTag size="small" :type="nombreProveedor(c.proveedorId) ? 'default' : 'error'">
              {{ nombreProveedor(c.proveedorId) ?? t.proveedorBorrado }}
            </NTag>
            <IndicadorSalud :salud="ia.salud[c.proveedorId]" />
            <code class="modelo">{{ c.modelo ?? t.sinModelo }}</code>
            <NTag size="small">{{ c.agente ? nombreAgenteCombo(c.agente) : t.sinAgente }}</NTag>
          </span>
          <span v-if="c.respaldos.length" class="datos">
            <span class="etiqueta">{{ t.respaldosEtiqueta }}:</span>
            <NTag
              v-for="r in c.respaldos"
              :key="r"
              size="small"
              :type="nombreProveedor(r) ? 'default' : 'error'"
            >
              {{ nombreProveedor(r) ?? t.proveedorBorrado }}
            </NTag>
          </span>
          <span class="datos">
            <NTag size="small" data-estrategia>{{ t.form.estrategias[c.estrategia] }}</NTag>
            <span v-if="c.estrategia !== 'prioridad' || c.respaldos.length" class="etiqueta"
              >{{ c.plazoSeg }} s</span
            >
          </span>
        </div>
        <div class="botones">
          <NButton size="small" type="primary" ghost @click="aplicar(c)">{{ t.aplicar }}</NButton>
          <NButton
            size="small"
            type="info"
            ghost
            :loading="ocupado(`probar-${c.id}`)"
            @click="pedirPrueba(c)"
            >{{ t.probar }}</NButton
          >
          <NButton
            type="primary"
            size="small"
            ghost
            :loading="ocupado(`medir-${c.id}`)"
            data-medir
            :title="t.salud.ayuda"
            @click="medirCadena(c)"
            >{{ t.salud.medir }}</NButton
          >
          <NButton size="small" type="warning" ghost @click="editar(c)">{{ t.editar }}</NButton>
          <NButton type="error" size="small" ghost @click="pedirBorrado(c)"
            ><template #icon
              ><NIcon><TrashOutline /></NIcon></template
            >{{ t.borrar }}</NButton
          >
        </div>
        <div v-if="resultados[c.id]" class="resultado" aria-live="polite">
          <NAlert
            :type="
              !resultados[c.id]!.ok
                ? 'error'
                : resultados[c.id]!.huboRespaldo
                  ? 'warning'
                  : 'success'
            "
          >
            {{
              !resultados[c.id]!.ok
                ? t.prueba.fallo
                : resultados[c.id]!.huboRespaldo
                  ? t.prueba.respondioRespaldo(resultados[c.id]!.nombre ?? '')
                  : t.prueba.respondio(resultados[c.id]!.nombre ?? '')
            }}
            <ul class="intentos">
              <li v-for="(i, k) in resultados[c.id]!.intentos" :key="k">
                {{ i.nombre }}: {{ t.prueba.intentos[i.resultado] }}
              </li>
            </ul>
          </NAlert>
        </div>
      </li>
    </ul>

    <DialogoCombo v-model:show="dialogoCombo" :combo="enEdicion" :proveedores="proveedores" />
    <DialogoAplicarCombo v-if="paraAplicar" v-model:show="dialogoAplicar" :combo="paraAplicar" />
  </section>
</template>

<style scoped>
.combos {
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
h2 {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.intro {
  margin: 0;
  font-size: var(--wc-texto-sm);
  opacity: 0.8;
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.combo {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  align-items: center;
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: var(--wc-radio-md);
}
.resumen {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.nombre {
  font-size: var(--wc-texto-md);
}
.datos {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-2);
}
.modelo {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.etiqueta {
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.botones {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--wc-esp-1);
}
.resultado {
  grid-column: 1 / -1;
}
.intentos {
  margin: var(--wc-esp-1) 0 0;
  padding-left: var(--wc-esp-4);
  font-size: var(--wc-texto-xs);
}
@media (max-width: 900px) {
  .combo {
    grid-template-columns: 1fr;
  }
  .botones {
    justify-content: flex-start;
  }
}
</style>

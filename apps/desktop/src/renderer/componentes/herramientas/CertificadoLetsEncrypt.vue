<script setup lang="ts">
/**
 * Let's Encrypt (ACME DNS-01 comodín), camino MANUAL: para quien tiene un dominio propio de
 * internet y quiere un certificado comodín real `*.sudominio`. Dos pasos: pedir el certificado
 * (muestra el registro TXT `_acme-challenge` que la persona crea en su DNS) y, cuando esté creado,
 * comprobar y emitir. La clave privada nunca sale del equipo. Es una sección del apartado de
 * Certificados, aparte de la autoridad local (que vale para dominios .test).
 */
import {
  CopyOutline,
  HelpCircleOutline,
  LeafOutline,
  TimeOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NInput, NModal, NSpace, NTag, useMessage } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { mensajeDeError } from '../../utilidades/errores';
import type { CertificadoVista, PreparacionVista } from '@pel/core';

const t = textos.r21.letsEncrypt;
const acc = textos.acciones;
/** Días que convierten el aviso en urgente (mismo umbral que el centro de avisos). */
const DIAS_URGENTE = 7;
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

const dominio = ref('');
const pruebas = ref(true);
const terminosAceptados = ref(false);
const terminosUrl = ref<string | null>(null);
const terminosPedidos = ref(false);
const preparacion = ref<PreparacionVista | null>(null);
const certificados = ref<CertificadoVista[]>([]);
const guiaAbierta = ref(false);
const borrarId = ref<string | null>(null);

const dominioValido = computed(() =>
  /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9-]+)+$/i.test(dominio.value.trim()),
);
const puedePedir = computed(() => dominioValido.value && terminosAceptados.value);

async function cargar(): Promise<void> {
  const [lista, estado] = await Promise.all([api().acme.listar(), api().acme.estado()]);
  certificados.value = lista;
  preparacion.value = estado;
}
onMounted(() => void ejecutar('le-cargar', cargar));

/**
 * Lee el enlace a los términos del directorio de Let's Encrypt, para poder leerlos ANTES de
 * aceptarlos. Se pide solo cuando la persona entra en el formulario (no al abrir Certificados), y
 * en silencio: si no hay red, no aparece el enlace, pero la casilla sigue funcionando.
 */
async function cargarTerminos(): Promise<void> {
  terminosPedidos.value = true;
  try {
    terminosUrl.value = await api().acme.terminos(pruebas.value);
  } catch {
    terminosUrl.value = null;
  }
}
watch(pruebas, () => {
  if (terminosPedidos.value) void cargarTerminos();
});

/** Abre los términos en el navegador del sistema, solo si son https (nunca dentro de la ventana). */
function abrirTerminos(): void {
  const url = terminosUrl.value;
  if (!url || !/^https:\/\//i.test(url)) return;
  void api().sistema.abrirUrl(url);
}

function pedir(): void {
  const d = dominio.value.trim().toLowerCase();
  if (!puedePedir.value) return;
  void ejecutar('le-pedir', async () => {
    preparacion.value = await api().acme.preparar([`*.${d}`, d], pruebas.value);
  });
}

function emitir(): void {
  void ejecutar('le-emitir', async () => {
    await api().acme.finalizar();
    preparacion.value = null;
    await cargar();
    message.success(t.emitido);
  });
}

function cancelar(): void {
  void ejecutar('le-cancelar', async () => {
    await api().acme.cancelar();
    preparacion.value = null;
  });
}

function borrar(): void {
  const id = borrarId.value;
  if (!id) return;
  borrarId.value = null;
  void ejecutar(`le-borrar-${id}`, async () => {
    await api().acme.borrar(id);
    await cargar();
  });
}

async function copiar(texto: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(texto);
    message.success(acc.copiado);
  } catch {
    message.error(mensajeDeError(new Error('No se pudo copiar.')));
  }
}
</script>

<template>
  <section class="lets-encrypt wc-tarjeta-tema wc-tarjeta-tema--fija" data-testid="lets-encrypt">
    <header class="cabecera">
      <h3>
        <span class="wc-icono-tarjeta"
          ><NIcon :size="18"><LeafOutline /></NIcon
        ></span>
        {{ t.titulo }}
      </h3>
      <NButton size="small" type="info" ghost data-testid="le-guia" @click="guiaAbierta = true">
        <template #icon
          ><NIcon><HelpCircleOutline /></NIcon
        ></template>
        {{ t.guiaTitulo }}
      </NButton>
    </header>
    <p class="intro">{{ t.descripcion }}</p>
    <p class="nota">{{ t.queEs }}</p>

    <!-- Formulario: dominio + entorno de pruebas + pedir -->
    <div class="formulario">
      <label class="campo">
        <span class="etiqueta">{{ t.dominio }}</span>
        <NInput
          v-model:value="dominio"
          placeholder="midominio.com"
          data-testid="le-dominio"
          :input-props="{ autocapitalize: 'off', autocomplete: 'off', spellcheck: false }"
          @focus="cargarTerminos"
          @keyup.enter="pedir"
        />
      </label>
      <p class="nota comodin">{{ t.comodinNota }}</p>
      <label class="interruptor">
        <NCheckbox v-model:checked="pruebas" data-testid="le-pruebas" />
        <span>{{ t.pruebas }}</span>
      </label>
      <p class="nota">{{ t.pruebasNota }}</p>
      <label class="interruptor terminos-acepto">
        <NCheckbox v-model:checked="terminosAceptados" data-testid="le-terminos" />
        <span>
          {{ t.aceptoTerminos }}
          <button
            v-if="terminosUrl"
            type="button"
            class="enlace-terminos"
            data-testid="le-terminos-enlace"
            @click.prevent="abrirTerminos"
          >
            {{ t.verTerminos }}
          </button>
        </span>
      </label>
      <div class="acciones-pedir">
        <NButton
          type="primary"
          data-testid="le-pedir"
          :disabled="!puedePedir"
          :loading="ocupado('le-pedir')"
          @click="pedir"
        >
          {{ t.pedir }}
        </NButton>
      </div>
    </div>

    <!-- Paso 1 y 2: aparecen tras preparar -->
    <div v-if="preparacion" class="pasos" data-testid="le-pasos">
      <div class="paso">
        <h4>{{ t.paso1 }}</h4>
        <p class="nota">{{ t.paso1Nota }}</p>
        <div v-for="(r, i) in preparacion.retos" :key="i" class="reto" data-testid="le-reto">
          <div class="reto-fila">
            <span class="reto-clave">{{ t.nombre }}</span>
            <code class="reto-valor">{{ r.nombre }}</code>
            <NButton
              size="tiny"
              type="info"
              ghost
              :aria-label="acc.copiar"
              @click="copiar(r.nombre)"
            >
              <template #icon
                ><NIcon><CopyOutline /></NIcon
              ></template>
            </NButton>
          </div>
          <div class="reto-fila">
            <span class="reto-clave">{{ t.valor }}</span>
            <code class="reto-valor" data-testid="le-reto-valor">{{ r.valor }}</code>
            <NButton
              size="tiny"
              type="info"
              ghost
              :aria-label="acc.copiar"
              @click="copiar(r.valor)"
            >
              <template #icon
                ><NIcon><CopyOutline /></NIcon
              ></template>
            </NButton>
          </div>
          <NTag size="small" :bordered="false">TXT</NTag>
        </div>
      </div>
      <div class="paso">
        <h4>{{ t.paso2 }}</h4>
        <p class="nota">{{ t.paso2Nota }}</p>
        <NSpace size="small">
          <NButton
            type="success"
            ghost
            data-testid="le-emitir"
            :loading="ocupado('le-emitir')"
            @click="emitir"
          >
            {{ t.emitir }}
          </NButton>
          <NButton
            ghost
            data-testid="le-cancelar"
            :loading="ocupado('le-cancelar')"
            @click="cancelar"
          >
            {{ acc.cancelar }}
          </NButton>
        </NSpace>
      </div>
    </div>

    <!-- Certificados guardados -->
    <div class="guardados">
      <h4>{{ t.guardados }}</h4>
      <p v-if="certificados.length === 0" class="nota" data-testid="le-sin">{{ t.sinGuardados }}</p>
      <ul v-else class="lista" data-testid="le-lista">
        <li v-for="c in certificados" :key="c.id" class="cert">
          <div class="cert-datos">
            <code>{{ c.dominios.join(', ') }}</code>
            <NTag
              size="small"
              :type="c.diasRestantes <= DIAS_URGENTE ? 'error' : c.renovar ? 'warning' : 'success'"
              :bordered="false"
            >
              <template #icon
                ><NIcon><TimeOutline /></NIcon
              ></template>
              {{
                c.diasRestantes < 0
                  ? t.caducado
                  : c.diasRestantes <= DIAS_URGENTE
                    ? t.vencePronto(c.diasRestantes)
                    : c.renovar
                      ? t.renovarPronto
                      : t.caducaEn(c.diasRestantes)
              }}
            </NTag>
          </div>
          <NButton
            size="small"
            type="error"
            ghost
            :loading="ocupado(`le-borrar-${c.id}`)"
            @click="borrarId = c.id"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
            {{ acc.borrar }}
          </NButton>
        </li>
      </ul>
      <p class="nota clave">{{ t.claveNota }}</p>
    </div>

    <!-- Guía -->
    <NModal
      :show="guiaAbierta"
      preset="card"
      :title="t.guiaTitulo"
      :style="{ width: '560px', maxWidth: '92vw' }"
      @update:show="(v: boolean) => (guiaAbierta = v)"
    >
      <ol class="guia">
        <li>{{ t.guia1 }}</li>
        <li>{{ t.guia2 }}</li>
        <li>{{ t.guia3 }}</li>
      </ol>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="guiaAbierta = false">{{ acc.cerrar }}</NButton>
        </NSpace>
      </template>
    </NModal>

    <!-- Confirmar borrado -->
    <NModal
      :show="borrarId !== null"
      preset="card"
      :title="acc.borrar"
      :style="{ width: '480px', maxWidth: '92vw' }"
      @update:show="(v: boolean) => !v && (borrarId = null)"
    >
      <p>{{ t.borrarConfirma }}</p>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="borrarId = null">{{ acc.cancelar }}</NButton>
          <NButton type="error" data-testid="le-borrar-ok" @click="borrar"
            ><template #icon
              ><NIcon><TrashOutline /></NIcon></template
            >{{ acc.borrar }}</NButton
          >
        </NSpace>
      </template>
    </NModal>
  </section>
</template>

<style scoped>
.lets-encrypt {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
h3 {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  margin: 0;
  font-size: var(--wc-texto-md);
}
h4 {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.intro {
  margin: 0;
  font-size: var(--wc-texto-sm);
  line-height: 1.55;
}
.nota {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  line-height: 1.5;
}
.formulario,
.pasos,
.guardados {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding-top: var(--wc-esp-3);
  border-top: 1px solid var(--wc-borde-suave);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  max-width: 28rem;
}
.etiqueta {
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.interruptor {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.acciones-pedir {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
  margin-top: var(--wc-esp-1);
}
.terminos-acepto {
  align-items: flex-start;
  line-height: 1.5;
}
.enlace-terminos {
  padding: 0;
  border: 0;
  background: none;
  color: rgb(var(--wc-tinte-rgb));
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}
.paso {
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.08);
}
.reto {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin-bottom: var(--wc-esp-2);
}
.reto-fila {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.reto-clave {
  min-width: 4rem;
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
}
.reto-valor {
  flex: 1;
  overflow-wrap: anywhere;
  font-size: var(--wc-texto-xs);
}
.lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.cert {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.cert-datos {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.clave {
  margin-top: var(--wc-esp-1);
}
.guia {
  margin: 0;
  padding-left: var(--wc-esp-4);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  line-height: 1.55;
}
</style>

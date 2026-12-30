<script setup lang="ts">
import { NotificationsOutline, OpenOutline, TrashOutline, CloseOutline } from '@vicons/ionicons5';
import { NButton, NCheckbox, NIcon, NInput, NSkeleton, NSwitch, useDialog } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import type { CambiosWhatsApp, EstadoWhatsApp, TipoAviso } from '@pel/core';
import { api } from '../../api';
import { mensajeDeError, useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import type { PasoAsistente } from '../../utilidades/asistentePasos';
import AsistentePasos from '../comun/AsistentePasos.vue';
import TituloSeccion from '../TituloSeccion.vue';
import ConversarWhatsApp from './ConversarWhatsApp.vue';
import type { PropsBotonDestructivo } from '../../utilidades/guiaBotones';

/**
 * Control remoto › WhatsApp (P11): avisos por la API oficial de Meta (WhatsApp Cloud API), con un
 * asistente paso a paso. El estado de cada paso sale de lo que el núcleo tiene guardado y de lo
 * que Meta respondió; el token se pega una vez y la ventana solo ve sus cuatro últimos caracteres.
 * Todo lo que envía un mensaje real o borra el token pide su confirmación.
 */
const t = textos.p11d.remoto;
const ta = textos.ajustes.avisos;
const dialog = useDialog();
const { ejecutar, ocupado } = useAccion();

const URL_META = 'https://developers.facebook.com/apps/';
const URL_TARIFAS =
  'https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing';

const e = ref<EstadoWhatsApp | null>(null);
const idNumero = ref('');
const idCuenta = ref('');
const token = ref('');
const destino = ref('');
const plantilla = ref('');
const idioma = ref('');
const copiado = ref(false);

/** Los campos siguen lo guardado; lo que la persona está escribiendo no se pisa al refrescar. */
function volcar(x: EstadoWhatsApp): void {
  e.value = x;
  idNumero.value = x.config.idNumero ?? '';
  idCuenta.value = x.config.idCuenta ?? '';
  destino.value = x.config.destino ?? '';
  plantilla.value = x.config.plantilla.nombre;
  idioma.value = x.config.plantilla.idioma;
}
/** No se pudo leer el estado: se ofrece reintentar en vez de cargar para siempre. */
const fallo = ref(false);
async function cargar(): Promise<void> {
  fallo.value = false;
  const x = await ejecutar('estado', () => api().whatsapp.estado());
  fallo.value = !x;
  if (!x) return;
  if (e.value === null) volcar(x);
  else e.value = x;
}
onMounted(cargar);

async function hacer(clave: string, fn: () => Promise<EstadoWhatsApp>, exito?: string) {
  const x = await ejecutar(clave, fn, exito ? { exito } : {});
  if (x) volcar(x);
  return x;
}
const configurar = (clave: string, c: CambiosWhatsApp) =>
  hacer(clave, () => api().whatsapp.configurar(c));

const c = computed(() => e.value?.config ?? null);
const ocupadoAlgo = computed(() =>
  ['cuenta', 'token', 'destino', 'probar', 'plantilla', 'activar', 'quitar'].some(ocupado),
);

const PLANTILLA_MAL = ['REJECTED', 'PAUSED', 'DISABLED', 'OTRO_IDIOMA', 'NO_EXISTE', 'UNKNOWN'];
const textoPlantilla = computed(() => {
  const s = c.value?.plantillaEstado;
  if (!s) return null;
  if (s === 'APPROVED') return t.estadoAprobada;
  if (s === 'OTRO_IDIOMA') return t.estadoOtroIdioma;
  if (s === 'NO_EXISTE') return t.estadoNoExiste;
  if (PLANTILLA_MAL.includes(s)) return t.estadoRechazada;
  return t.estadoPendiente;
});

const pasos = computed<PasoAsistente[]>(() => {
  const x = e.value;
  if (!x) return [];
  const k = x.config;
  const conToken = x.token.configurada && k.numero !== null;
  const estadoPlantilla = k.plantillaEstado;
  return [
    {
      id: 'cuenta',
      titulo: t.p1Titulo,
      explicacion: t.p1Texto,
      estado: k.idNumero && k.idCuenta ? 'hecho' : 'pendiente',
      resumen: `${t.idNumero}: ${k.idNumero ?? ''}`,
    },
    {
      id: 'token',
      titulo: t.p2Titulo,
      explicacion: t.p2Texto,
      estado: conToken ? 'hecho' : ocupado('token') ? 'en-curso' : 'pendiente',
      resumen: k.numero ? t.numeroVerificado(k.numero.telefono, k.numero.nombre) : '',
    },
    {
      id: 'destino',
      titulo: t.p3Titulo,
      explicacion: t.p3Texto,
      estado: k.destino ? 'hecho' : 'pendiente',
      resumen: `${t.destino}: +${k.destino ?? ''}`,
    },
    {
      id: 'prueba',
      titulo: t.p4Titulo,
      explicacion: t.p4Texto,
      estado: k.probado ? 'hecho' : ocupado('probar') ? 'en-curso' : 'pendiente',
      resumen: t.enviado,
    },
    {
      id: 'plantilla',
      titulo: t.p5Titulo,
      explicacion: t.p5Texto,
      estado:
        estadoPlantilla === 'APPROVED'
          ? 'hecho'
          : estadoPlantilla && PLANTILLA_MAL.includes(estadoPlantilla)
            ? 'error'
            : 'pendiente',
      resumen: `${k.plantilla.nombre} (${k.plantilla.idioma}) · ${t.estadoAprobada}`,
      ...(textoPlantilla.value ? { queHacer: textoPlantilla.value } : {}),
    },
    {
      id: 'activar',
      titulo: t.p6Titulo,
      explicacion: t.p6Texto,
      estado: k.activo ? 'hecho' : 'pendiente',
    },
  ];
});

const soloDigitos = (v: string): boolean => /^\d{5,30}$/.test(v.trim());
const cuentaLista = computed(() => soloDigitos(idNumero.value) && soloDigitos(idCuenta.value));
const guardarCuenta = () =>
  configurar('cuenta', { idNumero: idNumero.value.trim(), idCuenta: idCuenta.value.trim() });

async function guardarToken(): Promise<void> {
  const v = token.value.trim();
  if (v === '') return;
  if (await hacer('token', () => api().whatsapp.guardarToken(v))) token.value = '';
}
function borrarToken(): void {
  dialog.warning({
    title: t.borrarToken,
    content: t.borrarTokenTexto,
    positiveText: t.borrarToken,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => void hacer('quitar', () => api().whatsapp.borrarToken(true)),
  });
}

const destinoListo = computed(() => /^\+?[\d\s().-]{7,40}$/.test(destino.value.trim()));
const guardarDestino = () => configurar('destino', { destino: destino.value.trim() });

/** Un mensaje real (Meta puede cobrarlo): siempre con su diálogo. */
function probar(cual: 'meta' | 'avisos'): void {
  dialog.warning({
    title: t.probarTitulo,
    content: t.probarTexto(`+${c.value?.destino ?? ''}`),
    positiveText: t.probar,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () =>
      void hacer(
        'probar',
        () =>
          api().whatsapp.probarEnvio(
            cual,
            { titulo: t.ejemploTitulo, cuerpo: t.ejemploCuerpo },
            true,
          ),
        t.enviado,
      ),
  });
}

const plantillaLista = computed(
  () =>
    /^[a-z0-9_]{1,512}$/.test(plantilla.value.trim()) &&
    /^[a-z]{2,3}(_[A-Z]{2})?$/.test(idioma.value.trim()),
);
/** Guarda el nombre y el idioma y le pregunta a Meta en qué estado está la plantilla. */
async function comprobarPlantilla(): Promise<void> {
  const k = c.value;
  if (!k) return;
  const nombre = plantilla.value.trim();
  const cod = idioma.value.trim();
  await hacer('plantilla', async () => {
    if (nombre !== k.plantilla.nombre || cod !== k.plantilla.idioma) {
      await api().whatsapp.configurar({ plantilla: { nombre, idioma: cod } });
    }
    return api().whatsapp.comprobar();
  });
}
async function copiarCuerpo(): Promise<void> {
  try {
    await navigator.clipboard.writeText(t.plantillaCuerpo);
    copiado.value = true;
    setTimeout(() => (copiado.value = false), 2500);
  } catch {
    // Sin permiso del portapapeles: el texto sigue a la vista y se puede seleccionar.
  }
}

const nombreTipo = (tipo: string): string =>
  (ta.tipos as Record<string, string | undefined>)[tipo] ?? tipo;
const tiposAviso = computed(() => Object.keys(c.value?.avisos ?? {}) as TipoAviso[]);
const activar = (v: boolean) => configurar('activar', { activo: v });
const cambiarAviso = (tipo: TipoAviso, v: boolean) =>
  configurar('activar', { avisos: { [tipo]: v } });

function desvincular(): void {
  dialog.warning({
    title: t.desvincular,
    content: t.desvincularTexto,
    positiveText: t.desvincular,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: async () => {
      const x = await ejecutar('quitar', () => api().whatsapp.desvincular(true));
      if (x) {
        token.value = '';
        volcar(x);
      }
    },
  });
}

const fecha = (iso: string): string =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'medium' });
const ultimo = computed(() => {
  const u = e.value?.ultimoEnvio;
  if (!u) return null;
  return u.ok
    ? { ok: true, texto: t.ultimoBien(fecha(u.fecha)) }
    : {
        ok: false,
        texto: t.ultimoMal(
          fecha(u.fecha),
          mensajeDeError({ codigo: u.codigo ?? 'whatsapp.fallo' }),
        ),
      };
});
const hayAlgo = computed(
  () => !!e.value && (e.value.token.configurada || !!c.value?.idNumero || !!c.value?.destino),
);

const abrir = (url: string) => ejecutar('abrir', () => api().sistema.abrirUrl(url));

// Al cambiar de plantilla aprobada a otra, el campo sigue lo guardado tras comprobar.
watch(
  () => c.value?.plantillaEstado,
  () => (copiado.value = false),
);
</script>

<template>
  <div class="pila" data-testid="whatsapp-panel">
    <p class="ayuda-tarjeta">{{ textos.r20.wa.resumen }}</p>
    <ConversarWhatsApp />
    <section class="wc-tarjeta-tema tarjeta">
      <header class="cabeza">
        <h2 class="titulo">
          <TituloSeccion :icono="NotificationsOutline" :texto="t.asistenteTitulo" />
        </h2>
      </header>

      <div class="costes" data-testid="whatsapp-costes">
        <div class="coste">
          <strong>{{ t.necesitaTitulo }}</strong>
          <ul>
            <li>{{ t.necesita1 }}</li>
            <li>{{ t.necesita2 }}</li>
            <li>{{ t.necesita3 }}</li>
          </ul>
        </div>
        <div class="coste">
          <strong>{{ t.cuestaTitulo }}</strong>
          <ul>
            <li>{{ t.cuesta1 }}</li>
            <li>{{ t.cuesta2 }}</li>
          </ul>
          <div class="fila">
            <NButton
              size="small"
              type="primary"
              ghost
              data-testid="whatsapp-tarifas"
              @click="abrir(URL_TARIFAS)"
            >
              <template #icon
                ><NIcon><OpenOutline /></NIcon
              ></template>
              {{ t.verTarifas }}
            </NButton>
          </div>
        </div>
      </div>

      <div v-if="(!e || !c) && fallo">
        <NButton type="info" ghost data-reintentar @click="cargar">{{
          textos.acciones.reintentar
        }}</NButton>
      </div>
      <NSkeleton v-else-if="!e || !c" text :repeat="4" />
      <template v-else>
        <AsistentePasos
          :pasos="pasos"
          :titulo="t.asistenteTitulo"
          :comprobando="ocupado('estado')"
          :ocupado="ocupadoAlgo"
          testid="whatsapp-asistente"
          @comprobar="cargar"
          @reintentar="comprobarPlantilla"
        >
          <!-- 1. Identificadores de la app de Meta. -->
          <template #cuenta>
            <div class="campos">
              <label class="campo">
                <span>{{ t.idNumero }}</span>
                <NInput
                  v-model:value="idNumero"
                  size="small"
                  placeholder="106540352242922"
                  :maxlength="30"
                  :input-props="{ inputmode: 'numeric', autocomplete: 'off' }"
                  data-testid="whatsapp-id-numero"
                />
              </label>
              <label class="campo">
                <span>{{ t.idCuenta }}</span>
                <NInput
                  v-model:value="idCuenta"
                  size="small"
                  placeholder="102290129340398"
                  :maxlength="30"
                  :input-props="{ inputmode: 'numeric', autocomplete: 'off' }"
                  data-testid="whatsapp-id-cuenta"
                />
              </label>
            </div>
            <div class="fila">
              <NButton
                size="small"
                type="primary"
                :disabled="!cuentaLista"
                :loading="ocupado('cuenta')"
                data-testid="whatsapp-guardar-cuenta"
                @click="guardarCuenta"
                >{{ textos.acciones.guardar }}</NButton
              >
              <NButton type="info" size="small" ghost @click="abrir(URL_META)">
                <template #icon
                  ><NIcon><OpenOutline /></NIcon
                ></template>
                {{ t.abrirMeta }}
              </NButton>
            </div>
          </template>

          <!-- 2. Token: entra una vez y no vuelve a la ventana. -->
          <template #token>
            <p v-if="e.token.configurada" class="ok" data-testid="whatsapp-token-guardado">
              {{ t.tokenGuardado(e.token.final ?? '') }}
            </p>
            <label class="campo">
              <span>{{ t.token }}</span>
              <NInput
                v-model:value="token"
                type="password"
                size="small"
                show-password-on="click"
                :maxlength="1200"
                :input-props="{ autocomplete: 'off', spellcheck: false }"
                data-testid="whatsapp-token"
              />
            </label>
            <div class="fila">
              <NButton
                size="small"
                type="primary"
                :disabled="token.trim() === ''"
                :loading="ocupado('token')"
                data-testid="whatsapp-guardar-token"
                @click="guardarToken"
                >{{ t.guardarComprobar }}</NButton
              >
              <NButton
                v-if="e.token.configurada"
                size="small"
                type="error"
                ghost
                :loading="ocupado('quitar')"
                data-testid="whatsapp-borrar-token"
                @click="borrarToken"
                ><template #icon
                  ><NIcon><TrashOutline /></NIcon></template
                >{{ t.borrarToken }}</NButton
              >
            </div>
          </template>

          <!-- 3. El número que recibe los avisos. -->
          <template #destino>
            <label class="campo">
              <span>{{ t.destino }}</span>
              <NInput
                v-model:value="destino"
                size="small"
                placeholder="57 300 123 4567"
                :maxlength="40"
                :input-props="{ inputmode: 'tel', autocomplete: 'off' }"
                data-testid="whatsapp-destino"
              />
            </label>
            <div class="fila">
              <NButton
                size="small"
                type="primary"
                :disabled="!destinoListo"
                :loading="ocupado('destino')"
                data-testid="whatsapp-guardar-destino"
                @click="guardarDestino"
                >{{ textos.acciones.guardar }}</NButton
              >
            </div>
          </template>

          <!-- 4. Mensaje de prueba con la plantilla que Meta crea sola. -->
          <template #prueba>
            <div class="fila">
              <NButton
                size="small"
                type="primary"
                :loading="ocupado('probar')"
                data-testid="whatsapp-probar"
                @click="probar('meta')"
                >{{ t.probar }}</NButton
              >
            </div>
          </template>

          <!-- 5. La plantilla de avisos, lista para copiar. -->
          <template #plantilla>
            <div class="plantilla">
              <strong>{{ t.plantillaCuerpoTitulo }}</strong>
              <code class="cuerpo" data-testid="whatsapp-plantilla-cuerpo">{{
                t.plantillaCuerpo
              }}</code>
              <small class="ayuda">{{ t.plantillaEjemplos }}</small>
              <div class="fila">
                <NButton
                  type="info"
                  ghost
                  size="small"
                  data-testid="whatsapp-copiar"
                  @click="copiarCuerpo"
                  >{{ copiado ? textos.acciones.copiado : textos.acciones.copiar }}</NButton
                >
              </div>
            </div>
            <div class="campos">
              <label class="campo">
                <span>{{ t.plantillaNombre }}</span>
                <NInput
                  v-model:value="plantilla"
                  size="small"
                  :maxlength="512"
                  :input-props="{ autocomplete: 'off', spellcheck: false }"
                  data-testid="whatsapp-plantilla-nombre"
                />
              </label>
              <label class="campo corto">
                <span>{{ t.plantillaIdioma }}</span>
                <NInput
                  v-model:value="idioma"
                  size="small"
                  :maxlength="10"
                  :input-props="{ autocomplete: 'off', spellcheck: false }"
                  data-testid="whatsapp-plantilla-idioma"
                />
              </label>
            </div>
            <p
              v-if="
                textoPlantilla && c.plantillaEstado !== 'APPROVED' && pasos[4]?.estado !== 'error'
              "
              class="ayuda"
              data-testid="whatsapp-plantilla-estado"
            >
              {{ textoPlantilla }}
            </p>
            <p v-if="c.plantillaEstado === 'APPROVED'" class="ok">{{ t.estadoAprobada }}</p>
            <div class="fila">
              <NButton
                size="small"
                type="primary"
                :disabled="!plantillaLista"
                :loading="ocupado('plantilla')"
                data-testid="whatsapp-comprobar-plantilla"
                @click="comprobarPlantilla"
                >{{ t.comprobarPlantilla }}</NButton
              >
              <NButton
                v-if="c.plantillaEstado === 'APPROVED'"
                type="info"
                ghost
                size="small"
                :loading="ocupado('probar')"
                data-testid="whatsapp-probar-plantilla"
                @click="probar('avisos')"
                >{{ t.probarPlantilla }}</NButton
              >
            </div>
          </template>

          <!-- 6. Encender y elegir qué avisos salen. -->
          <template #activar>
            <label class="interruptor">
              <NSwitch
                :value="c.activo"
                :loading="ocupado('activar')"
                :aria-label="t.activar"
                data-testid="whatsapp-activar"
                @update:value="activar"
              />
              <span>{{ t.activar }}</span>
            </label>
            <div class="tipos" data-testid="whatsapp-tipos">
              <NCheckbox
                v-for="tipo in tiposAviso"
                :key="tipo"
                :checked="c.avisos[tipo]"
                :disabled="ocupado('activar')"
                :data-tipo="tipo"
                @update:checked="(v: boolean) => cambiarAviso(tipo, v)"
                >{{ nombreTipo(tipo) }}</NCheckbox
              >
            </div>
          </template>
        </AsistentePasos>

        <p
          v-if="ultimo"
          :class="ultimo.ok ? 'ok' : 'error'"
          :role="ultimo.ok ? undefined : 'alert'"
          data-testid="whatsapp-ultimo"
        >
          {{ ultimo.texto }}
        </p>
        <p v-if="e.omitidos > 0" class="ayuda" data-testid="whatsapp-omitidos">
          {{ t.omitidos(e.omitidos) }}
        </p>
        <div v-if="hayAlgo" class="fila pie">
          <NButton
            size="small"
            type="error"
            ghost
            :loading="ocupado('quitar')"
            data-testid="whatsapp-desvincular"
            @click="desvincular"
            ><template #icon
              ><NIcon><CloseOutline /></NIcon></template
            >{{ t.desvincular }}</NButton
          >
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-4);
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.pila {
  display: flex;
  flex-direction: column;
  gap: var(--wc-rejilla-hueco);
}
.ayuda-tarjeta {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.costes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--wc-esp-4);
}
.coste {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.coste ul {
  margin: 0;
  padding-left: var(--wc-esp-4);
  color: var(--wc-texto-secundario);
}
.campos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  font-size: var(--wc-texto-sm);
}
.fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
.fila.pie {
  justify-content: flex-end;
}
.plantilla {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-bottom: var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
}
.cuerpo {
  display: block;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: var(--wc-radio-sm);
  background: var(--wc-superficie-hundida);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
  white-space: pre-wrap;
  user-select: all;
}
.ayuda {
  display: block;
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
  line-height: var(--wc-interlineado);
}
.ok {
  margin: 0;
  color: var(--texto-ok);
  font-size: var(--wc-texto-sm);
}
.error {
  margin: 0;
  color: var(--texto-error);
  font-size: var(--wc-texto-sm);
}
.interruptor {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.tipos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-3);
}
</style>

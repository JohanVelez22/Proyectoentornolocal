<script setup lang="ts">
import {
  Copy,
  DocumentOutline,
  EyeOffOutline,
  EyeOutline,
  FolderOpenOutline,
  ServerOutline,
  Stop,
} from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NIcon,
  NInput,
  NInputNumber,
  NModal,
  NProgress,
  NRadioButton,
  NRadioGroup,
  NTag,
} from 'naive-ui';
import QRCode from 'qrcode';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type {
  AccesoCompartido,
  DuracionCompartir,
  EstadoCompartirFtp,
  RedLocal,
} from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { formatearFecha, formatearNumero, textos } from '../../i18n';
import { tamanoLegible } from '../../utilidades/herramientas';
import { etiquetaRed, ipElegida } from '../../utilidades/redLocal';
import RedParaTelefono from '../comun/RedParaTelefono.vue';
import EstadoVacio from '../EstadoVacio.vue';
import TextoLargo from '../TextoLargo.vue';

/**
 * Compartir en la red local por FTP (ronda usuario). Lo elegido sale del diálogo nativo (el mismo
 * de Compartir) y el núcleo exige la confirmación, vuelve a validar la ruta, genera el usuario y la
 * contraseña de la sesión y abre el FTP solo mientras está activo. El aviso de que el FTP va sin
 * cifrar está siempre a la vista.
 */
const t = textos.herramientas.compartir;
const tf = t.ftp;
const tr = t.recibir;
const { ejecutar, ocupado } = useAccion();

const MAX_ACCESOS = 200;
const CLAVES_DURACION = { 15: 'm15', 60: 'h1', 1440: 'h24', 10080: 'd7' } as const;
const DURACIONES: DuracionCompartir[] = [15, 60, 1440, 10080];
const MB_POR_OMISION = 100;

const estado = ref<EstadoCompartirFtp | null>(null);
const accesos = ref<AccesoCompartido[]>([]);
const elegido = ref<{ ruta: string; tipo: 'carpeta' | 'archivo' } | null>(null);
const duracion = ref<DuracionCompartir>(60);
const subir = ref(false);
const topeArchivo = ref<number | null>(MB_POR_OMISION);
const topeTotal = ref<number | null>(MB_POR_OMISION);
const confirmando = ref(false);
/** Redes de este equipo (la real primero, sin VPN) y la elegida para compartir. */
const redes = ref<RedLocal[]>([]);
const ipRed = ref('');
const vista = ref<{ real: string; difiere: boolean } | null>(null);
const verClave = ref(false);
const qr = ref<string | null>(null);
const ahora = ref(Date.now());
const botonCancelar = ref<InstanceType<typeof NButton> | null>(null);
let bajas: Array<() => void> = [];
let reloj: ReturnType<typeof setInterval> | null = null;

const fase = computed(() => estado.value?.fase ?? 'inactiva');
const activa = computed(() => fase.value === 'activa');
const iniciando = computed(() => fase.value === 'iniciando');
/** Subir solo tiene sentido con una carpeta. */
const puedeSubir = computed(() => elegido.value?.tipo === 'carpeta');
const conSubida = computed(() => subir.value && puedeSubir.value);
const topesValidos = computed(
  () =>
    !conSubida.value ||
    (topeArchivo.value !== null &&
      topeTotal.value !== null &&
      topeArchivo.value >= 1 &&
      topeTotal.value >= topeArchivo.value),
);
const recepcion = computed(() => estado.value?.recepcion ?? null);
const recibidos = computed(() => [...(recepcion.value?.recibidos ?? [])].reverse());
const porcentaje = computed(() => {
  const r = recepcion.value;
  return r && r.maxTotal > 0 ? Math.min(100, Math.round((r.bytes / r.maxTotal) * 100)) : 0;
});
const duracionTexto = computed(() => t.duraciones[CLAVES_DURACION[duracion.value]]);
const largo = computed(() => (estado.value?.expira ?? 0) - ahora.value > 20 * 60 * 60_000);
const venceTexto = computed(() => {
  const e = estado.value?.expira;
  if (!e) return '';
  const hasta = formatearFecha(
    e,
    largo.value ? { dateStyle: 'medium', timeStyle: 'short' } : { timeStyle: 'short' },
  );
  const min = Math.max(0, Math.ceil((e - ahora.value) / 60_000));
  const unidad = (n: number, unit: 'hour' | 'day') =>
    formatearNumero(n, { style: 'unit', unit, unitDisplay: 'long' });
  const restan =
    min <= 120
      ? t.restan(min)
      : min < 48 * 60
        ? unidad(Math.round(min / 60), 'hour')
        : unidad(Math.round(min / 1440), 'day');
  return largo.value ? tr.venceFecha(hasta, restan) : t.vence(hasta, restan);
});
const recientes = computed(() => [...accesos.value].reverse());
/** La red en la que se va a compartir, dicha entera en la confirmación. */
const redElegida = computed(() => {
  const r = redes.value.find((x) => x.ip === ipRed.value);
  return r ? etiquetaRed(r, textos.r11.redes) : '';
});
const hora = (ms: number): string => formatearFecha(ms, { timeStyle: 'medium' });

onMounted(() => {
  bajas = [
    api().on('compartirFtp:estado', (e) => {
      estado.value = e;
      if (e.fase === 'iniciando') accesos.value = [];
    }),
    api().on('compartirFtp:acceso', (a) => {
      accesos.value = [...accesos.value, a].slice(-MAX_ACCESOS);
    }),
  ];
  reloj = setInterval(() => (ahora.value = Date.now()), 1000);
  void api()
    .compartirFtp.estado()
    .then((e) => (estado.value = e))
    .catch(() => undefined);
  void api()
    .compartirFtp.accesos()
    .then((l) => (accesos.value = l))
    .catch(() => undefined);
  void leerRedes();
});

onBeforeUnmount(() => {
  for (const b of bajas) b();
  if (reloj) clearInterval(reloj);
});

// El QR lleva solo la dirección (sin la contraseña).
watch(
  () => estado.value?.url ?? null,
  async (url) => {
    verClave.value = false;
    if (!url) {
      qr.value = null;
      return;
    }
    try {
      const img = await QRCode.toDataURL(url, { errorCorrectionLevel: 'M', margin: 2, width: 200 });
      if (estado.value?.url === url) qr.value = img;
    } catch {
      qr.value = null;
    }
  },
  { immediate: true },
);

async function elegir(tipo: 'carpeta' | 'archivo'): Promise<void> {
  const ruta = await ejecutar('elegir', () => api().compartir.elegir(tipo));
  if (!ruta) return;
  // Los mismos vetos que el enlace, ya al elegir (AppData, sistema, datos de WolfCore…).
  const v = await ejecutar('vista-elegida', () => api().compartir.vista(ruta));
  elegido.value = v ? { ruta, tipo: v.tipo } : null;
}

async function leerRedes(): Promise<void> {
  try {
    redes.value = await api().lan.redes();
  } catch {
    redes.value = [];
  }
  ipRed.value = ipElegida(redes.value, ipRed.value);
}

async function abrirConfirmacion(): Promise<void> {
  const e = elegido.value;
  if (!e) return;
  const v = await ejecutar('vista', () => api().compartir.vista(e.ruta));
  if (!v) return;
  // La red puede haber cambiado desde que se abrió la herramienta (otra Wi-Fi, una VPN…).
  await leerRedes();
  vista.value = { real: v.real, difiere: v.difiere };
  ahora.value = Date.now();
  confirmando.value = true;
  // El foco empieza en Cancelar: Intro nunca abre nada.
  await nextTick();
  (botonCancelar.value?.$el as HTMLElement | undefined)?.focus();
}

async function compartir(): Promise<void> {
  const e = elegido.value;
  if (!e) return;
  confirmando.value = false;
  const topes =
    conSubida.value && topeArchivo.value !== null && topeTotal.value !== null
      ? { maxArchivoMb: topeArchivo.value, maxTotalMb: topeTotal.value }
      : null;
  const r = await ejecutar('compartir', () =>
    // Solo en la red que se ve en la confirmación; sin ninguna, el núcleo dice que no hay red.
    api().compartirFtp.iniciar(e.ruta, duracion.value, true, topes, ipRed.value || null),
  );
  if (r) estado.value = r;
}

async function dejar(): Promise<void> {
  const r = await ejecutar('dejar', () => api().compartirFtp.detener());
  if (r) estado.value = r;
}

async function copiar(texto: string | null | undefined): Promise<void> {
  if (!texto) return;
  await ejecutar('copiar', () => api().sistema.copiar(texto), { exito: textos.acciones.copiado });
}

async function abrirRecibidos(): Promise<void> {
  const ruta = estado.value?.rutaSubida;
  if (ruta) await ejecutar('abrir', () => api().sistema.abrirCarpeta(ruta));
}
</script>

<template>
  <div class="herr compartir-ftp">
    <!-- Siempre a la vista: el FTP va sin cifrar. -->
    <NAlert type="warning" :title="tf.avisoTitulo" data-testid="compartir-ftp-aviso">{{
      tf.aviso
    }}</NAlert>

    <template v-if="!activa && !iniciando">
      <NAlert v-if="estado?.fin === 'vencio'" type="warning">{{ tf.fin.vencio }}</NAlert>
      <NAlert v-else-if="estado?.fin === 'tope'" type="info">{{ tf.fin.tope }}</NAlert>
      <NAlert
        v-else-if="estado?.fin === 'red'"
        type="warning"
        data-testid="compartir-ftp-fin-red"
        >{{ tf.finRed }}</NAlert
      >
      <p class="herr-tenue">{{ tf.explicacion }}</p>

      <div class="herr-etiqueta">{{ t.eleccion }}</div>
      <div class="herr-fila">
        <NButton
          type="primary"
          ghost
          data-testid="compartir-ftp-carpeta"
          @click="elegir('carpeta')"
        >
          <template #icon
            ><NIcon><FolderOpenOutline /></NIcon
          ></template>
          {{ t.elegirCarpeta }}
        </NButton>
        <NButton type="info" ghost data-testid="compartir-ftp-archivo" @click="elegir('archivo')">
          <template #icon
            ><NIcon><DocumentOutline /></NIcon
          ></template>
          {{ t.elegirArchivo }}
        </NButton>
      </div>

      <template v-if="elegido">
        <div class="herr-etiqueta">{{ t.elegido }}</div>
        <TextoLargo :texto="elegido.ruta" mono />

        <div class="herr-etiqueta">{{ t.duracion }}</div>
        <NRadioGroup v-model:value="duracion" name="compartir-ftp-duracion">
          <NRadioButton v-for="d in DURACIONES" :key="d" :value="d">{{
            t.duraciones[CLAVES_DURACION[d]]
          }}</NRadioButton>
        </NRadioGroup>

        <p class="herr-tenue">{{ tf.soloLectura }}</p>
        <NCheckbox
          v-model:checked="subir"
          :disabled="!puedeSubir"
          data-testid="compartir-ftp-subir"
          >{{ tf.permitirSubir }}</NCheckbox
        >
        <p v-if="!puedeSubir" class="herr-tenue">{{ tf.subirSoloCarpeta }}</p>
        <template v-if="conSubida">
          <p class="herr-tenue">{{ tf.permitirSubirAyuda }}</p>
          <div class="topes">
            <label class="tope">
              <span class="herr-etiqueta">{{ tr.topeArchivo }}</span>
              <NInputNumber v-model:value="topeArchivo" :min="1" :max="4096" :precision="0" />
            </label>
            <label class="tope">
              <span class="herr-etiqueta">{{ tr.topeTotal }}</span>
              <NInputNumber v-model:value="topeTotal" :min="1" :max="16384" :precision="0" />
            </label>
          </div>
          <p v-if="!topesValidos" class="herr-tenue mal-texto">{{ tr.topeInvalido }}</p>
        </template>

        <RedParaTelefono v-model:ip="ipRed" :redes="redes" />

        <div class="herr-fila">
          <NButton
            type="primary"
            :loading="ocupado('compartir')"
            :disabled="!topesValidos"
            data-testid="compartir-ftp-iniciar"
            @click="abrirConfirmacion"
          >
            <template #icon
              ><NIcon><ServerOutline /></NIcon
            ></template>
            {{ tf.iniciar }}
          </NButton>
        </div>
      </template>
      <EstadoVacio
        v-else
        pequena
        :icono="ServerOutline"
        :titulo="tf.vacio.titulo"
        :texto="tf.vacio.texto"
      />
    </template>

    <template v-else>
      <p v-if="iniciando" class="herr-tenue" role="status">{{ tf.abriendo }}</p>
      <section v-else class="activa" data-testid="compartir-ftp-activa">
        <div class="cabecera">
          <strong>{{ tf.activa }}</strong>
          <span class="herr-tenue">{{ venceTexto }}</span>
        </div>
        <TextoLargo v-if="estado?.ruta" :texto="estado.ruta" mono />
        <div class="cuerpo">
          <div class="datos">
            <div class="herr-etiqueta">{{ tf.direccion }}</div>
            <div class="herr-fila">
              <NInput
                :value="estado?.url ?? ''"
                readonly
                class="url"
                :aria-label="tf.direccion"
                data-testid="compartir-ftp-url"
              />
              <NButton
                type="info"
                ghost
                :aria-label="tf.copiarDireccion"
                @click="copiar(estado?.url)"
              >
                <template #icon
                  ><NIcon><Copy /></NIcon
                ></template>
                {{ textos.acciones.copiar }}
              </NButton>
            </div>
            <dl class="credenciales">
              <dt>{{ tf.usuario }}</dt>
              <dd>
                <code data-testid="compartir-ftp-usuario">{{ estado?.usuario }}</code>
                <NButton
                  size="small"
                  quaternary
                  class="wc-boton-neutro"
                  :aria-label="`${textos.acciones.copiar}: ${tf.usuario}`"
                  @click="copiar(estado?.usuario)"
                >
                  <template #icon
                    ><NIcon><Copy /></NIcon
                  ></template>
                  {{ textos.acciones.copiar }}
                </NButton>
              </dd>
              <dt>{{ tf.clave }}</dt>
              <dd>
                <code data-testid="compartir-ftp-clave">{{
                  verClave ? estado?.clave : '••••••••••••••••'
                }}</code>
                <NButton
                  type="primary"
                  size="small"
                  ghost
                  data-testid="compartir-ftp-ver-clave"
                  @click="verClave = !verClave"
                >
                  <template #icon
                    ><NIcon><component :is="verClave ? EyeOffOutline : EyeOutline" /></NIcon
                  ></template>
                  {{ verClave ? tf.ocultarClave : tf.mostrarClave }}
                </NButton>
                <NButton
                  size="small"
                  type="info"
                  ghost
                  data-testid="compartir-ftp-copiar-clave"
                  :aria-label="`${textos.acciones.copiar}: ${tf.clave}`"
                  @click="copiar(estado?.clave)"
                >
                  <template #icon
                    ><NIcon><Copy /></NIcon
                  ></template>
                  {{ textos.acciones.copiar }}
                </NButton>
              </dd>
            </dl>
            <p class="herr-tenue">{{ tf.ayudaCliente }}</p>
            <p v-if="estado?.carpetaSubida" class="herr-tenue" data-testid="compartir-ftp-subida">
              {{ tf.subidaEn(estado.carpetaSubida) }}
            </p>
            <div class="herr-fila">
              <NButton
                type="error"
                ghost
                :loading="ocupado('dejar')"
                data-testid="compartir-ftp-dejar"
                @click="dejar"
              >
                <template #icon
                  ><NIcon><Stop /></NIcon
                ></template>
                {{ t.dejar }}
              </NButton>
            </div>
          </div>
          <figure v-if="qr" class="qr-caja">
            <img class="qr" :src="qr" :alt="tf.qr" width="160" height="160" />
            <figcaption class="herr-tenue">{{ tf.qrAviso }}</figcaption>
          </figure>
        </div>

        <div v-if="recepcion" class="contador">
          <div class="herr-fila">
            <span>{{
              tr.contador(
                recepcion.archivos,
                tamanoLegible(recepcion.bytes),
                tamanoLegible(recepcion.maxTotal),
              )
            }}</span>
            <span class="herr-tenue">{{ tr.porArchivo(tamanoLegible(recepcion.maxArchivo)) }}</span>
            <NButton type="primary" size="small" ghost class="derecha" @click="abrirRecibidos">
              <template #icon
                ><NIcon><FolderOpenOutline /></NIcon
              ></template>
              {{ tr.abrirCarpeta }}
            </NButton>
          </div>
          <NProgress
            type="line"
            :percentage="porcentaje"
            :show-indicator="false"
            :height="6"
            :aria-label="tr.recibidos"
          />
          <NAlert v-if="recepcion.sinEspacio" type="warning">{{ tr.sinEspacio }}</NAlert>
        </div>
      </section>
    </template>

    <template v-if="recepcion && recibidos.length > 0">
      <div class="herr-etiqueta">{{ tr.recibidos }}</div>
      <table class="wc-tabla registro" data-testid="compartir-ftp-recibidos">
        <thead>
          <tr>
            <th>{{ tr.col.hora }}</th>
            <th class="larga">{{ tr.col.nombre }}</th>
            <th class="num">{{ tr.col.tamano }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(a, i) in recibidos" :key="`${a.hora}-${i}`">
            <td>{{ hora(a.hora) }}</td>
            <td class="larga mono ruta">
              {{ a.nombre }}
              <NTag
                v-if="a.ejecutable"
                size="small"
                type="warning"
                :bordered="false"
                class="etiqueta"
                :title="tr.ejecutableAyuda"
                >{{ tr.ejecutable }}</NTag
              >
              <NTag
                v-if="a.neutralizado"
                size="small"
                type="info"
                :bordered="false"
                class="etiqueta"
                :title="tr.neutralizadoAyuda"
                >{{ tr.neutralizado }}</NTag
              >
            </td>
            <td class="num">{{ tamanoLegible(a.bytes) }}</td>
          </tr>
        </tbody>
      </table>
      <p
        v-if="recibidos.some((a) => a.porFtp)"
        class="herr-tenue"
        data-testid="compartir-ftp-posible-incompleto"
      >
        {{ tf.posibleIncompleto }}
      </p>
    </template>

    <template v-if="activa || recientes.length > 0">
      <div class="herr-etiqueta">{{ t.registro.titulo }}</div>
      <p class="herr-tenue">{{ tf.registroAyuda }}</p>
      <p v-if="recientes.length === 0" class="herr-tenue">{{ tf.registroVacio }}</p>
      <table v-else class="wc-tabla registro" data-testid="compartir-ftp-registro">
        <thead>
          <tr>
            <th>{{ t.registro.col.hora }}</th>
            <th>{{ t.registro.col.ip }}</th>
            <th class="larga">{{ t.registro.col.ruta }}</th>
            <th class="num">{{ t.registro.col.codigo }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(a, i) in recientes" :key="`${a.hora}-${i}`">
            <td>{{ hora(a.hora) }}</td>
            <td class="mono">{{ a.ip }}</td>
            <td class="larga mono ruta">
              <template v-if="a.metodo === 'USER'">{{
                a.codigo === 230
                  ? tf.entrada
                  : a.codigo === 421
                    ? tf.entradaBloqueada
                    : tf.entradaFallida
              }}</template>
              <template v-else-if="a.metodo === 'PASV'">{{ tf.intrusoPasv }}</template>
              <template v-else>{{ a.metodo }} {{ a.ruta }}</template>
            </td>
            <td class="num" :class="{ mal: a.codigo >= 400 }">{{ a.codigo }}</td>
          </tr>
        </tbody>
      </table>
    </template>

    <NModal
      v-model:show="confirmando"
      preset="card"
      :title="tf.confirmarTitulo"
      style="max-width: 560px"
      :auto-focus="false"
      :mask-closable="false"
    >
      <p class="pregunta">{{ tf.confirmarPregunta }}</p>
      <code class="ruta-exacta" data-testid="compartir-ftp-ruta-exacta">{{ elegido?.ruta }}</code>
      <template v-if="vista?.difiere">
        <div class="herr-etiqueta">{{ t.confirmar.rutaReal }}</div>
        <code class="ruta-exacta">{{ vista.real }}</code>
      </template>
      <template v-if="redElegida">
        <div class="herr-etiqueta">{{ textos.lan.ipEtiqueta }}</div>
        <code class="ruta-exacta" data-testid="compartir-ftp-red">{{ redElegida }}</code>
      </template>
      <NAlert type="warning" class="aviso">{{
        conSubida
          ? tf.confirmarAvisoSubir(duracionTexto, tamanoLegible((topeTotal ?? 0) * 1024 * 1024))
          : tf.confirmarAviso(duracionTexto)
      }}</NAlert>
      <template #footer>
        <div class="botones">
          <NButton ref="botonCancelar" ghost @click="confirmando = false">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton type="warning" data-testid="compartir-ftp-confirmar" @click="compartir">{{
            tf.confirmarBoton
          }}</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.topes {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.tope {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  width: 200px;
}
.mal-texto {
  color: var(--n-error-color, #d03050);
}
.activa {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: var(--wc-radio-md);
}
.cabecera {
  display: flex;
  gap: var(--wc-esp-3);
  align-items: baseline;
  flex-wrap: wrap;
}
.cuerpo {
  display: flex;
  gap: var(--wc-esp-4);
  align-items: flex-start;
  flex-wrap: wrap;
}
.datos {
  flex: 1 1 320px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.url {
  flex: 1;
  min-width: 0;
}
.credenciales {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  align-items: center;
  gap: 4px var(--wc-esp-3);
  margin: var(--wc-esp-1) 0 0;
}
.credenciales dt {
  font-size: var(--wc-texto-sm);
  opacity: 0.75;
}
.credenciales dd {
  margin: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wc-esp-1);
  min-width: 0;
}
.credenciales code {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 13px;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: rgba(var(--wc-tinte-rgb), 0.14);
  word-break: break-all;
}
.qr-caja {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wc-esp-1);
  max-width: 180px;
  text-align: center;
}
.qr {
  background: #fff;
  border-radius: 6px;
}
.contador {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.derecha {
  margin-left: auto;
}
.etiqueta {
  margin-left: var(--wc-esp-2);
}
.pregunta {
  margin: 0 0 var(--wc-esp-2);
  font-weight: 600;
}
.ruta-exacta {
  display: block;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: 6px;
  background: rgba(var(--wc-tinte-rgb), 0.14);
  word-break: break-all;
  overflow-wrap: anywhere;
  font-size: 13px;
}
.aviso {
  margin-top: var(--wc-esp-3);
}
.botones {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
.registro {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--wc-texto-xs);
}
.registro th,
.registro td {
  text-align: left;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-bottom: 1px solid rgba(var(--wc-tinte-rgb), 0.15);
}
.registro .num {
  text-align: right;
}
.registro .mal {
  color: var(--n-error-color, #d03050);
}
.mono {
  font-family: ui-monospace, Consolas, monospace;
}
.ruta {
  word-break: break-all;
}
</style>

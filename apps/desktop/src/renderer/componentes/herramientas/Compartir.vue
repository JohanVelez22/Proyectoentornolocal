<script setup lang="ts">
import {
  CloudUploadOutline,
  Copy,
  DocumentOutline,
  FolderOpenOutline,
  ShareSocial,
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
  NSwitch,
  NTag,
} from 'naive-ui';
import AvisoPlegable from '../AvisoPlegable.vue';
import QRCode from 'qrcode';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type {
  AccesoCompartido,
  DuracionCompartir,
  EstadoCompartir,
  ProveedorCompartir,
} from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { formatearFecha, formatearNumero, textos } from '../../i18n';
import { tamanoLegible } from '../../utilidades/herramientas';
import EstadoVacio from '../EstadoVacio.vue';
import TextoLargo from '../TextoLargo.vue';
import CompartirFtp from './CompartirFtp.vue';

/**
 * Compartir carpeta o archivo (D52): publica en internet, por un túnel, algo que el usuario eligió
 * en el diálogo nativo. Solo lectura, enlace con código secreto y vencimiento obligatorio. La
 * ventana nunca escribe una ruta: sale del diálogo, y el núcleo exige la confirmación y vuelve a
 * validar todo. Aquí solo se ve el estado, el enlace (con su QR) y el registro de accesos.
 *
 * «Recibir archivos» (G5a), desactivado por omisión: el enlace abre una página de subida y lo que
 * llega se guarda en una carpeta elegida en el diálogo nativo, con topes por archivo y en total.
 */
const t = textos.herramientas.compartir;
const { ejecutar, ocupado } = useAccion();

const MAX_ACCESOS = 200;
const CLAVES_DURACION = { 15: 'm15', 60: 'h1', 1440: 'h24', 10080: 'd7' } as const;
const DURACIONES: DuracionCompartir[] = [15, 60, 1440, 10080];
const MB_POR_OMISION = 100;

/**
 * Cómo se comparte (ronda usuario): con un enlace (túnel a internet) o en la red local por FTP.
 * Son independientes: los dos pueden estar activos a la vez.
 */
const modo = ref<'enlace' | 'ftp'>('enlace');
const ftpActivo = ref(false);
const estado = ref<EstadoCompartir | null>(null);
const accesos = ref<AccesoCompartido[]>([]);
const elegido = ref<{ ruta: string; tipo: 'carpeta' | 'archivo' } | null>(null);
const duracion = ref<DuracionCompartir>(1440);
/** Recibir archivos: apagado por omisión; la carpeta de destino sale del diálogo nativo. */
const recibir = ref(false);
const destino = ref<string | null>(null);
const topeArchivo = ref<number | null>(MB_POR_OMISION);
const topeTotal = ref<number | null>(MB_POR_OMISION);
const proveedor = ref<ProveedorCompartir>('cloudflare-rapido');
const ngrokListo = ref(false);
const confirmando = ref(false);
/** Usuario y contraseña opcionales (Basic): se generan aquí y la persona puede cambiarlos. */
const conClave = ref(false);
const usuario = ref('wolfcore');
const clave = ref(generarClave());
/** Lo que el núcleo publicaría con lo elegido (su ruta real), antes de confirmar. */
const vista = ref<{ real: string; difiere: boolean } | null>(null);
const qr = ref<string | null>(null);
const ahora = ref(Date.now());
const botonCancelar = ref<InstanceType<typeof NButton> | null>(null);
let bajas: Array<() => void> = [];
let reloj: ReturnType<typeof setInterval> | null = null;

/** Contraseña aleatoria de 16 caracteres sin signos confusos (Web Crypto de la ventana). */
function generarClave(): string {
  const alfabeto = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const azar = crypto.getRandomValues(new Uint32Array(16));
  return Array.from(azar, (n) => alfabeto[n % alfabeto.length]).join('');
}

const accesoValido = computed(
  () =>
    !conClave.value ||
    (usuario.value.length >= 1 &&
      usuario.value.length <= 64 &&
      !usuario.value.includes(':') &&
      clave.value.length >= 8 &&
      clave.value.length <= 128),
);

const topesValidos = computed(
  () =>
    !recibir.value ||
    (topeArchivo.value !== null &&
      topeTotal.value !== null &&
      topeArchivo.value >= 1 &&
      topeTotal.value >= topeArchivo.value),
);
/** Lo que se va a publicar (o el destino de lo que se va a recibir). */
const seleccion = computed(() =>
  recibir.value ? (destino.value ? { ruta: destino.value } : null) : elegido.value,
);
const tr = t.recibir;
const recepcion = computed(() => estado.value?.recepcion ?? null);
const recibiendo = computed(() => estado.value?.modo === 'recibir');
const porcentaje = computed(() => {
  const r = recepcion.value;
  return r && r.maxTotal > 0 ? Math.min(100, Math.round((r.bytes / r.maxTotal) * 100)) : 0;
});
const recibidos = computed(() => [...(recepcion.value?.recibidos ?? [])].reverse());

const fase = computed(() => estado.value?.fase ?? 'inactiva');
const activa = computed(() => fase.value === 'activa');
const iniciando = computed(() => fase.value === 'iniciando');

/** Cuánto quedaría público lo que se está confirmando (cuenta desde que el enlace esté listo). */
const duracionTexto = computed(() => t.duraciones[CLAVES_DURACION[duracion.value]]);
/** Más de un día por delante: se dice la fecha, no solo la hora. */
const largo = computed(() => (estado.value?.expira ?? 0) - ahora.value > 20 * 60 * 60_000);
const hastaActiva = computed(() =>
  estado.value?.expira
    ? formatearFecha(
        estado.value.expira,
        largo.value ? { dateStyle: 'medium', timeStyle: 'short' } : { timeStyle: 'short' },
      )
    : '',
);
const restan = computed(() => {
  const e = estado.value?.expira;
  if (!e) return '';
  const min = Math.max(0, Math.ceil((e - ahora.value) / 60_000));
  if (min <= 120) return t.restan(min);
  const unidad = (n: number, unit: 'hour' | 'day') =>
    formatearNumero(n, { style: 'unit', unit, unitDisplay: 'long' });
  return min < 48 * 60
    ? unidad(Math.round(min / 60), 'hour')
    : unidad(Math.round(min / 1440), 'day');
});
const venceTexto = computed(() =>
  largo.value
    ? tr.venceFecha(hastaActiva.value, restan.value)
    : t.vence(hastaActiva.value, restan.value),
);

onMounted(() => {
  bajas = [
    api().on('compartir:estado', (e) => {
      estado.value = e;
      if (e.fase === 'inactiva' && e.fin === null) accesos.value = [];
    }),
    api().on('compartir:acceso', (a) => {
      accesos.value = [...accesos.value, a].slice(-MAX_ACCESOS);
    }),
  ];
  bajas.push(
    api().on('compartirFtp:estado', (e) => {
      ftpActivo.value = e.fase !== 'inactiva';
    }),
  );
  reloj = setInterval(() => (ahora.value = Date.now()), 1000);
  // Con el FTP ya abierto (y nada por enlace), se abre directamente en su modo.
  void api()
    .compartirFtp.estado()
    .then((e) => {
      ftpActivo.value = e.fase !== 'inactiva';
      if (ftpActivo.value && (estado.value?.fase ?? 'inactiva') === 'inactiva') modo.value = 'ftp';
    })
    .catch(() => undefined);
  void api()
    .compartir.estado()
    .then((e) => (estado.value = e))
    .catch(() => undefined);
  void api()
    .compartir.accesos()
    .then((l) => (accesos.value = l))
    .catch(() => undefined);
  void api()
    .tuneles.estadoToken('ngrok')
    .then((s) => (ngrokListo.value = s.configurada))
    .catch(() => undefined);
});

onBeforeUnmount(() => {
  for (const b of bajas) b();
  if (reloj) clearInterval(reloj);
});

watch(
  () => estado.value?.url ?? null,
  async (url) => {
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
  // El núcleo valida al elegir (AppData, carpetas del sistema…): el rechazo sale ya, no al pulsar
  // «Compartir…» (F33). Lo rechazado no queda elegido.
  const v = await ejecutar('vista-elegida', () => api().compartir.vista(ruta));
  elegido.value = v ? { ruta, tipo } : null;
}

async function elegirDestino(): Promise<void> {
  const ruta = await ejecutar('elegir', () => api().compartir.elegir('recibir'));
  if (!ruta) return;
  // El núcleo valida al elegir: una carpeta del sistema, AppData o la de datos no valen de destino.
  const v = await ejecutar('vista-elegida', () => api().compartir.vista(ruta, 'recibir'));
  destino.value = v ? ruta : null;
}

async function abrirConfirmacion(): Promise<void> {
  const e = seleccion.value;
  if (!e) return;
  // El núcleo valida primero (los rechazos salen aquí, antes de confirmar) y da la ruta real.
  const v = await ejecutar('vista', () =>
    api().compartir.vista(e.ruta, recibir.value ? 'recibir' : 'compartir'),
  );
  if (!v) return;
  vista.value = { real: v.real, difiere: v.difiere };
  ahora.value = Date.now();
  confirmando.value = true;
  // El foco empieza en Cancelar: Intro nunca publica nada.
  await nextTick();
  (botonCancelar.value?.$el as HTMLElement | undefined)?.focus();
}

async function compartir(): Promise<void> {
  const e = seleccion.value;
  if (!e) return;
  confirmando.value = false;
  const topes =
    recibir.value && topeArchivo.value !== null && topeTotal.value !== null
      ? { maxArchivoMb: topeArchivo.value, maxTotalMb: topeTotal.value }
      : null;
  const r = await ejecutar('compartir', () =>
    api().compartir.iniciar(
      e.ruta,
      duracion.value,
      proveedor.value,
      true,
      conClave.value ? { usuario: usuario.value, clave: clave.value } : null,
      topes,
    ),
  );
  if (r) estado.value = r;
}

async function dejar(): Promise<void> {
  const r = await ejecutar('dejar', () => api().compartir.detener());
  if (r) estado.value = r;
}

async function copiar(): Promise<void> {
  const url = estado.value?.url;
  if (!url) return;
  await ejecutar('copiar', () => api().sistema.copiar(url), { exito: textos.acciones.copiado });
}

async function copiarClave(): Promise<void> {
  const c = estado.value?.acceso?.clave;
  if (!c) return;
  await ejecutar('copiar', () => api().sistema.copiar(c), { exito: textos.acciones.copiado });
}

async function abrirDestino(): Promise<void> {
  const ruta = estado.value?.ruta;
  if (ruta) await ejecutar('abrir', () => api().sistema.abrirCarpeta(ruta));
}

const hora = (ms: number): string => formatearFecha(ms, { timeStyle: 'medium' });
const recientes = computed(() => [...accesos.value].reverse());
</script>

<template>
  <div class="herr compartir">
    <NRadioGroup v-model:value="modo" name="compartir-modo" data-testid="compartir-modo">
      <NRadioButton value="enlace" data-tono="info" data-testid="compartir-modo-enlace">{{
        t.modo.enlace
      }}</NRadioButton>
      <NRadioButton value="ftp" data-tono="ok" data-testid="compartir-modo-ftp"
        >{{ t.modo.ftp }}<span v-if="ftpActivo" class="punto" :title="t.modo.activo"
      /></NRadioButton>
    </NRadioGroup>
    <CompartirFtp v-if="modo === 'ftp'" />
    <template v-else>
      <!-- Lo que se explica una vez va plegado (F33): a la vista, solo el aviso de seguridad y los botones. -->
      <AvisoPlegable :titulo="t.recibir.resumen">
        <p class="parrafo">{{ t.explicacion }}</p>
        <p class="parrafo" data-testid="compartir-explicacion-recibir">{{ tr.explicacion }}</p>
        <p class="parrafo">{{ t.grandes }} {{ t.instaladores }}</p>
        <p class="parrafo" data-testid="compartir-navegador">{{ t.navegadorBloquea }}</p>
      </AvisoPlegable>
      <NAlert type="warning" data-testid="compartir-comprimidos">{{ t.comprimidos }}</NAlert>

      <template v-if="!activa && !iniciando">
        <NAlert v-if="estado?.fin === 'vencio'" type="warning">{{ t.fin.vencio }}</NAlert>
        <NAlert v-else-if="estado?.fin === 'tunel'" type="warning">{{ t.fin.tunel }}</NAlert>
        <NAlert v-else-if="estado?.fin === 'tope'" type="info">{{ tr.finTope }}</NAlert>

        <label class="modo">
          <NSwitch v-model:value="recibir" data-testid="compartir-recibir" />
          <span>{{ tr.activar }}</span>
        </label>
        <NAlert v-if="recibir" type="warning" data-testid="compartir-recibir-aviso">{{
          tr.aviso
        }}</NAlert>

        <template v-if="!recibir">
          <div class="herr-etiqueta">{{ t.eleccion }}</div>
          <div class="herr-fila">
            <NButton
              type="primary"
              ghost
              data-testid="compartir-elegir-carpeta"
              @click="elegir('carpeta')"
            >
              <template #icon
                ><NIcon><FolderOpenOutline /></NIcon
              ></template>
              {{ t.elegirCarpeta }}
            </NButton>
            <NButton
              type="info"
              ghost
              data-testid="compartir-elegir-archivo"
              @click="elegir('archivo')"
            >
              <template #icon
                ><NIcon><DocumentOutline /></NIcon
              ></template>
              {{ t.elegirArchivo }}
            </NButton>
          </div>
        </template>
        <template v-else>
          <div class="herr-etiqueta">{{ tr.destino }}</div>
          <div class="herr-fila">
            <NButton
              type="info"
              ghost
              data-testid="compartir-elegir-destino"
              @click="elegirDestino"
            >
              <template #icon
                ><NIcon><FolderOpenOutline /></NIcon
              ></template>
              {{ tr.elegirDestino }}
            </NButton>
          </div>
        </template>

        <template v-if="seleccion">
          <div v-if="!recibir" class="herr-etiqueta">{{ t.elegido }}</div>
          <TextoLargo :texto="seleccion.ruta" mono />

          <template v-if="recibir">
            <p class="herr-tenue" data-testid="compartir-subcarpeta">{{ tr.subcarpeta }}</p>
            <div class="topes">
              <label class="tope">
                <span class="herr-etiqueta">{{ tr.topeArchivo }}</span>
                <NInputNumber
                  v-model:value="topeArchivo"
                  :min="1"
                  :max="4096"
                  :precision="0"
                  data-testid="compartir-tope-archivo"
                />
              </label>
              <label class="tope">
                <span class="herr-etiqueta">{{ tr.topeTotal }}</span>
                <NInputNumber
                  v-model:value="topeTotal"
                  :min="1"
                  :max="16384"
                  :precision="0"
                  data-testid="compartir-tope-total"
                />
              </label>
            </div>
            <p v-if="!topesValidos" class="herr-tenue mal-texto">{{ tr.topeInvalido }}</p>
            <p class="herr-tenue">{{ tr.topesAyuda }} {{ tr.cierreAyuda }}</p>
            <p class="herr-tenue" data-testid="compartir-aviso-tunel">{{ tr.avisoTunel }}</p>
          </template>

          <div class="herr-etiqueta">{{ recibir ? tr.duracion : t.duracion }}</div>
          <NRadioGroup v-model:value="duracion" name="compartir-duracion">
            <NRadioButton v-for="d in DURACIONES" :key="d" :value="d">{{
              t.duraciones[CLAVES_DURACION[d]]
            }}</NRadioButton>
          </NRadioGroup>

          <div class="herr-etiqueta">{{ t.tunel }}</div>
          <NRadioGroup v-model:value="proveedor" name="compartir-tunel">
            <NRadioButton value="cloudflare-rapido" data-tono="aviso">{{
              t.tuneles['cloudflare-rapido']
            }}</NRadioButton>
            <NRadioButton value="ngrok" data-tono="info" :disabled="!ngrokListo">{{
              t.tuneles.ngrok
            }}</NRadioButton>
          </NRadioGroup>
          <p v-if="!ngrokListo" class="herr-tenue">{{ t.ngrokSinToken }}</p>

          <NCheckbox v-model:checked="conClave" data-testid="compartir-con-clave">{{
            t.clave.pedir
          }}</NCheckbox>
          <div v-if="conClave" class="herr-fila" data-testid="compartir-clave-campos">
            <NInput v-model:value="usuario" :placeholder="t.clave.usuario" :maxlength="64" />
            <NInput
              v-model:value="clave"
              type="password"
              show-password-on="click"
              :placeholder="t.clave.clave"
              :maxlength="128"
            />
            <NButton type="success" ghost @click="clave = generarClave()">{{
              t.clave.generar
            }}</NButton>
          </div>
          <p v-if="conClave" class="herr-tenue">{{ t.clave.ayuda }}</p>

          <div class="herr-fila">
            <NButton
              type="primary"
              :loading="ocupado('compartir')"
              :disabled="!accesoValido || !topesValidos"
              data-testid="compartir-iniciar"
              @click="abrirConfirmacion"
            >
              <template #icon
                ><NIcon><component :is="recibir ? CloudUploadOutline : ShareSocial" /></NIcon
              ></template>
              {{ recibir ? tr.iniciar : t.compartir }}
            </NButton>
          </div>
        </template>

        <EstadoVacio
          v-else
          pequena
          :icono="recibir ? CloudUploadOutline : ShareSocial"
          :titulo="recibir ? tr.vacioTitulo : t.vacio.titulo"
          :texto="recibir ? tr.vacioTexto : t.vacio.texto"
        />
        <!-- Solo al compartir: en modo Recibir no aplica (QA final, M6). -->
        <p v-if="!recibir" class="herr-tenue">
          {{ t.sinFtp }}
          <NButton text type="primary" data-testid="compartir-ir-ftp" @click="modo = 'ftp'">{{
            t.modo.irFtp
          }}</NButton>
        </p>

        <template v-if="recepcion">
          <div class="herr-etiqueta">{{ tr.recibidos }}</div>
          <p v-if="recibidos.length === 0" class="herr-tenue">{{ tr.vacioRecibidos }}</p>
          <table v-else class="wc-tabla registro" data-testid="compartir-recibidos">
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
                    data-testid="compartir-neutralizado"
                    >{{ tr.neutralizado }}</NTag
                  >
                  <NTag
                    v-if="a.marca === 'fallo'"
                    size="small"
                    :bordered="false"
                    class="etiqueta"
                    data-testid="compartir-sin-marca"
                    >{{ tr.sinMarca }}</NTag
                  >
                </td>
                <td class="num">{{ tamanoLegible(a.bytes) }}</td>
              </tr>
            </tbody>
          </table>
          <p v-if="recibidos.some((a) => a.ejecutable)" class="herr-tenue">
            {{ tr.ejecutableAyuda }}
          </p>
        </template>
      </template>

      <template v-else>
        <div v-if="iniciando" class="herr-fila" role="status">
          <span class="herr-tenue">{{ t.abriendo }}</span>
          <NButton size="small" ghost data-testid="compartir-cancelar-inicio" @click="dejar">{{
            textos.acciones.cancelar
          }}</NButton>
        </div>
        <section v-else class="activa" data-testid="compartir-activa">
          <div class="cabecera">
            <strong>{{ recibiendo ? tr.activa : t.activa }}</strong>
            <span class="herr-tenue" data-testid="compartir-vence">{{ venceTexto }}</span>
          </div>
          <TextoLargo v-if="estado?.ruta" :texto="estado.ruta" mono />
          <NAlert
            v-if="recibiendo && recepcion?.sinEspacio"
            type="warning"
            data-testid="compartir-sin-espacio"
            >{{ tr.sinEspacio }}</NAlert
          >
          <div v-if="recibiendo && recepcion" class="contador" data-testid="compartir-contador">
            <div class="herr-fila">
              <span>{{
                tr.contador(
                  recepcion.archivos,
                  tamanoLegible(recepcion.bytes),
                  tamanoLegible(recepcion.maxTotal),
                )
              }}</span>
              <span class="herr-tenue">{{
                tr.porArchivo(tamanoLegible(recepcion.maxArchivo))
              }}</span>
              <NButton type="primary" size="small" ghost class="derecha" @click="abrirDestino">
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
          </div>
          <div v-if="estado?.rutaReal" class="real" data-testid="compartir-ruta-real">
            <span class="herr-tenue">{{ t.confirmar.rutaReal }}</span>
            <TextoLargo :texto="estado.rutaReal" mono />
          </div>
          <div class="cuerpo">
            <div class="enlace">
              <div class="herr-etiqueta">{{ t.enlace }}</div>
              <div class="herr-fila">
                <NInput
                  :value="estado?.url ?? ''"
                  readonly
                  class="url"
                  :aria-label="t.enlace"
                  data-testid="compartir-url"
                />
                <NButton type="info" ghost data-testid="compartir-copiar" @click="copiar">
                  <template #icon
                    ><NIcon><Copy /></NIcon
                  ></template>
                  {{ t.copiar }}
                </NButton>
              </div>
              <div v-if="estado?.acceso" class="herr-fila" data-testid="compartir-acceso">
                <span class="herr-tenue">{{ t.clave.usuario }}:</span>
                <code>{{ estado.acceso.usuario }}</code>
                <span class="herr-tenue">{{ t.clave.clave }}:</span>
                <code>{{ estado.acceso.clave }}</code>
                <NButton size="small" type="info" ghost @click="copiarClave">{{
                  t.clave.copiar
                }}</NButton>
              </div>
              <div class="herr-fila">
                <NButton
                  type="error"
                  ghost
                  :loading="ocupado('dejar')"
                  data-testid="compartir-dejar"
                  @click="dejar"
                >
                  <template #icon
                    ><NIcon><Stop /></NIcon
                  ></template>
                  {{ recibiendo ? tr.dejar : t.dejar }}
                </NButton>
              </div>
            </div>
            <img v-if="qr" class="qr" :src="qr" :alt="t.qr" width="160" height="160" />
          </div>
        </section>

        <template v-if="recibiendo && recepcion">
          <div class="herr-etiqueta">{{ tr.recibidos }}</div>
          <p v-if="recibidos.length === 0" class="herr-tenue">{{ tr.vacioRecibidos }}</p>
          <table v-else class="wc-tabla registro" data-testid="compartir-recibidos">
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
                    data-testid="compartir-neutralizado"
                    >{{ tr.neutralizado }}</NTag
                  >
                  <NTag
                    v-if="a.marca === 'fallo'"
                    size="small"
                    :bordered="false"
                    class="etiqueta"
                    data-testid="compartir-sin-marca"
                    >{{ tr.sinMarca }}</NTag
                  >
                </td>
                <td class="num">{{ tamanoLegible(a.bytes) }}</td>
              </tr>
            </tbody>
          </table>
          <p v-if="recibidos.some((a) => a.ejecutable)" class="herr-tenue">
            {{ tr.ejecutableAyuda }}
          </p>
        </template>

        <div class="herr-etiqueta">{{ t.registro.titulo }}</div>
        <p class="herr-tenue">{{ t.registro.ayuda }}</p>
        <EstadoVacio
          v-if="recientes.length === 0"
          pequena
          :icono="ShareSocial"
          :titulo="t.registro.vacioTitulo"
          :texto="t.registro.vacioTexto"
        />
        <table v-else class="wc-tabla registro" data-testid="compartir-registro">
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
                <template v-if="a.ruta !== null"
                  >{{ a.metodo !== 'GET' ? `${a.metodo} ` : '' }}{{ a.ruta }}</template
                >
                <em v-else class="herr-tenue">{{ t.registro.sinPermiso }}</em>
              </td>
              <td class="num" :class="{ mal: a.codigo >= 400 }">{{ a.codigo }}</td>
            </tr>
          </tbody>
        </table>
      </template>

      <NModal
        v-model:show="confirmando"
        preset="card"
        :title="recibir ? tr.confirmarTitulo : t.confirmar.titulo"
        class="dialogo-compartir"
        style="max-width: 560px"
        :auto-focus="false"
        :mask-closable="false"
      >
        <p class="pregunta">{{ recibir ? tr.confirmarPregunta : t.confirmar.pregunta }}</p>
        <div class="herr-etiqueta">{{ recibir ? tr.destino : t.confirmar.ruta }}</div>
        <code class="ruta-exacta" data-testid="compartir-ruta-exacta">{{ seleccion?.ruta }}</code>
        <template v-if="vista?.difiere">
          <div class="herr-etiqueta">{{ t.confirmar.rutaReal }}</div>
          <code class="ruta-exacta" data-testid="compartir-ruta-real-confirmar">{{
            vista.real
          }}</code>
        </template>
        <NAlert type="warning" class="aviso">{{
          recibir
            ? tr.confirmarAviso(duracionTexto, tamanoLegible((topeTotal ?? 0) * 1024 * 1024))
            : t.confirmar.aviso(duracionTexto)
        }}</NAlert>
        <template #footer>
          <div class="botones">
            <NButton
              ref="botonCancelar"
              ghost
              data-testid="compartir-cancelar"
              @click="confirmando = false"
              >{{ textos.acciones.cancelar }}</NButton
            >
            <NButton type="warning" data-testid="compartir-confirmar" @click="compartir">{{
              recibir ? tr.confirmarBoton : t.confirmar.boton
            }}</NButton>
          </div>
        </template>
      </NModal>
    </template>
  </div>
</template>

<style scoped>
.punto {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-left: var(--wc-esp-1);
  border-radius: 50%;
  background: #18a058;
  vertical-align: middle;
}
.modo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  cursor: pointer;
  font-weight: 500;
}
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
.mal-texto {
  color: var(--n-error-color, #d03050);
}
.parrafo {
  margin: 0 0 var(--wc-esp-2);
}
.parrafo:last-child {
  margin-bottom: 0;
}
.activa {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: 8px;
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
.enlace {
  flex: 1 1 320px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.url {
  flex: 1;
  min-width: 0;
}
.qr {
  background: #fff;
  border-radius: 6px;
}
.pregunta {
  margin: 0 0 var(--wc-esp-2);
  font-weight: 600;
}
.ruta-exacta {
  display: block;
  padding: var(--wc-esp-2) 10px;
  border-radius: 6px;
  background: rgba(var(--wc-tinte-rgb), 0.14);
  word-break: break-all;
  overflow-wrap: anywhere;
  font-size: 13px;
}
.aviso {
  margin-top: var(--wc-esp-3);
}
.real {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.botones {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
.registro {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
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

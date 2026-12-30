<script setup lang="ts">
import BotonDoctor from './comun/BotonDoctor.vue';
import BotonPedirAyuda from './comun/BotonPedirAyuda.vue';
import {
  EllipsisHorizontal,
  KeyOutline,
  OpenOutline,
  Power,
  ShareSocialOutline,
  SwapHorizontal,
  TrashOutline,
  Warning,
} from '@vicons/ionicons5';
import {
  NButton,
  NCollapse,
  NCollapseItem,
  NForm,
  NFormItem,
  NIcon,
  NInput,
  NInputNumber,
  NModal,
  NSwitch,
  useDialog,
  useNotification,
  type DropdownOption,
} from 'naive-ui';
import DialogoConexion from './DialogoConexion.vue';
import DialogoPuertosWeb from './DialogoPuertosWeb.vue';
import MenuDesplegable from './MenuDesplegable.vue';
import { computed, h, ref, type Component } from 'vue';
import { solicitudes } from '../composables/solicitudes';
import type { EstadoServicio } from '../../shared/api';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { useCronometroSegun } from '../composables/useCronometro';
import ProgresoInstalacion from './ProgresoInstalacion.vue';
import { localeIntl, textos } from '../i18n';
import { nombreServicio } from '../utilidades/nombreServicio';
import { esServicioDatos, puertoAlternativo, useServicios } from '../stores/servicios';
import LogoTecnologia from './LogoTecnologia.vue';
import EstadoPunto from './EstadoPunto.vue';
import DetallesAmpliables from './DetallesAmpliables.vue';
import { formatearTamano } from '../utilidades/bd';
import { destinoVersion } from '../utilidades/foco';
import { estadoServicio } from '../utilidades/estadosTarjeta';
import { esNumeroVersion } from '../utilidades/version';
import { useRouter } from 'vue-router';
import { esServicioConVersiones } from '../stores/versiones';

const props = defineProps<{ servicio: EstadoServicio }>();

const t = textos.servicios;
/** El supervisor marca con este mensaje al proceso sin reinicio que salió con código 0. */
const MENSAJE_TERMINADO = 'terminado';
const servicios = useServicios();
const dialog = useDialog();
const notification = useNotification();
const { ejecutar, ocupado } = useAccion();
const segundosBorrar = useCronometroSegun(() => ocupado('borrar'));
const router = useRouter();

/** Servicio de la pestaña "Versiones" de esta tarjeta (las ramas de PHP van todas a PHP). */
const servicioVersiones = computed(() => {
  const id = props.servicio.id.startsWith('php-') ? 'php' : props.servicio.id;
  return esServicioConVersiones(id) ? id : null;
});
function abrirVersiones(): void {
  if (servicioVersiones.value) {
    // Cae sobre la tarjeta de la versión que usa este servicio (si se conoce).
    void router.push(destinoVersion(servicioVersiones.value, props.servicio.version));
  }
}
/** Con varias instancias, cuántas y cuántas encendidas. */
const resumenInstancias = computed(() => {
  const l = props.servicio.instancias ?? [];
  if (l.length < 2) return null;
  return t.instancias(l.length, l.filter((i) => i.estado === 'encendido').length);
});

const externo = computed(() => props.servicio.estado === 'externo');
/** El «(externo)» del nombre sobra en la cabecera: ya lo dicen el estado y el grupo de la pantalla. */
const nombreCabecera = computed(() =>
  externo.value
    ? nombreServicio(props.servicio.nombre).replace(/ \([^()]*\)$/, '')
    : nombreServicio(props.servicio.nombre),
);
const encendido = computed(() => props.servicio.estado === 'encendido');
const iniciando = computed(() => props.servicio.estado === 'iniciando');
const trabajando = computed(() => ocupado('cambiar'));
/** Mientras corre una acción de esta tarjeta no se ofrece otra que la pise. */
const tarjetaOcupada = computed(
  () =>
    ocupado('cambiar') ||
    ocupado('puerto') ||
    ocupado('borrar') ||
    ocupado('auto') ||
    iniciando.value,
);
const esFtp = computed(() => props.servicio.id === 'ftp');
/** Servicio propio con puerto, datos y arranque automático (no los externos). */
const deDatos = computed(() => esServicioDatos(props.servicio.id) && !externo.value);
const puertoPrincipal = computed(() => props.servicio.puertos[0] ?? null);
/**
 * Nginx y Apache (P4): sus puertos HTTP y HTTPS se cambian desde la tarjeta, con comprobación del
 * puerto real. PHP solo tiene «Encender al iniciar»: su puerto FastCGI es interno y no se muestra.
 */
const esNginx = computed(() => props.servicio.id === 'nginx');
const esApache = computed(() => props.servicio.id === 'apache');
const esPhp = computed(() => props.servicio.id.startsWith('php-'));
const deWeb = computed(() => (esNginx.value || esApache.value) && !externo.value);
/** Servicios con puerto propio editable en la tarjeta (datos, Nginx o Apache). */
const conPuerto = computed(() => deDatos.value || deWeb.value);
/** Servicios con «Encender al iniciar» (todos los propios, salvo el FTP integrado y los externos). */
const conArranque = computed(() => (deDatos.value || deWeb.value || esPhp.value) && !externo.value);
const dialogoPuertosWeb = ref(false);
const puertoHttps = computed(() => servicios.puertoHttps ?? 443);
function abrirPuertos(): void {
  if (deWeb.value) dialogoPuertosWeb.value = true;
  else abrirDialogoPuerto();
}
function alCambiarPuertosWeb(): void {
  void servicios.recargarEstados().catch(() => undefined);
}
/** «8025 y 1025» (en el idioma activo), no «8025, 1025» partido en dos líneas. */
const puertosTexto = computed(() => {
  const p = props.servicio.puertos.map(String);
  if (p.length === 0) return t.sinPuertos;
  return p.length === 1
    ? p[0]!
    : new Intl.ListFormat(localeIntl.value, { type: 'conjunction' }).format(p);
});
/** El PID ya no es un dato de la tarjeta (jerga): sale al pasar el ratón por el estado. */
const tituloEstado = computed(() =>
  props.servicio.pid !== null && props.servicio.estado !== 'apagado'
    ? t.estadoConProceso(textos.estado[props.servicio.estado], props.servicio.pid)
    : undefined,
);
/** Primera línea del mensaje de error (la causa); el resto queda en el detalle plegado. */
const primeraLinea = computed(() => (props.servicio.mensaje ?? '').split(/\r?\n/)[0]?.trim() ?? '');
const hayMasDetalle = computed(
  () => (props.servicio.mensaje ?? '').trim().length > primeraLinea.value.length,
);
const alternativo = computed(() =>
  deDatos.value && !encendido.value ? puertoAlternativo(props.servicio.mensaje) : null,
);
/**
 * Un solo estado decide la acción de la tarjeta (utilidades/estadosTarjeta, P2): con el puerto
 * ocupado se propone otro puerto y no se ofrece «Encender» (fallaría); con error, «Reintentar»;
 * encendido, «Apagar» en rojo; apagado, «Encender» como acción principal.
 */
const vistaServicio = computed(() =>
  estadoServicio({
    estado: props.servicio.estado,
    conflicto: alternativo.value !== null,
    trabajando: trabajando.value,
  }),
);

function cambiar(): void {
  const id = props.servicio.id;
  void ejecutar('cambiar', () =>
    encendido.value || iniciando.value ? api().servicios.detener(id) : api().servicios.iniciar(id),
  );
}

const estiloDialogo = { width: '420px', maxWidth: 'calc(100vw - 32px)' };

// ---- Puerto ----
const dialogoPuerto = ref(false);
const puertoNuevo = ref<number | null>(null);
const puertoValido = computed(
  () => puertoNuevo.value !== null && puertoNuevo.value >= 1024 && puertoNuevo.value <= 65535,
);
const puertoIgual = computed(() => puertoNuevo.value === puertoPrincipal.value);

function abrirDialogoPuerto(): void {
  puertoNuevo.value = alternativo.value ?? puertoPrincipal.value;
  dialogoPuerto.value = true;
}

async function aplicarPuerto(puerto: number): Promise<boolean> {
  const id = props.servicio.id;
  if (!esServicioDatos(id)) return false;
  const anterior = puertoPrincipal.value;
  const r = await ejecutar('puerto', () => api().servicios.cambiarPuerto(id, puerto), {
    exito: t.puertoCambiado(nombreServicio(props.servicio.nombre), puerto),
  });
  // Proyectos cuyo .env todavía usa el puerto anterior (no se cambian solos).
  if (r?.proyectos.length) {
    notification.warning({
      title: textos.versiones.puertoProyectosTitulo,
      content: textos.versiones.puertoProyectos(anterior ?? 0, puerto, r.proyectos.join(', ')),
      duration: 15000,
      keepAliveOnHover: true,
    });
  }
  return r !== undefined;
}

async function guardarPuerto(): Promise<void> {
  if (!puertoValido.value || puertoIgual.value || puertoNuevo.value === null) return;
  if (await aplicarPuerto(puertoNuevo.value)) dialogoPuerto.value = false;
}

function usarAlternativo(): void {
  if (alternativo.value !== null) void aplicarPuerto(alternativo.value);
}

// ---- Borrar datos ----
const dialogoBorrar = ref(false);
const confirmacion = ref('');
const confirmado = computed(() => confirmacion.value === props.servicio.id);

async function borrarDatos(): Promise<void> {
  const id = props.servicio.id;
  if (!confirmado.value || !esServicioDatos(id)) return;
  const ok = await ejecutar(
    'borrar',
    async () => {
      await api().servicios.borrarDatos(id, confirmacion.value);
      return true;
    },
    { exito: t.borrarDatos.hecho(nombreServicio(props.servicio.nombre)) },
  );
  if (ok) dialogoBorrar.value = false;
}

// ---- Datos de conexión y panel web (Meilisearch) ----
const dialogoConexion = ref(false);
/** Panel web local de Meilisearch: siempre 127.0.0.1 y el puerto propio del servicio. */
const urlPanel = computed(() => {
  const puerto = props.servicio.puertos[0];
  return puerto ? `http://127.0.0.1:${puerto}/` : null;
});

// ---- Menú ⋯ ----
const iconoMenu = (c: Component) => () => h(NIcon, null, { default: () => h(c) });
const opciones = computed<DropdownOption[]>(() => [
  ...(props.servicio.id === 'meilisearch'
    ? [
        { key: 'conexion', label: t.datosConexion, icon: iconoMenu(KeyOutline) },
        {
          key: 'panel',
          label: t.abrirPanel,
          icon: iconoMenu(OpenOutline),
          // El panel solo responde con el servicio encendido; pide la master key.
          disabled: !encendido.value || urlPanel.value === null,
        },
      ]
    : []),
  {
    key: 'puerto',
    label: t.cambiarPuerto,
    icon: iconoMenu(SwapHorizontal),
    disabled: tarjetaOcupada.value,
  },
  { type: 'divider', key: 'd1' },
  {
    key: 'borrar',
    label: t.borrarDatos.opcion,
    icon: iconoMenu(TrashOutline),
    disabled: tarjetaOcupada.value,
    props: { style: 'color: var(--texto-error)' },
  },
]);

const textoBorrar = computed(() =>
  t.borrarDatos.texto(
    t.borrarDatos.que[props.servicio.id] ??
      t.borrarDatos.generico(nombreServicio(props.servicio.nombre)),
  ),
);

function elegir(clave: string): void {
  if (tarjetaOcupada.value) return;
  if (clave === 'conexion') dialogoConexion.value = true;
  if (clave === 'panel' && urlPanel.value) {
    // M3: el panel guarda en el navegador la clave que se le pegue; se avisa antes de abrirlo.
    const url = urlPanel.value;
    dialog.warning({
      title: t.abrirPanel,
      content: t.avisoPanel,
      positiveText: t.abrirPanel,
      negativeText: textos.acciones.cancelar,
      onPositiveClick: () => {
        void ejecutar('panel', () => api().sistema.abrirUrl(url));
      },
    });
  }
  if (clave === 'puerto') abrirDialogoPuerto();
  if (clave === 'borrar') {
    confirmacion.value = '';
    copiasABorrar.value = null;
    dialogoBorrar.value = true;
    const id = props.servicio.id;
    if (esServicioDatos(id)) {
      void api()
        .servicios.respaldosDatos(id)
        .then(
          (l) => (copiasABorrar.value = { n: l.length, bytes: l.reduce((a, r) => a + r.bytes, 0) }),
        )
        .catch(() => undefined);
    }
  }
}

/** Copias de las actualizaciones que también se borrarían con data/<servicio>. */
const copiasABorrar = ref<{ n: number; bytes: number } | null>(null);

// ---- Arranque automático ----
const autoIniciar = computed(() => servicios.autoIniciar?.[props.servicio.id] ?? false);

function cambiarAutoIniciar(valor: boolean): void {
  const id = props.servicio.id;
  if (!conArranque.value) return;
  void ejecutar('auto', () => servicios.cambiarAutoIniciar(id, valor), {
    exito: valor
      ? t.autoIniciarActivado(nombreServicio(props.servicio.nombre))
      : t.autoIniciarDesactivado(nombreServicio(props.servicio.nombre)),
  });
}

// ---- FTP ----
/** El FTP no se comparte por túnel; para internet, «Compartir carpeta o archivo» (HTTP). */
function irACompartir(): void {
  solicitudes.herramienta = 'compartir';
  void router.push({ name: 'herramientas' });
}

function cambiarRedLocal(valor: boolean): void {
  const aplicar = (): Promise<unknown> =>
    ejecutar('redLocal', () => servicios.cambiarRedLocal(valor), {
      exito: valor ? t.ftp.redLocalActivada : t.ftp.redLocalDesactivada,
    });
  if (!valor) {
    void aplicar();
    return;
  }
  dialog.warning({
    title: t.ftp.avisoTitulo,
    content: t.ftp.avisoTexto,
    positiveText: t.ftp.avisoConfirmar,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => {
      void aplicar();
    },
  });
}
</script>

<template>
  <article
    class="tarjeta wc-tarjeta-tema wc-tarjeta-tema--fija"
    :class="`estado-${servicio.estado}`"
    :data-foco="`servicio:${servicio.id}`"
  >
    <header class="cabeza">
      <span class="wc-icono-tarjeta"><LogoTecnologia :id="servicio.id" :tamano="20" /></span>
      <div class="titulo">
        <h3 :title="nombreServicio(servicio.nombre)">{{ nombreCabecera }}</h3>
        <div class="fila-estado">
          <span class="version" :class="{ numero: esNumeroVersion(servicio.version) }">{{
            servicio.version ??
            (servicio.id === 'ftp' ? textos.qa022.servicios.integrado : t.sinVersion)
          }}</span>
          <EstadoPunto class="estado" :estado="servicio.estado" :title="tituloEstado" />
        </div>
      </div>
    </header>

    <!-- Fila fija de acciones: siempre justo debajo de la cabecera y en el mismo sitio. -->
    <div v-if="servicioVersiones || deDatos" class="acciones" data-testid="acciones-tarjeta">
      <NButton
        v-if="servicioVersiones"
        text
        size="small"
        type="primary"
        :aria-label="t.versionesDe(nombreServicio(servicio.nombre))"
        @click="abrirVersiones"
      >
        {{ textos.versiones.pestana }}
      </NButton>
      <MenuDesplegable
        v-if="deDatos"
        trigger="click"
        :options="opciones"
        alinear-fin
        @select="elegir"
      >
        <NButton
          class="wc-boton-herramienta"
          size="small"
          quaternary
          circle
          :aria-label="`${textos.acciones.masAcciones}: ${nombreServicio(servicio.nombre)}`"
          :title="textos.acciones.masAcciones"
          :disabled="tarjetaOcupada"
        >
          <template #icon
            ><NIcon><EllipsisHorizontal /></NIcon
          ></template>
        </NButton>
      </MenuDesplegable>
    </div>

    <p v-if="resumenInstancias" class="instancias">{{ resumenInstancias }}</p>
    <dl class="datos">
      <div>
        <dt>
          {{ esNginx ? t.puertosWeb.http : servicio.puertos.length > 1 ? t.puertos : t.puerto }}
        </dt>
        <dd class="puerto">
          <span class="puertos-lista" data-testid="puertos-servicio">{{
            esNginx ? (puertoPrincipal ?? 80) : puertosTexto
          }}</span>
          <NButton
            v-if="conPuerto"
            text
            size="small"
            type="primary"
            class="enlace"
            :aria-label="
              deWeb
                ? `${t.puertosWeb.cambiar}: ${nombreServicio(servicio.nombre)}`
                : t.cambiarPuertoDe(nombreServicio(servicio.nombre))
            "
            :disabled="tarjetaOcupada"
            data-testid="cambiar-puerto"
            @click="abrirPuertos"
          >
            {{ esNginx ? t.puertosWeb.cambiar : t.cambiarPuerto }}
          </NButton>
          <small v-if="esPhp" class="nota-puerto" data-testid="puertos-php-nota">{{
            textos.r19.versiones.puertosPhp
          }}</small>
        </dd>
      </div>
      <!-- Nginx: el HTTPS en su propia fila, con el mismo alto y alineación que el HTTP. -->
      <div v-if="esNginx">
        <dt>{{ t.puertosWeb.https }}</dt>
        <dd class="puerto">
          <span class="puertos-lista" data-testid="puerto-https-servicio">{{ puertoHttps }}</span>
        </dd>
      </div>
    </dl>

    <div v-if="alternativo !== null" class="conflicto" role="alert">
      <NIcon :size="16" class="conflicto-icono"><Warning /></NIcon>
      <div class="conflicto-cuerpo">
        <strong>{{ t.conflicto }}</strong>
        <span>{{ servicio.mensaje }}</span>
        <NButton
          size="small"
          :type="vistaServicio.principal === 'usarPuerto' ? 'primary' : 'warning'"
          ghost
          :loading="ocupado('puerto')"
          :disabled="!ocupado('puerto') && tarjetaOcupada"
          class="conflicto-boton"
          @click="usarAlternativo"
        >
          {{ t.usarPuerto(alternativo) }}
        </NButton>
        <div class="error-salidas">
          <BotonDoctor />
          <BotonPedirAyuda
            :error="servicio.mensaje ?? t.conflicto"
            :herramienta="nombreServicio(servicio.nombre)"
            size="small"
          />
        </div>
      </div>
    </div>
    <!-- El error se lee sin desplegar nada: su primera línea siempre, y el detalle completo plegado. -->
    <div v-else-if="servicio.estado === 'error' && servicio.mensaje" class="detalle-error">
      <p class="error-linea" role="alert">{{ primeraLinea }}</p>
      <NCollapse v-if="hayMasDetalle">
        <NCollapseItem :title="t.verDetalle" name="error">
          <pre>{{ servicio.mensaje }}</pre>
        </NCollapseItem>
      </NCollapse>
      <div class="error-salidas">
        <BotonDoctor />
        <BotonPedirAyuda
          :error="servicio.mensaje"
          :herramienta="nombreServicio(servicio.nombre)"
          size="small"
        />
      </div>
    </div>
    <p v-else-if="servicio.mensaje" class="mensaje">
      {{ servicio.mensaje === MENSAJE_TERMINADO ? t.terminado : servicio.mensaje }}
    </p>

    <label v-if="conArranque" class="opcion" data-testid="auto-iniciar-servicio">
      <NSwitch
        size="small"
        :value="autoIniciar"
        :loading="ocupado('auto')"
        :disabled="servicios.autoIniciar === null"
        :aria-label="`${t.autoIniciar}: ${nombreServicio(servicio.nombre)}`"
        @update:value="cambiarAutoIniciar"
      />
      <span>{{ t.autoIniciar }}</span>
    </label>

    <!--
      FTP: red local y compartir van recogidos (la tarjeta ya no estira toda su fila). El resumen dice
      el estado REAL de la red local sin desplegar nada; el interruptor del servidor sigue en el pie.
    -->
    <DetallesAmpliables
      v-if="esFtp"
      testid="ftp-avanzadas"
      :titulo="textos.lan.etiqueta"
      :resumen="servicios.redLocalFtp ? textos.p2.ftp.redLocalSi : textos.p2.ftp.redLocalNo"
    >
      <div class="opcion-bloque">
        <label class="opcion">
          <NSwitch
            size="small"
            :value="servicios.redLocalFtp ?? false"
            :loading="ocupado('redLocal')"
            :disabled="servicios.redLocalFtp === null"
            :aria-label="t.ftp.redLocal"
            @update:value="cambiarRedLocal"
          />
          <span>{{ t.ftp.redLocal }}</span>
        </label>
        <small class="ayuda" data-testid="ftp-ayuda"
          >{{ textos.p2.ftp.porProyecto }} {{ t.ftp.compartir.ayuda }}</small
        >
        <NButton
          text
          type="primary"
          size="small"
          class="ftp-compartir"
          data-testid="ftp-compartir"
          @click="irACompartir"
        >
          <template #icon
            ><NIcon><ShareSocialOutline /></NIcon
          ></template>
          {{ t.ftp.compartir.enlace }}
        </NButton>
      </div>
    </DetallesAmpliables>

    <footer class="pie">
      <span v-if="externo" class="externo">{{ t.externo }}</span>
      <label v-else-if="esFtp" class="opcion">
        <span>{{ t.ftp.interruptor }}</span>
        <NSwitch
          :value="encendido || iniciando"
          :loading="trabajando || iniciando"
          :aria-label="t.ftp.interruptor"
          @update:value="cambiar"
        />
      </label>
      <NButton
        v-else-if="vistaServicio.principal !== 'usarPuerto'"
        size="small"
        :type="vistaServicio.principal === 'detener' ? 'error' : 'primary'"
        ghost
        :disabled="iniciando"
        :loading="trabajando || iniciando"
        data-accion-servicio
        :data-estado="vistaServicio.estado"
        @click="cambiar"
      >
        <template #icon
          ><NIcon><Power /></NIcon
        ></template>
        {{
          vistaServicio.principal === 'detener'
            ? textos.acciones.apagar
            : vistaServicio.principal === 'reintentar'
              ? textos.acciones.reintentar
              : textos.acciones.encender
        }}
      </NButton>
    </footer>

    <DialogoPuertosWeb
      v-if="deWeb"
      v-model:show="dialogoPuertosWeb"
      :servicio="esApache ? 'apache' : 'nginx'"
      :nombre="nombreServicio(servicio.nombre)"
      :http="puertoPrincipal ?? (esApache ? 8581 : 80)"
      :https="esNginx ? puertoHttps : null"
      @guardado="alCambiarPuertosWeb"
    />

    <NModal
      v-model:show="dialogoPuerto"
      preset="card"
      :title="t.dialogoPuerto.titulo(nombreServicio(servicio.nombre))"
      size="small"
      :bordered="false"
      :style="estiloDialogo"
      :mask-closable="!ocupado('puerto')"
    >
      <NForm :show-feedback="true" @submit.prevent="guardarPuerto">
        <NFormItem
          :label="t.dialogoPuerto.etiqueta"
          :validation-status="puertoValido ? undefined : 'error'"
          :feedback="
            !puertoValido ? t.dialogoPuerto.rango : puertoIgual ? t.dialogoPuerto.igual : ''
          "
        >
          <NInputNumber
            v-model:value="puertoNuevo"
            :min="1024"
            :max="65535"
            :show-button="false"
            class="campo-puerto"
            autofocus
          />
        </NFormItem>
      </NForm>
      <p class="ayuda">{{ t.dialogoPuerto.ayuda }}</p>
      <template #action>
        <div class="acciones-dialogo">
          <NButton ghost size="small" @click="dialogoPuerto = false">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton
            size="small"
            type="primary"
            :disabled="!puertoValido || puertoIgual"
            :loading="ocupado('puerto')"
            @click="guardarPuerto"
          >
            {{ t.dialogoPuerto.guardar }}
          </NButton>
        </div>
      </template>
    </NModal>

    <NModal
      v-model:show="dialogoBorrar"
      preset="card"
      :title="t.borrarDatos.titulo(nombreServicio(servicio.nombre))"
      size="small"
      :bordered="false"
      :style="estiloDialogo"
      :mask-closable="!ocupado('borrar')"
    >
      <p class="advertencia">
        <NIcon :size="18"><Warning /></NIcon>
        <span>{{ textoBorrar }}</span>
      </p>
      <p v-if="copiasABorrar && copiasABorrar.n > 0" class="advertencia">
        <NIcon :size="18"><Warning /></NIcon>
        <span>{{
          t.borrarDatos.copias(copiasABorrar.n, formatearTamano(copiasABorrar.bytes))
        }}</span>
      </p>
      <NForm :show-feedback="false" @submit.prevent="borrarDatos">
        <NFormItem :label="t.borrarDatos.pedir(servicio.id)">
          <NInput
            v-model:value="confirmacion"
            :placeholder="servicio.id"
            :input-props="{ spellcheck: false, autocomplete: 'off' }"
            class="campo-confirmar"
          />
        </NFormItem>
      </NForm>
      <!-- Borrar datos no informa de avance real: barra indeterminada en rojo con la fase. -->
      <ProgresoInstalacion
        v-if="ocupado('borrar')"
        tipo="desinstalar"
        fase="quitando"
        :segundos="segundosBorrar"
        testid="borrar-datos-progreso"
      />
      <template #action>
        <div class="acciones-dialogo">
          <NButton ghost size="small" @click="dialogoBorrar = false">{{
            textos.acciones.cancelar
          }}</NButton>
          <NButton
            size="small"
            type="error"
            :disabled="!confirmado"
            :loading="ocupado('borrar')"
            @click="borrarDatos"
          >
            <template #icon
              ><NIcon><TrashOutline /></NIcon
            ></template>
            {{ t.borrarDatos.boton }}
          </NButton>
        </div>
      </template>
    </NModal>
    <DialogoConexion
      v-if="servicio.id === 'meilisearch'"
      v-model:show="dialogoConexion"
      servicio="meilisearch"
    />
  </article>
</template>

<style scoped>
.error-salidas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-2);
}
.instancias {
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.tarjeta.estado-encendido {
  border-color: rgba(22, 163, 74, 0.4);
}
.tarjeta.estado-error {
  border-color: rgba(220, 38, 38, 0.5);
}
.cabeza {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: var(--wc-esp-3);
}
.estado {
  flex: none;
  order: -1;
}
/* Fila 2: Versiones, «⋯» y lo que corresponda, siempre en el mismo sitio y sin saltos de línea. */
.acciones {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-top: calc(var(--wc-esp-2) * -1);
}
.titulo {
  flex: 1 1 0;
  min-width: 0;
}
/* El nombre ocupa todo el ancho: nunca choca con el estado, que va en la fila de debajo. */
.titulo h3 {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  overflow-wrap: break-word;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
/* Estado siempre en el mismo sitio: bajo el nombre y a la izquierda, con la versión a continuación
   (antes quedaba suelto a la derecha cuando no había versión). */
.fila-estado {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--wc-esp-2);
  min-width: 0;
  /* La misma altura con versión o sin ella: las tarjetas vecinas quedan a nivel. */
  min-height: var(--wc-esp-6);
}
.version {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.version {
  font-size: var(--wc-texto-xs);
  opacity: 0.7;
}
.version.numero {
  font-family: var(--fuente-mono);
}
.datos {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--wc-esp-2);
  margin: 0;
}
.datos > div {
  min-width: 0;
}
.datos dt {
  font-size: var(--wc-texto-xs);
  color: var(--wc-etiqueta-seccion);
}
.datos dd {
  display: flex;
  align-items: center;
  /* Misma altura en puerto y PID: el valor se alinea aunque el otro lleve un enlace. */
  min-height: 32px;
  margin: 0;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
}
.puerto {
  gap: var(--wc-esp-2);
}
.enlace {
  font-family: var(--fuente);
  font-size: var(--wc-texto-xs);
}
.conflicto {
  display: flex;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2);
  border-radius: var(--wc-radio-md);
  background: rgba(217, 119, 6, 0.1);
  border: 1px solid rgba(217, 119, 6, 0.3);
  font-size: var(--wc-texto-xs);
}
.conflicto-icono {
  color: var(--texto-aviso);
  flex: none;
  margin-top: 1px;
}
.conflicto-cuerpo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  overflow-wrap: anywhere;
}
.conflicto-boton {
  align-self: flex-start;
  margin-top: var(--wc-esp-1);
}
.detalle-error pre {
  margin: 0;
  padding: var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  background: rgba(220, 38, 38, 0.08);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  word-break: break-word;
}
.error-linea {
  margin: 0 0 var(--wc-esp-1);
  overflow-wrap: anywhere;
  font-size: var(--wc-texto-sm);
  color: var(--texto-error);
}
.nota-puerto {
  font-size: var(--wc-texto-xs);
  opacity: 0.7;
}
.puertos-lista {
  white-space: nowrap;
}
.mensaje {
  margin: 0;
  overflow-wrap: anywhere;
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.opcion {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
  cursor: pointer;
}
.opcion-bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
/*
 * «Compartir carpeta o archivo…» ocupa el ancho de la tarjeta, como el resto de bloques, y su texto
 * salta de línea en vez de cortarse con «…» (alemán, ruso).
 */
.ftp-compartir {
  align-self: flex-start;
  max-width: 100%;
}
.ftp-compartir :deep(.n-button__content) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ayuda {
  margin: 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
.pie {
  margin-top: auto;
  display: flex;
  justify-content: flex-end;
  min-height: 28px;
  align-items: center;
}
.externo {
  font-size: var(--wc-texto-xs);
  opacity: 0.76;
}
.campo-puerto {
  width: 160px;
}
.campo-puerto :deep(input),
.campo-confirmar :deep(input) {
  font-family: var(--fuente-mono);
}
.advertencia {
  display: flex;
  gap: var(--wc-esp-2);
  margin: 0 0 var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
}
.advertencia .n-icon {
  color: var(--texto-error);
  flex: none;
}
.acciones-dialogo {
  display: flex;
  justify-content: flex-end;
  gap: var(--wc-esp-2);
}
</style>

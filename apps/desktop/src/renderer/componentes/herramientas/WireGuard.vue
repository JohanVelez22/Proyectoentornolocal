<script setup lang="ts">
/**
 * WireGuard asistido: crear o importar un túnel VPN y activarlo como servicio de Windows. La clave
 * privada se genera en el proceso principal y NUNCA llega a esta interfaz (solo se muestra la pública
 * y la privada enmascarada). Al importar un `.conf`, las órdenes del sistema (PostUp/PreUp/PostDown/
 * PreDown) se muestran pero no se aplican. Activar pide permiso de administrador; antes se confirma
 * aquí nombrando el túnel y el Endpoint. El programa WireGuard se puede instalar de forma asistida y
 * verificada (versión oficial fijada, con huella SHA-256 y firma comprobadas, y un permiso de
 * administrador), con el enlace al sitio oficial como alternativa.
 */
import {
  CopyOutline,
  DownloadOutline,
  HelpCircleOutline,
  LockClosedOutline,
  ShieldCheckmarkOutline,
  TrashOutline,
} from '@vicons/ionicons5';
import { NButton, NIcon, NInput, NInputNumber, NModal, NSpace, NTag, useMessage } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import type { DetalleTunel, ResumenTunel, RevisionImportado } from '@pel/core';

const t = textos.r28.wireguard;
const acc = textos.acciones;
const message = useMessage();
const { ejecutar, ocupado } = useAccion();

type EstadoTunel = 'activo' | 'inactivo' | 'ausente';

const tuneles = ref<ResumenTunel[]>([]);
const estados = ref<Record<string, EstadoTunel>>({});
const programaInstalado = ref<boolean | null>(null);
const guiaAbierta = ref(false);
const modo = ref<'lista' | 'crear' | 'importar'>('lista');

// Crear
const nombre = ref('');
const direcciones = ref('');
const dns = ref('');
const listenPort = ref<number | null>(null);
const peerPublica = ref('');
const peerEndpoint = ref('');
const peerAllowedIps = ref('0.0.0.0/0, ::/0');
const peerPsk = ref('');
const creado = ref<DetalleTunel | null>(null);

// Importar
const textoImportado = ref('');
const nombreImportar = ref('');
const revision = ref<RevisionImportado | null>(null);

// Detalle / confirmaciones
const detalle = ref<DetalleTunel | null>(null);

const nombreValido = computed(() => /^[A-Za-z0-9_=+.-]{1,32}$/.test(nombre.value.trim()));
const puedeCrear = computed(
  () =>
    nombreValido.value &&
    direcciones.value.trim().length > 0 &&
    peerPublica.value.trim().length > 0 &&
    peerAllowedIps.value.trim().length > 0,
);
const nombreImportarValido = computed(() =>
  /^[A-Za-z0-9_=+.-]{1,32}$/.test(nombreImportar.value.trim()),
);

function listaDe(texto: string): string[] {
  return texto
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

async function cargar(): Promise<void> {
  const lista = await api().wireguard.listar();
  tuneles.value = lista;
  const pares = await Promise.all(
    lista.map(async (x) => [x.nombre, await api().wireguard.estado(x.nombre)] as const),
  );
  estados.value = Object.fromEntries(pares);
  programaInstalado.value = await api().wireguard.programaInstalado();
}
onMounted(() => void ejecutar('wg-cargar', cargar));

async function instalar(): Promise<void> {
  // La descarga oficial fijada, las dos barreras (huella + firma) y el permiso de administrador los
  // hace el núcleo; el proceso principal pide una confirmación nativa antes del UAC. Aquí solo se
  // llama y se refresca el estado.
  await ejecutar('wg-instalar', async () => {
    const r = await api().wireguard.instalar();
    if (!r.ok) {
      if (r.motivo === 'cancelado') return; // el usuario dijo que no en el diálogo nativo
      throw new Error(r.detalle ?? t.errorInstalar);
    }
    message.success(t.instaladoOk);
    await cargar();
  });
}

async function crear(): Promise<void> {
  await ejecutar('wg-crear', async () => {
    const d = await api().wireguard.crear({
      nombre: nombre.value.trim(),
      address: listaDe(direcciones.value),
      dns: listaDe(dns.value),
      ...(listenPort.value ? { listenPort: listenPort.value } : {}),
      peer: {
        publicKey: peerPublica.value.trim(),
        allowedIPs: listaDe(peerAllowedIps.value),
        ...(peerEndpoint.value.trim() ? { endpoint: peerEndpoint.value.trim() } : {}),
        ...(peerPsk.value.trim() ? { presharedKey: peerPsk.value.trim() } : {}),
      },
    });
    creado.value = d;
    await cargar();
  });
}

async function revisar(): Promise<void> {
  await ejecutar('wg-revisar', async () => {
    revision.value = await api().wireguard.revisarImportado(textoImportado.value);
  });
}

async function importar(): Promise<void> {
  await ejecutar('wg-importar', async () => {
    await api().wireguard.importar(nombreImportar.value.trim(), textoImportado.value);
    message.success(t.importado);
    volverALista();
    await cargar();
  });
}

async function verDetalle(nombreTunel: string): Promise<void> {
  await ejecutar('wg-detalle', async () => {
    detalle.value = await api().wireguard.detalle(nombreTunel);
  });
}

async function activar(tunel: ResumenTunel): Promise<void> {
  // La confirmación que nombra el túnel y el destino, y el permiso de administrador, los pide el
  // proceso principal con un diálogo nativo (lee el destino del .conf en disco). Aquí solo se llama.
  await ejecutar('wg-activar', async () => {
    const r = await api().wireguard.activar(tunel.nombre);
    if (!r.ok) {
      if (r.motivo === 'cancelado') return; // el usuario dijo que no en el diálogo nativo
      throw new Error(r.detalle ?? t.errorActivar);
    }
    message.success(t.activado);
    await cargar();
  });
}

async function desactivar(nombreTunel: string): Promise<void> {
  await ejecutar('wg-desactivar', async () => {
    const r = await api().wireguard.desactivar(nombreTunel);
    if (!r.ok) throw new Error(r.detalle ?? t.errorDesactivar);
    message.success(t.desactivado);
    await cargar();
  });
}

async function borrar(tunel: ResumenTunel): Promise<void> {
  // El aviso (irreversible; avisa si está activo) y el envío a la papelera los hace el proceso
  // principal con un diálogo nativo. Si el usuario lo cancela, no pasa nada.
  await ejecutar('wg-borrar', async () => {
    await api().wireguard.borrar(tunel.nombre);
    await cargar();
  });
}

async function copiar(texto: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(texto);
    message.success(acc.copiado);
  } catch {
    message.error(t.noCopiado);
  }
}

function volverALista(): void {
  modo.value = 'lista';
  creado.value = null;
  revision.value = null;
  textoImportado.value = '';
  nombreImportar.value = '';
  nombre.value = '';
  direcciones.value = '';
  dns.value = '';
  listenPort.value = null;
  peerPublica.value = '';
  peerEndpoint.value = '';
  peerAllowedIps.value = '0.0.0.0/0, ::/0';
  peerPsk.value = '';
}

function etiquetaEstado(e: EstadoTunel): {
  texto: string;
  tipo: 'success' | 'default' | 'warning';
} {
  if (e === 'activo') return { texto: t.estadoActivo, tipo: 'success' };
  if (e === 'inactivo') return { texto: t.estadoInactivo, tipo: 'default' };
  return { texto: t.estadoAusente, tipo: 'warning' };
}

function abrirDescarga(): void {
  void api().sistema.abrirUrl('https://www.wireguard.com/install/');
}
</script>

<template>
  <section class="wireguard wc-tarjeta-tema wc-tarjeta-tema--fija" data-testid="wireguard">
    <header class="cabecera">
      <div class="titulo">
        <NIcon :component="ShieldCheckmarkOutline" :size="20" />
        <h3>{{ t.titulo }}</h3>
      </div>
      <NButton size="small" type="info" ghost data-testid="wg-guia" @click="guiaAbierta = true">
        <template #icon><NIcon :component="HelpCircleOutline" /></template>
        {{ t.guiaTitulo }}
      </NButton>
    </header>

    <p class="intro">{{ t.intro }}</p>
    <p class="nota privacidad">
      <NIcon :component="LockClosedOutline" :size="14" />
      {{ t.privadaNunca }}
    </p>

    <!-- Instalación asistida y verificada del programa WireGuard (versión fijada + huella + firma). -->
    <div v-if="programaInstalado === false" class="aviso-instalar" data-testid="wg-no-instalado">
      <span>{{ t.necesitaInstalar }}</span>
      <p class="nota-instalar">{{ t.instalarNota }}</p>
      <NSpace :size="8" align="center">
        <NButton
          type="primary"
          size="small"
          :loading="ocupado('wg-instalar')"
          data-testid="wg-instalar"
          @click="instalar"
        >
          <template #icon><NIcon :component="ShieldCheckmarkOutline" /></template>
          {{ t.instalarVerificado }}
        </NButton>
        <NButton
          size="small"
          type="success"
          ghost
          data-testid="wg-descargar"
          @click="abrirDescarga"
        >
          <template #icon><NIcon :component="DownloadOutline" /></template>
          {{ t.enlaceDescarga }}
        </NButton>
      </NSpace>
    </div>
    <p v-else-if="programaInstalado === true" class="nota instalado" data-testid="wg-instalado">
      <NIcon :component="ShieldCheckmarkOutline" :size="14" />
      {{ t.yaInstalado }}
    </p>

    <!-- Lista -->
    <div v-if="modo === 'lista'" class="lista-bloque">
      <div class="acciones-arriba">
        <NButton type="primary" data-testid="wg-nuevo" @click="modo = 'crear'">{{
          t.crearTitulo
        }}</NButton>
        <NButton type="success" ghost data-testid="wg-importar-ir" @click="modo = 'importar'">{{
          t.importarTitulo
        }}</NButton>
      </div>

      <h4>{{ t.tusTuneles }}</h4>
      <p v-if="tuneles.length === 0" class="nota" data-testid="wg-sin">{{ t.sinTuneles }}</p>
      <ul v-else class="lista" data-testid="wg-lista">
        <li v-for="x in tuneles" :key="x.nombre" class="tunel" data-testid="wg-item">
          <div class="tunel-info">
            <div class="tunel-nombre">
              <strong>{{ x.nombre }}</strong>
              <NTag :type="etiquetaEstado(estados[x.nombre] ?? 'ausente').tipo" size="small" round>
                {{ etiquetaEstado(estados[x.nombre] ?? 'ausente').texto }}
              </NTag>
            </div>
            <div class="tunel-datos">
              <span v-if="x.direcciones.length">{{ x.direcciones.join(', ') }}</span>
              <span v-if="x.endpoint" class="endpoint">→ {{ x.endpoint }}</span>
            </div>
          </div>
          <NSpace :size="6" class="tunel-acciones">
            <NButton
              v-if="estados[x.nombre] === 'activo'"
              size="small"
              type="error"
              ghost
              data-testid="wg-desactivar"
              @click="desactivar(x.nombre)"
              >{{ t.desactivar }}</NButton
            >
            <NButton
              v-else
              size="small"
              type="primary"
              ghost
              data-testid="wg-activar"
              @click="activar(x)"
              >{{ t.activar }}</NButton
            >
            <NButton
              size="small"
              type="info"
              ghost
              data-testid="wg-detalle"
              @click="verDetalle(x.nombre)"
              >{{ t.verDetalle }}</NButton
            >
            <NButton
              size="small"
              quaternary
              type="error"
              data-testid="wg-borrar"
              @click="borrar(x)"
            >
              <template #icon><NIcon :component="TrashOutline" /></template>
            </NButton>
          </NSpace>
        </li>
      </ul>
    </div>

    <!-- Crear -->
    <div v-else-if="modo === 'crear'" class="form" data-testid="wg-form-crear">
      <div v-if="!creado">
        <label>
          <span>{{ t.nombre }}</span>
          <NInput
            v-model:value="nombre"
            :placeholder="t.nombreEjemplo"
            data-testid="wg-nombre"
            maxlength="32"
          />
          <small>{{ t.nombreAyuda }}</small>
        </label>
        <label>
          <span>{{ t.direcciones }}</span>
          <NInput v-model:value="direcciones" placeholder="10.0.0.2/32" data-testid="wg-address" />
          <small>{{ t.direccionesAyuda }}</small>
        </label>
        <label>
          <span>{{ t.dns }}</span>
          <NInput v-model:value="dns" placeholder="1.1.1.1" data-testid="wg-dns" />
          <small>{{ t.dnsAyuda }}</small>
        </label>
        <label>
          <span>{{ t.listenPort }}</span>
          <NInputNumber
            v-model:value="listenPort"
            :min="1"
            :max="65535"
            :show-button="false"
            data-testid="wg-listenport"
          />
        </label>
        <h4>{{ t.peerTitulo }}</h4>
        <label>
          <span>{{ t.clavePublicaPeer }}</span>
          <NInput v-model:value="peerPublica" data-testid="wg-peer-publica" />
        </label>
        <label>
          <span>{{ t.endpoint }}</span>
          <NInput
            v-model:value="peerEndpoint"
            placeholder="vpn.ejemplo.com:51820"
            data-testid="wg-peer-endpoint"
          />
          <small>{{ t.endpointAyuda }}</small>
        </label>
        <label>
          <span>{{ t.allowedIPs }}</span>
          <NInput v-model:value="peerAllowedIps" data-testid="wg-peer-allowed" />
          <small>{{ t.allowedIpsAyuda }}</small>
        </label>
        <label>
          <span>{{ t.presharedKey }}</span>
          <NInput
            v-model:value="peerPsk"
            type="password"
            show-password-on="click"
            data-testid="wg-peer-psk"
          />
        </label>
        <NSpace justify="end">
          <NButton ghost @click="volverALista">{{ acc.cancelar }}</NButton>
          <NButton
            type="primary"
            :loading="ocupado('wg-crear')"
            :disabled="!puedeCrear || ocupado('wg-crear')"
            data-testid="wg-crear-ok"
            @click="crear"
            >{{ t.crear }}</NButton
          >
        </NSpace>
      </div>

      <!-- Resultado de crear: la pública se entrega al servidor; la privada quedó protegida -->
      <div v-else class="creado" data-testid="wg-creado">
        <p class="exito">{{ t.creado }}</p>
        <div class="clave-publica">
          <code data-testid="wg-publica">{{ creado.publica }}</code>
          <NButton
            size="small"
            type="info"
            ghost
            data-testid="wg-copiar-publica"
            @click="copiar(creado.publica ?? '')"
          >
            <template #icon><NIcon :component="CopyOutline" /></template>
            {{ t.copiarPublica }}
          </NButton>
        </div>
        <p class="nota">{{ t.privadaGuardada }}</p>
        <NSpace justify="end">
          <NButton type="primary" @click="volverALista">{{ t.listo }}</NButton>
        </NSpace>
      </div>
    </div>

    <!-- Importar -->
    <div v-else class="form" data-testid="wg-form-importar">
      <label>
        <span>{{ t.pegar }}</span>
        <NInput
          v-model:value="textoImportado"
          type="textarea"
          :autosize="{ minRows: 6, maxRows: 14 }"
          placeholder="[Interface]&#10;PrivateKey = …&#10;Address = 10.0.0.2/32&#10;[Peer]&#10;PublicKey = …&#10;Endpoint = …&#10;AllowedIPs = 0.0.0.0/0"
          data-testid="wg-conf-texto"
        />
      </label>
      <NSpace>
        <NButton
          type="info"
          ghost
          :loading="ocupado('wg-revisar')"
          :disabled="!textoImportado.trim() || ocupado('wg-revisar')"
          data-testid="wg-revisar"
          @click="revisar"
          >{{ t.revisar }}</NButton
        >
        <NButton ghost @click="volverALista">{{ acc.cancelar }}</NButton>
      </NSpace>

      <div v-if="revision" class="revision" data-testid="wg-revision">
        <p v-if="!revision.ok" class="error" data-testid="wg-revision-error">
          {{ revision.errores[0] }}
        </p>
        <template v-else>
          <p class="exito">{{ t.revisionTitulo }}</p>
          <ul class="resumen">
            <li>{{ t.direcciones }}: {{ revision.resumen?.direcciones.join(', ') || '—' }}</li>
            <li v-if="revision.resumen?.dns.length">
              {{ t.dns }}: {{ revision.resumen.dns.join(', ') }}
            </li>
            <li v-for="(p, i) in revision.resumen?.pares ?? []" :key="i">
              {{ t.peerTitulo }}: {{ p.endpoint || '—' }} · {{ p.allowedIPs.join(', ') }}
            </li>
          </ul>
          <div v-if="revision.comandos.length" class="comandos" data-testid="wg-comandos">
            <p class="aviso-comandos">{{ t.comandosAviso }}</p>
            <ul>
              <li v-for="(c, i) in revision.comandos" :key="i">
                <code>{{ c.clave }} = {{ c.valor }}</code>
              </li>
            </ul>
          </div>
          <label>
            <span>{{ t.nombre }}</span>
            <NInput
              v-model:value="nombreImportar"
              :placeholder="t.nombreEjemplo"
              data-testid="wg-importar-nombre"
              maxlength="32"
            />
          </label>
          <NSpace justify="end">
            <NButton
              type="primary"
              :loading="ocupado('wg-importar')"
              :disabled="!nombreImportarValido || ocupado('wg-importar')"
              data-testid="wg-importar-ok"
              @click="importar"
              >{{ t.importarGuardar }}</NButton
            >
          </NSpace>
        </template>
      </div>
    </div>

    <!-- Guía -->
    <NModal
      :show="guiaAbierta"
      preset="card"
      :title="t.guiaTitulo"
      :style="{ width: '600px', maxWidth: '92vw' }"
      @update:show="(v: boolean) => (guiaAbierta = v)"
    >
      <ol class="guia">
        <li>{{ t.guia1 }}</li>
        <li>{{ t.guia2 }}</li>
        <li>{{ t.guia3 }}</li>
        <li>{{ t.guia4 }}</li>
        <li>{{ t.guia5 }}</li>
      </ol>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="guiaAbierta = false">{{ acc.cerrar }}</NButton>
        </NSpace>
      </template>
    </NModal>

    <!-- Detalle -->
    <NModal
      :show="detalle !== null"
      preset="card"
      :title="t.detalleTitulo"
      :style="{ width: '520px', maxWidth: '92vw' }"
      data-testid="wg-detalle-modal"
      @update:show="(v: boolean) => !v && (detalle = null)"
    >
      <dl v-if="detalle" class="detalle">
        <dt>{{ t.nombre }}</dt>
        <dd>{{ detalle.nombre }}</dd>
        <dt>{{ t.clavePublica }}</dt>
        <dd>
          <code>{{ detalle.publica }}</code>
        </dd>
        <dt>{{ t.clavePrivada }}</dt>
        <dd>
          <code>{{ detalle.privadaEnmascarada }}</code>
        </dd>
        <dt>{{ t.direcciones }}</dt>
        <dd>{{ detalle.direcciones.join(', ') || '—' }}</dd>
        <dt v-if="detalle.dns.length">{{ t.dns }}</dt>
        <dd v-if="detalle.dns.length">{{ detalle.dns.join(', ') }}</dd>
      </dl>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="detalle = null">{{ acc.cerrar }}</NButton>
        </NSpace>
      </template>
    </NModal>

    <!-- Activar y borrar se confirman con un diálogo NATIVO del proceso principal (defensa en
         profundidad): nombra el túnel y el destino antes del permiso de administrador, y el borrado
         avisa de que es irreversible y va a la papelera. -->
  </section>
</template>

<style scoped>
.wireguard {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.titulo {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.titulo h3 {
  margin: 0;
}
.intro {
  margin: 0;
  color: var(--wc-texto-secundario);
}
.nota {
  color: var(--wc-texto-secundario);
  font-size: 0.9em;
  margin: 0;
}
.privacidad {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.instalado {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-1);
}
.aviso-instalar {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-1);
  padding: var(--wc-esp-2);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
  background: var(--wc-superficie-hundida);
  font-size: 0.9em;
}
.nota-instalar {
  margin: 0;
  color: var(--wc-texto-secundario);
}
.acciones-arriba {
  display: flex;
  gap: var(--wc-esp-2);
}
h4 {
  margin: var(--wc-esp-2) 0 0;
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.tunel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.tunel-nombre {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.tunel-datos {
  font-size: 0.85em;
  color: var(--wc-texto-secundario);
  display: flex;
  gap: var(--wc-esp-2);
}
.form {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.form label {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.form label span {
  font-weight: 600;
  font-size: 0.9em;
}
.form label small {
  color: var(--wc-texto-secundario);
}
.clave-publica {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  flex-wrap: wrap;
}
.clave-publica code,
.detalle code {
  word-break: break-all;
  background: var(--wc-superficie-hundida);
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
}
.exito {
  color: var(--wc-etiqueta-ok);
  font-weight: 600;
  margin: 0;
}
.error {
  color: var(--wc-etiqueta-error);
  margin: 0;
}
.resumen {
  margin: 0;
  padding-left: 1.2em;
}
.comandos {
  border: 1px solid var(--wc-etiqueta-aviso);
  border-radius: var(--wc-radio-md);
  padding: var(--wc-esp-2);
}
.aviso-comandos {
  color: var(--wc-etiqueta-aviso);
  font-weight: 600;
  margin: 0 0 var(--wc-esp-1);
}
.detalle {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 4px var(--wc-esp-2);
  margin: 0;
}
.detalle dt {
  font-weight: 600;
}
.detalle dd {
  margin: 0;
}
.guia {
  margin: 0;
  padding-left: 1.3em;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
</style>

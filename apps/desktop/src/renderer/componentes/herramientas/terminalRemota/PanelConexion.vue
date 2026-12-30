<script setup lang="ts">
/**
 * Nueva conexión: SSH (Linux o VPS), escritorio de Windows (RDP) o Telnet, con los servidores
 * guardados (por grupos y con búsqueda) y la importación de PuTTY. Los
 * secretos solo viven en este formulario mientras se conecta: la contraseña se olvida al conectar
 * (salvo «Recordar», que la guarda cifrada en el proceso principal) y la frase de paso se pide en
 * un diálogo y no se guarda.
 */
import {
  NAlert,
  NButton,
  NCheckbox,
  NEmpty,
  NInput,
  NInputNumber,
  NModal,
  NRadioButton,
  NRadioGroup,
  NSwitch,
  NTag,
  useDialog,
  useMessage,
  NIcon,
} from 'naive-ui';
import { ServerOutline, TrashOutline } from '@vicons/ionicons5';
import { computed, onMounted, reactive, ref } from 'vue';
import type {
  HostGuardado,
  MetodoAuthSsh,
  PantallaEscritorio,
  ProtocoloConexion,
  SesionPutty,
} from '@pel/core';
import { api } from '../../../api';
import Desplegable from '../../Desplegable.vue';
import IlustracionVacia from '../../IlustracionVacia.vue';
import { textos } from '../../../i18n';
import { mensajeDeError } from '../../../utilidades/errores';
import { PUERTO_POR_DEFECTO } from '../../../utilidades/terminalRemota';
import { abrirSesion } from './sesiones';
import type { PropsBotonDestructivo } from '../../../utilidades/guiaBotones';

const t = textos.terminalRemota;
const tc = textos.r27.conexion;

const hosts = ref<HostGuardado[]>([]);
const form = reactive({
  id: null as string | null,
  nombre: '',
  protocolo: 'ssh' as ProtocoloConexion,
  host: '',
  puerto: 22 as number | null,
  usuario: '',
  auth: 'contrasena' as MetodoAuthSsh,
  rutaClave: null as string | null,
  agente: 'openssh' as 'openssh' | 'pageant',
  keepalive: true,
  contrasena: '',
  recordar: false,
  grupo: '',
  pantalla: 'completa' as PantallaEscritorio,
  administrar: false,
});
/** Cómo quedó el último escritorio remoto que se abrió. */
const abierto = ref<string | null>(null);
const hayGuardada = ref(false);
/** Host guardado que se está editando, tal como está guardado (para saber si cambió el destino). */
const original = ref<HostGuardado | null>(null);
const error = ref<string | null>(null);
const conectando = ref(false);
const dialogo = useDialog();
const mensaje = useMessage();

/** Diálogo de la frase de paso: se resuelve con la frase o null si se cancela. */
const frase = reactive({ visible: false, valor: '', error: null as string | null });
let resolverFrase: ((v: string | null) => void) | null = null;

const putty = reactive({ visible: false, sesiones: [] as SesionPutty[], elegidas: [] as number[] });

async function cargar(): Promise<void> {
  try {
    hosts.value = await api().terminalRemota.hosts();
  } catch (e) {
    error.value = mensajeDeError(e);
  }
}
onMounted(cargar);

function cambiarProtocolo(p: ProtocoloConexion): void {
  // El puerto cambia con el tipo solo si seguía siendo el normal del anterior.
  if (form.puerto === null || form.puerto === PUERTO_POR_DEFECTO[form.protocolo]) {
    form.puerto = PUERTO_POR_DEFECTO[p];
  }
  form.protocolo = p;
  if (p === 'rdp') form.auth = 'contrasena';
  abierto.value = null;
}

const busqueda = ref('');
/** Los servidores que coinciden, por grupos (los que no tienen grupo, primero). */
const grupos = computed(() => {
  const q = busqueda.value.trim().toLowerCase();
  const m = new Map<string, HostGuardado[]>();
  for (const h of hosts.value) {
    const g = h.grupo ?? '';
    if (q && ![h.nombre, h.host, h.usuario ?? '', g].some((x) => x.toLowerCase().includes(q))) {
      continue;
    }
    m.set(g, [...(m.get(g) ?? []), h]);
  }
  return [...m].sort(([a], [b]) => a.localeCompare(b));
});
const ETIQUETA = { ssh: 'SSH', telnet: 'Telnet', rdp: 'Windows' } as const;

const destino = computed(() =>
  form.protocolo !== 'telnet' && form.usuario ? `${form.usuario}@${form.host}` : form.host,
);
/**
 * ¿El formulario sigue apuntando al mismo destino que el host guardado? La contraseña recordada
 * solo vale para ese servidor, puerto, usuario y método (el proceso principal lo exige también).
 */
const mismoDestino = computed(() => {
  const h = original.value;
  if (!h) return false;
  return (
    h.protocolo === form.protocolo &&
    h.host ===
      form.host
        .trim()
        .toLowerCase()
        .replace(/^\[|\]$/g, '') &&
    h.puerto === form.puerto &&
    (h.usuario ?? '') === form.usuario.trim() &&
    h.auth === form.auth
  );
});
const guardadaAplica = computed(() => hayGuardada.value && mismoDestino.value);
const destinoOriginal = computed(() => {
  const h = original.value;
  return h ? `${h.usuario ? `${h.usuario}@` : ''}${h.host}:${h.puerto}` : '';
});
const puedeConectar = computed(
  () =>
    form.host.trim() !== '' &&
    form.puerto !== null &&
    // El escritorio sin usuario ni contraseña también vale: los pide Windows.
    (form.protocolo === 'telnet' ||
      form.usuario.trim() !== '' ||
      (form.protocolo === 'rdp' && form.contrasena === '')),
);

function limpiar(): void {
  Object.assign(form, {
    id: null,
    nombre: '',
    protocolo: 'ssh',
    host: '',
    puerto: 22,
    usuario: '',
    auth: 'contrasena',
    rutaClave: null,
    agente: 'openssh',
    keepalive: true,
    contrasena: '',
    recordar: false,
    grupo: '',
    pantalla: 'completa',
    administrar: false,
  });
  abierto.value = null;
  hayGuardada.value = false;
  original.value = null;
  error.value = null;
}

async function editar(h: HostGuardado): Promise<void> {
  Object.assign(form, {
    id: h.id,
    nombre: h.nombre,
    protocolo: h.protocolo,
    host: h.host,
    puerto: h.puerto,
    usuario: h.usuario ?? '',
    auth: h.auth,
    rutaClave: h.rutaClave,
    agente: h.agente,
    keepalive: h.keepalive,
    contrasena: '',
    recordar: false,
    grupo: h.grupo ?? '',
    pantalla: h.pantalla ?? 'completa',
    administrar: h.administrar === true,
  });
  abierto.value = null;
  original.value = { ...h };
  error.value = null;
  hayGuardada.value =
    h.recordarContrasena &&
    (await api()
      .terminalRemota.hayContrasena(h.id)
      .catch(() => false));
}

function entradaHost(): Omit<HostGuardado, 'id'> & { id: string | null } {
  return {
    id: form.id,
    nombre: form.nombre.trim() || destino.value,
    protocolo: form.protocolo,
    host: form.host.trim(),
    puerto: form.puerto ?? PUERTO_POR_DEFECTO[form.protocolo],
    usuario: form.protocolo === 'telnet' ? null : form.usuario.trim() || null,
    auth: form.auth,
    rutaClave: form.auth === 'clave' ? form.rutaClave : null,
    agente: form.agente,
    recordarContrasena: hayGuardada.value,
    keepalive: form.keepalive,
    grupo: form.grupo.trim(),
    pantalla: form.pantalla,
    administrar: form.administrar,
  };
}

async function guardar(): Promise<boolean> {
  error.value = null;
  try {
    const h = await api().terminalRemota.guardarHost(entradaHost());
    form.id = h.id;
    form.nombre = h.nombre;
    original.value = { ...h };
    // Si cambió el destino, el proceso principal olvidó la contraseña recordada.
    hayGuardada.value = h.recordarContrasena;
    mensaje.success(t.guardado);
    await cargar();
    return true;
  } catch (e) {
    error.value = mensajeDeError(e);
    return false;
  }
}

function borrar(h: HostGuardado): void {
  dialogo.warning({
    title: t.borrarTitulo,
    content: t.borrarTexto(h.nombre),
    positiveText: t.borrar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: t.cancelar,
    onPositiveClick: async () => {
      try {
        await api().terminalRemota.borrarHost(h.id, true);
        if (form.id === h.id) limpiar();
        await cargar();
      } catch (e) {
        error.value = mensajeDeError(e);
      }
    },
  });
}

async function olvidarContrasena(): Promise<void> {
  if (!form.id) return;
  await api().terminalRemota.olvidarContrasena(form.id);
  hayGuardada.value = false;
  mensaje.success(t.contrasenaOlvidada);
  await cargar();
}

async function elegirClave(): Promise<void> {
  const r = await api().terminalRemota.elegirClave();
  if (r) form.rutaClave = r;
}

function pedirFrase(errorPrevio: string | null): Promise<string | null> {
  frase.valor = '';
  frase.error = errorPrevio;
  frase.visible = true;
  return new Promise((r) => (resolverFrase = r));
}
function cerrarFrase(v: string | null): void {
  frase.visible = false;
  const r = resolverFrase;
  resolverFrase = null;
  frase.valor = '';
  r?.(v);
}

async function conectar(h?: HostGuardado): Promise<void> {
  if (h) await editar(h);
  if (!puedeConectar.value) return;
  error.value = null;
  abierto.value = null;
  const recordar = form.recordar && form.contrasena !== '' && form.auth === 'contrasena';
  // «Recordar» en un servidor nuevo (o con otro destino) lo guarda primero: la contraseña cifrada
  // es siempre de un servidor guardado.
  if (recordar && !mismoDestino.value && !(await guardar())) return;
  conectando.value = true;
  if (form.protocolo === 'rdp') return abrirEscritorio(recordar);
  const datos = entradaHost();
  const titulo = form.nombre.trim() || destino.value;
  const conexion = {
    protocolo: form.protocolo,
    host: datos.host,
    puerto: datos.puerto,
    usuario: datos.usuario,
    auth: datos.auth,
    rutaClave: datos.rutaClave,
    agente: datos.agente,
    keepalive: datos.keepalive,
    columnas: 80,
    filas: 24,
    hostId: form.id,
  };
  const usarGuardada =
    form.protocolo === 'ssh' &&
    form.auth === 'contrasena' &&
    !form.contrasena &&
    guardadaAplica.value;
  let fraseActual: string | null = null;
  try {
    for (;;) {
      try {
        await abrirSesion(conexion, titulo, {
          contrasena: form.auth === 'contrasena' ? form.contrasena || null : null,
          frase: fraseActual,
          usarGuardada,
          recordar,
        });
        // La contraseña escrita no se queda en el formulario.
        form.contrasena = '';
        form.recordar = false;
        return;
      } catch (e) {
        const codigo = (e as { codigo?: string }).codigo;
        if (codigo === 'ssh.frase_requerida' || codigo === 'ssh.frase_incorrecta') {
          fraseActual = await pedirFrase(
            codigo === 'ssh.frase_incorrecta' ? mensajeDeError(e) : null,
          );
          if (fraseActual === null) return;
          continue;
        }
        throw e;
      }
    }
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    fraseActual = null;
    conectando.value = false;
  }
}

async function abrirEscritorio(recordar: boolean): Promise<void> {
  try {
    const r = await api().terminalRemota.abrirEscritorio(
      {
        host: form.host.trim(),
        puerto: form.puerto ?? PUERTO_POR_DEFECTO.rdp,
        usuario: form.usuario.trim() || null,
        pantalla: form.pantalla,
        administrar: form.administrar,
        hostId: form.id,
      },
      {
        contrasena: form.contrasena || null,
        usarGuardada: !form.contrasena && guardadaAplica.value,
        recordar,
      },
    );
    abierto.value = tc.abierto[r.contrasena];
    form.contrasena = '';
    form.recordar = false;
    if (recordar) {
      hayGuardada.value = true;
      await cargar();
    }
  } catch (e) {
    error.value = mensajeDeError(e);
  } finally {
    conectando.value = false;
  }
}

const opcionesPantalla = [
  { label: tc.pantallas.completa, value: 'completa' },
  { label: tc.pantallas.monitores, value: 'monitores' },
  ...['1280x800', '1600x900', '1920x1080'].map((m) => ({
    label: tc.pantallas.ventana(m.replace('x', ' × ')),
    value: m,
  })),
];

async function abrirPutty(): Promise<void> {
  putty.sesiones = await api()
    .terminalRemota.sesionesPutty()
    .catch(() => []);
  putty.elegidas = putty.sesiones.map((_s, i) => i);
  putty.visible = true;
}

async function importarPutty(): Promise<void> {
  let n = 0;
  for (const i of putty.elegidas) {
    const s = putty.sesiones[i];
    if (!s) continue;
    try {
      await api().terminalRemota.guardarHost({
        id: null,
        nombre: s.nombre,
        protocolo: s.protocolo,
        host: s.host,
        puerto: s.puerto,
        usuario: s.usuario,
        auth: s.rutaClave ? 'clave' : 'contrasena',
        rutaClave: s.rutaClave,
        agente: 'openssh',
        recordarContrasena: false,
        keepalive: true,
      });
      n++;
    } catch (e) {
      error.value = mensajeDeError(e);
    }
  }
  putty.visible = false;
  if (n) mensaje.success(t.puttyHecho(n));
  await cargar();
}

const opcionesAgente = computed(() => [
  { label: t.agenteOpenssh, value: 'openssh' },
  { label: t.agentePageant, value: 'pageant' },
]);
</script>

<template>
  <div class="panel" data-testid="tr-panel">
    <section class="guardados" :aria-label="t.guardados">
      <div class="cabecera">
        <h3>{{ t.guardados }}</h3>
        <NButton size="small" type="success" ghost data-testid="tr-putty" @click="abrirPutty">
          {{ t.importarPutty }}
        </NButton>
      </div>
      <NEmpty v-if="!hosts.length" :description="t.sinGuardados" size="small">
        <template #icon><IlustracionVacia :icono="ServerOutline" pequena /></template>
      </NEmpty>
      <template v-else>
        <NInput
          v-if="hosts.length > 4"
          v-model:value="busqueda"
          size="small"
          clearable
          :placeholder="tc.buscar"
          :input-props="{ 'aria-label': tc.buscar }"
          data-testid="tr-buscar-servidor"
        />
        <p v-if="!grupos.length" class="herr-tenue">{{ tc.sinResultados }}</p>
      </template>
      <div v-for="[grupo, lista] in grupos" :key="grupo" class="grupo">
        <h4 v-if="grupo">{{ grupo }}</h4>
        <ul class="lista">
          <li v-for="h in lista" :key="h.id" class="fila" :class="{ elegido: form.id === h.id }">
            <button
              type="button"
              class="datos"
              :title="`${h.usuario ? `${h.usuario}@` : ''}${h.host}:${h.puerto}`"
              @click="editar(h)"
            >
              <span class="nombre">{{ h.nombre }}</span>
              <span class="destino herr-mono"
                >{{ h.usuario ? `${h.usuario}@` : '' }}{{ h.host }}:{{ h.puerto }}</span
              >
            </button>
            <NTag
              size="small"
              :type="
                h.protocolo === 'telnet' ? 'warning' : h.protocolo === 'rdp' ? 'info' : 'default'
              "
              round
            >
              {{ ETIQUETA[h.protocolo] }}
            </NTag>
            <NButton size="small" type="primary" ghost @click="conectar(h)">
              {{ t.conectar }}
            </NButton>
            <NButton type="error" size="small" ghost @click="borrar(h)"
              ><template #icon
                ><NIcon><TrashOutline /></NIcon></template
              >{{ t.borrar }}</NButton
            >
          </li>
        </ul>
      </div>
    </section>

    <section class="formulario" :aria-label="t.nuevaConexion">
      <div class="cabecera">
        <h3>{{ form.id ? form.nombre : t.nuevaConexion }}</h3>
        <NButton
          v-if="form.id"
          size="small"
          type="success"
          ghost
          data-testid="tr-otra"
          @click="limpiar"
        >
          {{ t.nuevaConexion }}
        </NButton>
      </div>
      <div>
        <div class="herr-etiqueta">{{ tc.tipo }}</div>
        <NRadioGroup
          :value="form.protocolo"
          size="small"
          @update:value="(p: ProtocoloConexion) => cambiarProtocolo(p)"
        >
          <NRadioButton value="ssh" data-testid="tr-ssh">{{ tc.ssh }}</NRadioButton>
          <NRadioButton value="rdp" data-testid="tr-rdp">{{ tc.rdp }}</NRadioButton>
          <NRadioButton value="telnet" data-testid="tr-telnet">Telnet</NRadioButton>
        </NRadioGroup>
      </div>
      <NAlert
        v-if="form.protocolo === 'telnet'"
        type="warning"
        :title="t.avisoTelnetTitulo"
        data-testid="tr-aviso-telnet"
      >
        {{ t.avisoTelnet }}
      </NAlert>
      <div class="dos">
        <label class="campo ancho">
          <span class="herr-etiqueta">{{ t.servidor }}</span>
          <NInput
            v-model:value="form.host"
            class="herr-mono"
            :placeholder="t.servidorPlaceholder"
            data-testid="tr-host"
            @keyup.enter="conectar()"
          />
        </label>
        <label class="campo">
          <span class="herr-etiqueta">{{ t.puerto }}</span>
          <NInputNumber
            v-model:value="form.puerto"
            :min="1"
            :max="65535"
            :show-button="false"
            class="herr-mono"
            data-testid="tr-puerto"
          />
        </label>
      </div>
      <p v-if="form.protocolo === 'rdp'" class="herr-tenue">{{ tc.rdpAyuda }}</p>
      <template v-if="form.protocolo !== 'telnet'">
        <label class="campo">
          <span class="herr-etiqueta">{{ t.usuario }}</span>
          <NInput v-model:value="form.usuario" class="herr-mono" data-testid="tr-usuario" />
        </label>
        <div v-if="form.protocolo === 'ssh'">
          <div class="herr-etiqueta">{{ t.autenticacion }}</div>
          <NRadioGroup v-model:value="form.auth" size="small">
            <NRadioButton value="contrasena">{{ t.authContrasena }}</NRadioButton>
            <NRadioButton value="clave">{{ t.authClave }}</NRadioButton>
            <NRadioButton value="agente">{{ t.authAgente }}</NRadioButton>
          </NRadioGroup>
        </div>
        <template v-if="form.auth === 'contrasena'">
          <label class="campo">
            <span class="herr-etiqueta">{{ t.contrasena }}</span>
            <NInput
              v-model:value="form.contrasena"
              type="password"
              show-password-on="click"
              :input-props="{ autocomplete: 'off' }"
              :placeholder="guardadaAplica ? t.contrasenaGuardada : ''"
              data-testid="tr-contrasena"
              @keyup.enter="conectar()"
            />
          </label>
          <p class="herr-tenue">{{ t.contrasenaAyuda }}</p>
          <div v-if="guardadaAplica" class="herr-fila">
            <span class="herr-tenue">{{ t.contrasenaGuardada }}</span>
            <NButton type="error" size="small" quaternary @click="olvidarContrasena">
              <template #icon
                ><NIcon><TrashOutline /></NIcon
              ></template>
              {{ t.olvidarContrasena }}
            </NButton>
          </div>
          <p v-else-if="hayGuardada" class="herr-tenue" data-testid="tr-guardada-no-aplica">
            {{ t.guardadaNoAplica(destinoOriginal) }}
          </p>
          <NCheckbox
            v-if="!guardadaAplica"
            v-model:checked="form.recordar"
            data-testid="tr-recordar"
          >
            {{ mismoDestino ? t.recordar : tc.guardarYRecordar }}
          </NCheckbox>
        </template>
        <template v-else-if="form.auth === 'clave'">
          <div>
            <div class="herr-etiqueta">{{ t.clave }}</div>
            <div class="herr-fila">
              <span class="ruta herr-mono">{{ form.rutaClave ?? t.sinClave }}</span>
              <NButton
                type="info"
                size="small"
                ghost
                data-testid="tr-elegir-clave"
                @click="elegirClave"
              >
                {{ t.elegirClave }}
              </NButton>
            </div>
            <p class="herr-tenue">{{ t.claveAyuda }}</p>
          </div>
        </template>
        <label v-else class="campo">
          <span class="herr-etiqueta">{{ t.agente }}</span>
          <Desplegable v-model:value="form.agente" :options="opcionesAgente" />
        </label>
        <label v-if="form.protocolo === 'ssh'" class="herr-fila">
          <NSwitch v-model:value="form.keepalive" size="small" />
          <span>{{ t.keepalive }}</span>
        </label>
        <template v-else>
          <label class="campo">
            <span class="herr-etiqueta">{{ tc.pantalla }}</span>
            <Desplegable v-model:value="form.pantalla" :options="opcionesPantalla" />
          </label>
          <NCheckbox v-model:checked="form.administrar">{{ tc.administrar }}</NCheckbox>
        </template>
      </template>
      <div class="mitades">
        <label class="campo">
          <span class="herr-etiqueta">{{ t.nombre }}</span>
          <NInput v-model:value="form.nombre" :placeholder="t.nombrePlaceholder" :maxlength="64" />
        </label>
        <label class="campo">
          <span class="herr-etiqueta">{{ tc.grupo }}</span>
          <NInput
            v-model:value="form.grupo"
            :placeholder="tc.grupoEjemplo"
            :maxlength="40"
            data-testid="tr-grupo"
          />
        </label>
      </div>
      <p v-if="abierto" class="herr-ok" role="status" data-testid="tr-abierto">{{ abierto }}</p>
      <p v-if="error" class="herr-error" role="alert" data-testid="tr-error">{{ error }}</p>
      <div class="herr-fila acciones">
        <NButton
          type="primary"
          :disabled="!puedeConectar"
          :title="puedeConectar ? undefined : tc.faltan"
          :loading="conectando"
          data-testid="tr-conectar"
          @click="conectar()"
        >
          {{ t.conectar }}
        </NButton>
        <NButton type="success" ghost :disabled="!form.host.trim()" @click="guardar">{{
          t.guardar
        }}</NButton>
      </div>
    </section>

    <NModal
      :show="frase.visible"
      preset="card"
      style="width: min(520px, 92vw)"
      :title="t.fraseTitulo"
      :mask-closable="false"
      @update:show="(v: boolean) => !v && cerrarFrase(null)"
    >
      <p>{{ t.fraseTexto }}</p>
      <NInput
        v-model:value="frase.valor"
        type="password"
        show-password-on="click"
        :input-props="{ autocomplete: 'off' }"
        :placeholder="t.frase"
        data-testid="tr-frase"
        @keyup.enter="cerrarFrase(frase.valor)"
      />
      <p v-if="frase.error" class="herr-error">{{ frase.error }}</p>
      <template #footer>
        <div class="herr-fila fin">
          <NButton ghost @click="cerrarFrase(null)">{{ t.cancelar }}</NButton>
          <NButton type="primary" :disabled="!frase.valor" @click="cerrarFrase(frase.valor)">
            {{ t.desbloquear }}
          </NButton>
        </div>
      </template>
    </NModal>

    <NModal
      v-model:show="putty.visible"
      preset="card"
      style="width: min(520px, 92vw)"
      :title="t.puttyTitulo"
    >
      <p v-if="!putty.sesiones.length">{{ t.puttyVacio }}</p>
      <template v-else>
        <p class="herr-tenue">{{ t.puttyAyuda }}</p>
        <ul class="lista">
          <li v-for="(s, i) in putty.sesiones" :key="i" class="fila">
            <NCheckbox
              :checked="putty.elegidas.includes(i)"
              @update:checked="
                (v: boolean) =>
                  (putty.elegidas = v
                    ? [...putty.elegidas, i]
                    : putty.elegidas.filter((x) => x !== i))
              "
            >
              <span class="nombre">{{ s.nombre }}</span>
              <span class="destino herr-mono">
                {{ s.usuario ? `${s.usuario}@` : '' }}{{ s.host }}:{{ s.puerto }}</span
              >
            </NCheckbox>
          </li>
        </ul>
      </template>
      <template #footer>
        <div class="herr-fila fin">
          <NButton ghost @click="putty.visible = false">{{ t.cancelar }}</NButton>
          <NButton type="primary" :disabled="!putty.elegidas.length" @click="importarPutty">
            {{ t.puttyImportar(putty.elegidas.length) }}
          </NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.panel {
  display: grid;
  grid-template-columns: minmax(240px, 1fr) minmax(320px, 1.3fr);
  gap: var(--wc-esp-6);
  align-items: start;
}
h3 {
  margin: 0;
  font-size: var(--wc-texto-md);
}
.guardados,
.formulario {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabecera {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--wc-esp-2);
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.fila {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2);
  border-radius: var(--wc-radio-sm);
  border: 1px solid var(--wc-borde-suave);
}
.fila.elegido {
  border-color: var(--wc-borde);
  background: var(--wc-superficie-hundida);
}
.datos {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  text-align: start;
  background: none;
  border: none;
  padding: 0;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.nombre {
  font-weight: 600;
}
.destino {
  font-size: var(--wc-texto-xs);
  color: var(--wc-texto-secundario);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dos {
  display: grid;
  grid-template-columns: 1fr 120px;
  gap: var(--wc-esp-3);
}
.mitades {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: var(--wc-esp-3);
}
.grupo h4 {
  margin: 0 0 var(--wc-esp-1);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.campo {
  display: flex;
  flex-direction: column;
}
.ruta {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--wc-texto-xs);
}
.acciones {
  margin-top: var(--wc-esp-2);
}
.fin {
  justify-content: flex-end;
}
@media (max-width: 900px) {
  .panel {
    grid-template-columns: 1fr;
  }
}
</style>

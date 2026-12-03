<script setup lang="ts">
import {
  INTEGRACIONES,
  type ArchivoShell,
  type ComandoMostrado,
  type EstadoPieza,
  type EstadoPiezas,
  type Gestor,
  type IdIntegracion,
  type IdPieza,
  type VistaIntegracion,
} from '@pel/core';
import { NAlert, NButton, NRadioButton, NRadioGroup, NTag } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import AvisoAcuerdosWinget from '../AvisoAcuerdosWinget.vue';
import LogoTecnologia from '../LogoTecnologia.vue';
import VistaDiff from './VistaDiff.vue';

/**
 * Piezas de terminal (Personalizar terminal y Utilidades de terminal). Todo lo decide el núcleo:
 * aquí solo se muestra el estado, el comando EXACTO antes de instalar (con confirmación) y la
 * vista previa del bloque marcado antes de escribirlo. «Probar» abre una terminal externa.
 */
const props = defineProps<{ seccion: 'personalizar' | 'utilidades' }>();

const t = textos.piezasTerminal.ui;
const tp = textos.piezasTerminal.piezas;
const ti = textos.piezasTerminal.integraciones;
const { ejecutar, ocupado } = useAccion();

const NOMBRE_GESTOR: Record<Gestor, string> = {
  winget: 'winget',
  psgallery: 'PowerShell Gallery',
  brew: 'Homebrew',
  apt: 'apt',
  dnf: 'dnf',
  pacman: 'pacman',
  oficial: 'Oh My Zsh',
};
const NOMBRE_ARCHIVO: Record<ArchivoShell, string> = {
  pwsh7: 'PowerShell 7',
  ps5: 'Windows PowerShell',
  zshrc: '.zshrc',
  bashrc: '.bashrc',
  gitconfig: '.gitconfig',
};
/** Logo de Simple Icons si lo hay; si no, el genérico de `LogoTecnologia`. */
const LOGO: Partial<Record<IdPieza, string>> = {
  zsh: 'zsh',
  ohmyzsh: 'zsh',
  zshAutosuggestions: 'zsh',
  zshSyntaxHighlighting: 'zsh',
  bashCompletion: 'bash',
  delta: 'git',
  lazygit: 'git',
};

const destino = ref('local');
const estado = ref<EstadoPiezas | null>(null);
const comando = ref<ComandoMostrado | null>(null);
const aviso = ref<string | null>(null);
const vista = ref<VistaIntegracion | null>(null);
const accionVista = ref<'poner' | 'quitar'>('poner');
const archivoDe = ref<Partial<Record<IdIntegracion, ArchivoShell>>>({});

async function cargar(): Promise<void> {
  const e = await ejecutar('estado', () => api().herramientas.terminalPiezasEstado(destino.value));
  if (e) estado.value = e;
}
onMounted(() => void cargar());

function cambiarDestino(d: string): void {
  destino.value = d;
  comando.value = null;
  vista.value = null;
  aviso.value = null;
  estado.value = null;
  void cargar();
}

const categorias = computed(() =>
  props.seccion === 'personalizar' ? (['pwsh', 'shell'] as const) : (['utilidad'] as const),
);
const piezasDe = (cats: readonly string[]): EstadoPieza[] =>
  (estado.value?.piezas ?? []).filter((p) => cats.includes(p.categoria) && p.disponible !== 'no');
const principales = computed(() => piezasDe(categorias.value));
const efectos = computed(() => (props.seccion === 'utilidades' ? piezasDe(['efecto']) : []));

/** Archivos del destino actual (los que el núcleo dio por existentes o creables). */
const archivosDestino = computed(() => estado.value?.archivos ?? []);
const integraciones = computed(() =>
  (Object.values(INTEGRACIONES) as (typeof INTEGRACIONES)[IdIntegracion][])
    .filter((i) => i.seccion === props.seccion)
    .map((i) => ({
      ...i,
      opciones: archivosDestino.value.filter((a) => i.archivos.includes(a.id)),
    }))
    .filter((i) => i.opciones.length > 0),
);
function archivoElegido(id: IdIntegracion, opciones: { id: ArchivoShell }[]): ArchivoShell {
  const a = archivoDe.value[id];
  return a && opciones.some((o) => o.id === a) ? a : opciones[0]!.id;
}
function activa(id: IdIntegracion, archivo: ArchivoShell): boolean {
  return archivosDestino.value.find((a) => a.id === archivo)?.bloques.includes(id) ?? false;
}

function sistemas(p: EstadoPieza): string[] {
  const s: string[] = [];
  if (p.windows === 'nativo') s.push('Windows');
  else if (p.windows === 'wsl') s.push(t.soloWslChip);
  if (p.windows !== 'no') s.push('WSL');
  if (p.linux) s.push('Linux');
  if (p.macos) s.push('macOS');
  return s;
}
function nombresUsa(usa: readonly string[]): string {
  const piezas = estado.value?.piezas ?? [];
  return usa.map((u) => piezas.find((p) => p.id === u)?.nombre ?? u).join(', ');
}

async function pedirComando(p: EstadoPieza, g: Gestor): Promise<void> {
  aviso.value = null;
  const c = await ejecutar(`cmd-${p.id}`, () =>
    api().herramientas.terminalPiezasComando(p.id, g, destino.value),
  );
  if (c) comando.value = c;
}

async function confirmarComando(): Promise<void> {
  const c = comando.value;
  if (!c) return;
  if (c.modo === 'app') {
    const r = await ejecutar('instalar', () =>
      api().herramientas.terminalPiezasInstalar(c.pieza, c.gestor, destino.value, true),
    );
    if (!r) return;
    aviso.value = t.instaladoOk;
    comando.value = null;
    await cargar();
  } else if (c.modo === 'terminal') {
    const ok = await ejecutar('terminal', async () => {
      await api().herramientas.terminalPiezasAbrirInstalacion(
        c.pieza,
        c.gestor,
        destino.value,
        true,
      );
      return true;
    });
    if (!ok) return;
    aviso.value = t.terminalAbierta;
    comando.value = null;
  }
}

function copiarComando(): void {
  const c = comando.value;
  if (c)
    void ejecutar('copiar', () => api().sistema.copiar(c.texto), {
      exito: textos.acciones.copiado,
    });
}

function abrirWeb(url: string): void {
  void ejecutar('web', () => api().sistema.abrirUrl(url));
}

async function probar(p: EstadoPieza): Promise<void> {
  const ok = await ejecutar(`probar-${p.id}`, async () => {
    await api().herramientas.terminalPiezasProbar(p.id, destino.value);
    return true;
  });
  if (ok) aviso.value = t.probando;
}

async function previsualizar(id: IdIntegracion, archivo: ArchivoShell, accion: 'poner' | 'quitar') {
  aviso.value = null;
  const v = await ejecutar(`vista-${id}`, () =>
    api().herramientas.terminalPiezasVista(id, archivo, destino.value, accion),
  );
  if (v) {
    vista.value = v;
    accionVista.value = accion;
  }
}

async function aplicar(): Promise<void> {
  const v = vista.value;
  if (!v) return;
  const r = await ejecutar('aplicar', () =>
    api().herramientas.terminalPiezasAplicar(
      v.integracion,
      v.archivo,
      destino.value,
      accionVista.value,
      v.huellaBase,
      v.huella,
      true,
    ),
  );
  if (!r) return;
  const partes = [t.aplicado];
  if (r.respaldo) partes.push(t.copia(r.respaldo));
  if (r.modo === 'no-restaurado') partes.push(t.modoNoRestaurado);
  aviso.value = partes.join(' ');
  vista.value = null;
  await cargar();
}
</script>

<template>
  <div class="herr piezas" :data-testid="`piezas-${seccion}`">
    <h3 v-if="seccion === 'personalizar'" class="piezas-titulo">{{ t.titulo }}</h3>
    <p class="herr-tenue">
      {{ seccion === 'personalizar' ? t.introPersonalizar : t.introUtilidades }}
    </p>

    <section class="piezas-bloque">
      <div class="herr-etiqueta">{{ t.destino }}</div>
      <NRadioGroup :value="destino" data-testid="piezas-destino" @update:value="cambiarDestino">
        <NRadioButton value="local">{{ t.esteEquipo }}</NRadioButton>
        <NRadioButton v-for="d in estado?.distros ?? []" :key="d" :value="`wsl:${d}`">
          {{ t.wslDe(d) }}
        </NRadioButton>
      </NRadioGroup>
      <p v-if="estado?.sistema === 'windows' && estado.distros.length === 0" class="herr-tenue">
        {{ t.sinWsl }}
      </p>
      <p v-if="estado?.usuario" class="herr-tenue">{{ t.usuarioWsl(estado.usuario) }}</p>
      <p v-if="!estado && ocupado('estado')" class="herr-tenue">{{ t.cargando }}</p>
    </section>

    <NAlert
      v-if="aviso"
      type="success"
      :show-icon="false"
      :bordered="false"
      role="status"
      data-testid="piezas-aviso"
    >
      {{ aviso }}
    </NAlert>

    <section v-if="comando" class="piezas-bloque piezas-comando" data-testid="piezas-comando">
      <p class="piezas-texto">
        {{
          comando.modo === 'app'
            ? t.comandoApp
            : comando.modo === 'terminal'
              ? t.comandoTerminal
              : t.comandoCopiar
        }}
      </p>
      <pre class="piezas-pre" tabindex="0"><code>{{ comando.texto }}</code></pre>
      <AvisoAcuerdosWinget v-if="comando.acuerdos" :acuerdos="comando.acuerdos" sin-comando />
      <div class="herr-fila">
        <NButton
          v-if="comando.modo !== 'copiar'"
          type="primary"
          :loading="ocupado('instalar') || ocupado('terminal')"
          data-testid="piezas-confirmar"
          @click="confirmarComando"
        >
          {{
            comando.modo === 'app'
              ? ocupado('instalar')
                ? t.instalando
                : t.instalarAhora
              : t.abrirTerminal
          }}
        </NButton>
        <NButton secondary @click="copiarComando">{{ textos.acciones.copiar }}</NButton>
        <NButton @click="comando = null">{{ textos.acciones.cancelar }}</NButton>
      </div>
    </section>

    <h4 class="piezas-paso">
      {{ seccion === 'personalizar' ? t.seccionInstalar : t.seccionUtilidades }}
    </h4>
    <ul class="piezas-lista">
      <li v-for="p in principales" :key="p.id" class="pieza" :data-pieza="p.id">
        <div class="pieza-cabeza">
          <LogoTecnologia :id="LOGO[p.id] ?? p.id" :tamano="20" />
          <strong>{{ p.nombre }}</strong>
          <NTag v-if="p.instalado" type="success" size="small">
            {{ p.version ? t.instalado(p.version) : t.instaladoSinVersion }}
          </NTag>
          <NTag v-else-if="p.disponible === 'si'" size="small">{{ t.noInstalado }}</NTag>
        </div>
        <p class="piezas-texto">{{ tp[p.id] }}</p>
        <p class="herr-tenue piezas-texto">{{ t.funcionaEn }} {{ sistemas(p).join(' · ') }}</p>
        <NAlert
          v-if="p.disponible === 'solo-wsl'"
          type="warning"
          :show-icon="false"
          :bordered="false"
          size="small"
        >
          {{ t.avisoSoloWsl }}
        </NAlert>
        <div class="herr-fila">
          <template v-if="p.disponible === 'si' && !p.instalado">
            <NButton
              v-for="g in p.gestores"
              :key="g"
              size="small"
              secondary
              :loading="ocupado(`cmd-${p.id}`)"
              :data-testid="`piezas-instalar-${p.id}-${g}`"
              @click="pedirComando(p, g)"
            >
              {{ t.instalarCon(NOMBRE_GESTOR[g]) }}
            </NButton>
            <small v-if="p.gestores.length === 0" class="herr-tenue">{{ t.sinGestor }}</small>
          </template>
          <NButton
            v-if="p.probar && p.instalado"
            size="small"
            :data-testid="`piezas-probar-${p.id}`"
            @click="probar(p)"
          >
            {{ t.probar }}
          </NButton>
          <NButton size="small" quaternary @click="abrirWeb(p.web)">{{ t.paginaOficial }}</NButton>
        </div>
      </li>
    </ul>

    <template v-if="integraciones.length > 0">
      <h4 class="piezas-paso">
        {{ seccion === 'personalizar' ? t.seccionConfigurar : t.seccionIntegracion }}
      </h4>
      <ul class="piezas-lista">
        <li v-for="i in integraciones" :key="i.id" class="pieza" :data-integracion="i.id">
          <div class="pieza-cabeza">
            <strong>{{ i.marca }}</strong>
            <NTag v-if="activa(i.id, archivoElegido(i.id, i.opciones))" type="success" size="small">
              {{ t.activo }}
            </NTag>
          </div>
          <p class="piezas-texto">{{ ti[i.id] }}</p>
          <p v-if="i.usa.length > 0" class="herr-tenue piezas-texto">
            {{ t.usa(nombresUsa(i.usa)) }}
          </p>
          <NRadioGroup
            v-if="i.opciones.length > 1"
            size="small"
            :value="archivoElegido(i.id, i.opciones)"
            :aria-label="t.archivo"
            @update:value="(a: ArchivoShell) => (archivoDe[i.id] = a)"
          >
            <NRadioButton v-for="a in i.opciones" :key="a.id" :value="a.id">
              {{ NOMBRE_ARCHIVO[a.id] }}
            </NRadioButton>
          </NRadioGroup>
          <div class="herr-fila">
            <NButton
              size="small"
              type="primary"
              secondary
              :loading="ocupado(`vista-${i.id}`)"
              :data-testid="`piezas-vista-${i.id}`"
              @click="previsualizar(i.id, archivoElegido(i.id, i.opciones), 'poner')"
            >
              {{ t.vistaPrevia }}
            </NButton>
            <NButton
              v-if="activa(i.id, archivoElegido(i.id, i.opciones))"
              size="small"
              @click="previsualizar(i.id, archivoElegido(i.id, i.opciones), 'quitar')"
            >
              {{ t.quitar }}
            </NButton>
          </div>
        </li>
      </ul>
    </template>

    <section v-if="vista" class="piezas-bloque" data-testid="piezas-vista">
      <div class="herr-etiqueta">{{ t.vistaPrevia }}</div>
      <p v-if="!vista.cambia" class="herr-tenue piezas-texto">{{ t.sinCambios }}</p>
      <VistaDiff v-else :lineas="vista.diff" :ruta="vista.ruta" />
      <div class="herr-fila">
        <NButton
          type="primary"
          :disabled="!vista.cambia"
          :loading="ocupado('aplicar')"
          data-testid="piezas-aplicar"
          @click="aplicar"
        >
          {{ accionVista === 'quitar' ? t.aplicarQuitar : t.aplicarPoner }}
        </NButton>
        <NButton @click="vista = null">{{ textos.acciones.cancelar }}</NButton>
      </div>
    </section>

    <template v-if="efectos.length > 0">
      <h4 class="piezas-paso">{{ t.seccionEfectos }}</h4>
      <p class="herr-tenue piezas-texto">{{ t.probarAyuda }}</p>
      <ul class="piezas-lista">
        <li v-for="p in efectos" :key="p.id" class="pieza" :data-pieza="p.id">
          <div class="pieza-cabeza">
            <LogoTecnologia :id="p.id" :tamano="20" />
            <strong>{{ p.nombre }}</strong>
            <NTag v-if="p.instalado" type="success" size="small">{{ t.instaladoSinVersion }}</NTag>
            <NTag v-else-if="p.disponible === 'si'" size="small">{{ t.noInstalado }}</NTag>
          </div>
          <p class="piezas-texto">{{ tp[p.id] }}</p>
          <p class="herr-tenue piezas-texto">{{ t.funcionaEn }} {{ sistemas(p).join(' · ') }}</p>
          <NAlert
            v-if="p.disponible === 'solo-wsl'"
            type="warning"
            :show-icon="false"
            :bordered="false"
            size="small"
          >
            {{ t.avisoSoloWsl }}
          </NAlert>
          <div class="herr-fila">
            <template v-if="p.disponible === 'si' && !p.instalado">
              <NButton
                v-for="g in p.gestores"
                :key="g"
                size="small"
                secondary
                :data-testid="`piezas-instalar-${p.id}-${g}`"
                @click="pedirComando(p, g)"
              >
                {{ t.instalarCon(NOMBRE_GESTOR[g]) }}
              </NButton>
              <small v-if="p.gestores.length === 0" class="herr-tenue">{{ t.sinGestor }}</small>
            </template>
            <NButton
              v-if="p.probar && p.instalado"
              size="small"
              type="primary"
              :data-testid="`piezas-probar-${p.id}`"
              @click="probar(p)"
            >
              {{ t.probar }}
            </NButton>
            <NButton size="small" quaternary @click="abrirWeb(p.web)">
              {{ t.paginaOficial }}
            </NButton>
          </div>
        </li>
      </ul>
    </template>

    <div class="herr-fila">
      <NButton size="small" :loading="ocupado('estado')" @click="cargar">{{ t.comprobar }}</NButton>
    </div>
    <p class="herr-tenue piezas-texto">{{ t.nota }}</p>
  </div>
</template>

<style scoped>
.piezas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  max-width: 760px;
}
.piezas-titulo,
.piezas-paso {
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-md);
}
.piezas-bloque {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
}
.piezas-comando {
  align-items: stretch;
}
.piezas-texto {
  margin: 0;
}
.piezas-lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.pieza {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid rgba(128, 128, 128, 0.25);
  border-radius: var(--wc-radio-md);
}
.pieza-cabeza {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.piezas-pre {
  margin: 0;
  padding: var(--wc-esp-3);
  overflow: auto;
  border-radius: var(--wc-radio-md);
  background: rgba(128, 128, 128, 0.12);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>

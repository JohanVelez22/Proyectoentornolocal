<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import type {
  ComandoInstalarWsl,
  DetallePromptWsl,
  EstadoPromptWsl,
  ProgramaShell,
  VistaDeshacerWsl,
  VistaTemaWsl,
} from '@pel/core';
import { NAlert, NButton, NIcon, NRadioButton, NRadioGroup, NTag, useDialog } from 'naive-ui';
import { computed, h, onMounted, ref, watch } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import Desplegable from '../Desplegable.vue';
import { guiaPrompt } from '../../utilidades/guiaPrompts';
import VistaDiff from './VistaDiff.vue';

/**
 * Oh My Zsh / Oh My Bash dentro de WSL (G2t). Detecta la distribución, su shell y lo que ya hay;
 * enseña el comando OFICIAL exacto y, solo con la confirmación explícita, lo ejecuta dentro de la
 * distribución elegida (sin administrador). El tema se escribe en un bloque marcado de ~/.zshrc o
 * ~/.bashrc con vista previa, copia con fecha y «Deshacer». La ventana solo manda nombres: el
 * núcleo vuelve a comprobar distribución, usuario y tema, y el comando que se ejecuta es constante.
 */
const t = textos.herramientas.promptWsl;
const ta = textos.herramientas.archivoAjeno;
const dialog = useDialog();
const { ejecutar, ocupado } = useAccion();
const copiar = useCopiar();

const NOMBRES: Record<ProgramaShell, string> = { ohmyzsh: 'Oh My Zsh', ohmybash: 'Oh My Bash' };
const PROGRAMAS: readonly ProgramaShell[] = ['ohmyzsh', 'ohmybash'];

const estado = ref<EstadoPromptWsl | null>(null);
const distro = ref<string | null>(null);
const programa = ref<ProgramaShell>('ohmyzsh');
const usuario = ref<string | null>(null);
const detalle = ref<DetallePromptWsl | null>(null);
const comando = ref<ComandoInstalarWsl | null>(null);
const temas = ref<string[]>([]);
const resultado = ref<string | null>(null);
const panel = ref<{
  modo: 'poner' | 'quitar' | 'deshacer';
  tema: string | null;
  vista: VistaTemaWsl | VistaDeshacerWsl;
} | null>(null);

const actual = computed(() => detalle.value?.usuarios.find((u) => u.nombre === usuario.value));
const instalado = computed(() =>
  programa.value === 'ohmyzsh' ? actual.value?.ohMyZsh === true : actual.value?.ohMyBash === true,
);
const temaEnUso = computed(() =>
  programa.value === 'ohmyzsh'
    ? (actual.value?.zshrc.tema ?? null)
    : (actual.value?.bashrc.tema ?? null),
);
const requisitos = computed(() =>
  programa.value === 'ohmyzsh' ? ['zsh', 'git'] : ['bash', 'git'],
);
const faltan = computed(() => {
  const h = detalle.value?.herramientas;
  return h ? requisitos.value.filter((r) => !h[r as keyof typeof h]) : [];
});
const comandosFaltan = computed(() => guiaPrompt('linux', programa.value)?.requisitos ?? []);
const opcionesTema = computed(() => temas.value.map((x) => ({ label: x, value: x })));
// Solo el usuario predeterminado de la distribución: el núcleo no escribe en el de otra persona.
const usuariosEditables = computed(() => {
  const det = detalle.value;
  if (!det) return [];
  return det.predeterminado
    ? det.usuarios.filter((u) => u.nombre === det.predeterminado)
    : det.usuarios;
});
const opcionesUsuario = computed(() =>
  usuariosEditables.value.map((u) => ({ label: u.nombre, value: u.nombre })),
);
const opcionesDistro = computed(() =>
  (estado.value?.distros ?? []).map((d) => ({
    label: d.porDefecto ? `${d.nombre} (${t.porDefecto})` : d.nombre,
    value: d.nombre,
  })),
);

async function cargarEstado(): Promise<void> {
  const e = await ejecutar('wsl-estado', () => api().herramientas.promptWslEstado());
  if (!e) return;
  estado.value = e;
  if (e.estado === 'listo' && !e.distros.some((d) => d.nombre === distro.value)) {
    distro.value = (e.distros.find((d) => d.porDefecto) ?? e.distros[0])?.nombre ?? null;
  }
}

/** Primera vez que se ve una distribución: se propone el programa que corresponde a su shell. */
let propuesto = false;

async function cargarDetalle(): Promise<void> {
  const d = distro.value;
  if (!d) return;
  const det = await ejecutar('wsl-detalle', () => api().herramientas.promptWslDetalle(d));
  if (!det || distro.value !== d) return;
  detalle.value = det;
  if (!usuariosEditables.value.some((u) => u.nombre === usuario.value)) {
    usuario.value = usuariosEditables.value[0]?.nombre ?? null;
    propuesto = false;
  }
  if (!propuesto) {
    propuesto = true;
    const sh = det.usuarios.find((u) => u.nombre === usuario.value)?.shell;
    if (sh === 'bash') programa.value = 'ohmybash';
    else if (sh === 'zsh') programa.value = 'ohmyzsh';
  }
  await cargarProgramaYTemas();
}

async function cargarProgramaYTemas(): Promise<void> {
  const d = distro.value;
  const p = programa.value;
  const u = usuario.value;
  if (!d) return;
  const c = await ejecutar('wsl-comando', () => api().herramientas.promptWslComando(p, d));
  if (c && programa.value === p) comando.value = c;
  temas.value = [];
  if (u && instalado.value) {
    const l = await ejecutar('wsl-temas', () => api().herramientas.promptWslTemas(d, u, p));
    if (l && programa.value === p && usuario.value === u) temas.value = l;
  }
}

onMounted(async () => {
  await cargarEstado();
  await cargarDetalle();
});
watch(distro, () => {
  panel.value = null;
  resultado.value = null;
  propuesto = false;
  void cargarDetalle();
});
watch([programa, usuario], () => {
  panel.value = null;
  resultado.value = null;
  void cargarProgramaYTemas();
});

function confirmarInstalar(): void {
  const d = distro.value;
  const c = comando.value;
  if (!d || !c) return;
  const p = programa.value;
  const dlg = dialog.warning({
    title: t.confirmarTitulo(NOMBRES[p], d),
    content: () =>
      h('div', { class: 'dlg-wsl' }, [
        h('p', t.confirmarTexto),
        h(
          'pre',
          {
            tabindex: 0,
            'data-testid': 'wsl-comando-dialogo',
            style: {
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              fontFamily: 'var(--fuente-mono)',
              fontSize: 'var(--wc-texto-xs)',
            },
          },
          c.comando,
        ),
      ]),
    positiveText: t.confirmarSi,
    negativeText: textos.acciones.cancelar,
    autoFocus: false,
    onPositiveClick: async () => {
      dlg.loading = true;
      const r = await ejecutar('wsl-instalar', () =>
        api().herramientas.promptWslInstalar(p, d, true),
      );
      dlg.loading = false;
      if (r) resultado.value = r.estado === 'instalado' ? t.instaladoOk : t.yaEstaba;
      await cargarDetalle();
    },
  });
}

async function verTema(tema: string | null): Promise<void> {
  const d = distro.value;
  const u = usuario.value;
  const p = programa.value;
  if (!d || !u) return;
  resultado.value = null;
  const v = await ejecutar('wsl-vista', () => api().herramientas.promptWslVistaTema(d, u, p, tema));
  if (v) panel.value = { modo: tema === null ? 'quitar' : 'poner', tema, vista: v };
}

async function verDeshacer(): Promise<void> {
  const d = distro.value;
  const u = usuario.value;
  if (!d || !u) return;
  resultado.value = null;
  const v = await ejecutar('wsl-vista', () =>
    api().herramientas.promptWslDeshacerVista(d, u, programa.value),
  );
  if (v) panel.value = { modo: 'deshacer', tema: null, vista: v };
}

async function escribir(): Promise<void> {
  const pn = panel.value;
  const d = distro.value;
  const u = usuario.value;
  if (!pn || !d || !u) return;
  const p = programa.value;
  const v = pn.vista;
  const r = await ejecutar('wsl-escribir', () =>
    pn.modo === 'deshacer'
      ? api().herramientas.promptWslDeshacer(d, u, p, v.huellaBase, v.huella, true)
      : api().herramientas.promptWslAplicarTema(d, u, p, pn.tema, v.huellaBase, v.huella, true),
  );
  if (!r) return;
  resultado.value =
    pn.modo === 'deshacer' ? ta.hechoDeshacer : r.respaldo ? ta.hechoCopia(r.respaldo) : ta.hecho;
  panel.value = null;
  await cargarDetalle();
}

function abrirTerminal(): void {
  const d = distro.value;
  if (d) void ejecutar('wsl-terminal', () => api().herramientas.wslAbrir(d));
}

function copiaDe(v: VistaTemaWsl | VistaDeshacerWsl): string {
  return 'copia' in v ? v.copia : '';
}
</script>

<template>
  <section class="wsl" aria-labelledby="prompt-wsl-titulo" data-testid="prompt-wsl">
    <h3 id="prompt-wsl-titulo" class="titulo">{{ t.titulo }}</h3>
    <p class="herr-tenue">{{ t.intro }}</p>

    <p v-if="estado && estado.estado === 'no-disponible'" class="herr-tenue" data-testid="wsl-sin">
      {{ t.sinWsl }}
    </p>
    <p
      v-else-if="estado && estado.estado === 'sin-distribuciones'"
      class="herr-tenue"
      data-testid="wsl-sin-distros"
    >
      {{ t.sinDistros }}
    </p>

    <template v-else-if="estado && distro">
      <div class="campos">
        <label class="campo">
          <span class="herr-etiqueta">{{ t.distro }}</span>
          <Desplegable
            v-model:value="distro"
            :options="opcionesDistro"
            size="small"
            data-testid="wsl-distro"
          />
        </label>
        <label v-if="detalle && opcionesUsuario.length > 0" class="campo">
          <span class="herr-etiqueta">{{ t.usuario }}</span>
          <Desplegable
            v-model:value="usuario"
            :options="opcionesUsuario"
            size="small"
            data-testid="wsl-usuario"
          />
        </label>
      </div>
      <p v-if="detalle && opcionesUsuario.length === 0" class="herr-tenue">{{ t.sinUsuarios }}</p>

      <div class="herr-etiqueta">{{ t.programa }}</div>
      <NRadioGroup v-model:value="programa" data-testid="wsl-programa">
        <NRadioButton v-for="p in PROGRAMAS" :key="p" :value="p">{{ NOMBRES[p] }}</NRadioButton>
      </NRadioGroup>

      <template v-if="detalle">
        <div class="herr-etiqueta">{{ t.necesarios }}</div>
        <div class="herr-fila">
          <NTag
            v-for="r in requisitos"
            :key="r"
            size="small"
            :bordered="false"
            :type="faltan.includes(r) ? 'warning' : 'success'"
          >
            {{ r }}: {{ faltan.includes(r) ? t.falta : t.hay }}
          </NTag>
        </div>

        <template v-if="faltan.length > 0">
          <p class="herr-tenue" data-testid="wsl-faltan">{{ t.faltan(faltan.join(', ')) }}</p>
          <div v-for="c in comandosFaltan" :key="c" class="cmd">
            <pre tabindex="0"><code>{{ c }}</code></pre>
            <NButton
              size="tiny"
              quaternary
              class="copiar"
              :aria-label="textos.acciones.copiar"
              :title="textos.acciones.copiar"
              @click="copiar(c)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
            </NButton>
          </div>
        </template>

        <template v-else-if="usuario">
          <NAlert
            :type="instalado ? 'success' : 'info'"
            :show-icon="false"
            :bordered="false"
            data-testid="wsl-estado-programa"
          >
            {{ instalado ? t.instalado(NOMBRES[programa]) : t.noInstalado(NOMBRES[programa]) }}
          </NAlert>

          <template v-if="!instalado && comando">
            <p class="herr-tenue">{{ t.comandoOficial }}</p>
            <div class="cmd">
              <pre tabindex="0" data-testid="wsl-comando"><code>{{ comando.comando }}</code></pre>
              <NButton
                size="tiny"
                quaternary
                class="copiar"
                :aria-label="textos.acciones.copiar"
                :title="textos.acciones.copiar"
                @click="copiar(comando.comando)"
              >
                <template #icon
                  ><NIcon><Copy /></NIcon
                ></template>
              </NButton>
            </div>
            <div class="herr-fila">
              <NButton
                type="primary"
                :loading="ocupado('wsl-instalar')"
                data-testid="wsl-aplicar"
                @click="confirmarInstalar"
              >
                {{ ocupado('wsl-instalar') ? t.instalando : t.aplicar }}
              </NButton>
            </div>
          </template>

          <template v-if="instalado">
            <div class="herr-etiqueta">{{ t.temas }}</div>
            <p v-if="temaEnUso" class="herr-tenue" data-testid="wsl-tema-en-uso">
              {{ t.temaEnUso(temaEnUso) }}
            </p>
            <p v-if="temas.length === 0" class="herr-tenue">{{ t.sinTemas }}</p>
            <template v-else>
              <Desplegable
                :value="panel?.tema ?? null"
                :options="opcionesTema"
                filterable
                size="small"
                :placeholder="t.elegirTema"
                data-testid="wsl-tema"
                @update:value="verTema"
              />
              <p class="herr-tenue">{{ t.temaAyuda }}</p>
            </template>
            <div class="herr-fila">
              <NButton
                v-if="temaEnUso"
                type="error"
                ghost
                :loading="ocupado('wsl-vista')"
                data-testid="wsl-quitar"
                @click="verTema(null)"
              >
                {{ t.quitar }}
              </NButton>
              <NButton
                ghost
                :loading="ocupado('wsl-vista')"
                data-testid="wsl-deshacer"
                @click="verDeshacer"
              >
                {{ ta.deshacer }}
              </NButton>
            </div>
          </template>

          <div v-if="panel" class="panel" data-testid="wsl-panel">
            <div class="herr-etiqueta">{{ ta.vistaPrevia }}</div>
            <NAlert
              v-if="panel.modo === 'deshacer'"
              type="warning"
              :show-icon="false"
              :bordered="false"
            >
              {{ ta.deshacerAviso(copiaDe(panel.vista)) }}
            </NAlert>
            <p v-if="!panel.vista.cambia" class="herr-tenue">{{ ta.sinCambios }}</p>
            <VistaDiff v-else :lineas="panel.vista.diff" :ruta="panel.vista.ruta" />
            <div class="herr-fila">
              <NButton
                type="primary"
                :disabled="!panel.vista.cambia"
                :loading="ocupado('wsl-escribir')"
                data-testid="wsl-escribir"
                @click="escribir"
              >
                {{ panel.modo === 'deshacer' ? ta.volverCopia : ta.escribir }}
              </NButton>
              <NButton @click="panel = null">{{ textos.acciones.cancelar }}</NButton>
            </div>
          </div>
        </template>
      </template>

      <div v-if="resultado" class="resultado">
        <p class="herr-ok" role="status" data-testid="wsl-resultado">{{ resultado }}</p>
        <p class="herr-tenue">{{ ta.nuevaTerminal }}</p>
      </div>

      <div class="herr-fila">
        <NButton type="primary" ghost data-testid="wsl-terminal" @click="abrirTerminal">
          {{ t.abrirTerminal }}
        </NButton>
      </div>
    </template>
  </section>
</template>

<style scoped>
.wsl {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  max-width: 760px;
  padding-top: var(--wc-esp-4);
  border-top: 1px solid rgba(128, 128, 128, 0.25);
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-md);
}
.campos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 200px;
}
.cmd {
  position: relative;
  width: 100%;
}
.cmd pre {
  margin: 0;
  padding: var(--wc-esp-3) var(--wc-esp-8) var(--wc-esp-3) var(--wc-esp-3);
  overflow: auto;
  border-radius: var(--wc-radio-md);
  background: rgba(128, 128, 128, 0.12);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.cmd code {
  font-family: inherit;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.copiar {
  position: absolute;
  top: 6px;
  right: 6px;
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  width: 100%;
}
.resultado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.resultado p {
  margin: 0;
}
</style>

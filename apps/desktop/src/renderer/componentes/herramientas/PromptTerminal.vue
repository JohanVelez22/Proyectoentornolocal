<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCollapse,
  NCollapseItem,
  NIcon,
  NRadioButton,
  NRadioGroup,
  NTooltip,
} from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import {
  PROGRAMAS_POR_SISTEMA,
  SISTEMAS_PROMPT,
  SITIOS_OFICIALES,
  SITIO_NERD_FONTS,
  guiaPrompt,
  sistemaPromptDe,
  type ProgramaPrompt,
  type SistemaPrompt,
} from '../../utilidades/guiaPrompts';
import OhMyPosh from './OhMyPosh.vue';
import PiezasTerminal from './PiezasTerminal.vue';
import PowerShell7 from './PowerShell7.vue';
import PromptWsl from './PromptWsl.vue';

/**
 * Prompt de terminal (G3s): guía con selector de sistema (Windows, macOS, Linux). El selector
 * FILTRA: solo se ve lo de ese sistema. Windows suma PowerShell 7 (instalar o actualizar con un
 * botón) y el panel guiado de Oh My Posh (F6, que sí instala y escribe el perfil con sus
 * comprobaciones, con tema oficial y fuente de las terminales); Linux en un Windows suma el de WSL
 * (G2t: Oh My Zsh y Oh My Bash dentro de una distribución, con confirmación). En un Linux o un Mac,
 * el panel guiado es el de Oh My Posh para Bash y Zsh; Oh My Zsh y Oh My Bash son solo comandos
 * oficiales para copiar y pegar, que esta guía no ejecuta. Los comandos y las páginas oficiales salen de `utilidades/guiaPrompts.ts`.
 */
const t = textos.herramientas.promptTerminal;
const { ejecutar } = useAccion();
const copiar = useCopiar();

const NOMBRES_SISTEMA: Record<SistemaPrompt, string> = {
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
};
const NOMBRES_PROGRAMA: Record<ProgramaPrompt, string> = {
  ohmyposh: 'Oh My Posh',
  ohmyzsh: 'Oh My Zsh',
  ohmybash: 'Oh My Bash',
};
const SHELL_DE: Record<ProgramaPrompt, string> = {
  ohmyposh: 'PowerShell',
  ohmyzsh: 'Zsh',
  ohmybash: 'Bash',
};

const detectado = sistemaPromptDe(navigator.platform);
const sistema = ref<SistemaPrompt>(detectado);
const programa = ref<ProgramaPrompt>(PROGRAMAS_POR_SISTEMA[detectado][0]!);
watch(sistema, (s) => {
  programa.value = PROGRAMAS_POR_SISTEMA[s][0]!;
});

const programas = computed(() => PROGRAMAS_POR_SISTEMA[sistema.value]);
/** Hay panel guiado (el sistema elegido es el de este equipo): la guía a mano va plegada debajo. */
const conPanel = computed(() => sistema.value === detectado);
const guia = computed(() => guiaPrompt(sistema.value, programa.value)!);

interface Paso {
  id: string;
  titulo: string;
  textos: string[];
  comandos: readonly string[];
  /** Segundo bloque opcional (volver a Bash en Linux). */
  extra?: { texto: string; comandos: readonly string[] };
}

const pasos = computed<Paso[]>(() => {
  const g = guia.value;
  const p = programa.value;
  const s = sistema.value;
  const requisitos =
    p === 'ohmyposh'
      ? t.reqWin
      : p === 'ohmybash'
        ? t.reqBash
        : s === 'macos'
          ? t.reqMac
          : t.reqZshLinux;
  const instalar = p === 'ohmyposh' ? t.instWin : p === 'ohmybash' ? t.instBash : t.instZsh;
  const fuente = s === 'windows' ? t.fuenteWin : s === 'macos' ? t.fuenteMac : t.fuenteLinux;
  const activar = p === 'ohmyposh' ? t.actWin : p === 'ohmybash' ? t.actBash : t.actZsh;
  const volver = p === 'ohmyposh' ? t.volWin : p === 'ohmybash' ? t.volBash : t.volZsh;
  return [
    { id: 'requisitos', titulo: t.requisitosTitulo, textos: [requisitos], comandos: g.requisitos },
    { id: 'instalar', titulo: t.instalarTitulo, textos: [instalar], comandos: g.instalar },
    { id: 'fuente', titulo: t.fuenteTitulo, textos: [t.fuenteTexto, fuente], comandos: g.fuente },
    { id: 'activar', titulo: t.activarTitulo, textos: [activar], comandos: g.activar },
    {
      id: 'volver',
      titulo: t.volverTitulo,
      textos: [volver],
      comandos: g.volver,
      ...(g.volverShell ? { extra: { texto: t.volShell, comandos: g.volverShell } } : {}),
    },
  ];
});

const sitios = computed(() => [
  ...programas.value.map((p) => SITIOS_OFICIALES[p]),
  SITIO_NERD_FONTS,
]);

function abrirSitio(url: string): void {
  void ejecutar('sitio', () => api().sistema.abrirUrl(url));
}
</script>

<template>
  <div class="herr prompt" data-testid="prompt-terminal">
    <p class="herr-tenue">{{ t.intro }}</p>

    <section class="bloque-sel">
      <div class="herr-etiqueta">{{ t.sistema }}</div>
      <div class="fila-sel">
        <NRadioGroup v-model:value="sistema" data-testid="prompt-sistema">
          <NRadioButton v-for="s in SISTEMAS_PROMPT" :key="s" :value="s">
            {{ NOMBRES_SISTEMA[s] }}
          </NRadioButton>
        </NRadioGroup>
        <NTooltip>
          <template #trigger>
            <NButton
              size="small"
              type="info"
              ghost
              data-testid="prompt-detectar"
              @click="sistema = detectado"
            >
              {{ t.detectar }}
            </NButton>
          </template>
          {{ t.detectarAyuda }}
        </NTooltip>
        <span class="herr-tenue" data-testid="prompt-detectado">{{
          t.detectado(NOMBRES_SISTEMA[detectado])
        }}</span>
      </div>
      <p v-if="sistema === 'linux' && detectado === 'windows'" class="herr-tenue">
        {{ t.notaWsl }}
      </p>
    </section>

    <section v-if="programas.length > 1" class="bloque-sel">
      <div class="herr-etiqueta">{{ t.shell }}</div>
      <NRadioGroup v-model:value="programa" data-testid="prompt-programa">
        <NRadioButton v-for="p in programas" :key="p" :value="p">
          {{ SHELL_DE[p] }} ({{ NOMBRES_PROGRAMA[p] }})
        </NRadioButton>
      </NRadioGroup>
      <p class="herr-tenue">{{ t.shellAyuda }}</p>
    </section>

    <NAlert type="info" data-testid="prompt-aviso">
      {{ t.aviso }}
    </NAlert>

    <template v-if="conPanel">
      <h3 class="titulo">{{ t.hacerloAqui }}</h3>
      <PowerShell7 v-if="detectado === 'windows'" />
      <OhMyPosh />
    </template>
    <template v-else-if="sistema === 'linux' && detectado === 'windows'">
      <h3 class="titulo">{{ t.hacerloAqui }}</h3>
      <PromptWsl />
    </template>

    <component :is="conPanel ? NCollapse : 'div'" class="pasos" data-testid="prompt-pasos">
      <component
        :is="conPanel ? NCollapseItem : 'div'"
        v-bind="conPanel ? { title: t.hacerloMano, name: 'mano' } : {}"
      >
        <div class="pasos-lista">
          <section
            v-for="p in pasos"
            :key="p.id"
            class="paso"
            :data-paso="p.id"
            :aria-labelledby="`prompt-${p.id}`"
          >
            <h3 :id="`prompt-${p.id}`" class="titulo">{{ p.titulo }}</h3>
            <p v-for="(tx, i) in p.textos" :key="i" class="texto">{{ tx }}</p>
            <div v-for="(c, i) in p.comandos" :key="i" class="cmd">
              <pre tabindex="0"><code>{{ c }}</code></pre>
              <NButton
                size="tiny"
                quaternary
                class="copiar wc-boton-herramienta"
                :aria-label="textos.acciones.copiar"
                :title="textos.acciones.copiar"
                @click="copiar(c)"
              >
                <template #icon
                  ><NIcon><Copy /></NIcon
                ></template>
              </NButton>
            </div>
            <template v-if="p.extra">
              <p class="texto">{{ p.extra.texto }}</p>
              <div v-for="(c, i) in p.extra.comandos" :key="i" class="cmd">
                <pre tabindex="0"><code>{{ c }}</code></pre>
                <NButton
                  size="tiny"
                  quaternary
                  class="copiar wc-boton-herramienta"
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
          </section>
        </div>
      </component>
    </component>

    <!-- Autocompletado, iconos e historial: sobre el equipo real (o una distribución de WSL). -->
    <PiezasTerminal seccion="personalizar" :sistema="sistema" />

    <section class="bloque-sel">
      <div class="herr-etiqueta">{{ t.oficial }}</div>
      <div class="herr-fila">
        <NButton
          v-for="s in sitios"
          :key="s.url"
          type="primary"
          ghost
          size="small"
          :data-testid="`prompt-sitio-${s.etiqueta}`"
          @click="abrirSitio(s.url)"
        >
          {{ s.etiqueta }}
        </NButton>
      </div>
    </section>
  </div>
</template>

<style scoped>
.prompt {
  max-width: 760px;
}
.bloque-sel {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
}
.fila-sel {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-3);
}
.titulo {
  margin: var(--wc-esp-3) 0 0;
  font-size: var(--wc-texto-md);
}
.pasos-lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.paso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: var(--wc-radio-md);
}
.paso .titulo {
  margin: 0;
}
.texto {
  margin: 0;
}
.cmd {
  position: relative;
}
.cmd pre {
  margin: 0;
  padding: var(--wc-esp-3) var(--wc-esp-8) var(--wc-esp-3) var(--wc-esp-3);
  overflow: auto;
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.12);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.cmd code {
  font-family: inherit;
  /* Los comandos largos se parten en líneas (solo en pantalla: al copiar sale el comando entero). */
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.copiar {
  position: absolute;
  top: 6px;
  right: 6px;
}
</style>

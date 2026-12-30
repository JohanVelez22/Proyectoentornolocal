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
import { NAlert, NButton, NRadioButton, NRadioGroup, NTag, NIcon } from 'naive-ui';
import { CloseOutline } from '@vicons/ionicons5';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { api } from '../../api';
import { mensajeDeError, useAccion } from '../../composables/useAccion';
import { solicitudes } from '../../composables/solicitudes';
import { useCronometro } from '../../composables/useCronometro';
import { textos } from '../../i18n';
import AvisoAcuerdosWinget from '../AvisoAcuerdosWinget.vue';
import LogoTecnologia from '../LogoTecnologia.vue';
import ProgresoInstalacion from '../ProgresoInstalacion.vue';
import { HERRAMIENTA_WSL, selectorInstalarPieza } from '../../utilidades/piezasWsl';
import AvisoSoloWsl from './AvisoSoloWsl.vue';
import ComandoPieza from './ComandoPieza.vue';
import VistaPreviaPieza from './VistaPreviaPieza.vue';
import VistaDiff from './VistaDiff.vue';

/**
 * Piezas de terminal (Personalizar terminal y Utilidades de terminal). Todo lo decide el núcleo:
 * aquí solo se muestra el estado, el comando EXACTO antes de instalar (con confirmación, progreso
 * y resultado) y la vista previa del bloque marcado antes de escribirlo. La confirmación y la vista
 * previa salen JUSTO DEBAJO del botón que las pidió (antes iban al principio o al final de la
 * lista, fuera de la vista: parecía que el botón no hacía nada). «Probar» abre una terminal externa.
 *
 * `sistema` (Personalizar terminal): el filtro de la guía. Solo se enseña lo de ese sistema: en
 * Windows lo nativo de Windows; en Linux, las distribuciones de WSL; otro sistema no se puede
 * instalar desde este equipo y solo se dice eso.
 */
type Sistema = 'windows' | 'linux' | 'macos';
const props = defineProps<{ seccion: 'personalizar' | 'utilidades'; sistema?: Sistema }>();

const t = textos.piezasTerminal.ui;
const tp = textos.piezasTerminal.piezas;
const ti = textos.piezasTerminal.integraciones;
const tpasos = textos.instalaciones.pasos;
const tf = textos.instalaciones.filtro;
const { ejecutar, leerDatos, ocupado } = useAccion();
const { segundos, empezar, parar } = useCronometro();

const NOMBRE_SISTEMA: Record<Sistema, string> = {
  windows: 'Windows',
  linux: 'Linux',
  macos: 'macOS',
};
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
  poshGit: 'git',
};

const destino = ref('local');
const estado = ref<EstadoPiezas | null>(null);
const comando = ref<ComandoMostrado | null>(null);
/** Resultado de la última acción, junto al elemento que la pidió (pieza o integración). */
const aviso = ref<{ en: string; texto: string; salida?: string } | null>(null);
const vista = ref<VistaIntegracion | null>(null);
const accionVista = ref<'poner' | 'quitar'>('poner');
const archivoDe = ref<Partial<Record<IdIntegracion, ArchivoShell>>>({});

async function cargar(): Promise<void> {
  const e = await leerDatos('estado', () => api().herramientas.terminalPiezasEstado(destino.value));
  if (e) estado.value = e;
}
onMounted(() => void cargar());

function limpiar(): void {
  comando.value = null;
  vista.value = null;
  aviso.value = null;
  lote.value = null;
}

async function cambiarDestino(d: string): Promise<void> {
  destino.value = d;
  limpiar();
  estado.value = null;
  await cargar();
}

/** «Instalar en WSL (distro)»: cambia el destino y lleva al botón de instalar de esa pieza. */
async function instalarEnWsl(id: IdPieza, nuevoDestino: string): Promise<void> {
  await cambiarDestino(nuevoDestino);
  await mostrar(selectorInstalarPieza(id));
}

/** «Instalar WSL primero»: abre Herramientas › WSL (con el «Volver» de siempre). */
function instalarWslPrimero(): void {
  solicitudes.herramienta = HERRAMIENTA_WSL;
}

/** Nombre del gestor; «oficial» es el script de la propia pieza (Oh My Zsh lleva su nombre). */
function nombreGestor(g: Gestor, id: IdPieza): string {
  return g === 'oficial' && id !== 'ohmyzsh' ? t.scriptOficial : NOMBRE_GESTOR[g];
}

/* ───────────── Filtro por sistema ───────────── */

/** Linux elegido en un Windows: se instala dentro de WSL (no en «Este equipo»). */
const linuxEnWsl = computed(() => props.sistema === 'linux' && estado.value?.sistema === 'windows');
/** Un sistema que no es el de este equipo ni se alcanza por WSL (macOS desde Windows, etc.). */
const otroSistema = computed(
  () =>
    !!props.sistema &&
    !!estado.value &&
    props.sistema !== estado.value.sistema &&
    !linuxEnWsl.value,
);
/** Destinos que se ofrecen: con el filtro de Windows, solo este equipo (WSL es Linux). */
const verLocal = computed(() => !linuxEnWsl.value);
const verWsl = computed(() => !props.sistema || linuxEnWsl.value);

// Dos fuentes que se comparan por valor: recargar el estado no borra lo que se está mostrando.
watch([() => props.sistema, () => estado.value?.distros.join('|')], () => {
  if (!estado.value) return;
  if (linuxEnWsl.value && destino.value === 'local' && estado.value.distros[0]) {
    void cambiarDestino(`wsl:${estado.value.distros[0]}`);
  } else if (!verWsl.value && destino.value !== 'local') {
    void cambiarDestino('local');
  } else {
    limpiar();
  }
});

const categorias = computed(() =>
  props.seccion === 'personalizar' ? (['pwsh', 'shell'] as const) : (['utilidad'] as const),
);
const piezasDe = (cats: readonly string[]): EstadoPieza[] =>
  (estado.value?.piezas ?? []).filter(
    (p) =>
      cats.includes(p.categoria) &&
      // Con filtro: solo lo que de verdad se usa en ese sistema (nada «solo en WSL» en Windows).
      (props.sistema ? p.disponible === 'si' : p.disponible !== 'no'),
  );
const visibleTodo = computed(
  () => !otroSistema.value && !(linuxEnWsl.value && destino.value === 'local'),
);
const principales = computed(() => (visibleTodo.value ? piezasDe(categorias.value) : []));
const efectos = computed(() =>
  props.seccion === 'utilidades' && visibleTodo.value ? piezasDe(['efecto']) : [],
);

/** Archivos del destino actual (los que el núcleo dio por existentes o creables). */
const archivosDestino = computed(() => estado.value?.archivos ?? []);
const integraciones = computed(() =>
  !visibleTodo.value
    ? []
    : (Object.values(INTEGRACIONES) as (typeof INTEGRACIONES)[IdIntegracion][])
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
function elegirArchivo(id: IdIntegracion, a: ArchivoShell): void {
  archivoDe.value[id] = a;
  if (vista.value?.integracion === id) vista.value = null;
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

/** Lleva a la vista (y al foco) el panel que acaba de aparecer bajo el botón. */
async function mostrar(selector: string): Promise<void> {
  await nextTick();
  const el = document.querySelector<HTMLElement>(selector);
  el?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  el?.focus?.({ preventScroll: true });
}

/* ───────────── Instalar una pieza ───────────── */

async function pedirComando(p: EstadoPieza, g: Gestor): Promise<void> {
  aviso.value = null;
  vista.value = null;
  lote.value = null;
  const c = await ejecutar(`cmd-${p.id}`, () =>
    api().herramientas.terminalPiezasComando(p.id, g, destino.value),
  );
  if (!c) return;
  comando.value = c;
  await mostrar(`[data-pieza="${p.id}"] [data-testid="piezas-comando"]`);
}

async function confirmarComando(): Promise<void> {
  const c = comando.value;
  if (!c) return;
  if (c.modo === 'app') {
    empezar();
    const r = await ejecutar('instalar', () =>
      api().herramientas.terminalPiezasInstalar(c.pieza, c.gestor, destino.value, true),
    );
    parar();
    if (!r) return;
    aviso.value = { en: c.pieza, texto: t.instaladoOk, salida: r.salida };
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
    aviso.value = { en: c.pieza, texto: t.terminalAbierta };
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
  if (ok) aviso.value = { en: p.id, texto: t.probando };
}

/* ───────────── Instalar todo lo que falta (en orden, con progreso) ───────────── */

type EstadoPaso = 'pendiente' | 'enCurso' | 'ok' | 'fallo';
interface PasoLote {
  pieza: IdPieza;
  nombre: string;
  gestor: Gestor;
  texto: string;
  acuerdos?: ComandoMostrado['acuerdos'];
  estado: EstadoPaso;
  detalle?: string;
}
const lote = ref<{ pasos: PasoLote[]; corriendo: boolean; terminado: boolean } | null>(null);

/** Lo que falta y se instala desde la app sin permisos (winget, Galería, Homebrew). */
const faltan = computed(() =>
  principales.value.filter((p) => p.disponible === 'si' && !p.instalado && p.gestores.length > 0),
);

async function prepararLote(): Promise<void> {
  comando.value = null;
  vista.value = null;
  aviso.value = null;
  const pasos: PasoLote[] = [];
  const ok = await ejecutar('lote-preparar', async () => {
    for (const p of faltan.value) {
      const c = await api().herramientas.terminalPiezasComando(p.id, p.gestores[0]!, destino.value);
      if (c.modo !== 'app') continue;
      pasos.push({
        pieza: p.id,
        nombre: p.nombre,
        gestor: c.gestor,
        texto: c.texto,
        ...(c.acuerdos ? { acuerdos: c.acuerdos } : {}),
        estado: 'pendiente',
      });
    }
    return true;
  });
  if (!ok) return;
  lote.value = { pasos, corriendo: false, terminado: false };
  await mostrar('[data-testid="piezas-lote"]');
}

const pasoActual = computed(() => {
  const l = lote.value;
  if (!l) return 0;
  return l.pasos.filter((p) => p.estado === 'ok' || p.estado === 'fallo').length;
});

async function ejecutarLote(): Promise<void> {
  const l = lote.value;
  if (!l || l.corriendo) return;
  l.corriendo = true;
  empezar();
  try {
    for (const p of l.pasos) {
      p.estado = 'enCurso';
      try {
        await api().herramientas.terminalPiezasInstalar(p.pieza, p.gestor, destino.value, true);
        p.estado = 'ok';
      } catch (e) {
        p.estado = 'fallo';
        p.detalle = mensajeDeError(e);
      }
    }
  } finally {
    parar();
    l.corriendo = false;
    l.terminado = true;
  }
  await cargar();
}

/* ───────────── Vista previa de una integración ───────────── */

async function previsualizar(id: IdIntegracion, archivo: ArchivoShell, accion: 'poner' | 'quitar') {
  aviso.value = null;
  comando.value = null;
  lote.value = null;
  const v = await ejecutar(`vista-${id}`, () =>
    api().herramientas.terminalPiezasVista(id, archivo, destino.value, accion),
  );
  if (!v) return;
  vista.value = v;
  accionVista.value = accion;
  await mostrar(`[data-integracion="${id}"] [data-testid="piezas-vista"]`);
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
  aviso.value = { en: v.integracion, texto: partes.join(' ') };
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

    <NAlert v-if="otroSistema && sistema" type="info" data-testid="piezas-otro-sistema">
      {{ tf.otroSistema(NOMBRE_SISTEMA[sistema]) }}
    </NAlert>

    <section v-else class="piezas-bloque">
      <div class="herr-etiqueta">{{ t.destino }}</div>
      <NRadioGroup :value="destino" data-testid="piezas-destino" @update:value="cambiarDestino">
        <NRadioButton v-if="verLocal" value="local">{{
          estado?.sistema === 'windows' ? t.esteEquipoWindows : t.esteEquipo
        }}</NRadioButton>
        <template v-if="verWsl">
          <NRadioButton v-for="d in estado?.distros ?? []" :key="d" :value="`wsl:${d}`">
            {{ t.wslDe(d) }}
          </NRadioButton>
        </template>
      </NRadioGroup>
      <p v-if="estado?.sistema === 'windows' && verLocal && verWsl" class="herr-tenue">
        {{ t.destinoAyuda }}
      </p>
      <p v-if="linuxEnWsl && estado?.distros.length === 0" class="herr-tenue">
        {{ tf.linuxSinWsl }}
      </p>
      <p
        v-else-if="!sistema && estado?.sistema === 'windows' && estado.distros.length === 0"
        class="herr-tenue"
      >
        {{ t.sinWsl }}
      </p>
      <p v-if="estado?.usuario" class="herr-tenue">{{ t.usuarioWsl(estado.usuario) }}</p>
      <p v-if="!estado && ocupado('estado')" class="herr-tenue">{{ t.cargando }}</p>
    </section>

    <NAlert v-if="aviso?.en === 'estado'" type="success" role="status" data-testid="piezas-aviso">
      {{ aviso.texto }}
    </NAlert>

    <template v-if="principales.length > 0">
      <h4 class="piezas-paso">
        {{ seccion === 'personalizar' ? t.seccionInstalar : t.seccionUtilidades }}
      </h4>

      <!-- Todo lo que falta, en orden: comandos a la vista, una confirmación y el avance. -->
      <div v-if="faltan.length > 0 && !lote" class="herr-fila">
        <NButton
          size="small"
          type="primary"
          ghost
          :loading="ocupado('lote-preparar')"
          data-testid="piezas-lote-preparar"
          @click="prepararLote"
        >
          {{ tpasos.boton(faltan.length) }}
        </NButton>
      </div>
      <section
        v-if="lote"
        class="piezas-bloque piezas-lote"
        data-testid="piezas-lote"
        tabindex="-1"
        :aria-busy="lote.corriendo"
      >
        <div class="herr-etiqueta">{{ tpasos.titulo }}</div>
        <p v-if="lote.pasos.length === 0" class="piezas-texto">{{ tpasos.nada }}</p>
        <template v-else>
          <p v-if="!lote.corriendo && !lote.terminado" class="piezas-texto">{{ tpasos.ayuda }}</p>
          <ol class="piezas-lista-pasos">
            <li
              v-for="p in lote.pasos"
              :key="p.pieza"
              :data-paso-lote="p.pieza"
              :data-estado="p.estado"
            >
              <div class="pieza-cabeza">
                <strong>{{ p.nombre }}</strong>
                <NTag
                  size="small"
                  :bordered="false"
                  :type="
                    p.estado === 'ok'
                      ? 'success'
                      : p.estado === 'fallo'
                        ? 'error'
                        : p.estado === 'enCurso'
                          ? 'info'
                          : 'default'
                  "
                >
                  {{ tpasos.estado[p.estado] }}
                </NTag>
              </div>
              <pre class="piezas-pre" tabindex="0"><code>{{ p.texto }}</code></pre>
              <AvisoAcuerdosWinget v-if="p.acuerdos" :acuerdos="p.acuerdos" sin-comando />
              <small v-if="p.detalle" class="piezas-error" role="alert">{{ p.detalle }}</small>
            </li>
          </ol>
          <div v-if="lote.corriendo">
            <p class="piezas-texto" data-testid="piezas-lote-progreso">
              {{ tpasos.progreso(Math.min(pasoActual + 1, lote.pasos.length), lote.pasos.length) }}
            </p>
            <ProgresoInstalacion clave="piezas" :segundos="segundos" />
          </div>
          <p
            v-else-if="lote.terminado"
            class="piezas-texto"
            role="status"
            data-testid="piezas-lote-fin"
          >
            {{
              tpasos.terminado(
                lote.pasos.filter((p) => p.estado === 'ok').length,
                lote.pasos.length,
              )
            }}
          </p>
        </template>
        <div v-if="!lote.corriendo" class="herr-fila">
          <NButton
            v-if="!lote.terminado && lote.pasos.length > 0"
            type="primary"
            size="small"
            data-testid="piezas-lote-confirmar"
            @click="ejecutarLote"
          >
            {{ tpasos.confirmar }}
          </NButton>
          <NButton ghost size="small" @click="lote = null">{{
            lote.terminado ? textos.acciones.cerrar : textos.acciones.cancelar
          }}</NButton>
        </div>
      </section>

      <ul class="piezas-lista">
        <li v-for="p in principales" :key="p.id" class="pieza" :data-pieza="p.id">
          <div class="pieza-info">
            <div class="pieza-cabeza">
              <LogoTecnologia :id="LOGO[p.id] ?? p.id" :tamano="20" />
              <strong>{{ p.nombre }}</strong>
              <NTag v-if="p.instalado" type="success" size="small">
                {{ p.version ? t.instalado(p.version) : t.instaladoSinVersion }}
              </NTag>
              <NTag v-else-if="p.disponible === 'si'" size="small">{{ t.noInstalado }}</NTag>
            </div>
            <p class="piezas-texto">{{ tp[p.id] }}</p>
            <p v-if="!sistema" class="herr-tenue piezas-texto">
              {{ t.funcionaEn }} {{ sistemas(p).join(' · ') }}
            </p>
            <AvisoSoloWsl
              v-if="p.disponible === 'solo-wsl'"
              :pieza="p.id"
              :distros="estado?.distros ?? []"
              @instalar-en-wsl="(d) => instalarEnWsl(p.id, d)"
              @instalar-wsl="instalarWslPrimero"
            />
            <div class="herr-fila">
              <template v-if="p.disponible === 'si' && !p.instalado">
                <NButton
                  v-for="g in p.gestores"
                  :key="g"
                  type="success"
                  size="small"
                  ghost
                  :loading="ocupado(`cmd-${p.id}`)"
                  :data-testid="`piezas-instalar-${p.id}-${g}`"
                  @click="pedirComando(p, g)"
                >
                  {{ t.instalarCon(nombreGestor(g, p.id)) }}
                </NButton>
                <small v-if="p.gestores.length === 0" class="herr-tenue">{{ t.sinGestor }}</small>
              </template>
              <NButton
                v-if="p.probar && p.instalado"
                type="info"
                ghost
                size="small"
                :data-testid="`piezas-probar-${p.id}`"
                @click="probar(p)"
              >
                {{ t.probar }}
              </NButton>
              <NButton type="primary" size="small" ghost @click="abrirWeb(p.web)">{{
                t.paginaOficial
              }}</NButton>
            </div>
            <ComandoPieza
              v-if="comando?.pieza === p.id"
              :comando="comando"
              :corriendo="ocupado('instalar') || ocupado('terminal')"
              :segundos="segundos"
              @confirmar="confirmarComando"
              @copiar="copiarComando"
              @cancelar="comando = null"
            />
            <NAlert
              v-if="aviso?.en === p.id"
              type="success"
              role="status"
              data-testid="piezas-aviso"
            >
              {{ aviso.texto }}
              <details v-if="aviso.salida?.trim()" class="piezas-salida">
                <summary>{{ textos.instalaciones.winget.verSalida }}</summary>
                <pre class="piezas-pre" tabindex="0">{{ aviso.salida }}</pre>
              </details>
            </NAlert>
          </div>
          <VistaPreviaPieza :id="p.id" class="pieza-vista" />
        </li>
      </ul>
    </template>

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
            @update:value="(a: ArchivoShell) => elegirArchivo(i.id, a)"
          >
            <NRadioButton v-for="a in i.opciones" :key="a.id" :value="a.id">
              {{ NOMBRE_ARCHIVO[a.id] }}
            </NRadioButton>
          </NRadioGroup>
          <div class="herr-fila">
            <NButton
              size="small"
              type="primary"
              ghost
              :loading="ocupado(`vista-${i.id}`)"
              :data-testid="`piezas-vista-${i.id}`"
              @click="previsualizar(i.id, archivoElegido(i.id, i.opciones), 'poner')"
            >
              {{ t.vistaPrevia }}
            </NButton>
            <NButton
              v-if="activa(i.id, archivoElegido(i.id, i.opciones))"
              type="error"
              size="small"
              @click="previsualizar(i.id, archivoElegido(i.id, i.opciones), 'quitar')"
            >
              <template #icon
                ><NIcon><CloseOutline /></NIcon
              ></template>
              {{ t.quitar }}
            </NButton>
          </div>

          <!-- La vista previa sale aquí mismo, bajo su botón. -->
          <section
            v-if="vista?.integracion === i.id"
            class="piezas-bloque piezas-vista"
            data-testid="piezas-vista"
            tabindex="-1"
          >
            <div class="herr-etiqueta">{{ t.vistaPrevia }}</div>
            <p v-if="!vista.cambia" class="herr-tenue piezas-texto">{{ t.sinCambios }}</p>
            <VistaDiff v-else :lineas="vista.diff" :ruta="vista.ruta" />
            <div class="herr-fila">
              <NButton
                :type="accionVista === 'quitar' ? 'error' : 'primary'"
                size="small"
                :disabled="!vista.cambia"
                :loading="ocupado('aplicar')"
                data-testid="piezas-aplicar"
                @click="aplicar"
              >
                <template v-if="accionVista === 'quitar'" #icon
                  ><NIcon><CloseOutline /></NIcon
                ></template>
                {{ accionVista === 'quitar' ? t.aplicarQuitar : t.aplicarPoner }}
              </NButton>
              <NButton ghost size="small" @click="vista = null">{{
                textos.acciones.cancelar
              }}</NButton>
            </div>
          </section>
          <NAlert v-if="aviso?.en === i.id" type="success" role="status" data-testid="piezas-aviso">
            {{ aviso.texto }}
          </NAlert>
        </li>
      </ul>
    </template>

    <template v-if="efectos.length > 0">
      <h4 class="piezas-paso">{{ t.seccionEfectos }}</h4>
      <p class="herr-tenue piezas-texto">{{ t.probarAyuda }}</p>
      <ul class="piezas-lista">
        <li v-for="p in efectos" :key="p.id" class="pieza" :data-pieza="p.id">
          <div class="pieza-info">
            <div class="pieza-cabeza">
              <LogoTecnologia :id="p.id" :tamano="20" />
              <strong>{{ p.nombre }}</strong>
              <NTag v-if="p.instalado" type="success" size="small">{{
                t.instaladoSinVersion
              }}</NTag>
              <NTag v-else-if="p.disponible === 'si'" size="small">{{ t.noInstalado }}</NTag>
            </div>
            <p class="piezas-texto">{{ tp[p.id] }}</p>
            <p class="herr-tenue piezas-texto">{{ t.funcionaEn }} {{ sistemas(p).join(' · ') }}</p>
            <AvisoSoloWsl
              v-if="p.disponible === 'solo-wsl'"
              :pieza="p.id"
              :distros="estado?.distros ?? []"
              @instalar-en-wsl="(d) => instalarEnWsl(p.id, d)"
              @instalar-wsl="instalarWslPrimero"
            />
            <div class="herr-fila">
              <template v-if="p.disponible === 'si' && !p.instalado">
                <NButton
                  v-for="g in p.gestores"
                  :key="g"
                  type="success"
                  size="small"
                  ghost
                  :data-testid="`piezas-instalar-${p.id}-${g}`"
                  @click="pedirComando(p, g)"
                >
                  {{ t.instalarCon(nombreGestor(g, p.id)) }}
                </NButton>
                <small v-if="p.gestores.length === 0" class="herr-tenue">{{ t.sinGestor }}</small>
              </template>
              <NButton
                v-if="p.probar && p.instalado"
                type="info"
                ghost
                size="small"
                :data-testid="`piezas-probar-${p.id}`"
                @click="probar(p)"
              >
                {{ t.probar }}
              </NButton>
              <NButton type="primary" size="small" ghost @click="abrirWeb(p.web)">
                {{ t.paginaOficial }}
              </NButton>
            </div>
            <ComandoPieza
              v-if="comando?.pieza === p.id"
              :comando="comando"
              :corriendo="ocupado('instalar') || ocupado('terminal')"
              :segundos="segundos"
              @confirmar="confirmarComando"
              @copiar="copiarComando"
              @cancelar="comando = null"
            />
            <NAlert
              v-if="aviso?.en === p.id"
              type="success"
              role="status"
              data-testid="piezas-aviso"
            >
              {{ aviso.texto }}
            </NAlert>
          </div>
          <VistaPreviaPieza :id="p.id" class="pieza-vista" />
        </li>
      </ul>
    </template>

    <div v-if="!otroSistema" class="herr-fila">
      <NButton type="info" ghost size="small" :loading="ocupado('estado')" @click="cargar">{{
        t.comprobar
      }}</NButton>
    </div>
    <p v-if="!otroSistema" class="herr-tenue piezas-texto">{{ t.nota }}</p>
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
.piezas-vista,
.piezas-lote {
  align-items: stretch;
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.piezas-texto {
  margin: 0;
}
.piezas-error {
  color: var(--wc-etiqueta-error);
}
.piezas-lista {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.piezas-lista-pasos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding-left: var(--wc-esp-6);
}
.piezas-lista-pasos li {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.pieza {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: var(--wc-radio-md);
}
/* El texto y los botones a la izquierda y la muestra a la derecha; en una ventana estrecha la
   muestra baja debajo de todo. */
.pieza:has(> .pieza-vista) {
  flex-direction: row;
  align-items: flex-start;
  gap: var(--wc-esp-4);
}
.pieza-info {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.pieza > .pieza-vista {
  flex: 0 0 280px;
  width: 280px;
}
@container (max-width: 640px) {
  .pieza:has(> .pieza-vista) {
    flex-direction: column;
    align-items: stretch;
  }
  .pieza > .pieza-vista {
    flex-basis: auto;
    width: auto;
  }
}
.pieza-cabeza {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.piezas-pre {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  overflow: auto;
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.12);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.piezas-salida {
  margin-top: var(--wc-esp-2);
}
</style>

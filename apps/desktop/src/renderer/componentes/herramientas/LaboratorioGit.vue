<script setup lang="ts">
import type {
  EstadoLaboratorio,
  IdArchivoLaboratorio,
  OrdenLaboratorio,
  ResultadoOrdenLaboratorio,
} from '@pel/core';
import { GitBranch, CheckmarkCircle } from '@vicons/ionicons5';
import { ArrowBack, ArrowForward } from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NIcon,
  NInput,
  NProgress,
  NRadioButton,
  NRadioGroup,
  NSpin,
  useMessage,
} from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { api } from '../../api';
import { textos } from '../../i18n';
import {
  claveDescripcion,
  type ClaveDescripcionOrden,
  ejecutarPaso,
  PASOS_CONFLICTO,
  PASO_ELEGIR,
  PASO_MERGE,
  vistaDelPaso,
  type Eleccion,
} from '../../utilidades/conflictoGuiado';
import { mensajeDeError } from '../../utilidades/errores';
import EstadoVacio from '../EstadoVacio.vue';
import Segmentos from '../Segmentos.vue';
import InstalarConWinget from '../InstalarConWinget.vue';

/**
 * Laboratorio de Git (D50): repositorio de práctica y remoto local en una carpeta propia de
 * WolfCore Dev. Cada botón es una orden de la lista cerrada del núcleo; aquí no hay shell ni rutas.
 *
 * Ronda de usuario: dos modos. «Ejercicio guiado» enseña UN paso a la vez con qué hace, por qué,
 * las órdenes que se ejecutarán y, pegado debajo, lo que respondió git y el historial; arriba, el
 * progreso (paso n de N) y «Anterior»/«Siguiente» para repasar. «Práctica libre» conserva los
 * botones de órdenes, con la salida fija a la vista mientras se baja por la lista.
 */
const t = textos.guias.git.lab;
const message = useMessage();
const modo = ref<'guiado' | 'libre'>('guiado');

const estado = ref<EstadoLaboratorio | null>(null);
const cargando = ref(true);
const ocupado = ref(false);
const resultado = ref<ResultadoOrdenLaboratorio | null>(null);
const grafo = ref('');

const mensaje = ref(t.mensajePorDefecto);
const rama = ref('rama-a');
const etiqueta = ref('v1.0');
const archivo = ref<IdArchivoLaboratorio>('notas.txt');
const texto = ref('');

const archivos = computed(() => estado.value?.archivos ?? []);

function cargarTexto(): void {
  texto.value = archivos.value.find((a) => a.id === archivo.value)?.contenido ?? '';
}

async function refrescar(): Promise<void> {
  estado.value = await api().laboratorioGit.estado();
  cargarTexto();
}

/** Tras instalar Git: el núcleo lo busca de nuevo (también en la carpeta de usuario). */
async function volverADetectar(): Promise<void> {
  try {
    await refrescar();
  } catch (e) {
    message.error(mensajeDeError(e));
  }
}

onMounted(async () => {
  try {
    await refrescar();
  } catch (e) {
    message.error(mensajeDeError(e));
  } finally {
    cargando.value = false;
  }
});

/** Hace algo con el laboratorio de una en una y muestra el error si lo hay. */
async function hacer(fn: () => Promise<void>): Promise<void> {
  if (ocupado.value) return;
  ocupado.value = true;
  try {
    await fn();
  } catch (e) {
    message.error(mensajeDeError(e));
  } finally {
    ocupado.value = false;
  }
}

function mostrar(r: ResultadoOrdenLaboratorio | null): void {
  if (!r) return;
  resultado.value = r;
  grafo.value = r.grafo;
}

function correr(o: OrdenLaboratorio): Promise<void> {
  return hacer(async () => {
    mostrar(await api().laboratorioGit.ejecutar(o));
    await refrescar();
  });
}

function guardar(): Promise<void> {
  return hacer(async () => {
    await api().laboratorioGit.escribirArchivo(archivo.value, texto.value);
    await refrescar();
    message.success(t.archivos.guardado);
  });
}

function reiniciar(): Promise<void> {
  return hacer(async () => {
    estado.value = await api().laboratorioGit.reiniciar();
    resultado.value = null;
    grafo.value = '';
    pasoHecho.value = -1;
    vistoPaso.value = 0;
    salidasPaso.value = {};
    grafosPaso.value = {};
    // El aviso de un paso fallido y lo elegido eran del intento anterior.
    eleccion.value = null;
    fallo.value = false;
    cargarTexto();
    message.success(t.reiniciado);
  });
}

function elegirArchivo(id: IdArchivoLaboratorio): void {
  archivo.value = id;
  cargarTexto();
}

interface Boton {
  etiqueta: string;
  orden: () => OrdenLaboratorio;
  id: string;
}
/** Lo que hace la orden, en una frase corta y entre paréntesis (con un espacio delante, para que se copie bien). */
const conParentesis = (c: ClaveDescripcionOrden): string => ` (${t.descripciones[c]})`;
interface Grupo {
  id: 'basico' | 'ramas' | 'guardar' | 'remoto';
  botones: Boton[];
}

const grupos = computed<Grupo[]>(() => [
  {
    id: 'basico',
    botones: [
      { id: 'init', etiqueta: 'git init', orden: () => ({ cmd: 'init' }) },
      { id: 'status', etiqueta: 'git status', orden: () => ({ cmd: 'status' }) },
      {
        id: 'add',
        etiqueta: `git add ${archivo.value}`,
        orden: () => ({ cmd: 'add', archivo: archivo.value }),
      },
      { id: 'add-todo', etiqueta: 'git add .', orden: () => ({ cmd: 'add', archivo: 'todo' }) },
      {
        id: 'commit',
        etiqueta: 'git commit -m',
        orden: () => ({ cmd: 'commit', mensaje: mensaje.value }),
      },
      {
        id: 'log',
        etiqueta: 'git log --oneline --graph --all --decorate',
        orden: () => ({ cmd: 'log' }),
      },
      { id: 'diff', etiqueta: 'git diff', orden: () => ({ cmd: 'diff' }) },
      {
        id: 'diff-staged',
        etiqueta: 'git diff --staged',
        orden: () => ({ cmd: 'diff', preparado: true }),
      },
    ],
  },
  {
    id: 'ramas',
    botones: [
      { id: 'branch', etiqueta: 'git branch', orden: () => ({ cmd: 'branch' }) },
      {
        id: 'branch-n',
        etiqueta: `git branch ${rama.value}`,
        orden: () => ({ cmd: 'branch', nombre: rama.value }),
      },
      {
        id: 'switch',
        etiqueta: `git switch ${rama.value}`,
        orden: () => ({ cmd: 'switch', nombre: rama.value }),
      },
      {
        id: 'switch-c',
        etiqueta: `git switch -c ${rama.value}`,
        orden: () => ({ cmd: 'switch', nombre: rama.value, crear: true }),
      },
      {
        id: 'merge',
        etiqueta: `git merge ${rama.value}`,
        orden: () => ({ cmd: 'merge', nombre: rama.value }),
      },
      {
        id: 'merge-abort',
        etiqueta: 'git merge --abort',
        orden: () => ({ cmd: 'merge', abortar: true }),
      },
    ],
  },
  {
    id: 'guardar',
    botones: [
      { id: 'stash', etiqueta: 'git stash push', orden: () => ({ cmd: 'stash', accion: 'push' }) },
      {
        id: 'stash-list',
        etiqueta: 'git stash list',
        orden: () => ({ cmd: 'stash', accion: 'list' }),
      },
      {
        id: 'stash-pop',
        etiqueta: 'git stash pop',
        orden: () => ({ cmd: 'stash', accion: 'pop' }),
      },
      {
        id: 'restore',
        etiqueta: `git restore ${archivo.value}`,
        orden: () => ({ cmd: 'restore', archivo: archivo.value }),
      },
      {
        id: 'restore-staged',
        etiqueta: `git restore --staged ${archivo.value}`,
        orden: () => ({ cmd: 'restore', archivo: archivo.value, preparado: true }),
      },
      {
        id: 'reset-soft',
        etiqueta: 'git reset --soft HEAD~1',
        orden: () => ({ cmd: 'reset-soft' }),
      },
      { id: 'revert', etiqueta: 'git revert HEAD', orden: () => ({ cmd: 'revert' }) },
    ],
  },
  {
    id: 'remoto',
    botones: [
      {
        id: 'remote-add',
        etiqueta: 'git remote add origin',
        orden: () => ({ cmd: 'remote', accion: 'add' }),
      },
      {
        id: 'remote-v',
        etiqueta: 'git remote -v',
        orden: () => ({ cmd: 'remote', accion: 'ver' }),
      },
      { id: 'fetch', etiqueta: 'git fetch', orden: () => ({ cmd: 'fetch' }) },
      { id: 'pull', etiqueta: 'git pull', orden: () => ({ cmd: 'pull' }) },
      { id: 'push', etiqueta: 'git push -u origin HEAD', orden: () => ({ cmd: 'push' }) },
      {
        id: 'push-tags',
        etiqueta: 'git push origin --tags',
        orden: () => ({ cmd: 'push', etiquetas: true }),
      },
      { id: 'tag', etiqueta: 'git tag', orden: () => ({ cmd: 'tag' }) },
      {
        id: 'tag-n',
        etiqueta: `git tag ${etiqueta.value}`,
        orden: () => ({ cmd: 'tag', nombre: etiqueta.value }),
      },
    ],
  },
]);

// ---- Ejercicio guiado: un conflicto ----
const pasoHecho = ref(-1);
const eleccion = ref<Eleccion | null>(null);
const opcionesEleccion = computed(() =>
  ELECCIONES.map((e) => ({
    valor: e as Eleccion | '',
    etiqueta: t.conflicto.elegir[e],
    prueba: `lab-elegir-${e}`,
  })),
);
const fallo = ref(false);
const siguiente = computed(() => pasoHecho.value + 1);
/** Paso que se está viendo (el siguiente por hacer o uno ya hecho que se repasa). */
const vistoPaso = ref(0);
/** Lo que respondió git en cada paso hecho y el historial que dejó (para repasarlo). */
const salidasPaso = ref<Record<number, ResultadoOrdenLaboratorio[]>>({});
const grafosPaso = ref<Record<number, string>>({});
const textoConflicto = computed(
  () => archivos.value.find((a) => a.id === 'colores.txt')?.contenido ?? '',
);
const terminado = computed(() => siguiente.value >= PASOS_CONFLICTO);
const pasoActual = computed(() => t.conflicto.pasos[vistoPaso.value]!);
const accionesVistas = computed(() =>
  vistaDelPaso(
    vistoPaso.value,
    vistoPaso.value === PASO_ELEGIR ? (eleccion.value ?? undefined) : undefined,
  ),
);
const porcentaje = computed(() =>
  Math.round((Math.min(siguiente.value, PASOS_CONFLICTO) / PASOS_CONFLICTO) * 100),
);
/** El contenido que se escribe, en una sola línea («color: verde / color: rojo»). */
const enLinea = (texto: string): string => texto.split('\n').join(' / ');

function correrPaso(): Promise<void> {
  const paso = siguiente.value;
  if (paso === PASO_ELEGIR && !eleccion.value) return Promise.resolve();
  return hacer(async () => {
    const r = await ejecutarPaso(api().laboratorioGit, paso, eleccion.value ?? undefined);
    mostrar(r.ultimo);
    await refrescar();
    fallo.value = r.fallo;
    salidasPaso.value = { ...salidasPaso.value, [paso]: r.todos };
    grafosPaso.value = { ...grafosPaso.value, [paso]: grafo.value };
    if (!r.fallo) pasoHecho.value = paso;
    if (paso === 0) archivo.value = 'colores.txt';
    cargarTexto();
  });
}

/** Ir a un paso ya hecho (para repasarlo) o al siguiente por hacer; nunca más allá. */
function irAPaso(i: number): void {
  if (i < 0 || i > Math.min(siguiente.value, PASOS_CONFLICTO - 1)) return;
  vistoPaso.value = i;
}

function reempezar(): Promise<void> {
  eleccion.value = null;
  fallo.value = false;
  pasoHecho.value = -1;
  return reiniciar();
}

const ELECCIONES: Eleccion[] = ['mia', 'otra', 'ambas'];
</script>

<template>
  <div class="lab">
    <p class="herr-tenue">{{ t.intro }}</p>

    <div v-if="cargando" class="centro"><NSpin size="small" /> {{ t.cargando }}</div>

    <EstadoVacio
      v-else-if="!estado?.disponible"
      :icono="GitBranch"
      :titulo="t.sinGit.titulo"
      :texto="t.sinGit.texto"
      data-testid="lab-sin-git"
    >
      <!-- Git con un botón (winget, solo para el usuario); después se vuelve a detectar sin reiniciar. -->
      <InstalarConWinget app="git" @instalado="volverADetectar" />
    </EstadoVacio>

    <template v-else>
      <div class="herr-fila">
        <NButton
          size="small"
          type="warning"
          ghost
          :disabled="ocupado"
          :title="t.reiniciarAyuda"
          data-testid="lab-reiniciar"
          @click="reiniciar"
        >
          {{ t.reiniciar }}
        </NButton>
        <span v-if="estado.version" class="herr-tenue">{{ t.version(estado.version) }}</span>
      </div>

      <NRadioGroup v-model:value="modo" size="small" :aria-label="t.modos" data-testid="lab-modo">
        <NRadioButton value="guiado" data-tono="ok">{{ t.modoGuiado }}</NRadioButton>
        <NRadioButton value="libre" data-tono="info">{{ t.modoLibre }}</NRadioButton>
      </NRadioGroup>

      <section v-if="modo === 'guiado'" class="conflicto" data-testid="lab-conflicto">
        <header class="guia-cab">
          <div>
            <h4>{{ t.conflicto.titulo }}</h4>
            <p class="herr-tenue">{{ t.conflicto.intro }}</p>
          </div>
          <NButton
            v-if="pasoHecho >= 0"
            type="warning"
            size="small"
            ghost
            :disabled="ocupado"
            @click="reempezar"
          >
            {{ t.conflicto.reempezar }}
          </NButton>
        </header>

        <div class="progreso" data-testid="lab-progreso">
          <strong>{{ t.conflicto.paso(vistoPaso + 1, PASOS_CONFLICTO) }}</strong>
          <NProgress
            type="line"
            :percentage="porcentaje"
            :show-indicator="false"
            :height="8"
            :aria-label="
              t.conflicto.progreso(Math.min(siguiente, PASOS_CONFLICTO), PASOS_CONFLICTO)
            "
          />
          <ol class="puntos">
            <li v-for="(p, i) in t.conflicto.pasos" :key="i">
              <button
                type="button"
                class="punto-paso"
                :class="{ hecho: i <= pasoHecho, visto: i === vistoPaso }"
                :disabled="i > siguiente || ocupado"
                :aria-current="i === vistoPaso ? 'step' : undefined"
                :aria-label="`${t.conflicto.paso(i + 1, PASOS_CONFLICTO)} · ${p.titulo}`"
                :title="p.titulo"
                @click="irAPaso(i)"
              >
                {{ i + 1 }}
              </button>
            </li>
          </ol>
        </div>

        <article class="paso" :data-paso="vistoPaso">
          <div class="paso-cab">
            <h5>{{ pasoActual.titulo }}</h5>
            <span v-if="vistoPaso <= pasoHecho" class="ok"
              ><NIcon class="wc-icono-texto" aria-hidden="true"><CheckmarkCircle /></NIcon>
              {{ t.conflicto.hecho }}</span
            >
          </div>
          <div class="explica">
            <div>
              <span class="herr-etiqueta">{{ t.conflicto.queHace }}</span>
              <p>{{ pasoActual.texto }}</p>
            </div>
            <div>
              <span class="herr-etiqueta">{{ t.conflicto.porQueTitulo }}</span>
              <p>{{ t.conflicto.porQue[vistoPaso] }}</p>
            </div>
          </div>

          <template v-if="vistoPaso === siguiente && vistoPaso === PASO_ELEGIR">
            <pre v-if="textoConflicto" class="marcas">{{ textoConflicto }}</pre>
            <Segmentos
              :model-value="eleccion ?? ''"
              :opciones="opcionesEleccion"
              :etiqueta="t.conflicto.titulo"
              @update:model-value="(e) => (eleccion = e as Eleccion)"
            />
          </template>

          <span class="herr-etiqueta">{{ t.conflicto.ordenes }}</span>
          <ul class="ordenes-paso" data-testid="lab-ordenes-paso">
            <li v-for="(a, i) in accionesVistas" :key="i">
              <template v-if="a.tipo === 'orden'"
                ><code>$ {{ a.texto }}</code>
                <span class="herr-tenue desc-orden">{{ conParentesis(a.clave) }}</span></template
              >
              <span v-else-if="a.tipo === 'escribir'" class="herr-tenue">{{
                t.conflicto.escribe(a.archivo, enLinea(a.contenido))
              }}</span>
              <span v-else class="herr-tenue">{{ t.conflicto.reinicia }}</span>
            </li>
            <li v-if="!accionesVistas.length" class="herr-tenue">{{ t.conflicto.eligeAntes }}</li>
          </ul>

          <div v-if="vistoPaso === siguiente && !terminado" class="herr-fila">
            <NButton
              type="primary"
              :loading="ocupado"
              :disabled="ocupado || (vistoPaso === PASO_ELEGIR && !eleccion)"
              :data-testid="`lab-paso-${vistoPaso}`"
              @click="correrPaso"
            >
              {{ t.conflicto.ejecutar }}
            </NButton>
          </div>

          <div class="resultado-paso" aria-live="polite">
            <div class="grupo">
              <strong>{{ t.conflicto.resultado }}</strong>
              <div class="bloque" data-testid="lab-salida-paso">
                <pre
                  v-if="salidasPaso[vistoPaso]?.length"
                ><template v-for="(r, i) in salidasPaso[vistoPaso]" :key="i"><span class="cmd">$ {{ r.orden }}</span>
{{ r.salida }}<span v-if="r.codigo !== 0" class="cod"> ({{ t.codigo(r.codigo) }})</span>
</template></pre>
                <pre v-else class="vacio">{{ t.conflicto.sinResultado }}</pre>
              </div>
              <p v-if="vistoPaso === PASO_MERGE && vistoPaso <= pasoHecho" class="herr-tenue">
                {{ t.conflicto.esperado }}
              </p>
              <NAlert v-if="fallo && vistoPaso === siguiente" type="error">
                {{ t.conflicto.fallo }}
              </NAlert>
            </div>
            <div class="grupo">
              <strong>{{ t.historial }}</strong>
              <div class="bloque" data-testid="lab-historial-paso">
                <pre v-if="grafosPaso[vistoPaso] ?? grafo">{{
                  grafosPaso[vistoPaso] ?? grafo
                }}</pre>
                <pre v-else class="vacio">{{ t.historialVacio }}</pre>
              </div>
            </div>
          </div>
        </article>

        <NAlert
          v-if="terminado && vistoPaso === PASOS_CONFLICTO - 1"
          type="success"
          data-testid="lab-final"
          >{{ t.conflicto.final }}</NAlert
        >

        <nav class="navegacion">
          <NButton
            ghost
            class="wc-boton-neutro"
            :disabled="vistoPaso === 0 || ocupado"
            data-testid="lab-anterior"
            @click="irAPaso(vistoPaso - 1)"
          >
            <template #icon
              ><NIcon><ArrowBack /></NIcon
            ></template>
            {{ t.conflicto.anterior }}
          </NButton>
          <NButton
            :type="vistoPaso <= pasoHecho ? 'primary' : 'default'"
            :disabled="vistoPaso >= Math.min(siguiente, PASOS_CONFLICTO - 1) || ocupado"
            icon-placement="right"
            data-testid="lab-siguiente"
            @click="irAPaso(vistoPaso + 1)"
          >
            <template #icon
              ><NIcon><ArrowForward /></NIcon
            ></template>
            {{ t.conflicto.siguiente }}
          </NButton>
        </nav>
      </section>

      <div v-else class="cuadricula">
        <section class="columna" :aria-label="t.ordenes">
          <div class="campos">
            <label
              >{{ t.mensaje }}<NInput v-model:value="mensaje" size="small" maxlength="200"
            /></label>
            <label>{{ t.rama }}<NInput v-model:value="rama" size="small" maxlength="61" /></label>
            <label
              >{{ t.etiqueta }}<NInput v-model:value="etiqueta" size="small" maxlength="30"
            /></label>
          </div>
          <div v-for="g in grupos" :key="g.id" class="grupo">
            <strong>{{ t.grupos[g.id] }}</strong>
            <div class="botones">
              <NButton
                v-for="b in g.botones"
                :key="b.id"
                type="primary"
                size="tiny"
                ghost
                :disabled="ocupado"
                :data-testid="`lab-${b.id}`"
                @click="correr(b.orden())"
              >
                <code>{{ b.etiqueta }}</code>
                <span class="desc-orden" data-testid="lab-desc">{{
                  conParentesis(claveDescripcion(b.orden()))
                }}</span>
              </NButton>
            </div>
          </div>

          <div class="grupo">
            <strong>{{ t.archivos.titulo }}</strong>
            <span class="herr-tenue">{{ t.archivos.ayuda }}</span>
            <Segmentos
              class="nombres"
              :model-value="archivo"
              :opciones="archivos.map((a) => ({ valor: a.id, etiqueta: a.id }))"
              :etiqueta="t.archivos.titulo"
              @update:model-value="elegirArchivo"
            />
            <textarea
              v-model="texto"
              class="area"
              rows="5"
              maxlength="2000"
              spellcheck="false"
              :aria-label="t.archivos.areaTexto(archivo)"
              data-testid="lab-archivo"
            />
            <div>
              <NButton
                size="small"
                type="success"
                ghost
                :disabled="ocupado"
                data-testid="lab-guardar"
                @click="guardar"
              >
                {{ t.archivos.guardar }}
              </NButton>
            </div>
          </div>
        </section>

        <section class="columna fija">
          <div class="grupo">
            <strong>{{ t.salida }}</strong>
            <div class="bloque" data-testid="lab-salida">
              <pre v-if="resultado"><span class="cmd">$ {{ resultado.orden }}</span>
{{ resultado.salida }}</pre>
              <pre v-else class="vacio">{{ t.salidaVacia }}</pre>
            </div>
            <span v-if="resultado" class="herr-tenue">
              {{ t.codigo(resultado.codigo)
              }}<template v-if="resultado.truncada"> · {{ t.truncada }}</template>
            </span>
          </div>
          <div class="grupo">
            <strong>{{ t.historial }}</strong>
            <div class="bloque" data-testid="lab-historial">
              <pre v-if="grafo">{{ grafo }}</pre>
              <pre v-else class="vacio">{{ t.historialVacio }}</pre>
            </div>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.lab {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.centro {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.cuadricula {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--wc-esp-4);
  align-items: start;
}
@media (max-width: 900px) {
  .cuadricula {
    grid-template-columns: minmax(0, 1fr);
  }
}
.columna {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  min-width: 0;
}
.campos {
  display: grid;
  /* Sin recortar el mensaje del commit en una ventana estrecha: pasa a dos filas. */
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: var(--wc-esp-2);
}
.campos label {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12px;
}
.grupo {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.botones {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.botones code {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
}
.desc-orden {
  margin-left: 6px;
  font-size: var(--wc-texto-xs);
  opacity: 0.75;
}
.area {
  width: 100%;
  box-sizing: border-box;
  padding: var(--wc-esp-2);
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.35);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font-family: var(--fuente-mono);
  font-size: 12.5px;
  resize: vertical;
}
.bloque pre {
  margin: 0;
  padding: 10px var(--wc-esp-3);
  min-height: 60px;
  max-height: 260px;
  overflow: auto;
  border-radius: 8px;
  background: rgba(var(--wc-tinte-rgb), 0.12);
  font-family: var(--fuente-mono);
  font-size: 12.5px;
  white-space: pre;
}
.bloque .vacio {
  opacity: 0.65;
  white-space: pre-wrap;
}
.cmd {
  font-weight: 700;
}
.fija {
  position: sticky;
  top: 0;
  z-index: 1;
  align-self: start;
}
.conflicto {
  border: 1px solid rgba(var(--wc-tinte-rgb), 0.25);
  border-radius: 10px;
  padding: var(--wc-esp-3) var(--wc-esp-4);
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.guia-cab {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--wc-esp-3);
}
.guia-cab h4,
.guia-cab p {
  margin: 0;
}
.progreso {
  display: grid;
  grid-template-columns: auto minmax(120px, 1fr) auto;
  align-items: center;
  gap: var(--wc-esp-3);
}
.puntos {
  display: flex;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.punto-paso {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid rgba(var(--wc-tinte-rgb), 0.45);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.punto-paso.hecho {
  border-color: var(--n-success-color, #18a058);
  background: rgba(24, 160, 88, 0.15);
}
.punto-paso.visto {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.punto-paso:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.paso {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3) var(--wc-esp-4);
  border-radius: 8px;
  background: rgba(var(--wc-tinte-rgb), 0.06);
}
.paso h5 {
  margin: 0;
  font-size: var(--wc-texto-md);
}
.explica {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--wc-esp-3);
}
.explica p {
  margin: var(--wc-esp-1) 0 0;
  font-size: 13px;
}
.ordenes-paso {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.ordenes-paso code {
  font-family: var(--fuente-mono);
  font-size: 13px;
}
.resultado-paso {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: var(--wc-esp-3);
}
@media (max-width: 900px) {
  .explica,
  .resultado-paso,
  .progreso {
    grid-template-columns: minmax(0, 1fr);
  }
}
.cod {
  opacity: 0.8;
}
.navegacion {
  display: flex;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.paso-cab {
  display: flex;
  gap: var(--wc-esp-2);
  align-items: center;
}
.ok {
  color: var(--n-success-color, #18a058);
  font-size: 12px;
}
.marcas {
  margin: 0 0 6px;
  padding: var(--wc-esp-2) 10px;
  border-radius: 8px;
  background: rgba(var(--wc-tinte-rgb), 0.12);
  font-family: var(--fuente-mono);
  font-size: 12.5px;
}
</style>

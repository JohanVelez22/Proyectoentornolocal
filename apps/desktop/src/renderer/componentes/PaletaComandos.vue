<script setup lang="ts">
import { atajoEnCampo } from '../utilidades/historial';
import {
  Albums,
  ArrowForward,
  ChevronBack,
  ChevronForward,
  Construct,
  EyeOutline,
  HelpCircleOutline,
  LogoGithub,
  Search,
  Settings,
  Toggle,
} from '@vicons/ionicons5';
import { NIcon, NInput, NModal } from 'naive-ui';
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
  type Component,
} from 'vue';
import { useRouter, type RouteLocationRaw } from 'vue-router';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { useOperacionWorkspace } from '../composables/useOperacionWorkspace';
import { solicitudes } from '../composables/solicitudes';
import { IDIOMAS, idioma, textos } from '../i18n';
import { ACCESOS_NAV, SECCIONES_NAV } from '../navegacion';
import { destinoIa, MOTORES_LOCALES } from '../rutas';
import { usePreferencias, type TemaUi } from '../stores/preferencias';
import { nombreTema } from '../utilidades/nombreTema';
import { useServicios } from '../stores/servicios';
import { useSitios } from '../stores/sitios';
import { useWorkspaces } from '../stores/workspaces';
import { accionPrincipal } from '../utilidades/workspaces';
import { ICONOS_NAV } from '../utilidades/iconosNav';
import { CLAVES_TECNICAS, resolverHerramienta } from '../utilidades/herramientasSecciones';
import {
  agruparComandos,
  comandoNuevoProyecto,
  filtrarComandos,
  moverSeleccion,
  type Comando,
  type GrupoComando,
} from '../utilidades/paleta';
import { destinoServicio, destinoSitio, destinoVersion } from '../utilidades/foco';
import { ordenarSitios, urlLocal } from '../utilidades/sitios';
import { SERVICIOS_CON_VERSIONES } from '../stores/versiones';

/**
 * Paleta de comandos (Ctrl+K): ir a pantallas, encender o apagar servicios, abrir sitios, traer
 * cambios, abrir herramientas y clonar desde GitHub. Un comando solo corre con Enter o un clic.
 */
const t = textos.paleta;
const router = useRouter();
const servicios = useServicios();
const sitios = useSitios();
const preferencias = usePreferencias();
const { ejecutar } = useAccion();
const workspaces = useWorkspaces();
const { operar: operarWorkspace } = useOperacionWorkspace();

const consulta = ref('');
const seleccion = ref(0);
const lista = ref<HTMLElement | null>(null);

const visible = computed({
  get: () => solicitudes.paleta,
  set: (v: boolean) => {
    solicitudes.paleta = v;
  },
});

function ir(nombre: string): void {
  void router.push({ name: nombre });
}
/** Navega a una tarjeta concreta: la pantalla se desplaza hasta ella y la resalta (D41). */
function irA(destino: RouteLocationRaw): void {
  void router.push(destino);
}

/**
 * Perfil de uso (P5): la paleta llega también a lo que el perfil oculta. Cada módulo o herramienta
 * oculto se marca «Oculto en su perfil» y lleva al lado la orden que lo vuelve a mostrar.
 */
const t5 = textos.p5;
function mostrarEnPerfil(tipo: 'modulo' | 'herramienta', id: string): void {
  void ejecutar(`perfil-${tipo}-${id}`, () => preferencias.cambiarVisibilidad(tipo, id, true));
}

const comandos = computed<Comando[]>(() => {
  const r: Comando[] = [];
  for (const k of SECCIONES_NAV) {
    const oculto = !preferencias.moduloVisible(k);
    r.push({
      id: `ir-${k}`,
      grupo: 'navegacion',
      icono: ICONOS_NAV[k],
      titulo: textos.nav[k],
      detalle: oculto ? t5.ocultoEnPerfil : undefined,
      // «Control remoto» (P11) se sigue encontrando por el nombre de sus dos canales.
      claves: k === 'telegram' ? 'telegram whatsapp remoto remote bot' : k,
      ejecutar: () => ir(k),
    });
    if (oculto) {
      r.push({
        id: `mostrar-modulo-${k}`,
        grupo: 'navegacion',
        icono: EyeOutline,
        titulo: t5.mostrarEnMenu(textos.nav[k]),
        detalle: t5.ocultoEnPerfil,
        claves: `${k} show mostrar perfil profile`,
        ejecutar: () => mostrarEnPerfil('modulo', k),
      });
    }
  }
  // PHP y Agentes ya no tienen entrada en la barra lateral: la paleta sigue llevando a ellos.
  for (const a of ACCESOS_NAV) {
    r.push({
      id: `ir-${a.id}`,
      grupo: 'navegacion',
      icono: ICONOS_NAV[a.id],
      titulo: textos.nav[a.id],
      claves: a.id,
      ejecutar: () => irA(a.destino),
    });
  }
  // IA › Local tiene dos subpestañas (Ollama y LM Studio): la paleta lleva a cada una.
  for (const m of MOTORES_LOCALES) {
    r.push({
      id: `ir-ia-local-${m}`,
      grupo: 'navegacion',
      icono: ICONOS_NAV.ia,
      titulo: m === 'ollama' ? textos.q5b.iaLocal.irAOllama : textos.q5b.iaLocal.irALmStudio,
      claves: `ia local ${m} modelos`,
      ejecutar: () => irA(destinoIa('local', m)),
    });
  }
  // Atrás y adelante por el historial de pantallas (también Alt+←/→).
  r.push(
    {
      id: 'historial-atras',
      grupo: 'navegacion',
      icono: ChevronBack,
      titulo: textos.barra.atras,
      claves: 'back atras anterior',
      ejecutar: () => router.back(),
    },
    {
      id: 'historial-adelante',
      grupo: 'navegacion',
      icono: ChevronForward,
      titulo: textos.barra.adelante,
      claves: 'forward adelante siguiente',
      ejecutar: () => router.forward(),
    },
  );
  for (const s of servicios.visibles) {
    if (s.estado === 'externo') continue;
    r.push({
      id: `ir-servicio-${s.id}`,
      grupo: 'servicios',
      titulo: t.irAServicio(s.nombre),
      detalle: s.version ?? undefined,
      claves: 'ir ver go',
      ejecutar: () => irA(destinoServicio(s.id)),
    });
    const vivo = s.estado === 'encendido' || s.estado === 'iniciando';
    r.push({
      id: `servicio-${s.id}`,
      grupo: 'servicios',
      titulo: vivo ? t.apagar(s.nombre) : t.encender(s.nombre),
      detalle: s.version ?? undefined,
      ejecutar: () =>
        void ejecutar(`servicio-${s.id}`, () =>
          vivo ? api().servicios.detener(s.id) : api().servicios.iniciar(s.id),
        ),
    });
  }
  r.push(
    {
      id: 'iniciar-todo',
      grupo: 'servicios',
      titulo: t.iniciarTodo,
      ejecutar: () => void ejecutar('iniciarTodo', () => api().servicios.iniciarTodo()),
    },
    {
      id: 'detener-todo',
      grupo: 'servicios',
      titulo: t.detenerTodo,
      ejecutar: () => void ejecutar('detenerTodo', () => api().servicios.detenerTodo()),
    },
  );
  // Workspaces de arranque: encender o apagar el conjunto (nunca abre túneles ni comparte en la red).
  for (const w of workspaces.lista) {
    const accion = accionPrincipal(workspaces.estadoDe(w.id));
    r.push({
      id: `workspace-${w.id}`,
      grupo: 'servicios',
      titulo: accion === 'iniciar' ? t.iniciarWorkspace(w.nombre) : t.detenerWorkspace(w.nombre),
      claves: 'workspace',
      ejecutar: () => void operarWorkspace(w, accion),
    });
  }
  // Versiones de cada servicio: cae sobre la tarjeta de la versión que usa, si se conoce.
  for (const k of SERVICIOS_CON_VERSIONES) {
    r.push({
      id: `versiones-${k}`,
      grupo: 'servicios',
      titulo: t.versionesDe(textos.versiones.servicios[k]),
      claves: 'versions versoes versions',
      ejecutar: () => irA(destinoVersion(k, servicios.porId[k]?.version ?? null)),
    });
  }
  const puertoNginx = servicios.porId['nginx']?.puertos[0];
  for (const s of ordenarSitios(sitios.lista)) {
    const nombre = s.nombre || s.dominio;
    r.push({
      id: `abrir-${s.id}`,
      grupo: 'proyectos',
      titulo: t.abrirSitio(nombre),
      detalle: s.dominio,
      ejecutar: () =>
        void ejecutar(`abrir-${s.id}`, () =>
          api().sistema.abrirUrl(urlLocal(s.dominio, puertoNginx)),
        ),
    });
    r.push({
      id: `ir-${s.id}`,
      grupo: 'proyectos',
      titulo: t.irAProyecto(nombre),
      detalle: s.dominio,
      claves: 'ir ver go',
      ejecutar: () => irA(destinoSitio(s.id)),
    });
    if (s.git) {
      r.push({
        id: `traer-${s.id}`,
        grupo: 'proyectos',
        titulo: t.traerCambios(nombre),
        detalle: s.dominio,
        claves: 'git pull',
        ejecutar: () => {
          // Lo hace la tarjeta del proyecto: así muestra los pasos sugeridos como siempre.
          solicitudes.traerCambios = s.id;
          irA(destinoSitio(s.id));
        },
      });
    }
  }
  // H-16: las palabras de tarea («unir», «firmar», «grabar») y las técnicas («md5») también la encuentran.
  const claves = textos.qa022.palabrasClave as Record<string, string | undefined>;
  const tarjetasOcultas = new Set<string>();
  for (const [k, h] of Object.entries(textos.herramientas.lista)) {
    const tarjeta = resolverHerramienta(k)?.tarjeta ?? k;
    const oculta = !preferencias.herramientaVisible(tarjeta);
    if (oculta) tarjetasOcultas.add(tarjeta);
    r.push({
      id: `herramienta-${k}`,
      grupo: 'herramientas',
      titulo: t.abrirHerramienta(h.nombre),
      detalle: oculta ? `${t5.ocultoEnPerfil} · ${h.descripcion}` : h.descripcion,
      claves: `${claves[k] ?? ''} ${CLAVES_TECNICAS[k] ?? ''}`,
      ejecutar: () => {
        solicitudes.herramienta = k;
        ir('herramientas');
      },
    });
  }
  // Una orden «Mostrar … en Herramientas» por tarjeta oculta (no por cada pestaña suya).
  const nombresTarjeta = textos.herramientas.tarjetas as Record<
    string,
    { nombre: string } | undefined
  >;
  const nombresLista = textos.herramientas.lista as Record<string, { nombre: string } | undefined>;
  for (const tarjeta of tarjetasOcultas) {
    const nombre = nombresTarjeta[tarjeta]?.nombre ?? nombresLista[tarjeta]?.nombre ?? tarjeta;
    r.push({
      id: `mostrar-herramienta-${tarjeta}`,
      grupo: 'herramientas',
      icono: EyeOutline,
      titulo: t5.mostrarEnHerramientas(nombre),
      detalle: t5.ocultoEnPerfil,
      claves: `${claves[tarjeta] ?? ''} ${CLAVES_TECNICAS[tarjeta] ?? ''} show mostrar perfil profile`,
      ejecutar: () => mostrarEnPerfil('herramienta', tarjeta),
    });
  }
  r.push({
    id: 'perfil-uso',
    grupo: 'general',
    titulo: t5.titulo,
    detalle: t5.perfiles[preferencias.perfilUso].nombre,
    claves: 'perfil profile novato intermedio experto personalizado beginner expert custom modulos',
    ejecutar: () => irA({ name: 'ajustes', query: { foco: 'perfilUso' } }),
  });
  const agregar = (): void => {
    solicitudes.agregarProyecto = true;
    ir('proyectos');
  };
  r.push(
    { id: 'clonar', grupo: 'github', titulo: t.clonar, claves: 'git clone', ejecutar: agregar },
    { id: 'agregar', grupo: 'proyectos', titulo: t.agregarProyecto, ejecutar: agregar },
    comandoNuevoProyecto(t.nuevoProyecto, () => {
      solicitudes.nuevoProyecto = true;
      ir('proyectos');
    }),
  );
  // Seguir al sistema y cada tema con nombre (Dracula, Nord, Aurora…).
  for (const k of ['sistema', ...preferencias.temasVisibles] as TemaUi[]) {
    r.push({
      id: `tema-${k}`,
      grupo: 'general',
      titulo: t.tema(k === 'sistema' ? textos.temasUi.modoSistema : nombreTema(k)),
      claves: 'theme tema',
      ejecutar: () => void preferencias.cambiarTema(k).catch(() => undefined),
    });
  }
  for (const { id: k, nombreNativo } of IDIOMAS) {
    r.push({
      id: `idioma-${k}`,
      grupo: 'general',
      titulo: t.idioma(nombreNativo),
      claves: 'language idioma langue português français',
      ejecutar: () => void preferencias.cambiarIdioma(k).catch(() => undefined),
    });
  }
  r.push({
    id: 'asistente',
    grupo: 'general',
    titulo: t.asistente,
    ejecutar: () => {
      solicitudes.asistente = true;
    },
  });
  r.push({
    id: 'primeros-pasos',
    grupo: 'general',
    titulo: textos.primerosPasos.reabrir.paleta,
    claves: 'primeros pasos asistente setup wizard onboarding first steps',
    ejecutar: () => {
      solicitudes.primerosPasos = true;
    },
  });
  return r;
});

/** Icono de las filas que no son una pantalla: el de su grupo. */
const ICONO_GRUPO: Record<GrupoComando, Component> = {
  navegacion: ArrowForward,
  servicios: Toggle,
  proyectos: Albums,
  herramientas: Construct,
  github: LogoGithub,
  general: Settings,
  manual: HelpCircleOutline,
};

/**
 * Secciones del manual que responden a lo escrito (G1). El manual (unos 160 KB) se carga la
 * primera vez que se busca algo, no al arrancar la aplicación.
 */
const delManual = shallowRef<Comando[]>([]);
async function buscarEnElManual(q: string): Promise<void> {
  if (q.trim().length < 3) {
    delManual.value = [];
    return;
  }
  const { buscarEnManual } = await import('../utilidades/manual');
  if (consulta.value !== q) return; // se siguió escribiendo: otra búsqueda toma el relevo
  delManual.value = buscarEnManual(q, 4).map((r) => ({
    id: `manual-${r.id}`,
    grupo: 'manual' as const,
    titulo: `${r.capitulo} › ${r.titulo}`,
    detalle: r.contexto,
    ejecutar: () =>
      void router.push({
        name: 'ayuda',
        params: { capitulo: r.capituloId },
        ...(r.ancla ? { hash: `#${r.ancla}` } : {}),
      }),
  }));
}

/** Sin consulta, los comandos van agrupados bajo un encabezado; con ella, por relevancia y al final el manual. */
const resultados = computed(() => {
  const encontrados = filtrarComandos(comandos.value, consulta.value);
  return consulta.value.trim()
    ? [...encontrados, ...delManual.value]
    : agruparComandos(encontrados);
});

function conEncabezado(i: number): boolean {
  const c = resultados.value[i]!;
  if (consulta.value.trim()) {
    // Buscando solo se rotulan las secciones del manual, que no son comandos.
    return c.grupo === 'manual' && (i === 0 || resultados.value[i - 1]!.grupo !== 'manual');
  }
  return i === 0 || resultados.value[i - 1]!.grupo !== c.grupo;
}
/** El manual solo está en español: en otro idioma su grupo lo dice (QA final, M10). */
const encabezadoDe = (g: GrupoComando): string =>
  g === 'manual'
    ? idioma.value === 'es'
      ? textos.ayuda.grupoManual
      : `${textos.ayuda.grupoManual} (${IDIOMAS.find((i) => i.id === 'es')?.nombreNativo ?? 'es'})`
    : t.grupos[g];

watch(consulta, (q) => {
  seleccion.value = 0;
  void buscarEnElManual(q);
});
watch(visible, (v) => {
  if (v) {
    consulta.value = '';
    delManual.value = [];
    seleccion.value = 0;
    // Los workspaces y su estado al abrir la paleta (sin esperar a visitar Inicio).
    void workspaces.cargar().catch(() => undefined);
  }
});

function mover(paso: 1 | -1): void {
  seleccion.value = moverSeleccion(seleccion.value, resultados.value.length, paso);
  void nextTick(() => {
    lista.value
      ?.querySelector<HTMLElement>(`[data-indice="${seleccion.value}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  });
}

function correr(c: Comando | undefined): void {
  if (!c) return;
  visible.value = false;
  void c.ejecutar();
}

function teclaEnBuscador(e: KeyboardEvent): void {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    mover(1);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    mover(-1);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    correr(resultados.value[seleccion.value]);
  }
}

/**
 * Ctrl+K (o Cmd+K) abre o cierra la paleta. Con el foco en un campo de texto o en el editor de
 * código no la abre (QA 0.2.2, H-22): ahí la tecla es del campo (CodeMirror la usa). Con la paleta
 * abierta, la misma tecla en su propio buscador la cierra.
 */
function atajo(e: KeyboardEvent): void {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
    const destino = e.target as Element | null;
    if (!visible.value && destino && atajoEnCampo(destino as HTMLElement)) return;
    e.preventDefault();
    visible.value = !visible.value;
  }
}
onMounted(() => window.addEventListener('keydown', atajo));
onBeforeUnmount(() => window.removeEventListener('keydown', atajo));
</script>

<template>
  <NModal
    v-model:show="visible"
    :auto-focus="true"
    transform-origin="center"
    :aria-label="t.titulo"
    class="paleta-modal"
  >
    <div class="paleta" role="dialog" :aria-label="t.titulo">
      <NInput
        v-model:value="consulta"
        size="large"
        :placeholder="t.placeholder"
        :input-props="{
          'aria-label': t.titulo,
          'aria-controls': 'paleta-lista',
          'aria-autocomplete': 'list',
          spellcheck: false,
          autocomplete: 'off',
        }"
        class="buscador"
        @keydown="teclaEnBuscador"
      >
        <template #prefix
          ><NIcon><Search /></NIcon
        ></template>
      </NInput>
      <ul v-if="resultados.length" id="paleta-lista" ref="lista" class="lista" role="listbox">
        <template v-for="(c, i) in resultados" :key="c.id">
          <li v-if="conEncabezado(i)" class="encabezado-grupo" role="presentation">
            {{ encabezadoDe(c.grupo) }}
          </li>
          <li
            role="option"
            class="item"
            :class="{ activo: i === seleccion }"
            :aria-selected="i === seleccion"
            :data-indice="i"
            @mousemove="seleccion = i"
            @click="correr(c)"
          >
            <NIcon :size="16" class="icono-fila" aria-hidden="true"
              ><component :is="c.icono ?? ICONO_GRUPO[c.grupo]"
            /></NIcon>
            <span class="texto">
              <span class="titulo" :title="c.titulo">{{ c.titulo }}</span>
              <span v-if="c.detalle" class="detalle">{{ c.detalle }}</span>
            </span>
          </li>
        </template>
      </ul>
      <p v-else class="vacio">{{ t.sinResultados }}</p>
      <p class="ayuda">{{ t.ayuda }}</p>
    </div>
  </NModal>
</template>

<style scoped>
.paleta {
  width: min(640px, 92vw);
  /* Arriba, como en los editores: no salta al cambiar la cantidad de resultados. */
  align-self: flex-start;
  margin: 12vh auto 0;
  padding: var(--wc-esp-3);
  /* Capa de cristal (material.ts): superficie elevada del tema, filo de luz y sombra amplia. */
  border: 1px solid var(--wc-popup-borde);
  border-radius: var(--wc-radio-lg);
  background: var(--wc-superficie-elevada);
  box-shadow:
    inset 0 1px 0 var(--wc-cristal-filo),
    var(--wc-cristal-sombra-modal);
}
.lista {
  list-style: none;
  margin: var(--wc-esp-2) 0 0;
  padding: 0;
  max-height: min(400px, 52vh);
  overflow-y: auto;
}
.item {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-radius: 8px;
  cursor: pointer;
  transition: background var(--transicion) ease;
}
.item.activo {
  background: rgba(var(--acento-rgb), 0.12);
}
.texto {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.titulo {
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.detalle {
  font-size: 12px;
  opacity: 0.72;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.encabezado-grupo {
  margin: var(--wc-esp-2) 0 var(--wc-esp-1);
  padding: 0 var(--wc-esp-3);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
  color: var(--wc-etiqueta-seccion);
}
.encabezado-grupo:first-child {
  margin-top: 0;
}
.icono-fila {
  flex: none;
  opacity: 0.8;
}
.vacio {
  margin: 18px 0 var(--wc-esp-3);
  text-align: center;
  opacity: 0.72;
}
.ayuda {
  margin: var(--wc-esp-2) var(--wc-esp-1) 0;
  font-size: var(--wc-texto-xs);
  opacity: 0.72;
}
@media (prefers-reduced-motion: reduce) {
  .item {
    transition: none;
  }
}
</style>

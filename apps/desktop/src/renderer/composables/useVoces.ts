import type { EstadoProveedorVoz, EstadoVoz, VozNube, VozWindows } from '@pel/core';
import { computed, reactive } from 'vue';
import { api } from '../api';
import { construirListaVoces, type FilaVoz } from '../utilidades/listaVoces';

/**
 * Datos de la lista única de voces (P4a), compartidos por IA › Voz y Herramientas › Texto a voz:
 * las voces locales (Kokoro y Piper), las de Windows sin descarga y las de los proveedores de voz.
 * Cada parte se carga por separado y un fallo en una no deja la lista vacía. Las voces de un
 * proveedor solo se piden si está listo (con clave y aviso aceptado): pedirlas no envía texto.
 */
type IdNube = 'azure' | 'elevenlabs';

const estado = reactive({
  local: null as EstadoVoz | null,
  windows: [] as VozWindows[],
  proveedores: [] as EstadoProveedorVoz[],
  vocesNube: {} as Partial<Record<IdNube, VozNube[]>>,
  /** Proveedor cuyas voces no se pudieron pedir, con el mensaje claro del núcleo. */
  errorNube: {} as Partial<Record<IdNube, string>>,
  cargando: false,
  cargado: false,
});

const mensaje = (e: unknown): string =>
  typeof (e as { message?: unknown } | null)?.message === 'string'
    ? (e as { message: string }).message
    : '';

async function cargarLocal(): Promise<void> {
  try {
    estado.local = await api().herramientas.vozEstado();
  } catch {
    estado.local = null;
  }
}

async function cargarWindows(): Promise<void> {
  try {
    estado.windows = await api().vocesWindows.listar();
  } catch {
    estado.windows = [];
  }
}

async function cargarNube(forzar = false): Promise<void> {
  let proveedores: EstadoProveedorVoz[] = [];
  try {
    proveedores = (await api().vocesNube.estado()).proveedores;
  } catch {
    proveedores = [];
  }
  const vocesNube: Partial<Record<IdNube, VozNube[]>> = {};
  const errorNube: Partial<Record<IdNube, string>> = {};
  await Promise.all(
    proveedores.map(async (p) => {
      if (!p.listo) return;
      try {
        vocesNube[p.id] = await api().vocesNube.voces(p.id, forzar);
      } catch (e) {
        errorNube[p.id] = mensaje(e);
      }
    }),
  );
  // Todo a la vez: la lista no enseña un instante las voces de antes de configurar.
  estado.vocesNube = vocesNube;
  estado.errorNube = errorNube;
  estado.proveedores = proveedores;
}

/** Carga todo (o lo vuelve a cargar). `forzar` pide otra vez las voces a los proveedores. */
async function cargar(forzar = false): Promise<void> {
  estado.cargando = true;
  try {
    await Promise.all([cargarLocal(), cargarWindows(), cargarNube(forzar)]);
  } finally {
    estado.cargando = false;
    estado.cargado = true;
  }
}

const filas = computed<FilaVoz[]>(() =>
  construirListaVoces({
    local: estado.local,
    windows: estado.windows,
    proveedores: estado.proveedores,
    vocesNube: estado.vocesNube,
  }),
);

export function useVoces() {
  return { estado, filas, cargar, cargarLocal, cargarNube };
}

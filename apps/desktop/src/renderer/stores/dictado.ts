import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { EstadoDictado, EstadoLecturaNube } from '../../shared/api';
import { api } from '../api';

const almacenLocal = (): Storage | null => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};
const CLAVE_AUTO = 'wolfcore.lectura.auto';
const CLAVE_VOZ = 'wolfcore.lectura.voz';

function leer(clave: string): string | null {
  try {
    return almacenLocal()?.getItem(clave) ?? null;
  } catch {
    return null;
  }
}
function escribir(clave: string, valor: string | null): void {
  try {
    const a = almacenLocal();
    if (!a) return;
    if (valor === null) a.removeItem(clave);
    else a.setItem(clave, valor);
  } catch {
    /* sin almacén: la preferencia vale solo esta sesión */
  }
}

/** Cada cuánto se vuelve a preguntar si se puede dictar (un modelo recién instalado, una clave nueva). */
const VIGENCIA_MS = 30_000;

/**
 * Voz (G4): si se puede dictar (lo decide el núcleo: whisper.cpp local o un proveedor) y las
 * preferencias de lectura en voz alta, que son de este equipo y de esta ventana (no salen de ella).
 */
export const useDictado = defineStore('dictado', () => {
  const estado = ref<EstadoDictado | null>(null);
  /** La voz de un proveedor para leer en voz alta (opcional; la decide el núcleo). */
  const lecturaNube = ref<EstadoLecturaNube | null>(null);
  const cargando = ref(false);
  let cargadoEn = 0;
  /** Leer en voz alta cada respuesta nueva de Zen-Pas y del Chat. */
  const lecturaAuto = ref(leer(CLAVE_AUTO) === '1');
  /** Nombre de la voz del sistema elegida (null = la del idioma de la app). */
  const vozLectura = ref<string | null>(leer(CLAVE_VOZ));

  async function cargar(forzar = false): Promise<void> {
    if (!forzar && estado.value && Date.now() - cargadoEn < VIGENCIA_MS) return;
    cargando.value = true;
    try {
      estado.value = await api().dictado.estado();
      cargadoEn = Date.now();
    } catch {
      /* se queda lo anterior: el botón dirá por qué no se puede */
    } finally {
      cargando.value = false;
    }
  }

  async function cargarLecturaNube(): Promise<void> {
    try {
      lecturaNube.value = await api().lecturaNube.estado();
    } catch {
      /* se queda lo anterior */
    }
  }

  function fijarLecturaAuto(v: boolean): void {
    lecturaAuto.value = v;
    escribir(CLAVE_AUTO, v ? '1' : null);
  }
  function fijarVozLectura(nombre: string | null): void {
    vozLectura.value = nombre;
    escribir(CLAVE_VOZ, nombre);
  }

  return {
    estado,
    lecturaNube,
    cargando,
    lecturaAuto,
    vozLectura,
    cargar,
    cargarLecturaNube,
    fijarLecturaAuto,
    fijarVozLectura,
  };
});

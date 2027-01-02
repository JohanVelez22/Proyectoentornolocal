import { fuenteFirmaDe } from '@pel/core';
import { defineStore } from 'pinia';
import { reactive, ref } from 'vue';
import type { VersionDisponible } from '../../shared/api';
import { api } from '../api';
import { useServicios } from './servicios';
import { avisarRespaldoInstalacion } from '../utilidades/avisoInstalacion';

/** Huella fuerte (SHA-256/512, o se pide a la fuente al instalar) o firma PGP de la fuente. */
export const conHuella = (v: VersionDisponible): boolean =>
  fuenteFirmaDe(v) !== null ||
  v.huellaDiferida === true ||
  v.huella?.algoritmo === 'sha256' ||
  v.huella?.algoritmo === 'sha512' ||
  (!v.huella && !!v.sha256);

/** «3.13.1» frente a «3.9.20»: por números, no por letras. */
function compararVersiones(a: string, b: string): number {
  const n = (x: string): number[] => (x.match(/\d+/g) ?? []).map(Number);
  const [x, y] = [n(a), n(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/**
 * La última versión que se puede instalar sin preguntar nada: estable (ni previa ni sin soporte) y
 * con la descarga verificable. Null si ninguna cumple: entonces decide la persona en Versiones.
 */
export function ultimaSegura(versiones: readonly VersionDisponible[]): VersionDisponible | null {
  const aptas = versiones.filter(
    (v) =>
      conHuella(v) &&
      v.soporte !== 'preview' &&
      v.soporte !== 'fin' &&
      !/alpha|beta|preview|rc\d*|dev|nightly/i.test(v.version),
  );
  return aptas.reduce<VersionDisponible | null>(
    (m, v) => (m === null || compararVersiones(v.version, m.version) > 0 ? v : m),
    null,
  );
}

/**
 * «Instalar la última» de Servicios › Sin instalar. Vive en una tienda, y no en la pantalla, para
 * que al salir y volver la tarjeta siga diciendo qué se está buscando y qué acaba de instalarse.
 */
export const useInstalarUltima = defineStore('instalarUltima', () => {
  const servicios = useServicios();
  /** Se está preguntando cuál es la última, o instalando sin cifras (Composer). */
  const enMarcha = reactive(new Set<string>());
  /** Servicio → versión que se instaló en esta sesión desde aquí ('' si no se conoce). */
  const hechas = ref<Record<string, string>>({});

  /** Instala la última y devuelve su versión; `null` si ninguna trae una huella segura. */
  async function instalar(servicio: string): Promise<string | null> {
    if (enMarcha.has(servicio)) return hechas.value[servicio] ?? '';
    enMarcha.add(servicio);
    try {
      for (const p of servicios.progresoDe(servicio)) servicios.olvidarProgreso(p);
      let version: string;
      // La que realmente quedó: si conda-forge aún no tenía la última, el núcleo cae a la anterior.
      let instalada: string | undefined;
      if (servicio === 'composer') {
        // Composer lleva su propia instalación: siempre la última, con su huella oficial.
        await api().composer.instalar();
        version = (await api().composer.version()) ?? '';
      } else {
        const r = await api().instalador.listarVersiones(servicio as VersionDisponible['servicio']);
        const v = ultimaSegura(r.versiones);
        if (!v) return null;
        version = v.version;
        try {
          const res = await api().instalador.instalar({ servicio: v.servicio, version });
          avisarRespaldoInstalacion(v.servicio, res);
          instalada = res?.version;
        } catch (e) {
          // Sin evento de error (o cancelada) no se deja una barra a medias.
          if (servicios.progreso[`${servicio}@${version}`]?.fase !== 'error' || esCancelacion(e)) {
            servicios.olvidarProgreso({ servicio: v.servicio, version });
          }
          throw e;
        }
        servicios.olvidarProgreso({ servicio: v.servicio, version });
      }
      const quedo = instalada ?? version;
      hechas.value = { ...hechas.value, [servicio]: quedo };
      return quedo;
    } finally {
      enMarcha.delete(servicio);
    }
  }

  return { enMarcha, hechas, instalar };
});

const esCancelacion = (e: unknown): boolean =>
  (e as { codigo?: unknown } | null)?.codigo === 'conversor.cancelado';

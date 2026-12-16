/**
 * Material de cristal y estado «bien hecho» (ronda del 15 dic): los tokens de las capas que flotan
 * (menú lateral, cabecera, diálogos, cajones, menús, paleta Ctrl+K y avisos) y el verde esmeralda
 * de lo que quedó configurado. Funciones puras: `materialDe` calcula los tokens de un tema y
 * `variablesMaterial` los expone como variables CSS (`--wc-cristal-*`, `--wc-velo*`, `--wc-hecho*`),
 * que App.vue pone en `<html>`; `estilos.css` los aplica a las capas, nunca pantalla por pantalla.
 *
 * El principio (inspirado en el cristal líquido, sin copiar sus recursos): una capa flotante se
 * distingue por tres cosas, en este orden.
 *  1. Un filo de luz arriba, por dentro (`filo`): la arista superior atrapa la luz.
 *  2. Profundidad con dos sombras suaves, una de contacto y otra amplia (`sombra*`).
 *  3. Translucidez sutil: detrás de un diálogo, un cajón o la paleta el contenido se difumina
 *     (`veloDesenfoque`). Es la ÚNICA capa con `backdrop-filter` y solo hay una a la vez.
 *
 * Por qué el desenfoque va en el velo y no en cada superficie: en Windows, Chromium pinta en gris
 * (sin ClearType) el texto de una capa con `backdrop-filter`; con el filtro en el velo, el diálogo
 * que va encima es opaco y su texto sigue nítido. Además así nunca hay un filtro dentro de una
 * lista larga ni decenas de capas compuestas a la vez.
 *
 * Con el efecto apagado en Ajustes, con «reducir transparencia» en el sistema o sin soporte de
 * `backdrop-filter`, `cristal` llega en falso: velo más opaco y sin desenfoque, superficies sólidas.
 * El filo y las sombras no son transparencia y se conservan.
 */
import type { TemaResuelto } from './temas';
import { asegurar, contraste, fundir } from './utilidades/colores';

/** Esmeralda de partida (claro y oscuro); cada tema lo ajusta hasta llegar a AA sobre sus fondos. */
export const ESMERALDA = { claro: '#047857', oscuro: '#34d399' } as const;

/** Desenfoque del velo de diálogos, cajones y paleta (un solo valor; `none` sin cristal). */
export const DESENFOQUE_VELO = 'blur(10px) saturate(140%)';

export interface TokensMaterial {
  /** Filo de luz de la arista superior de una capa flotante (`inset 0 1px 0 …`). */
  filo: string;
  /** Sombra de menús, globos y avisos: contacto + ambiente. */
  sombraFlotante: string;
  /** Sombra de diálogos, cajones y la paleta: más amplia. */
  sombraModal: string;
  /** Color del velo que oscurece la aplicación detrás de un diálogo o un cajón. */
  velo: string;
  /** `backdrop-filter` del velo. */
  veloDesenfoque: string;
  /** Texto e icono de «bien hecho»: ≥ 4,5:1 sobre tarjeta, superficie elevada y su propio tinte. */
  hecho: string;
  /** Fondo tenue de un bloque o una píldora «bien hecho» (sólido: no depende de lo de detrás). */
  hechoFondo: string;
  /** Borde de ese bloque. */
  hechoBorde: string;
  /** Color del icono sobre un círculo relleno con `hecho` (la marca de un paso). */
  sobreHecho: string;
}

const hex = (c: string, respaldo: string): string => (c.startsWith('#') ? c : respaldo);

/** Fondos sólidos sobre los que se lee el estado «bien hecho» en un tema. */
export function fondosHecho(r: TemaResuelto): { tarjeta: string; elevada: string; tinte: string } {
  const tarjeta = hex(r.tarjeta, r.oscuro ? '#1b1c23' : '#fcfcfd');
  const elevada = hex(r.elevada, tarjeta);
  const base = r.oscuro ? ESMERALDA.oscuro : ESMERALDA.claro;
  return { tarjeta, elevada, tinte: fundir(base, r.oscuro ? 0.14 : 0.08, tarjeta) };
}

export function materialDe(r: TemaResuelto, cristal: boolean): TokensMaterial {
  const f = fondosHecho(r);
  const pagina = hex(r.pagina, f.tarjeta);
  const base = r.oscuro ? ESMERALDA.oscuro : ESMERALDA.claro;
  const hecho = asegurar(base, [f.tarjeta, f.elevada, f.tinte, pagina], 4.5, r.oscuro);
  const sobreHecho = contraste(f.tarjeta, hecho) >= 4.5 ? f.tarjeta : r.oscuro ? '#0b0d12' : '#fff';
  return {
    filo: r.oscuro ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.85)',
    sombraFlotante: r.oscuro
      ? '0 1px 2px rgba(0, 0, 0, 0.4), 0 10px 28px -6px rgba(0, 0, 0, 0.55)'
      : '0 1px 2px rgba(20, 24, 40, 0.06), 0 10px 28px -6px rgba(20, 24, 40, 0.18)',
    sombraModal: r.oscuro
      ? '0 2px 4px rgba(0, 0, 0, 0.4), 0 24px 64px -12px rgba(0, 0, 0, 0.7)'
      : '0 2px 4px rgba(20, 24, 40, 0.05), 0 24px 64px -12px rgba(20, 24, 40, 0.28)',
    velo: r.oscuro
      ? `rgba(4, 5, 10, ${cristal ? 0.46 : 0.6})`
      : `rgba(24, 28, 48, ${cristal ? 0.26 : 0.4})`,
    veloDesenfoque: cristal ? DESENFOQUE_VELO : 'none',
    hecho,
    hechoFondo: f.tinte,
    hechoBorde: fundir(hecho, 0.4, f.tarjeta),
    sobreHecho,
  };
}

/** Variables CSS del material (las aplica App.vue en `<html>`). */
export function variablesMaterial(m: TokensMaterial): Record<string, string> {
  return {
    '--wc-cristal-filo': m.filo,
    '--wc-cristal-sombra': m.sombraFlotante,
    '--wc-cristal-sombra-modal': m.sombraModal,
    '--wc-velo': m.velo,
    '--wc-velo-desenfoque': m.veloDesenfoque,
    '--wc-hecho': m.hecho,
    '--wc-hecho-fondo': m.hechoFondo,
    '--wc-hecho-borde': m.hechoBorde,
    '--wc-sobre-hecho': m.sobreHecho,
  };
}

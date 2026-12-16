/**
 * Composición del Markdown de cada guía para exportarla a PDF o Word. Son funciones puras: reciben
 * el idioma y los textos de la interfaz y devuelven el mismo contenido que se ve en pantalla, con
 * todos los elementos (sin filtros de búsqueda). El proceso principal lo convierte a documento.
 */
import type { IdiomaUi } from '@pel/core';
import {
  CASOS_TUNEL,
  DATOS_TUNEL_INICIALES,
  HERRAMIENTAS_TUNEL,
  ordenesTunel,
  type CasoTunel,
  type HerramientaTunel,
  type NotaTunel,
} from './tunelesOrdenes';
import {
  contenidoGit,
  contenidoHttp,
  FAMILIAS,
  GRUPOS_GIT,
  guiaTuneles,
  textoEn,
  type Familia,
  type GrupoGit,
} from './guias';

/** Bloque de código con una valla más larga que cualquier racha de acentos graves del texto. */
export function bloqueCodigo(texto: string): string {
  const rachas = texto.match(/`+/g) ?? [];
  const valla = '`'.repeat(Math.max(3, ...rachas.map((r) => r.length + 1)));
  return `${valla}\n${texto.replace(/\n+$/, '')}\n${valla}`;
}

/** Quita las líneas `[[video:…]]` (el documento no lleva vídeos). */
export const sinVideos = (md: string): string =>
  md
    .replace(/^\[\[video:[^\]\n]*\]\][ \t]*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const lista = (items: readonly string[]): string => items.map((i) => `- ${i}`).join('\n');

export interface TextosExportHttp {
  titulo: string;
  verCodigos: string;
  verMetodos: string;
  familias: Record<Familia, string>;
  causas: string;
  solucion: string;
  ejemplo: string;
  seguro: string;
  noSeguro: string;
  idempotente: string;
  noIdempotente: string;
  noEstandar: string;
  broma: string;
}

export function markdownHttp(idioma: IdiomaUi, t: TextosExportHttp): string {
  const partes: string[] = [`# ${t.titulo}`, `## ${t.verCodigos}`];
  for (const f of FAMILIAS) {
    const delGrupo = contenidoHttp.codigos.filter((c) => c.familia === f);
    if (delGrupo.length === 0) continue;
    partes.push(`### ${t.familias[f]}`);
    for (const c of delGrupo) {
      const x = textoEn(c, idioma).texto;
      const marcas = [c.estandar === false ? t.noEstandar : '', c.broma ? t.broma : '']
        .filter(Boolean)
        .join(' · ');
      partes.push(`#### ${c.codigo} ${c.nombre}`);
      if (marcas) partes.push(`*${marcas}*`);
      partes.push(`**${x.resumen}**`, x.explicacion);
      if (x.causasComunes.length) partes.push(`**${t.causas}**`, lista(x.causasComunes));
      if (x.comoSolucionar.length) partes.push(`**${t.solucion}**`, lista(x.comoSolucionar));
      if (x.ejemplo) partes.push(`**${t.ejemplo}**`, bloqueCodigo(x.ejemplo));
    }
  }
  partes.push(`## ${t.verMetodos}`);
  for (const m of contenidoHttp.metodos) {
    const x = textoEn(m, idioma).texto;
    partes.push(
      `### ${m.nombre}`,
      `*${m.seguro ? t.seguro : t.noSeguro} · ${m.idempotente ? t.idempotente : t.noIdempotente}*`,
      `**${x.resumen}**`,
      x.explicacion,
    );
    if (x.ejemplo) partes.push(`**${t.ejemplo}**`, bloqueCodigo(x.ejemplo));
  }
  return partes.join('\n\n');
}

export interface TextosExportGit {
  titulo: string;
  grupos: Record<GrupoGit, string>;
  ejemplo: string;
  errores: string;
  peligroso: string;
  avisoGithub: string;
}

export function markdownGit(idioma: IdiomaUi, t: TextosExportGit): string {
  const partes: string[] = [`# ${t.titulo}`];
  for (const g of GRUPOS_GIT) {
    const temas = contenidoGit.temas.filter((x) => x.grupo === g);
    if (temas.length === 0) continue;
    partes.push(`## ${t.grupos[g]}`);
    if (g === 'github') partes.push(`> ${t.avisoGithub}`);
    for (const x of temas) {
      const y = textoEn(x, idioma).texto;
      partes.push(`### ${y.titulo} (\`${x.nombre}\`)`);
      if (x.peligroso) partes.push(`*${t.peligroso}*`);
      partes.push(`**${y.resumen}**`, y.explicacion);
      if (y.ejemplo) partes.push(`**${t.ejemplo}**`, bloqueCodigo(y.ejemplo));
      if (y.erroresComunes.length) partes.push(`**${t.errores}**`, lista(y.erroresComunes));
    }
  }
  return partes.join('\n\n');
}

export interface TextosExportTuneles {
  titulo: string;
  intro: string;
  herramientas: Record<HerramientaTunel, string>;
  casos: Record<CasoTunel, { titulo: string; texto: string }>;
  notas: Record<NotaTunel, string>;
  carpetaAviso: string;
  ftpTitulo: string;
  ftpTcp: string;
  ftpClaro: string;
  ftpPasivo: string;
  ftpEjemplo: string;
}

const NOMBRES_TUNEL: Record<HerramientaTunel, string> = {
  cloudflared: 'cloudflared',
  ngrok: 'ngrok',
  expose: 'Expose',
  tailscale: 'Tailscale',
};

/** Guía de túneles del idioma activo y, a continuación, las órdenes de «Túneles a mano». */
export function markdownTuneles(idioma: IdiomaUi, m: TextosExportTuneles): string {
  const partes: string[] = [sinVideos(guiaTuneles(idioma)), `## ${m.titulo}`, m.intro];
  for (const h of HERRAMIENTAS_TUNEL) {
    partes.push(`### ${NOMBRES_TUNEL[h]}`, m.herramientas[h]);
    for (const caso of CASOS_TUNEL) {
      partes.push(`#### ${m.casos[caso].titulo}`, m.casos[caso].texto);
      for (const o of ordenesTunel(h, caso, DATOS_TUNEL_INICIALES)) {
        if (o.tecla) continue;
        if (o.nota) partes.push(m.notas[o.nota]);
        partes.push(bloqueCodigo(o.texto));
      }
    }
  }
  partes.push(
    `> ${m.carpetaAviso}`,
    `### ${m.ftpTitulo}`,
    m.ftpTcp,
    m.ftpClaro,
    m.ftpPasivo,
    m.ftpEjemplo,
    bloqueCodigo('ngrok tcp 127.0.0.1:2121'),
  );
  return partes.join('\n\n');
}

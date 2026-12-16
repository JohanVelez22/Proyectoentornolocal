/**
 * DNS (P8), la parte de la ventana: limpiar lo que se pega en el campo, decidir el nivel de cada
 * revisión (bien, revisar, problema) y armar el texto para copiar. La consulta y la validación
 * estricta del dominio se hacen en el proceso principal (`@pel/core`, `miRed/dns.ts`).
 */
import type { EstadoDmarc, EstadoSpf, ResultadoDns } from '../../shared/api';

/** Largo máximo de un nombre de dominio. */
export const MAX_LARGO_DOMINIO = 253;

/**
 * Deja solo el dominio de lo que la persona pegó: de una dirección web, el nombre del sitio; de
 * un correo, lo que va tras la arroba. No valida: eso lo hace el proceso principal.
 */
export function limpiarDominio(texto: string): string {
  let t = texto.trim();
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(t)) {
    try {
      t = new URL(t).hostname;
    } catch {
      return t;
    }
  } else {
    const arroba = t.lastIndexOf('@');
    if (arroba >= 0 && !/\s/.test(t)) t = t.slice(arroba + 1);
    t = t.replace(/[/?#].*$/, '');
  }
  return t.replace(/\.$/, '').toLowerCase();
}

export type NivelRevision = 'bien' | 'aviso' | 'mal' | 'info';

const NIVEL_SPF: Readonly<Record<EstadoSpf, NivelRevision>> = {
  estricto: 'bien',
  suave: 'bien',
  neutral: 'aviso',
  sin_all: 'aviso',
  redirige: 'info',
  falta: 'aviso',
  abierto: 'mal',
  varios: 'mal',
  desconocido: 'info',
};
const NIVEL_DMARC: Readonly<Record<EstadoDmarc, NivelRevision>> = {
  rechaza: 'bien',
  cuarentena: 'bien',
  vigila: 'aviso',
  falta: 'aviso',
  invalido: 'mal',
  varios: 'mal',
  desconocido: 'info',
};
export const nivelSpf = (e: EstadoSpf): NivelRevision => NIVEL_SPF[e];
export const nivelDmarc = (e: EstadoDmarc): NivelRevision => NIVEL_DMARC[e];

type Respuesta = Extract<ResultadoDns, { ok: true }>;

/** Los registros como líneas de zona (`dominio. TIPO valor`), para pegar en un informe. */
export function textoZona(r: Respuesta): string {
  const lineas: string[] = [];
  for (const t of r.tipos) {
    for (const x of t.registros) {
      const valor =
        t.tipo === 'MX'
          ? `${x.prioridad ?? 0} ${x.valor}`
          : t.tipo === 'TXT'
            ? `"${x.valor.replace(/"/g, '\\"')}"`
            : x.valor;
      lineas.push(`${r.dominio}. ${t.tipo} ${valor}`);
    }
  }
  if (r.dmarc.registro) lineas.push(`_dmarc.${r.dominio}. TXT "${r.dmarc.registro}"`);
  return lineas.join('\n');
}

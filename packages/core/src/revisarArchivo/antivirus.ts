import type { SalidaEscanerLocal } from '../plataforma/escanerLocal';
import type { CategoriaAmenaza, ResultadoAntivirusLocal } from './tipos';
import { CATEGORIAS_AMENAZA } from './tipos';

/**
 * Interpreta lo que respondió el antivirus del equipo (Defender o ClamAV) y deduce el tipo de
 * amenaza por su nombre. Puro: no ejecuta nada.
 */

/** Un nombre de amenaza limpio: sin caracteres de control y acotado. */
export function nombreLimpio(t: string, max = 200): string {
  return (
    t
      // eslint-disable-next-line no-control-regex
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .trim()
      .slice(0, max)
  );
}

/** Errores de Defender que significan «está apagado» (servicio parado o desactivado). */
const DEFENDER_APAGADO = /0x800106ba|0x80070422|0x8050800c/i;

/**
 * Salida de `MpCmdRun -Scan -ScanType 3 -File … -DisableRemediation`. Código 0: sin amenazas;
 * 2: amenaza (o un fallo: entonces trae «Failed with hr = 0x…»). Del bloque de amenazas solo se
 * toman los nombres («Threat : Trojan:Win32/…»), nunca las rutas.
 */
export function interpretarDefender(codigo: number, salida: string): ResultadoAntivirusLocal {
  const amenazas = [
    ...new Set(
      [...salida.matchAll(/^\s*Threat\s*:\s*(.+?)\s*$/gim)]
        .map((m) => nombreLimpio(m[1]!))
        .filter((x) => x !== ''),
    ),
  ].slice(0, 20);
  if (amenazas.length) {
    return { estado: 'amenaza', motor: 'defender', amenazas, categorias: categoriasDe(amenazas) };
  }
  if (DEFENDER_APAGADO.test(salida)) {
    return { estado: 'noDisponible', motor: 'defender', motivo: 'desactivado', instalar: [] };
  }
  if (/found no threats/i.test(salida) && (codigo === 0 || codigo === 2)) {
    return { estado: 'limpio', motor: 'defender' };
  }
  const n = /found\s+(\d+)\s+threats?/i.exec(salida);
  if (n && Number(n[1]) > 0) {
    return { estado: 'amenaza', motor: 'defender', amenazas: [], categorias: [] };
  }
  if (codigo === 0) return { estado: 'limpio', motor: 'defender' };
  return { estado: 'error', motor: 'defender', codigo };
}

/** Salida de `clamscan --no-summary`: 0 limpio, 1 «<ruta>: <nombre> FOUND», 2 error. */
export function interpretarClamav(codigo: number, salida: string): ResultadoAntivirusLocal {
  if (codigo === 0) return { estado: 'limpio', motor: 'clamav' };
  if (codigo === 1) {
    const amenazas = [
      ...new Set(
        [...salida.matchAll(/:\s+(\S[^\n]*?)\s+FOUND\s*$/gm)]
          .map((m) => nombreLimpio(m[1]!))
          .filter((x) => x !== ''),
      ),
    ].slice(0, 20);
    return { estado: 'amenaza', motor: 'clamav', amenazas, categorias: categoriasDe(amenazas) };
  }
  return { estado: 'error', motor: 'clamav', codigo };
}

export function interpretarSalidaLocal(s: SalidaEscanerLocal): ResultadoAntivirusLocal {
  return s.motor === 'defender'
    ? interpretarDefender(s.codigo, s.salida)
    : interpretarClamav(s.codigo, s.salida);
}

/** Pistas del nombre de una amenaza (Defender, ClamAV y los motores de VirusTotal). */
const PISTAS: [CategoriaAmenaza, RegExp][] = [
  ['test', /eicar|test[-_.]?(file|signature)/i],
  ['ransomware', /ransom|filecoder|cryptolocker/i],
  ['miner', /coinminer|cryptominer|bitcoinminer|\bminer\b|xmrig/i],
  ['backdoor', /backdoor|bkdr|\brat\b|remoteadmin|rootkit/i],
  ['spyware', /spy|stealer|keylog|banker|pws|passwordsteal/i],
  ['worm', /worm/i],
  ['downloader', /downloader|dropper|\bdldr\b/i],
  ['exploit', /exploit|cve-\d/i],
  ['hacktool', /hacktool|hktl|mimikatz|riskware|\bhack\b/i],
  ['adware', /adware|\badw\b/i],
  ['pua', /\bpua\b|\bpup\b|unwanted|not-a-virus|grayware|bundler|\bpua:/i],
  ['phishing', /phish/i],
  ['packed', /packed|packer|\bupx\b|themida|vmprotect|obfusc/i],
  ['trojan', /trojan|\btr\/|\btrj\b/i],
  ['virus', /\bvirus\b|^virus:|\bw32\.\w+\.\w+/i],
];

/** Categorías de una amenaza por su nombre (puede tener varias; ninguna si no se reconoce). */
export function categoriasDeNombre(nombre: string): CategoriaAmenaza[] {
  const r = PISTAS.filter(([, p]) => p.test(nombre)).map(([c]) => c);
  // Defender marca la de prueba como «Virus:DOS/EICAR_Test_File»: solo es la prueba.
  return r.includes('test') ? ['test'] : r;
}

/** Categorías de varios nombres, sin repetir y en el orden del diccionario (lo grave primero). */
export function categoriasDe(nombres: readonly string[]): CategoriaAmenaza[] {
  const todas = new Set(nombres.flatMap(categoriasDeNombre));
  const r = CATEGORIAS_AMENAZA.filter((c) => todas.has(c));
  return r.length || nombres.length === 0 ? r : ['other'];
}

/** Categoría de VirusTotal (`popular_threat_category`) → la del diccionario. */
export function categoriaVirusTotal(valor: string): CategoriaAmenaza {
  const v = valor.toLowerCase();
  if ((CATEGORIAS_AMENAZA as readonly string[]).includes(v)) return v as CategoriaAmenaza;
  if (v === 'dropper') return 'downloader';
  if (v === 'banker' || v === 'stealer') return 'spyware';
  if (v === 'rootkit') return 'backdoor';
  if (v === 'cryptominer' || v === 'coinminer') return 'miner';
  return 'other';
}

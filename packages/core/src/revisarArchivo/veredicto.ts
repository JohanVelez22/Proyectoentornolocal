import { categoriasDe } from './antivirus';
import type {
  CategoriaAmenaza,
  MotivoVeredictoArchivo,
  ResultadoAntivirusLocal,
  ResultadoVirusTotal,
  SenalRevision,
  VeredictoArchivo,
  VeredictoCombinado,
} from './tipos';
import { CATEGORIAS_AMENAZA } from './tipos';

/**
 * Junta lo que dijeron el antivirus del equipo, VirusTotal y las señales en un veredicto con sus
 * motivos (la ventana los explica con palabras sencillas). Puro.
 *
 * - Malicioso: el antivirus del equipo detecta algo, o 5 o más motores de VirusTotal.
 * - Sospechoso: de 1 a 4 motores (puede ser un falso positivo), 2 o más que lo ven sospechoso, o
 *   una señal fuerte (doble extensión, nombre invertido, ejecutable disfrazado).
 * - Limpio: el antivirus del equipo no ve nada o VirusTotal lo conoce sin detecciones, y no hay
 *   señales fuertes.
 * - Desconocido: no se pudo comprobar con nadie.
 */
export const UMBRAL_MALICIOSO_VT = 5;

export function combinarVeredicto(o: {
  antivirus: ResultadoAntivirusLocal | null;
  virusTotal: ResultadoVirusTotal | null;
  senales: readonly SenalRevision[];
}): VeredictoCombinado {
  const motivos: MotivoVeredictoArchivo[] = [];
  let malicioso = false;
  let sospechoso = false;
  let limpio = false;
  const categorias = new Set<CategoriaAmenaza>();

  const av = o.antivirus;
  if (av?.estado === 'amenaza') {
    malicioso = true;
    motivos.push({
      codigo: 'antivirusAmenaza',
      motor: av.motor,
      ...(av.amenazas[0] ? { nombre: av.amenazas[0] } : {}),
    });
    for (const c of av.categorias) categorias.add(c);
  } else if (av?.estado === 'limpio') {
    limpio = true;
    motivos.push({ codigo: 'antivirusLimpio', motor: av.motor });
  }

  const vt = o.virusTotal;
  if (vt?.ok && vt.conocido) {
    const s = vt.datos.estadisticas;
    const total = s.malicioso + s.sospechoso + s.inofensivo + s.sinDetectar;
    if (s.malicioso >= UMBRAL_MALICIOSO_VT) {
      malicioso = true;
      motivos.push({ codigo: 'vtMuchos', n: s.malicioso, total });
    } else if (s.malicioso > 0) {
      sospechoso = true;
      motivos.push({ codigo: 'vtPocos', n: s.malicioso, total });
    } else if (s.sospechoso >= 2) {
      sospechoso = true;
      motivos.push({ codigo: 'vtSospechoso', n: s.sospechoso, total });
    } else {
      limpio = true;
      motivos.push({ codigo: 'vtLimpio', total });
    }
    for (const c of vt.datos.categorias) categorias.add(c.categoria);
    if (s.malicioso > 0 && vt.datos.categorias.length === 0) {
      for (const c of categoriasDe(
        vt.datos.detecciones.map((d) => d.resultado ?? '').filter((r) => r !== ''),
      )) {
        categorias.add(c);
      }
    }
    const firmado = vt.datos.firma?.verificado?.toLowerCase() === 'signed';
    if (firmado) motivos.push({ codigo: 'firmado', ...nombreFirma(vt.datos.firma?.firmante) });
    // Pocos motores, o solo «empaquetado», o firmado: puede ser un falso positivo.
    const soloEmpaquetado = categorias.size === 1 && categorias.has('packed');
    if (
      s.malicioso > 0 &&
      av?.estado !== 'amenaza' &&
      (s.malicioso < UMBRAL_MALICIOSO_VT || soloEmpaquetado || firmado)
    ) {
      motivos.push({ codigo: 'posibleFalsoPositivo' });
    }
  } else if (vt?.ok && !vt.conocido) {
    motivos.push({ codigo: 'vtDesconocido' });
  }

  const fuertes = o.senales.filter((s) => s.nivel === 'alta');
  if (fuertes.length) {
    sospechoso = true;
    motivos.push({ codigo: 'senalAlta', n: fuertes.length });
  }

  let veredicto: VeredictoArchivo = 'desconocido';
  if (malicioso) veredicto = 'malicioso';
  else if (sospechoso) veredicto = 'sospechoso';
  else if (limpio) veredicto = 'limpio';
  if (veredicto === 'desconocido' && !motivos.some((m) => m.codigo === 'vtDesconocido')) {
    motivos.push({ codigo: 'sinComprobar' });
  }
  return {
    veredicto,
    motivos,
    // En el orden del diccionario: lo más grave primero.
    categorias: CATEGORIAS_AMENAZA.filter((c) => categorias.has(c)),
  };
}

function nombreFirma(firmante: string | null | undefined): { nombre?: string } {
  const primero = firmante?.split(';')[0]?.trim();
  return primero ? { nombre: primero.slice(0, 120) } : {};
}

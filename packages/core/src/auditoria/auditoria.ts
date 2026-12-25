import {
  CARPETAS_IGNORADAS,
  EXTENSIONES_CODIGO,
  HALLAZGOS_AUDITORIA,
  MAX_ARCHIVOS,
  MAX_CASOS_AUDITORIA,
  MAX_SONDAS,
  NIVELES_AUDITORIA,
  TIPOS_HALLAZGO_AUDITORIA,
  type DepsAuditoria,
  type HallazgoAuditoria,
  type OpcionesAuditoria,
  type ProgresoAuditoriaSeguridad,
  type RespuestaSonda,
  type ResultadoAuditoriaSeguridad,
  type TipoHallazgoAuditoria,
} from './tipos';
import { analizarArchivo, envVersionado, extensionDe, type CasoEstatico } from './estaticas';
import {
  archivosExpuestos,
  cabecerasYcookies,
  listadoDirectorios,
  sqlError,
  xssReflejado,
  type CasoDinamico,
} from './dinamicas';
import {
  ejecutarReglas,
  parsearRegla,
  type HallazgoPersonalizado,
  type ReglaPersonalizada,
} from './personalizadas';

type Caso = { tipo: TipoHallazgoAuditoria; donde: string; detalle?: string };

/** Agrupa los casos por tipo, en el orden de gravedad y luego el de la lista. */
function agrupar(casos: readonly Caso[], limpiar: (t: string) => string): HallazgoAuditoria[] {
  const porTipo = new Map<TipoHallazgoAuditoria, Caso[]>();
  for (const c of casos) {
    const lista = porTipo.get(c.tipo) ?? [];
    lista.push(c);
    porTipo.set(c.tipo, lista);
  }
  const orden = (t: TipoHallazgoAuditoria): number => {
    const nivel = HALLAZGOS_AUDITORIA[t].nivel;
    return NIVELES_AUDITORIA.indexOf(nivel) * 1000 + TIPOS_HALLAZGO_AUDITORIA.indexOf(t);
  };
  const tipos = [...porTipo.keys()].sort((a, b) => orden(a) - orden(b));
  return tipos.map((tipo) => {
    const lista = porTipo.get(tipo)!;
    return {
      tipo,
      nivel: HALLAZGOS_AUDITORIA[tipo].nivel,
      total: lista.length,
      casos: lista.slice(0, MAX_CASOS_AUDITORIA).map((c) => ({
        donde: limpiar(c.donde).slice(0, 2000),
        detalle: c.detalle ? limpiar(c.detalle).slice(0, 600) : undefined,
      })),
    };
  });
}

const analizable = (rel: string): boolean => {
  const r = rel.replace(/\\/g, '/');
  if (CARPETAS_IGNORADAS.some((c) => r === c || r.startsWith(c + '/') || r.includes('/' + c + '/')))
    return false;
  return EXTENSIONES_CODIGO.includes(extensionDe(r));
};

/**
 * Audita un proyecto LOCAL. Solo lee: analiza su código y, si se piden sondas, pide páginas al sitio
 * local con GET. Nunca ejecuta el código ni toca la base de datos. Todo texto que sale pasa por
 * `limpiar` para no filtrar secretos.
 */
export async function auditar(
  deps: DepsAuditoria,
  opciones: OpcionesAuditoria,
): Promise<ResultadoAuditoriaSeguridad> {
  const inicio = deps.ahora?.() ?? new Date();
  const limpiar = deps.limpiar ?? ((t: string) => t);
  const senal = deps.senal;
  const avanzar = (p: ProgresoAuditoriaSeguridad): void => deps.alAvance?.(p);
  const casos: Caso[] = [];
  const personalizados: HallazgoPersonalizado[] = [];
  let archivosMirados = 0;

  // ── Fase 1: el código y la configuración ──
  const todo = await deps.arbol();
  const arbol = todo.filter(analizable).slice(0, MAX_ARCHIVOS);
  let gitignore: string | null = null;
  try {
    gitignore = await deps.leer('.gitignore');
  } catch {
    gitignore = null;
  }
  const env = envVersionado(todo, gitignore);
  if (env) casos.push(env);

  for (let i = 0; i < arbol.length; i++) {
    if (senal.aborted) break;
    const rel = arbol[i]!;
    avanzar({ fase: 'codigo', hechos: i, total: arbol.length, actual: limpiar(rel).slice(0, 200) });
    const contenido = await deps.leer(rel).catch(() => null);
    if (contenido === null) continue;
    archivosMirados++;
    const casosArchivo: CasoEstatico[] = analizarArchivo(rel, contenido, limpiar);
    for (const c of casosArchivo) casos.push(c);
  }

  // ── Fase 2: las sondas al sitio local (solo si se piden y hay con qué) ──
  let conSondas = false;
  let url = '';
  if (opciones.sondas && deps.sonda && !senal.aborted) {
    const sonda = deps.sonda;
    let hechas = 0;
    const paso = (actual: string): void => {
      avanzar({ fase: 'sondas', hechos: hechas++, total: MAX_SONDAS, actual });
    };
    paso('/');
    const portada = await sonda('/', { senal }).catch<RespuestaSonda | null>(() => null);
    if (portada && portada.fallo === null && portada.codigo !== null) {
      conSondas = true;
      url = deps.urlSitio ?? '/';
      const dinamicos: CasoDinamico[] = [];
      paso('archivos sensibles');
      dinamicos.push(...(await archivosExpuestos(sonda, senal)));
      paso('listado de carpetas');
      dinamicos.push(...(await listadoDirectorios(sonda, senal)));
      paso('inyección SQL');
      dinamicos.push(...(await sqlError(sonda, senal)));
      paso('XSS reflejado');
      dinamicos.push(...(await xssReflejado(sonda, senal)));
      dinamicos.push(...cabecerasYcookies(portada, deps.esHttps === true));
      for (const c of dinamicos) casos.push(c);

      // Auditorías propias del proyecto (.wolfcore/auditorias/*.md). Una regla mal escrita se salta.
      if (deps.reglasPersonalizadas && !senal.aborted) {
        const reglas: ReglaPersonalizada[] = [];
        for (const def of await deps.reglasPersonalizadas().catch(() => [])) {
          try {
            reglas.push(parsearRegla(def.md));
          } catch {
            /* un .md inválido no rompe la auditoría */
          }
        }
        personalizados.push(
          ...(await ejecutarReglas(reglas, sonda, {
            senal,
            limpiar,
            alPaso: (ruta) => paso(limpiar(ruta).slice(0, 200)),
          })),
        );
      }
    }
  }

  // ── Fase 3: una captura de la portada como evidencia (opcional, mejor esfuerzo) ──
  const capturas: ResultadoAuditoriaSeguridad['capturas'] = [];
  if (opciones.capturas && deps.captura && conSondas && !senal.aborted) {
    avanzar({ fase: 'capturas', hechos: 0, total: 1, actual: '/' });
    const archivo = await deps.captura('/', senal).catch(() => null);
    if (archivo) capturas.push({ titulo: '/', archivo });
  }

  const hallazgos = agrupar(casos, limpiar);
  const estado: ResultadoAuditoriaSeguridad['estado'] = senal.aborted
    ? 'cancelada'
    : arbol.length === 0 && !conSondas
      ? 'sin_proyecto'
      : 'lista';

  return {
    inicio: inicio.toISOString(),
    duracionMs: Math.max(0, (deps.ahora?.() ?? new Date()).getTime() - inicio.getTime()),
    estado,
    url,
    conSondas,
    archivosMirados,
    hallazgos,
    capturas,
    personalizados,
  };
}

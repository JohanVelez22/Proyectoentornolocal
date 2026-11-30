import { ErrorWolf } from '../errores';
import { errorHttpIa, leerAcotado, type PeticionIa } from './http';
import { errorIa } from './errores';

/**
 * Respuesta en flujo de un proveedor de IA (G3c, Chat). Igual que `pedirJsonIa` en lo que importa
 * para la seguridad: sin redirecciones, la clave solo en cabeceras (jamás en un error ni en `cause`),
 * cuerpo acotado y cancelable. Lo nuevo es que el cuerpo se lee a trozos:
 *   - `sse`: eventos `data: {json}` (OpenAI y compatibles, Anthropic, Gemini con `alt=sse`);
 *   - `ndjson`: un JSON por línea (Ollama).
 * Si el proveedor ignora el flujo y contesta un JSON entero (`application/json`), ese JSON llega
 * igual a `alDato` y los extractores de cada familia lo entienden (llevan `message` en vez de `delta`).
 *
 * Plazos: `plazoMs` es lo que se espera a las cabeceras y entre un trozo y el siguiente (un modelo
 * local que carga puede tardar); `topeMs` acota toda la respuesta.
 */
export interface PeticionFlujoIa extends Omit<PeticionIa, 'metodo'> {
  formato: 'sse' | 'ndjson';
  /** Cada JSON recibido, ya interpretado. Si lanza, el flujo se corta con ese error. */
  alDato: (dato: unknown) => void;
  /** Tope de toda la respuesta (10 minutos por omisión). */
  topeMs?: number;
  /** Espera hasta el primer dato (cabeceras incluidas); después manda `plazoMs`. Por omisión, el mismo. */
  plazoInicialMs?: number;
}

/** Tope de bytes de un flujo (una respuesta larga de texto cabe de sobra). */
export const MAX_FLUJO_IA = 8 * 1024 * 1024;
export const TOPE_FLUJO_IA_MS = 10 * 60_000;
/** Una línea más larga que esto no es un evento: el proveedor devuelve otra cosa. */
const MAX_LINEA = 1024 * 1024;

function rarezaDeFlujo(estado: number, extra: string): ErrorWolf {
  return errorIa('ia.respuesta_rara', { estado }, extra);
}

/** Interpreta un bloque de líneas SSE (un evento) y devuelve el JSON de su `data`, o null. */
function datoDeEvento(lineas: readonly string[], estado: number): unknown | null {
  const partes: string[] = [];
  for (const l of lineas) {
    if (l.startsWith(':')) continue; // comentario o latido
    if (l.startsWith('data:')) partes.push(l.slice(5).replace(/^ /, ''));
  }
  const crudo = partes.join('\n').trim();
  if (crudo === '' || crudo === '[DONE]') return null;
  try {
    return JSON.parse(crudo) as unknown;
  } catch {
    throw rarezaDeFlujo(estado, 'Un trozo de la respuesta no es JSON.');
  }
}

export async function pedirFlujoIa(p: PeticionFlujoIa): Promise<void> {
  const ctl = new AbortController();
  let porPlazo = false;
  let plazoActual = p.plazoInicialMs ?? p.plazoMs;
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  const armar = (): void => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      porPlazo = true;
      ctl.abort();
    }, plazoActual);
  };
  const topeMs = p.topeMs ?? TOPE_FLUJO_IA_MS;
  const tope = setTimeout(() => {
    porPlazo = true;
    ctl.abort();
  }, topeMs);
  const cancelar = (): void => ctl.abort();
  if (p.senal?.aborted) ctl.abort();
  p.senal?.addEventListener('abort', cancelar, { once: true });
  const abortado = (): ErrorWolf =>
    porPlazo
      ? errorIa('ia.plazo', { segundos: Math.max(1, Math.round(plazoActual / 1000)) })
      : errorIa('ia.cancelado');
  try {
    armar();
    let r: Response;
    try {
      r = await p.fetchImpl(p.url, {
        method: 'POST',
        headers: {
          accept: p.formato === 'sse' ? 'text/event-stream' : 'application/x-ndjson',
          'content-type': 'application/json',
          ...p.cabeceras,
        },
        body: JSON.stringify(p.cuerpo),
        redirect: 'manual',
        signal: ctl.signal,
      });
    } catch {
      if (ctl.signal.aborted) throw abortado();
      throw errorIa('ia.sin_red');
    }
    if (r.status >= 300 && r.status < 400) {
      await r.body?.cancel().catch(() => undefined);
      throw errorIa('ia.respuesta_rara', { estado: r.status });
    }
    if (!r.ok) {
      let cuerpo: string | null;
      try {
        cuerpo = await leerAcotado(r, 64 * 1024);
      } catch {
        if (ctl.signal.aborted) throw abortado();
        throw errorIa('ia.sin_red');
      }
      throw errorHttpIa(r.status, cuerpo ?? '', p.tipo, p.clave);
    }
    const esJson = (r.headers.get('content-type') ?? '').toLowerCase().includes('application/json');
    if (esJson) {
      // El proveedor no hizo flujo: un JSON entero (acotado) con la misma forma de datos.
      let texto: string | null;
      try {
        texto = await leerAcotado(r, MAX_FLUJO_IA);
      } catch {
        if (ctl.signal.aborted) throw abortado();
        throw errorIa('ia.sin_red');
      }
      if (texto === null) throw rarezaDeFlujo(r.status, 'La respuesta es demasiado grande.');
      let dato: unknown;
      try {
        dato = JSON.parse(texto) as unknown;
      } catch {
        throw rarezaDeFlujo(r.status, 'No es JSON.');
      }
      p.alDato(dato);
      return;
    }
    if (!r.body) throw rarezaDeFlujo(r.status, 'La respuesta no trae cuerpo.');

    const lector = r.body.getReader();
    const decodificador = new TextDecoder('utf-8');
    let total = 0;
    let resto = '';
    /** Lo recibido que aún no cierra ninguna línea, en trozos (se une solo cuando llega un salto). */
    let partes: string[] = [];
    let largo = 0;
    let terminaEnCr = false;
    let evento: string[] = [];
    const lineaCompleta = (linea: string): void => {
      if (p.formato === 'ndjson') {
        const t = linea.trim();
        if (t === '') return;
        let dato: unknown;
        try {
          dato = JSON.parse(t) as unknown;
        } catch {
          throw rarezaDeFlujo(r.status, 'Un trozo de la respuesta no es JSON.');
        }
        p.alDato(dato);
        return;
      }
      if (linea === '') {
        const dato = datoDeEvento(evento, r.status);
        evento = [];
        if (dato !== null) p.alDato(dato);
        return;
      }
      evento.push(linea);
    };
    try {
      for (;;) {
        let paso: { done: boolean; value?: Uint8Array };
        try {
          paso = await lector.read();
        } catch {
          if (ctl.signal.aborted) throw abortado();
          throw errorIa('ia.sin_red');
        }
        if (paso.done) break;
        plazoActual = p.plazoMs;
        armar();
        total += paso.value?.byteLength ?? 0;
        if (total > MAX_FLUJO_IA)
          throw rarezaDeFlujo(r.status, 'La respuesta es demasiado grande.');
        const nuevo = decodificador.decode(paso.value, { stream: true });
        // Sin salto en lo recién llegado (y sin un «\r» esperando) no hay línea que cerrar: el trozo
        // se guarda aparte, sin recorrer ni copiar la línea entera cada vez.
        if (!terminaEnCr && !/[\r\n]/.test(nuevo)) {
          partes.push(nuevo);
          largo += nuevo.length;
        } else {
          resto = partes.join('') + nuevo;
          for (;;) {
            const i = resto.search(/\r\n|\n|\r/);
            if (i < 0) break;
            // Un «\r» al final puede ser la mitad de un «\r\n»: se espera al siguiente trozo.
            if (resto[i] === '\r' && i === resto.length - 1) break;
            const salto = resto.startsWith('\r\n', i) ? 2 : 1;
            const linea = resto.slice(0, i);
            resto = resto.slice(i + salto);
            lineaCompleta(linea);
          }
          terminaEnCr = resto.endsWith('\r');
          partes = [resto];
          largo = resto.length;
        }
        if (largo > MAX_LINEA) throw rarezaDeFlujo(r.status, 'Un trozo es demasiado largo.');
      }
      resto = (partes.join('') + decodificador.decode()).replace(/\r$/, '');
      if (resto !== '') lineaCompleta(resto);
      // Un último evento sin la línea en blanco final.
      if (p.formato === 'sse' && evento.length > 0) lineaCompleta('');
    } finally {
      await lector.cancel().catch(() => undefined);
    }
    if (ctl.signal.aborted) throw abortado();
  } finally {
    clearTimeout(temporizador);
    clearTimeout(tope);
    p.senal?.removeEventListener('abort', cancelar);
  }
}

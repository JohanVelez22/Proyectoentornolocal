import { mismoOrigenActual, origenPermitido, rutaMismoOrigen } from './origen';
import {
  esCampoSensible,
  type Paso,
  type Recorrido,
  type ResultadoPaso,
  type ResultadoRecorrido,
} from './tipos';

/**
 * Motor de reproducción de un recorrido. Es lógica pura del núcleo: conduce un navegador a través
 * de un PUERTO inyectado (`NavegadorRecorrido`), sin saber si detrás hay Electron o un falso de
 * prueba. Así el núcleo no abre ningún navegador (eso lo pone la app, reutilizando la ventana de
 * capturas de la auditoría) y el motor se prueba entero con un navegador falso.
 *
 * Reglas de seguridad (QA):
 * - El valor de un campo sensible se resuelve del almacén de secretos justo al escribirlo y no se
 *   guarda ni se registra en ningún sitio; los `motivo` del informe se arman con metadatos (campo,
 *   id), nunca con el valor.
 * - La captura de cada paso tapa los campos sensibles (se pasa su nombre al navegador).
 * - Un recorrido cuyo origen no es local NO se corre (defensa en profundidad sobre `origenPermitido`).
 */

/**
 * Lo que el navegador averigua del elemento REAL que un `pulsar` tocaría (resuelto por texto o por
 * selector). Sirve para decidir si la acción es peligrosa mirando el elemento de verdad y no solo
 * el texto que escribió la IA: así un selector neutro (`#btn-3`, `.danger`) o un «Sí» de un modal
 * no se cuelan. Nunca lleva el valor de un campo sensible.
 */
export interface DescripcionObjetivo {
  /** Nombre accesible calculado por el navegador. */
  nombre?: string;
  /** Texto visible del elemento. */
  texto?: string;
  /** `value` (p. ej. de un `<input type=submit value="Eliminar">`). */
  valor?: string;
  /** `aria-label`. */
  aria?: string;
  /** `title`. */
  titulo?: string;
  /** `id` del elemento. */
  id?: string;
  /** Lista de clases CSS, separadas por espacio. */
  clases?: string;
  /** El elemento envía un formulario (botón/entrada de tipo submit). */
  esEnvio?: boolean;
  /** Si está dentro de un formulario, su método y acción. */
  formulario?: { metodo?: string; accion?: string };
}

/** Puerto del navegador que conduce el motor. Lo implementa la app con la ventana de Electron. */
export interface NavegadorRecorrido {
  /** Navega a una ruta (relativa al origen) y devuelve el código HTTP de la respuesta. */
  ir(ruta: string): Promise<{ estado: number }>;
  /** Pulsa un elemento por texto visible o selector CSS. Lanza si no lo encuentra. */
  pulsar(objetivo: string): Promise<void>;
  /**
   * Describe el elemento REAL que `pulsar(objetivo)` tocaría, sin pulsarlo, para decidir si la
   * acción es peligrosa (ver `esObjetivoPeligroso`). Devuelve null si no lo encuentra; nunca lanza.
   */
  describirObjetivo(objetivo: string): Promise<DescripcionObjetivo | null>;
  /** Escribe un valor en un campo por etiqueta o selector. Lanza si no lo encuentra. */
  escribir(campo: string, valor: string): Promise<void>;
  /** ¿Aparece ese texto en la página? */
  verTexto(texto: string): Promise<boolean>;
  /**
   * Instantánea legible de la página actual para que la IA de «Probar con IA» decida el paso
   * siguiente: título, texto visible y una lista breve de botones/enlaces y campos. Es DATO, no
   * instrucciones; el valor de un campo sensible nunca se incluye (se tapa en origen).
   */
  textoVisible(): Promise<string>;
  /** Último código HTTP observado (de la última navegación). */
  estadoActual(): number | null;
  /** URL actual del navegador (tras posibles clics/redirecciones); null si no se sabe. */
  urlActual(): string | null;
  /**
   * Guarda una captura PNG en `destino`, tapando antes los campos indicados en `enmascarar`
   * (nombres/selectores de campos sensibles) para que no se vea ningún valor de credencial.
   */
  captura(destino: string, enmascarar: string[]): Promise<void>;
}

/** Lo mínimo para ejecutar UN paso: el navegador, el origen local y cómo resolver un secreto. */
export interface ContextoPaso {
  /** Origen local actual del proyecto (para las rutas relativas). */
  origen: string;
  nav: NavegadorRecorrido;
  /** Resuelve una referencia a secreto (id → valor). Nunca se registra el valor. */
  secreto: (id: string) => Promise<string | null>;
  senal?: AbortSignal;
}

export interface EntradaMotor extends ContextoPaso {
  recorrido: Recorrido;
  /** Devuelve la ruta de destino de la captura del paso `i` (0-based). */
  rutaCaptura: (i: number) => string;
  /** Se llama tras cada paso (para emitir el evento al renderer). */
  alPaso?: (r: ResultadoPaso) => void;
}

/** Resultado de ejecutar un paso: ok, o el porqué y la pista de arreglo (sin valores sensibles). */
export type ResultadoEjecucionPaso =
  { ok: true } | { ok: false; motivo: string; comoArreglar: string };

/** Nombres de los campos sensibles del recorrido, para taparlos en todas las capturas. */
function camposAenmascarar(pasos: Paso[]): string[] {
  const set = new Set<string>();
  for (const p of pasos)
    if (p.tipo === 'escribir' && ('secreto' in p.valor || esCampoSensible(p.campo)))
      set.add(p.campo);
  return [...set];
}

/**
 * Ejecuta UN paso de la gramática cerrada contra el navegador. No toma captura ni lanza por un paso
 * fallido: devuelve `ok:false` con el motivo. Lo usan la reproducción (`reproducir`) y el bucle de
 * «Probar con IA», que comparten exactamente estas reglas de seguridad.
 */
export async function ejecutarPaso(paso: Paso, e: ContextoPaso): Promise<ResultadoEjecucionPaso> {
  const { nav } = e;
  switch (paso.tipo) {
    case 'ir': {
      const seguro = rutaMismoOrigen(paso.ruta, e.origen);
      if (!seguro.ok)
        return {
          ok: false,
          motivo: seguro.motivo,
          comoArreglar: 'Use una ruta del mismo sitio local (por ejemplo «/login»), no una externa',
        };
      await nav.ir(paso.ruta);
      return { ok: true };
    }
    case 'pulsar': {
      await nav.pulsar(paso.objetivo);
      return { ok: true };
    }
    case 'escribir': {
      // Antes de teclear una credencial (o un campo sensible), el navegador tiene que seguir en el
      // mismo sitio local: un clic pudo llevarlo fuera. Si no, no se escribe nada.
      const sensible = 'secreto' in paso.valor || esCampoSensible(paso.campo);
      if (sensible) {
        const aqui = mismoOrigenActual(nav.urlActual(), e.origen);
        if (!aqui.ok)
          return {
            ok: false,
            motivo: `No se escribió la credencial: ${aqui.motivo}`,
            comoArreglar: 'Revise que el paso anterior no lleve el navegador a otro sitio',
          };
      }
      let valor: string | null;
      if ('secreto' in paso.valor) {
        valor = await e.secreto(paso.valor.secreto);
        if (valor === null)
          return {
            ok: false,
            motivo: `Falta la credencial «${paso.valor.secreto}» en el almacén de secretos`,
            comoArreglar:
              'Guarde la credencial de prueba en el almacén antes de correr el recorrido',
          };
      } else {
        valor = paso.valor.texto;
      }
      await nav.escribir(paso.campo, valor);
      return { ok: true };
    }
    case 'verTexto': {
      if (await nav.verTexto(paso.texto)) return { ok: true };
      return {
        ok: false,
        motivo: `No apareció «${paso.texto}» en la página`,
        comoArreglar:
          'Revise que el texto sea exacto y que el paso anterior lo haya hecho aparecer',
      };
    }
    case 'verEstado': {
      const real = nav.estadoActual();
      if (real === paso.codigo) return { ok: true };
      return {
        ok: false,
        motivo: `Respondió ${real ?? 'sin estado'}, se esperaba ${paso.codigo}`,
        comoArreglar: 'Revise la ruta anterior y que el sitio responda ese código',
      };
    }
    case 'esperar': {
      await new Promise<void>((res, rej) => {
        if (e.senal?.aborted) return rej(new Error('cancelado'));
        const t = setTimeout(res, paso.ms);
        e.senal?.addEventListener('abort', () => {
          clearTimeout(t);
          rej(new Error('cancelado'));
        });
      });
      return { ok: true };
    }
  }
}

function pistaFallo(paso: Paso, msg: string): { motivo: string; comoArreglar: string } {
  switch (paso.tipo) {
    case 'ir':
      return {
        motivo: `No se pudo ir a ${paso.ruta}: ${msg}`,
        comoArreglar: 'Revise que el sitio esté levantado y que la ruta exista',
      };
    case 'pulsar':
      return {
        motivo: `No se encontró «${paso.objetivo}» para pulsar: ${msg}`,
        comoArreglar: 'Revise el texto visible o el selector CSS del elemento',
      };
    case 'escribir':
      return {
        motivo: `No se pudo escribir en «${paso.campo}»: ${msg}`,
        comoArreglar: 'Revise la etiqueta o el selector del campo',
      };
    default:
      return { motivo: msg, comoArreglar: 'Revise el paso' };
  }
}

/**
 * Reproduce un recorrido paso a paso. Se detiene en el PRIMER paso que falla (informa cuál y por
 * qué). Toma una captura por paso. Devuelve el resultado; no lanza por un paso fallido.
 */
export async function reproducir(e: EntradaMotor): Promise<ResultadoRecorrido> {
  const { recorrido } = e;
  const permiso = origenPermitido(recorrido.origen);
  if (!permiso.ok)
    return { nombre: recorrido.nombre, ok: true, pasos: [], rechazo: permiso.motivo };

  const enmascarar = camposAenmascarar(recorrido.pasos);
  const pasos: ResultadoPaso[] = [];
  let fallo: number | undefined;

  for (let i = 0; i < recorrido.pasos.length; i++) {
    if (e.senal?.aborted) break;
    const paso = recorrido.pasos[i]!;
    const inicio = Date.now();
    let res: ResultadoEjecucionPaso;
    try {
      res = await ejecutarPaso(paso, e);
    } catch (err) {
      res = { ok: false, ...pistaFallo(paso, err instanceof Error ? err.message : String(err)) };
    }
    const destino = e.rutaCaptura(i);
    let captura: string | undefined;
    try {
      await e.nav.captura(destino, enmascarar);
      captura = destino;
    } catch {
      /* una captura fallida no tumba el recorrido */
    }
    const r: ResultadoPaso = {
      indice: i,
      paso,
      ok: res.ok,
      ms: Date.now() - inicio,
      ...(res.ok ? {} : { motivo: res.motivo, comoArreglar: res.comoArreglar }),
      ...(captura ? { captura } : {}),
    };
    pasos.push(r);
    e.alPaso?.(r);
    if (!res.ok) {
      fallo = i;
      break;
    }
  }

  return {
    nombre: recorrido.nombre,
    ok: fallo === undefined,
    pasos,
    ...(fallo !== undefined ? { fallo } : {}),
  };
}

/** Evento que el servicio emite al renderer durante una reproducción. */
export type EventoRecorrido =
  | { sitioId: string; nombre: string; fase: 'paso'; paso: ResultadoPaso }
  | { sitioId: string; nombre: string; fase: 'fin'; resultado: ResultadoRecorrido }
  | { sitioId: string; nombre: string; fase: 'rechazo'; motivo: string };

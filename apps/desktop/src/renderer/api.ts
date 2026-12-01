import { isProxy, toRaw } from 'vue';
import type { ApiEntorno } from '../shared/api';
import { rehidratar } from '../shared/errorIpc';

export { ErrorIpc } from '../shared/errorIpc';

const envueltos = new WeakMap<object, unknown>();

const esPromesa = (v: unknown): v is PromiseLike<unknown> =>
  v !== null && typeof v === 'object' && typeof (v as { then?: unknown }).then === 'function';

/**
 * Datos planos para cruzar el puente: `ipcRenderer.invoke` clona los argumentos con el algoritmo de
 * clonado estructurado y un Proxy reactivo de Vue no se puede clonar («An object could not be
 * cloned»): la llamada fallaba sin llegar al proceso principal (el Chat con modelo local, D1).
 * Se quita el proxy de cada objeto y matriz simple, a cualquier profundidad; los bytes, fechas,
 * mapas, archivos… se dejan como están (ya se clonan bien).
 */
export function aDatosPlanos<T>(valor: T, vistos = new WeakMap<object, unknown>()): T {
  if (valor === null || typeof valor !== 'object') return valor;
  const crudo = (isProxy(valor) ? toRaw(valor) : valor) as object;
  const previo = vistos.get(crudo);
  if (previo !== undefined) return previo as T;
  if (Array.isArray(crudo)) {
    const copia: unknown[] = [];
    vistos.set(crudo, copia);
    for (const x of crudo) copia.push(aDatosPlanos(x, vistos));
    return copia as T;
  }
  const proto = Object.getPrototypeOf(crudo) as object | null;
  if (proto !== Object.prototype && proto !== null) return crudo as T;
  const copia: Record<string, unknown> = {};
  vistos.set(crudo, copia);
  for (const [k, x] of Object.entries(crudo)) copia[k] = aDatosPlanos(x, vistos);
  return copia as T;
}

/**
 * Envuelve el puente del preload para que toda llamada que falle rechace con un `ErrorIpc` (con su
 * `codigo` y `datos`) en lugar del objeto plano con el que cruza el puente. Un solo punto: nadie
 * más tiene que saber cómo viaja el error.
 */
function envolver<T>(objeto: T): T {
  if (objeto === null || (typeof objeto !== 'object' && typeof objeto !== 'function'))
    return objeto;
  const previo = envueltos.get(objeto as object);
  if (previo) return previo as T;
  // El destino del proxy es un objeto vacío: el puente expone propiedades de solo lectura y no
  // configurables, y un proxy sobre ellas tendría que devolver exactamente el mismo valor.
  const origen = objeto as object;
  const proxy = new Proxy(
    {},
    {
      get(_destino, clave) {
        const v: unknown = Reflect.get(origen, clave);
        if (typeof v === 'function') {
          return (...args: unknown[]): unknown => {
            const r: unknown = (v as (...a: unknown[]) => unknown).apply(
              origen,
              args.map((a) => aDatosPlanos(a)),
            );
            return esPromesa(r)
              ? Promise.resolve(r).catch((e: unknown) => {
                  throw rehidratar(e);
                })
              : r;
          };
        }
        return v !== null && typeof v === 'object' ? envolver(v) : v;
      },
    },
  );
  envueltos.set(objeto as object, proxy);
  return proxy as T;
}

/** Puente expuesto por el preload. Se lee en cada llamada para que las pruebas puedan sustituirlo. */
export function api(): ApiEntorno {
  return envolver(window.entorno);
}

/** Copia sin proxies reactivos: el IPC de Electron no puede clonar objetos `reactive`. */
export function plano<T>(valor: T): T {
  return JSON.parse(JSON.stringify(valor)) as T;
}

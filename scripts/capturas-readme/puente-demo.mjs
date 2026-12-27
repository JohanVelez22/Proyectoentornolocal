/* global window */
// Puente simulado `window.entorno` para las capturas del README. Se inyecta en la página antes de
// que cargue la interfaz. Solo devuelve los datos de prueba de `datos-demo.mjs` (todo ficticio):
// ninguna llamada toca el equipo real. Lo no listado responde con un valor vacío según su nombre.

/**
 * @param {{ datos: Record<string, unknown>, espacios: string[], registrar: boolean }} cfg
 *   datos: ruta del puente (`sitios.listar`) → valor a devolver; espacios: nombres de los grupos
 *   del preload (`sitios`, `bd`…); registrar: anota en `window.__sinDatos` las llamadas sin datos.
 */
export function instalarPuente({ datos, espacios, registrar }) {
  const sinDatos = new Set();
  window.__sinDatos = sinDatos;
  const clon = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
  const esSuscripcion = (ultimo) => /^(al|on|escuchar|suscrib)/i.test(ultimo);
  // Oyentes de `api().on(canal, cb)`: el puente los guarda para que una captura pueda emitir
  // eventos de prueba (p. ej. `terminal:estado` con fase «conectado») con `window.__emitirPuente`.
  const oyentes = new Map();
  window.__emitirPuente = (canal, carga) => {
    const set = oyentes.get(canal);
    if (set) for (const cb of [...set]) cb(clon(carga));
  };
  const porDefecto = (ultimo) =>
    /^(listar|lista|listado|catalogo|sugerencias|historial|estados|instalados|buscar)/i.test(ultimo)
      ? []
      : null;
  const hoja =
    (ruta) =>
    (...args) => {
      const ultimo = ruta.split('.').pop();
      if (esSuscripcion(ultimo)) {
        // `on(canal, cb)`: se registra para poder emitirle eventos de prueba desde una captura.
        if (ultimo === 'on' && typeof args[0] === 'string' && typeof args[1] === 'function') {
          const canal = args[0];
          let set = oyentes.get(canal);
          if (!set) oyentes.set(canal, (set = new Set()));
          set.add(args[1]);
          return () => set.delete(args[1]);
        }
        return () => {};
      }
      void args;
      if (Object.prototype.hasOwnProperty.call(datos, ruta)) {
        const v = datos[ruta];
        // `{ __porArg: { nginx: [...], default: [...] } }`: la respuesta depende del primer argumento.
        if (v && typeof v === 'object' && '__porArg' in v) {
          const tabla = v.__porArg;
          const clave = String(args[0]);
          return Promise.resolve(clon(clave in tabla ? tabla[clave] : tabla.default));
        }
        return Promise.resolve(clon(v));
      }
      if (registrar) sinDatos.add(ruta);
      return Promise.resolve(porDefecto(ultimo));
    };
  const grupos = new Set(espacios);
  const cacheGrupos = new Map();
  const grupo = (nombre) => {
    if (!cacheGrupos.has(nombre)) {
      cacheGrupos.set(
        nombre,
        new Proxy(
          {},
          {
            get(_, clave) {
              if (clave === 'then' || typeof clave === 'symbol') return undefined;
              return hoja(nombre + '.' + String(clave));
            },
          },
        ),
      );
    }
    return cacheGrupos.get(nombre);
  };
  Object.defineProperty(window, 'entorno', {
    value: new Proxy(
      {},
      {
        get(_, clave) {
          if (clave === 'then' || typeof clave === 'symbol') return undefined;
          const n = String(clave);
          return grupos.has(n) ? grupo(n) : hoja(n);
        },
      },
    ),
    configurable: true,
  });
}

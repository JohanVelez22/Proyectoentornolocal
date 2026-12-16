import { describe, expect, it } from 'vitest';
import {
  instalarPermisosPrincipal,
  permisoPrincipal,
  type SesionPermisosPrincipal,
} from '../src/main/permisosPrincipal';
import { crearUrlPropia } from '../src/main/urlPropia';

const PAGINA =
  'file:///C:/Program%20Files/WolfCore%20Dev/resources/app.asar/out/renderer/index.html';

/** Permisos de la ventana principal (G2d): el micrófono sí (solo audio), la cámara y la pantalla no. */
describe('permisoPrincipal', () => {
  it('el micrófono solo si lo pedido es audio', () => {
    expect(permisoPrincipal('media', ['audio'])).toBe(true);
    expect(permisoPrincipal('media', ['video'])).toBe(false);
    expect(permisoPrincipal('media', ['audio', 'video'])).toBe(false);
    expect(permisoPrincipal('media', [])).toBe(false);
    expect(permisoPrincipal('media')).toBe(false);
  });

  it('pantalla, ubicación y MIDI nunca; lo demás sigue como hasta ahora', () => {
    for (const p of ['display-capture', 'geolocation', 'midi', 'midiSysex']) {
      expect(permisoPrincipal(p), p).toBe(false);
    }
    for (const p of ['clipboard-read', 'clipboard-sanitized-write', 'fullscreen', 'pointerLock']) {
      expect(permisoPrincipal(p), p).toBe(true);
    }
  });
});

describe('instalarPermisosPrincipal', () => {
  it('registra la petición y la consulta con las mismas reglas', () => {
    let peticion!: Parameters<SesionPermisosPrincipal['setPermissionRequestHandler']>[0];
    let consulta!: Parameters<SesionPermisosPrincipal['setPermissionCheckHandler']>[0];
    instalarPermisosPrincipal({
      setPermissionRequestHandler: (fn) => (peticion = fn),
      setPermissionCheckHandler: (fn) => (consulta = fn),
    });
    const pedir = (permiso: string, detalles: unknown): boolean => {
      let r: boolean | undefined;
      peticion({}, permiso, (c) => (r = c), detalles);
      return r!;
    };
    expect(pedir('media', { mediaTypes: ['audio'] })).toBe(true);
    expect(pedir('media', { mediaTypes: ['video'] })).toBe(false);
    expect(pedir('media', null)).toBe(false);
    expect(pedir('display-capture', {})).toBe(false);
    expect(consulta({}, 'media', 'app://x', { mediaType: 'audio' })).toBe(true);
    expect(consulta({}, 'media', 'app://x', { mediaType: 'video' })).toBe(false);
    expect(consulta({}, 'media', 'app://x', {})).toBe(false);
    expect(consulta({}, 'clipboard-read', 'app://x', {})).toBe(true);
  });

  it('G4: con `urlPropia`, el micrófono solo para la página exacta de la app', () => {
    let peticion!: Parameters<SesionPermisosPrincipal['setPermissionRequestHandler']>[0];
    let consulta!: Parameters<SesionPermisosPrincipal['setPermissionCheckHandler']>[0];
    instalarPermisosPrincipal(
      {
        setPermissionRequestHandler: (fn) => (peticion = fn),
        setPermissionCheckHandler: (fn) => (consulta = fn),
      },
      crearUrlPropia({ pagina: PAGINA }),
    );
    const pedir = (detalles: unknown, wc: unknown = {}): boolean => {
      let r: boolean | undefined;
      peticion(wc, 'media', (c) => (r = c), detalles);
      return r!;
    };
    const audio = (url: string) => ({ mediaTypes: ['audio'], requestingUrl: url });
    expect(pedir(audio(`${PAGINA}#/ia/chat`))).toBe(true);
    // Otro .html del disco (p. ej. uno soltado en la ventana) ya no obtiene el micrófono.
    expect(pedir(audio('file:///C:/Users/x/Descargas/trampa.html'))).toBe(false);
    expect(pedir(audio('https://ajena.example/'))).toBe(false);
    expect(pedir({ mediaTypes: ['audio'] })).toBe(false);
    expect(pedir({ mediaTypes: ['audio'] }, { getURL: () => PAGINA })).toBe(true);
    // La consulta mira la URL completa: el origen «file:///» vale para cualquier archivo.
    expect(consulta({}, 'media', 'file:///', { mediaType: 'audio', requestingUrl: PAGINA })).toBe(
      true,
    );
    expect(
      consulta({}, 'media', 'file:///', {
        mediaType: 'audio',
        requestingUrl: 'file:///C:/otra/index.html',
      }),
    ).toBe(false);
    expect(consulta({}, 'media', 'file:///', { mediaType: 'audio' })).toBe(false);
    // El resto de permisos no depende de la página.
    expect(consulta({}, 'clipboard-read', 'https://ajena.example', {})).toBe(true);
  });
});

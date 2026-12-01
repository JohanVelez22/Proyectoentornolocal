import { describe, expect, it } from 'vitest';
import {
  instalarPermisosPrincipal,
  permisoPrincipal,
  type SesionPermisosPrincipal,
} from '../src/main/permisosPrincipal';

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

  it('G4: con `urlPropia`, el micrófono solo para páginas de la propia app', () => {
    let peticion!: Parameters<SesionPermisosPrincipal['setPermissionRequestHandler']>[0];
    let consulta!: Parameters<SesionPermisosPrincipal['setPermissionCheckHandler']>[0];
    instalarPermisosPrincipal(
      {
        setPermissionRequestHandler: (fn) => (peticion = fn),
        setPermissionCheckHandler: (fn) => (consulta = fn),
      },
      (url) => url.startsWith('file:///'),
    );
    const pedir = (detalles: unknown): boolean => {
      let r: boolean | undefined;
      peticion({}, 'media', (c) => (r = c), detalles);
      return r!;
    };
    expect(pedir({ mediaTypes: ['audio'], requestingUrl: 'file:///app/index.html' })).toBe(true);
    expect(pedir({ mediaTypes: ['audio'], requestingUrl: 'https://ajena.example/' })).toBe(false);
    expect(pedir({ mediaTypes: ['audio'] })).toBe(false);
    expect(consulta({}, 'media', 'file:///', { mediaType: 'audio' })).toBe(true);
    expect(consulta({}, 'media', 'https://ajena.example', { mediaType: 'audio' })).toBe(false);
    // El resto de permisos no depende del origen.
    expect(consulta({}, 'clipboard-read', 'https://ajena.example', {})).toBe(true);
  });
});

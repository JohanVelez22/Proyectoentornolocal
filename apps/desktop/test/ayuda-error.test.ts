import { describe, expect, it } from 'vitest';
import { textos } from '../src/renderer/i18n';
import {
  MAX_ERROR_PREGUNTA,
  prepararPregunta,
  sinDatosPersonales,
} from '../src/renderer/utilidades/ayudaError';

/**
 * Errores con ayuda (ronda del 15 dic): la pregunta que se deja escrita en Zen-Pas nunca lleva
 * claves ni el nombre de usuario de una ruta personal, y la interfaz sabe si ocultó algo.
 */
const plantilla = textos.p11a.ayuda.pregunta;

describe('prepararPregunta', () => {
  it('lleva el nombre de la pantalla y el error', () => {
    const p = prepararPregunta(plantilla, {
      herramienta: 'Servicios',
      error: 'El puerto 80 está ocupado.',
    });
    expect(p.texto).toContain('Servicios');
    expect(p.texto).toContain('El puerto 80 está ocupado.');
    expect(p.ocultado).toBe(false);
  });

  it('quita el nombre de usuario de las rutas personales y conserva el resto', () => {
    const casos: [string, string, string][] = [
      [
        'No se pudo leer C:\\Users\\ana.perez\\sitios\\tienda\\.env',
        'ana.perez',
        'C:\\Users\\…\\sitios\\tienda\\.env',
      ],
      ['Falta C:/Users/Juan/AppData/Local/x.log', 'Juan', 'C:/Users/…/AppData/Local/x.log'],
      ['open /home/maria/proyectos/app: permiso denegado', 'maria', '/home/…/proyectos/app'],
      ['open /Users/lucas/Sites/app: no existe', 'lucas', '/Users/…/Sites/app'],
    ];
    for (const [error, nombre, queda] of casos) {
      const p = prepararPregunta(plantilla, { herramienta: 'Proyectos', error });
      expect(p.texto, error).not.toContain(nombre);
      expect(p.texto, error).toContain(queda);
      expect(p.ocultado).toBe(true);
    }
  });

  it('quita claves, tokens y contraseñas', () => {
    const secretos = [
      'sk-abcdefghijklmnop1234',
      'ghp_abcdefghijklmnopqrstuvwxyz0123456789',
      '123456789:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw_',
    ];
    const error = `Falló con DB_PASSWORD=supersecreta y la clave ${secretos[0]}; token ${secretos[1]}; bot ${secretos[2]}; mysql://root:clave123@127.0.0.1/tienda`;
    const p = prepararPregunta(plantilla, { herramienta: 'Bases de datos', error });
    for (const s of [...secretos, 'supersecreta', 'clave123']) expect(p.texto).not.toContain(s);
    expect(p.ocultado).toBe(true);
  });

  it('un error enorme se recorta: una traza entera no ayuda', () => {
    const p = prepararPregunta(plantilla, { herramienta: 'Doctor', error: 'x'.repeat(5000) });
    expect(p.texto.length).toBeLessThan(MAX_ERROR_PREGUNTA + plantilla.length + 20);
    expect(p.texto).toContain('…');
  });

  it('sinDatosPersonales no toca un texto sin nada que ocultar', () => {
    const t = 'No se pudo iniciar nginx: el puerto 443 lo usa otro programa (PID 4120).';
    expect(sinDatosPersonales(t)).toBe(t);
  });
});

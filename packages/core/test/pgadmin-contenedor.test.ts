import { describe, expect, it } from 'vitest';
import {
  CORREO_PGADMIN,
  IMAGEN_PGADMIN,
  NOMBRE_PGADMIN,
  contenidoEnvPgAdmin,
  puertoPgAdminPublicado,
} from '../src/bd/pgadminContenedor';

describe('pgadminContenedor (helpers puros)', () => {
  it('la imagen está fijada por huella SHA-256 (multi-arquitectura)', () => {
    expect(IMAGEN_PGADMIN).toMatch(/^docker\.io\/dpage\/pgadmin4@sha256:[a-f0-9]{64}$/);
  });

  it('el fichero de entorno lleva correo y clave, una línea por variable, sin comillas', () => {
    const env = contenidoEnvPgAdmin(CORREO_PGADMIN, 'Cl4v3-Secreta');
    const lineas = env.split('\n');
    expect(lineas).toContain(`PGADMIN_DEFAULT_EMAIL=${CORREO_PGADMIN}`);
    expect(lineas).toContain('PGADMIN_DEFAULT_PASSWORD=Cl4v3-Secreta');
    expect(env).not.toContain('"');
    expect(env.endsWith('\n')).toBe(true);
  });

  it('rechaza credenciales con saltos de línea (evita inyectar otra variable)', () => {
    expect(() => contenidoEnvPgAdmin(CORREO_PGADMIN, 'x\nPGADMIN_X=1')).toThrow();
    expect(() => contenidoEnvPgAdmin('a\r\nb@c', 'x')).toThrow();
  });

  it('lee el puerto de 127.0.0.1 publicado hacia el 80, e ignora 0.0.0.0 y otros puertos', () => {
    expect(puertoPgAdminPublicado(['127.0.0.1:5050->80/tcp'])).toBe(5050);
    expect(puertoPgAdminPublicado(['0.0.0.0:5050->80/tcp'])).toBeNull();
    expect(puertoPgAdminPublicado(['127.0.0.1:5050->443/tcp'])).toBeNull();
    expect(puertoPgAdminPublicado(['127.0.0.1:8080->80/tcp', '[::1]:8080->80/tcp'])).toBe(8080);
    expect(puertoPgAdminPublicado([])).toBeNull();
  });

  it('el nombre del contenedor y del volumen es único y estable', () => {
    expect(NOMBRE_PGADMIN).toBe('wolfcore-pgadmin');
  });
});

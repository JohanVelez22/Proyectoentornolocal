import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { carpetaDeConfianza } from '../src/sitios/confianza';

const raiz = path.resolve('proyectos');
const sitio = (nombre: string, confiado: boolean, pendiente: 'carpeta' | null = null) => ({
  carpeta: path.join(raiz, nombre),
  confiado,
  pendiente,
});

/** Git solo obedece la configuración del repositorio de un proyecto en el que se confía. */
describe('carpetaDeConfianza', () => {
  const sitios = [
    sitio('tienda', true),
    sitio('ajeno', false),
    sitio('pendiente', true, 'carpeta'),
    { carpeta: path.join(raiz, 'tienda', 'vendor', 'paquete'), confiado: false, pendiente: null },
  ];

  it('la carpeta de un proyecto confiado y sus subcarpetas son de confianza', () => {
    expect(carpetaDeConfianza(sitios, path.join(raiz, 'tienda'))).toBe(true);
    expect(carpetaDeConfianza(sitios, path.join(raiz, 'tienda', 'app', 'Http'))).toBe(true);
  });

  it('no lo son: un proyecto sin «Confío», uno pendiente ni una carpeta que no es de ningún proyecto', () => {
    expect(carpetaDeConfianza(sitios, path.join(raiz, 'ajeno'))).toBe(false);
    expect(carpetaDeConfianza(sitios, path.join(raiz, 'pendiente'))).toBe(false);
    expect(carpetaDeConfianza(sitios, path.join(raiz, 'otra'))).toBe(false);
    expect(carpetaDeConfianza(sitios, raiz)).toBe(false);
    expect(carpetaDeConfianza([], path.join(raiz, 'tienda'))).toBe(false);
  });

  it('manda el proyecto más cercano, y un nombre que solo empieza igual no cuenta', () => {
    expect(carpetaDeConfianza(sitios, path.join(raiz, 'tienda', 'vendor', 'paquete', 'src'))).toBe(
      false,
    );
    expect(carpetaDeConfianza(sitios, path.join(raiz, 'tienda-copia'))).toBe(false);
  });
});

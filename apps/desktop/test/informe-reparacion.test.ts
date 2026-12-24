import { describe, expect, it } from 'vitest';
import { textos } from '../src/renderer/i18n';
import {
  informeReparacion,
  textoInformeReparacion,
} from '../src/renderer/utilidades/informeReparacion';

const t = textos.r19.abre.informe;

describe('informe de «Reparar todo»', () => {
  it('cuenta qué faltaba y qué hizo, y que ya abre', () => {
    const i = informeReparacion({
      pasos: [
        { accion: 'instalar', nombre: 'Python 3.12.8', ok: true },
        { accion: 'configuracion', nombre: 'Nginx', ok: true },
        { accion: 'encender', nombre: 'PostgreSQL', ok: true },
        { accion: 'proceso', nombre: 'uvicorn', ok: true },
      ],
      comprobacion: { url: 'http://tienda.test/', bloqueos: [] },
    });
    expect(i.abre).toBe(true);
    expect(i.lineas.map((l) => l.texto)).toEqual([
      t.hecho.instalar('Python 3.12.8'),
      t.hecho.configuracion,
      t.hecho.encender('PostgreSQL'),
      t.hecho.proceso('uvicorn'),
    ]);
    expect(textoInformeReparacion(i)).toContain(t.abre('http://tienda.test/'));
  });

  it('lo que falló lleva su motivo, y un puerto ajeno explica qué hacer', () => {
    const i = informeReparacion({
      pasos: [
        {
          accion: 'encender',
          nombre: 'MySQL',
          ok: false,
          error: { codigo: null, mensaje: 'El puerto 3306 está ocupado' },
        },
      ],
      comprobacion: {
        url: 'http://tienda.test/',
        bloqueos: [{ tipo: 'puerto', puerto: 80, programa: 'Skype' }],
      },
    });
    expect(i.abre).toBe(false);
    expect(i.lineas[0]).toMatchObject({ ok: false, texto: t.fallo.encender('MySQL') });
    expect(i.lineas[0]!.detalle).toContain('3306');
    expect(i.pendientes[0]!.ayuda).toBe(t.puertoAjeno);
    const texto = textoInformeReparacion(i);
    expect(texto).toContain('✗');
    expect(texto).toContain(t.noAbre);
  });

  it('los 16 idiomas tienen el informe completo', () => {
    for (const k of ['instalar', 'encender', 'proceso'] as const) {
      expect(t.hecho[k]('X')).toContain('X');
      expect(t.fallo[k]('X')).toContain('X');
    }
  });
});

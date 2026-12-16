import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PARAMETROS_ERROR } from '@pel/core';
import type { PuertoEnUso } from '../src/shared/api';
import { accesoDenegado } from '../src/renderer/composables/useFinalizarProceso';
import { diccionarios } from '../src/renderer/i18n';
import { calcularAlertas, textoOrigen } from '../src/renderer/utilidades/metricas';
import { traducirError } from '../src/renderer/utilidades/errores';

/** P6b: el aviso dice de quién es el proceso y el acceso denegado se explica (todo simulado). */

const php = (origen?: PuertoEnUso['origen']): PuertoEnUso => ({
  puerto: 9080,
  protocolo: 'TCP',
  pid: 8276,
  nombre: 'php-cgi.exe',
  propio: false,
  direcciones: ['127.0.0.1'],
  creado: '1',
  ...(origen ? { origen } : {}),
});

describe('textoOrigen: el aviso ya no se contradice (P6b)', () => {
  const es = diccionarios.es.panel.alertas;

  it('elevado de WolfCore Dev: «sesión anterior… con permisos de administrador»', () => {
    const t = textoOrigen(
      php({ deWolfcore: true, privilegio: 'elevado', deSesionAnterior: true }),
      [9080],
    );
    expect(t).toBe(es.huerfanoAdmin('php-cgi.exe', 8276, [9080]));
    expect(t).toContain('Proceso de una sesión anterior de WolfCore Dev');
    expect(t).toContain('abierto con permisos de administrador');
    expect(t).not.toMatch(/no es de WolfCore/);
  });

  it('de WolfCore Dev sin elevar, de otra cuenta, de otro programa y sin datos', () => {
    expect(
      textoOrigen(
        php({ deWolfcore: true, privilegio: 'usuario', deSesionAnterior: false }),
        [9080],
      ),
    ).toContain('de una sesión anterior');
    expect(
      textoOrigen(
        php({ deWolfcore: true, privilegio: 'otroUsuario', deSesionAnterior: false }),
        [9080],
      ),
    ).toContain('otra cuenta de Windows');
    expect(
      textoOrigen(
        php({ deWolfcore: false, privilegio: 'usuario', deSesionAnterior: false }),
        [9080],
      ),
    ).toContain('de otro programa');
    const neutro = textoOrigen(php(), [9080]);
    expect(neutro).not.toMatch(/sesión anterior|de otro programa|WolfCore Dev/);
    expect(neutro).toContain('no se pudo saber');
  });

  it('un nginx de una sesión anterior en el puerto de Nginx no se llama «otro programa»', () => {
    const alertas = calcularAlertas({
      muestra: null,
      puertos: [
        {
          ...php({ deWolfcore: true, privilegio: 'elevado', deSesionAnterior: true }),
          puerto: 80,
          nombre: 'nginx.exe',
          pid: 9000,
        },
      ],
      servicios: [{ id: 'nginx', nombre: 'Nginx', estado: 'apagado', puertos: [80] }],
    });
    expect(alertas).toHaveLength(1);
    expect(alertas[0]!.texto).toContain('El puerto 80 de Nginx está ocupado.');
    expect(alertas[0]!.texto).toContain('abierto con permisos de administrador');
    expect(alertas[0]!.proceso).toEqual({ pid: 9000, nombre: 'nginx.exe', creado: '1' });
  });
});

describe('acceso denegado en la interfaz (P6b)', () => {
  it('accesoDenegado solo reconoce el código del núcleo y lee «elevable» como 1', () => {
    expect(accesoDenegado({ codigo: 'procesos.acceso_denegado', datos: { elevable: 1 } })).toEqual({
      elevable: true,
    });
    expect(accesoDenegado({ codigo: 'procesos.acceso_denegado', datos: { elevable: 0 } })).toEqual({
      elevable: false,
    });
    expect(
      accesoDenegado({ codigo: 'procesos.acceso_denegado', datos: { elevable: '1' } }),
    ).toEqual({ elevable: false });
    expect(accesoDenegado(new Error('Acceso denegado'))).toBeNull();
    expect(accesoDenegado(null)).toBeNull();
  });

  it('cada código procesos.* tiene texto en los 16 idiomas y el plazo del UAC avisa', () => {
    const codigos = Object.keys(PARAMETROS_ERROR).filter((c) => c.startsWith('procesos.'));
    expect(codigos.length).toBeGreaterThanOrEqual(8);
    for (const [idioma, d] of Object.entries(diccionarios)) {
      const t = d.errores.codigos as Record<string, string | undefined>;
      for (const c of codigos) expect(t[c], `${idioma} ${c}`).toBeTruthy();
    }
    const es = diccionarios.es;
    expect(
      traducirError(
        { codigo: 'procesos.acceso_denegado', datos: { pid: 8276, nombre: 'php-cgi.exe' } },
        es,
      ),
    ).toContain('No se pudo finalizar php-cgi.exe (PID 8276): acceso denegado');
    expect(traducirError({ codigo: 'procesos.elevado_tiempo' }, es)).toContain(
      es.errores.uacHuerfano,
    );
  });

  it('las alternativas mencionan reiniciar y el Administrador de tareas › Detalles', () => {
    const t = diccionarios.es.panel.alertas.denegadoAlternativas;
    expect(t).toContain('reiniciar el equipo');
    expect(t).toContain('Administrador de tareas como administrador');
    expect(t).toContain('Detalles');
  });

  it('el renderer no importa nada de Node para esto', () => {
    const fuente = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'composables', 'useFinalizarProceso.ts'),
      'utf8',
    );
    expect(fuente).not.toMatch(/from 'node:|require\(|@pel\/core/);
  });
});

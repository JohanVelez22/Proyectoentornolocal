import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  accionesDe,
  CONTRARIAS,
  estadoAgente,
  estadoGestor,
  estadoServicio,
  type VistaEstado,
} from '../src/renderer/utilidades/estadosTarjeta';

/**
 * Estados con lógica (ronda del 11 dic, P2, §10.1): se recorren TODAS las combinaciones de entrada
 * de cada tarjeta y se comprueba que cada una cae en un único estado, que la principal no se repite
 * entre las secundarias y que nunca se ofrecen a la vez dos acciones contrarias.
 */
function combinaciones<K extends string>(claves: readonly K[]): Record<K, boolean>[] {
  const res: Record<K, boolean>[] = [];
  for (let m = 0; m < 2 ** claves.length; m++) {
    res.push(
      Object.fromEntries(claves.map((k, i) => [k, Boolean(m & (1 << i))])) as Record<K, boolean>,
    );
  }
  return res;
}

function coherente(v: VistaEstado<string, string>, contexto: string): void {
  const acc = accionesDe(v);
  expect(new Set(acc).size, `${contexto}: acciones repetidas`).toBe(acc.length);
  for (const [a, b] of CONTRARIAS) {
    expect(acc.includes(a) && acc.includes(b), `${contexto}: ${a} + ${b}`).toBe(false);
  }
}

describe('agentes: un estado y acciones sin contradicción', () => {
  const claves = [
    'instalado',
    'instalable',
    'winget',
    'mcpSoportado',
    'mcpRegistrado',
    'instalando',
  ] as const;
  const todas = combinaciones(claves);

  it('las 64 combinaciones son coherentes', () => {
    expect(todas).toHaveLength(64);
    for (const c of todas) coherente(estadoAgente(c), JSON.stringify(c));
  });

  it('Claude Code no instalado con el MCP registrado: Instalar y Quitar registro, nunca Desconectar', () => {
    const v = estadoAgente({
      instalado: false,
      instalable: true,
      winget: false,
      mcpSoportado: true,
      mcpRegistrado: true,
      instalando: false,
    });
    expect(v.estado).toBe('huerfano');
    expect(v.principal).toBe('instalar');
    expect(v.secundarias).toEqual(['quitarRegistro']);
    expect(accionesDe(v)).not.toContain('desconectar');
  });

  it('solo un agente instalado ofrece Abrir, y solo uno conectado ofrece Desconectar', () => {
    for (const c of todas) {
      const acc = accionesDe(estadoAgente(c));
      if (acc.includes('abrir')) expect(c.instalado).toBe(true);
      if (acc.includes('desconectar')) expect(c.instalado && c.mcpRegistrado).toBe(true);
      if (acc.includes('conectar'))
        expect(c.instalado && c.mcpSoportado && !c.mcpRegistrado).toBe(true);
    }
  });

  it('sin MCP posible no hay botón de conectar apagado: el texto lo explica', () => {
    const v = estadoAgente({
      instalado: true,
      instalable: true,
      winget: false,
      mcpSoportado: false,
      mcpRegistrado: false,
      instalando: false,
    });
    expect(v).toEqual({ estado: 'sinMcp', principal: 'abrir', secundarias: [] });
  });
});

describe('servicios: nunca Iniciar y Detener a la vez', () => {
  const estados = ['encendido', 'apagado', 'iniciando', 'deteniendo', 'error', 'externo'];
  it('todas las combinaciones son coherentes', () => {
    for (const estado of estados) {
      for (const c of combinaciones(['conflicto', 'trabajando'] as const)) {
        coherente(estadoServicio({ estado, ...c }), `${estado} ${JSON.stringify(c)}`);
      }
    }
  });

  it('con el puerto ocupado se propone otro puerto, no iniciar; externo no tiene botones', () => {
    expect(
      estadoServicio({ estado: 'apagado', conflicto: true, trabajando: false }).principal,
    ).toBe('usarPuerto');
    expect(estadoServicio({ estado: 'error', conflicto: false, trabajando: false }).principal).toBe(
      'reintentar',
    );
    expect(
      accionesDe(estadoServicio({ estado: 'externo', conflicto: true, trabajando: false })),
    ).toEqual([]);
  });
});

describe('gestores de bases: la acción que desbloquea en vez de un Abrir gris', () => {
  const claves = [
    'motorCompatible',
    'phpInstalado',
    'gestorInstalado',
    'phpEncendido',
    'motorEncendido',
  ] as const;

  it('las 32 combinaciones son coherentes y solo «listo» ofrece Abrir', () => {
    for (const c of combinaciones(claves)) {
      const v = estadoGestor(c);
      coherente(v, JSON.stringify(c));
      const listo = Object.values(c).every(Boolean);
      expect(accionesDe(v).includes('abrir'), JSON.stringify(c)).toBe(listo);
    }
  });

  it('el orden es el de los pasos: PHP, gestor, encender PHP, encender el motor', () => {
    const base = {
      motorCompatible: true,
      phpInstalado: true,
      gestorInstalado: true,
      phpEncendido: true,
      motorEncendido: true,
    };
    expect(estadoGestor({ ...base, phpInstalado: false, gestorInstalado: false }).principal).toBe(
      'instalarPhp',
    );
    expect(estadoGestor({ ...base, gestorInstalado: false }).principal).toBe('instalarGestor');
    expect(estadoGestor({ ...base, phpEncendido: false }).principal).toBe('encenderPhp');
    expect(estadoGestor({ ...base, motorEncendido: false }).principal).toBe('encenderMotor');
    expect(estadoGestor({ ...base, motorCompatible: false }).principal).toBeNull();
  });
});

describe('las tarjetas pintan lo que dice la tabla', () => {
  const R = join(__dirname, '..', 'src', 'renderer');
  it('TarjetaAgente, TarjetaServicio y Bases de datos usan estadosTarjeta', () => {
    for (const f of [
      'componentes/TarjetaAgente.vue',
      'componentes/TarjetaServicio.vue',
      'vistas/BasesDeDatos.vue',
    ]) {
      expect(readFileSync(join(R, f), 'utf8'), f).toContain('utilidades/estadosTarjeta');
    }
  });
});

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { Asistentes, ServidorMcp, type OperacionesMcp } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { contenidoWolfCmd as contenidoDelNucleo } from '../../../packages/core/src/herramientas/clienteCli';
import {
  argumentosDeOrden,
  comandoClaude,
  contenidoWolfCmd,
  entradaClaude,
  entradaLeidaPorCodex,
  estadoEnListaClaude,
  fragmentoCodex,
} from '../scripts/lib/registroAsistentes.mjs';

/**
 * `scripts/probar-asistentes.mjs` (solo CI) registra `wolf mcp` en Claude Code y Codex con lo que
 * la app ofrece copiar. Aquí se comprueba que sus textos son, letra por letra, los del núcleo.
 */
const RUTAS = [
  'C:\\Users\\runneradmin\\AppData\\Local\\Temp\\wolfcore-asistentes-x1\\bin\\cli\\wolf.cmd',
  'C:\\Users\\RUNNER~1\\AppData\\Local\\Temp\\wolfcore-asistentes-x1\\bin\\cli\\wolf.cmd',
  'C:\\Users\\Ana Perez\\AppData\\Local\\WolfCoreDev\\bin\\cli\\wolf.exe',
  "C:\\Users\\O'Brien & Co\\WolfCoreDev\\bin\\cli\\wolf.exe",
  'C:\\Users\\100%real\\$datos\\bin\\cli\\wolf.exe',
];

function servidor(wolf: string): ServidorMcp {
  return new ServidorMcp({
    operaciones: {} as OperacionesMcp,
    token: async () => 't'.repeat(64),
    puerto: async () => 7790,
    emitirConfirmacion: () => undefined,
    comandoWolf: async () => wolf,
  });
}

function asistentes(wolf: string): Asistentes {
  return new Asistentes({
    plataforma: {
      carpetaInicio: () => 'C:\\Users\\prueba',
      carpetaConfigApps: () => 'C:\\Users\\prueba\\AppData\\Roaming',
      buscarEjecutable: async () => null,
      nombreEjecutable: (n: string) => n,
    },
    agentes: { estado: async () => [] },
    mcp: { url: async () => 'http://127.0.0.1:7790/mcp', token: async () => 't'.repeat(64) },
    cli: { comandoWolf: async () => wolf },
  });
}

describe('lo que registra probar-asistentes.mjs es lo que copia la app', () => {
  for (const wolf of RUTAS) {
    it(`Claude Code: la misma orden y la misma entrada (${path.win32.basename(path.win32.dirname(path.win32.dirname(path.win32.dirname(wolf))))})`, async () => {
      const c = JSON.parse(await servidor(wolf).configuracionClaude()) as {
        comando: string;
        mcpJson: { mcpServers: { wolfcore: unknown } };
      };
      expect(comandoClaude(wolf)).toBe(c.comando);
      expect(entradaClaude(wolf)).toEqual(c.mcpJson.mcpServers.wolfcore);
      // Y lo mismo que «Copiar» de Conectar asistentes.
      expect(JSON.parse(await asistentes(wolf).configuracion('claude-code'))).toEqual({
        mcpServers: { wolfcore: entradaClaude(wolf) },
      });
      // Troceada sin shell, la ruta llega entera a `claude`.
      expect(argumentosDeOrden(c.comando)).toEqual([
        'claude',
        'mcp',
        'add',
        '--scope',
        'user',
        'wolfcore',
        '--',
        wolf,
        'mcp',
      ]);
    });

    it(`Codex: el mismo bloque de config.toml (${wolf.length} caracteres de ruta)`, async () => {
      expect(fragmentoCodex(wolf)).toBe(await asistentes(wolf).configuracion('codex'));
    });
  }

  it('wolf.cmd: el mismo contenido que instala la app empaquetada', () => {
    for (const exe of [
      'C:\\Users\\runneradmin\\AppData\\Local\\Programs\\WolfCore Dev\\WolfCore Dev.exe',
      'D:\\a\\repo\\apps\\desktop\\release\\win-unpacked\\WolfCore Dev.exe',
      'C:\\ruta con 100% de (cosas) & mas\\WolfCore Dev.exe',
    ]) {
      expect(contenidoWolfCmd(exe)).toBe(contenidoDelNucleo({ exe }));
    }
    expect(() => contenidoWolfCmd('C:\\Users\\Ana Pérez\\WolfCore Dev.exe')).toThrow(/ASCII/);
    expect(() => contenidoWolfCmd('C:\\a"b\\x.exe')).toThrow();
  });

  it('argumentosDeOrden: comillas dobles, simples con apóstrofo doblado y sin cerrar', () => {
    expect(argumentosDeOrden("a  \"b c\"  'd''e f' g")).toEqual(['a', 'b c', "d'e f", 'g']);
    expect(argumentosDeOrden('x "" y')).toEqual(['x', '', 'y']);
    expect(() => argumentosDeOrden('claude "sin cerrar')).toThrow(/comillas/);
  });
});

describe('lectura de lo que contestan los clientes', () => {
  it('claude mcp list: conectado, fallo, sin estado y ausente', () => {
    const lista = (marca: string): string =>
      `Checking MCP server health...\n\notro: npx otro - ✔ Connected\nwolfcore: C:\\x\\wolf.cmd mcp - ${marca}\n`;
    expect(estadoEnListaClaude(lista('✔ Connected')).estado).toBe('conectado');
    expect(estadoEnListaClaude(lista('✓ Connected')).estado).toBe('conectado');
    expect(estadoEnListaClaude(lista('✘ Failed to connect')).estado).toBe('fallo');
    expect(estadoEnListaClaude(lista('✗ Failed to connect')).estado).toBe('fallo');
    expect(estadoEnListaClaude(lista('! Needs authentication')).estado).toBe('sin-estado');
    expect(estadoEnListaClaude('otro: npx otro - ✔ Connected\n').estado).toBe('ausente');
    expect(estadoEnListaClaude('No MCP servers configured.').estado).toBe('ausente');
    // Otro servidor conectado no hace pasar al nuestro.
    expect(
      estadoEnListaClaude('wolfcore-viejo: x - ✔ Connected\nwolfcore: y - ✘ Failed to connect')
        .estado,
    ).toBe('fallo');
  });

  it('codex mcp get/list --json: encuentra el comando en las formas conocidas', () => {
    const w = { command: 'C:\\x\\wolf.cmd', args: ['mcp'] };
    expect(
      entradaLeidaPorCodex(
        JSON.stringify({ name: 'wolfcore', transport: { type: 'stdio', ...w } }),
      ),
    ).toEqual(w);
    expect(entradaLeidaPorCodex(JSON.stringify({ ...w, env: null }))).toEqual(w);
    expect(
      entradaLeidaPorCodex(
        JSON.stringify([
          { name: 'otro', transport: { type: 'stdio', command: 'npx', args: ['otro'] } },
          { name: 'wolfcore', transport: { type: 'stdio', ...w } },
        ]),
      ),
    ).toEqual(w);
    expect(
      entradaLeidaPorCodex(
        JSON.stringify({
          name: 'wolfcore',
          transport: { type: 'streamable_http', url: 'http://x' },
        }),
      ),
    ).toBeNull();
    expect(entradaLeidaPorCodex('no es json')).toBeNull();
  });
});

describe('probar-asistentes.mjs solo corre en GitHub Actions', () => {
  it('fuera de CI se niega antes de tocar nada', () => {
    const env = { ...process.env };
    delete env.GITHUB_ACTIONS;
    const r = spawnSync(
      process.execPath,
      [
        path.join(__dirname, '..', 'scripts', 'probar-asistentes.mjs'),
        '--claude',
        'x',
        '--codex',
        'y',
      ],
      { env, encoding: 'utf8', timeout: 60_000 },
    );
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/GitHub Actions/);
    expect(r.stdout).toBe('');
  });
});

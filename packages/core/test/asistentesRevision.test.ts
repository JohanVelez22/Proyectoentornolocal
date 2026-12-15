import {
  chmodSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  symlinkSync,
} from 'node:fs';
import path from 'node:path';
import { parse as parseJsonc } from 'jsonc-parser';
import { describe, expect, it } from 'vitest';
import { editarConfigAgente } from '../src/agentes/configArchivo';
import {
  aplicar,
  BOM,
  copias,
  escribir,
  leer,
  montar,
  TOKEN,
  URL_MCP,
  WOLF_FALSO,
} from './asistentesAyuda';

// Revisión de D58: todo en carpetas falsas; nunca se lee ni se escribe una configuración real.

describe('Cursor y Claude Desktop: conexión por el puente wolf mcp (F3)', () => {
  it('Cursor se conecta con command y args, sin URL, cabeceras ni token', async () => {
    const m = await montar();
    escribir(m.ruta('cursor'), '{"mcpServers":{"b":{"url":"y"}}}');
    const e = (await m.as.estado()).find((x) => x.id === 'cursor')!;
    expect(e).toMatchObject({
      estado: 'instalado',
      compatible: true,
      conectable: true,
      variable: null,
    });
    expect(e.motivo).toBeUndefined();
    await aplicar(m, 'cursor');
    const t = leer(m.ruta('cursor'));
    expect(JSON.parse(t)).toEqual({
      mcpServers: { b: { url: 'y' }, wolfcore: { command: WOLF_FALSO, args: ['mcp'] } },
    });
    expect(t).not.toContain(TOKEN);
    expect(t).not.toContain('Authorization');
    expect(t).not.toContain('WOLFCORE_MCP_TOKEN');
  });

  it('Cursor con la entrada vieja de URL se reemplaza por la del puente y se puede quitar', async () => {
    const m = await montar();
    escribir(m.ruta('cursor'), '{"mcpServers":{"wolfcore":{"url":"x"},"b":{"url":"y"}}}');
    const v = await m.as.vistaPrevia('cursor', 'conectar');
    expect(v.variable).toBeNull();
    await m.as.aplicar('cursor', 'conectar', v.huella, true);
    expect(JSON.parse(leer(m.ruta('cursor'))).mcpServers.wolfcore).toEqual({
      command: WOLF_FALSO,
      args: ['mcp'],
    });
    await aplicar(m, 'cursor', 'quitar');
    expect(JSON.parse(leer(m.ruta('cursor')))).toEqual({ mcpServers: { b: { url: 'y' } } });
  });

  it('Claude Desktop conserva los otros servidores, la copia previa y escribe de forma atómica', async () => {
    const m = await montar();
    const original =
      '{\n  "mcpServers": {\n    "otro": { "command": "npx", "args": ["-y", "paquete"] }\n  },\n  "globalShortcut": "Ctrl+Space"\n}\n';
    escribir(m.ruta('claude-desktop'), original);
    const v = await m.as.vistaPrevia('claude-desktop', 'conectar');
    // La vista previa no escribe nada.
    expect(leer(m.ruta('claude-desktop'))).toBe(original);
    expect(v.lineas.some((l) => l.tipo === 'mas' && l.texto.includes('wolf.exe'))).toBe(true);
    const r = await m.as.aplicar('claude-desktop', 'conectar', v.huella, true);
    expect(r.cambiado).toBe(true);
    const json = JSON.parse(leer(m.ruta('claude-desktop')));
    expect(json.globalShortcut).toBe('Ctrl+Space');
    expect(json.mcpServers.otro).toEqual({ command: 'npx', args: ['-y', 'paquete'] });
    expect(json.mcpServers.wolfcore).toEqual({ command: WOLF_FALSO, args: ['mcp'] });
    expect(leer(m.ruta('claude-desktop'))).not.toContain(TOKEN);
    // Copia previa con el contenido original y sin restos temporales.
    const copia = copias(m.ruta('claude-desktop'));
    expect(copia).toHaveLength(1);
    expect(leer(path.join(path.dirname(m.ruta('claude-desktop')), copia[0]!))).toBe(original);
    expect(
      readdirSync(path.dirname(m.ruta('claude-desktop'))).filter((n) => n.endsWith('.tmp')),
    ).toEqual([]);
  });

  it('Claude Desktop con comentarios y BOM: se conservan', async () => {
    const m = await montar();
    escribir(
      m.ruta('claude-desktop'),
      `${BOM}{\n  // mis servidores\n  "mcpServers": { "otro": { "command": "x" } }\n}\n`,
    );
    const v = await m.as.vistaPrevia('claude-desktop', 'conectar');
    await m.as.aplicar('claude-desktop', 'conectar', v.huella, true);
    const t = leer(m.ruta('claude-desktop'));
    expect(t.startsWith(BOM)).toBe(true);
    expect(t).toContain('// mis servidores');
    expect(t).toContain('"otro"');
    expect(t).toContain(WOLF_FALSO.replace(/\\/g, '\\\\'));
  });

  it('Claude Desktop: si el archivo cambia entre la vista previa y aplicar, no escribe', async () => {
    const m = await montar();
    escribir(m.ruta('claude-desktop'), '{}');
    const v = await m.as.vistaPrevia('claude-desktop', 'conectar');
    escribir(m.ruta('claude-desktop'), '{"mcpServers":{"nuevo":{"command":"z"}}}');
    await expect(m.as.aplicar('claude-desktop', 'conectar', v.huella, true)).rejects.toMatchObject({
      codigo: 'asistentes.vista_desfasada',
    });
    expect(leer(m.ruta('claude-desktop'))).toBe('{"mcpServers":{"nuevo":{"command":"z"}}}');
  });

  it('sin confirmación no escribe, y con un archivo ilegible tampoco', async () => {
    const m = await montar();
    escribir(m.ruta('claude-desktop'), '{}');
    const v = await m.as.vistaPrevia('claude-desktop', 'conectar');
    await expect(
      m.as.aplicar('claude-desktop', 'conectar', v.huella, false as never),
    ).rejects.toMatchObject({ codigo: 'agentes.sin_confirmar' });
    expect(leer(m.ruta('claude-desktop'))).toBe('{}');
    escribir(m.ruta('claude-desktop'), '{ roto');
    await expect(m.as.vistaPrevia('claude-desktop', 'conectar')).rejects.toMatchObject({
      codigo: 'agentes.config_ilegible',
    });
    expect(leer(m.ruta('claude-desktop'))).toBe('{ roto');
  });

  it('el comando es el que da la plataforma, tal cual, aunque la ruta lleve espacios o tildes', async () => {
    const m = await montar();
    m.wolf.comando = path.win32.join(
      'C:/Users/Ana Pérez',
      'AppData',
      'Local',
      'WolfCoreDev',
      'bin',
      'cli',
      'wolf.cmd',
    );
    escribir(m.ruta('claude-desktop'), '{}');
    await aplicar(m, 'claude-desktop');
    expect(JSON.parse(leer(m.ruta('claude-desktop'))).mcpServers.wolfcore.command).toBe(
      m.wolf.comando,
    );
  });
});

describe('Hermes, Gemini CLI y Qwen Code', () => {
  it('se conectan con la variable y sin el token', async () => {
    const m = await montar();
    m.instalados.add('hermes').add('gemini-cli').add('qwen-code');
    for (const id of ['hermes', 'gemini-cli', 'qwen-code'] as const) {
      await aplicar(m, id);
      const t = leer(m.ruta(id));
      expect(t, id).toContain('${WOLFCORE_MCP_TOKEN}');
      expect(t, id).toContain(URL_MCP);
      expect(t, id).not.toContain(TOKEN);
    }
    const e = Object.fromEntries((await m.as.estado()).map((x) => [x.id, x.estado]));
    expect([e['hermes'], e['gemini-cli'], e['qwen-code']]).toEqual(Array(3).fill('conectado'));
  });
});

describe('TOML: la tabla wolfcore se reemplaza en su sitio', () => {
  it('no se mueve al final y lo de después queda igual', async () => {
    const m = await montar();
    m.instalados.add('codex');
    const antes =
      '[mcp_servers.a]\ncommand = "a"\n\n[mcp_servers.wolfcore]\nurl = "http://127.0.0.1:1/mcp"\n\n[mcp_servers.b]\ncommand = "b"\n\n[tui]\ntheme = "dark"\n';
    escribir(m.ruta('codex'), antes);
    await aplicar(m, 'codex');
    const t = leer(m.ruta('codex'));
    const orden = ['[mcp_servers.a]', '[mcp_servers.wolfcore]', '[mcp_servers.b]', '[tui]'].map(
      (x) => t.indexOf(x),
    );
    expect(orden.every((x) => x >= 0)).toBe(true);
    expect([...orden].sort((a, b) => a - b)).toEqual(orden);
    expect(t).toContain('theme = "dark"');
    expect(t.endsWith('\n[tui]\ntheme = "dark"\n')).toBe(true);
    expect(t).toContain(`url = "${URL_MCP}"`);
    const v = await m.as.vistaPrevia('codex', 'conectar', 'http');
    expect(v.sinCambios).toBe(true);
  });

  it('una entrada en línea o con claves con puntos da un error claro y no escribe', async () => {
    const m = await montar();
    m.instalados.add('codex');
    for (const antes of [
      '[mcp_servers]\nwolfcore = { url = "http://x" }\n',
      'mcp_servers.wolfcore.url = "http://x"\n',
      '[mcp_servers]\nwolfcore.url = "http://x"\n',
    ]) {
      escribir(m.ruta('codex'), antes);
      await expect(m.as.vistaPrevia('codex', 'conectar'), antes).rejects.toMatchObject({
        codigo: 'asistentes.entrada_no_editable',
      });
      await expect(m.as.vistaPrevia('codex', 'quitar'), antes).rejects.toMatchObject({
        codigo: 'asistentes.entrada_no_editable',
      });
      expect(leer(m.ruta('codex'))).toBe(antes);
      expect(copias(m.ruta('codex'))).toHaveLength(0);
    }
  });

  it('un archivo con finales de línea mezclados no se normaliza', async () => {
    const m = await montar();
    m.instalados.add('codex');
    const antes = 'a = 1\r\nb = 2\n[tui]\r\ntheme = "x"\n';
    escribir(m.ruta('codex'), antes);
    await aplicar(m, 'codex');
    const t = leer(m.ruta('codex'));
    expect(t.startsWith(antes)).toBe(true);
    await aplicar(m, 'codex', 'quitar');
    expect(leer(m.ruta('codex'))).toBe(antes);
  });

  it('en YAML (que se reescribe entero) la vista previa avisa de los finales mezclados', async () => {
    const m = await montar();
    m.instalados.add('hermes');
    escribir(m.ruta('hermes'), 'a: 1\r\nb: 2\n');
    const v = await m.as.vistaPrevia('hermes', 'conectar');
    expect(v.avisos).toContain('finales_mezclados');
  });
});

describe('Vista previa: sin secretos de otros servidores', () => {
  it('Codex: un GITHUB_TOKEN vecino no aparece ni en las líneas ni en ningún campo', async () => {
    const m = await montar();
    m.instalados.add('codex');
    escribir(
      m.ruta('codex'),
      '[mcp_servers.github]\ncommand = "npx"\n\n[mcp_servers.github.env]\nGITHUB_TOKEN = "ghp_SECRETO"\n\n[mcp_servers.wolfcore]\nurl = "http://127.0.0.1:1/mcp"\n',
    );
    for (const accion of ['conectar', 'quitar'] as const) {
      const v = await m.as.vistaPrevia('codex', accion);
      expect(JSON.stringify(v)).not.toContain('ghp_SECRETO');
    }
    escribir(m.ruta('codex'), '[mcp_servers.github.env]\nGITHUB_TOKEN = "ghp_SECRETO"\n');
    const v = await m.as.vistaPrevia('codex', 'conectar');
    expect(JSON.stringify(v)).not.toContain('ghp_SECRETO');
    expect(v.lineas.some((l) => l.texto.includes('GITHUB_TOKEN = "***"'))).toBe(true);
  });

  it('Claude Code: secretos de proyectos y de otros servidores quedan ocultos, y el tramo largo se colapsa', async () => {
    const m = await montar();
    m.instalados.add('claude-code');
    const proyectos: Record<string, unknown> = {};
    for (let i = 0; i < 60; i++) {
      proyectos[`C:/p${i}`] = {
        mcpServers: { s: { env: { API_KEY: `sk-secreto-${i}`, HOLA: 'x' } } },
      };
    }
    escribir(
      m.ruta('claude-code'),
      JSON.stringify(
        {
          mcpServers: {
            github: { headers: { Authorization: 'Bearer ghp_SECRETO' } },
            wolfcore: { type: 'http', url: 'http://127.0.0.1:1/mcp' },
          },
          projects: proyectos,
        },
        null,
        2,
      ),
    );
    const v = await m.as.vistaPrevia('claude-code', 'conectar');
    const todo = JSON.stringify(v);
    expect(todo).not.toContain('ghp_SECRETO');
    expect(todo).not.toContain('sk-secreto');
    expect(v.lineas.length).toBeLessThan(30);
  });

  it('en YAML (Hermes) también se oculta lo sensible de otros servidores', async () => {
    const m = await montar();
    m.instalados.add('hermes');
    escribir(
      m.ruta('hermes'),
      'mcp_servers:\n  otro:\n    command: x\n    env:\n      MI_PASSWORD: ghp_SECRETO\n',
    );
    const v = await m.as.vistaPrevia('hermes', 'conectar');
    expect(JSON.stringify(v)).not.toContain('ghp_SECRETO');
  });
});

describe('Aviso del token que sigue escrito en otra parte', () => {
  it('si solo estaba en la entrada wolfcore, «ya no lo tiene»', async () => {
    const m = await montar();
    m.instalados.add('claude-code');
    escribir(
      m.ruta('claude-code'),
      JSON.stringify({ mcpServers: { wolfcore: { url: URL_MCP, headers: { A: TOKEN } } } }),
    );
    const r = await aplicar(m, 'claude-code');
    expect(r.tokenEscrito).toBe(true);
    expect(r.tokenSigueEn).toBeUndefined();
  });

  it('si también está en otra parte (projects…), avisa dónde sin mostrar el token', async () => {
    const m = await montar();
    m.instalados.add('claude-code');
    escribir(
      m.ruta('claude-code'),
      JSON.stringify({
        mcpServers: { wolfcore: { url: URL_MCP, headers: { A: TOKEN } } },
        projects: { 'C:/p': { mcpServers: { x: { env: { T: TOKEN } } } } },
      }),
    );
    const r = await aplicar(m, 'claude-code');
    expect(r.tokenEscrito).toBeUndefined();
    expect(r.tokenSigueEn).toBe('projects…');
    expect(JSON.stringify(r)).not.toContain(TOKEN);
    expect(leer(r.respaldo!)).not.toContain(TOKEN);
  });
});

describe('Enlaces y uniones, también en carpetas intermedias', () => {
  function unir(real: string, enlace: string): boolean {
    try {
      mkdirSync(real, { recursive: true });
      symlinkSync(real, enlace, 'junction');
      return true;
    } catch {
      return false;
    }
  }

  it('opencode: ~/.config convertida en unión se rechaza y no se escribe en su destino', async () => {
    const m = await montar();
    m.instalados.add('opencode');
    const real = path.join(m.inicio, 'dotfiles', 'config');
    if (!unir(real, path.join(m.inicio, '.config'))) return;
    mkdirSync(path.join(real, 'opencode'), { recursive: true });
    escribir(path.join(real, 'opencode', 'opencode.json'), '{}');
    await expect(m.as.vistaPrevia('opencode', 'conectar')).rejects.toMatchObject({
      codigo: 'asistentes.enlace_rechazado',
    });
    expect(leer(path.join(real, 'opencode', 'opencode.json'))).toBe('{}');
  });

  it('una unión intermedia que aparece entre la vista previa y el reemplazo también se rechaza', async () => {
    const m = await montar();
    const dir = path.join(m.inicio, '.config', 'opencode');
    const archivo = path.join(dir, 'opencode.json');
    escribir(archivo, '{}');
    const intruso = path.join(m.inicio, 'intruso');
    mkdirSync(intruso);
    escribir(path.join(intruso, 'opencode.json'), '{}');
    let hecho = false;
    await expect(
      editarConfigAgente(
        archivo,
        'json',
        'mcp',
        { type: 'remote', url: URL_MCP },
        undefined,
        {
          antesDeReemplazar: async () => {
            // El atacante cambia la carpeta por una unión justo antes del rename.
            renameSync(path.join(m.inicio, '.config'), path.join(m.inicio, '.config-x'));
            hecho = unir(intruso, path.join(m.inicio, '.config'));
            if (!hecho) throw new Error('sin permiso para crear uniones');
          },
        },
        undefined,
        { rechazarEnlaces: true, raizSinEnlaces: m.inicio },
      ),
    ).rejects.toMatchObject({ codigo: 'asistentes.enlace_rechazado' });
    if (!hecho) return;
    expect(readFileSync(path.join(intruso, 'opencode.json'), 'utf8')).toBe('{}');
  });

  it('rechazarEnlaces: un archivo que es un enlace lanza en vez de seguirlo', async () => {
    const m = await montar();
    const real = path.join(m.inicio, 'real.json');
    escribir(real, '{}');
    const enlace = path.join(m.inicio, 'enlace.json');
    try {
      symlinkSync(real, enlace, 'file');
    } catch {
      return;
    }
    await expect(
      editarConfigAgente(enlace, 'json', 'mcpServers', { url: 'x' }, undefined, {}, undefined, {
        rechazarEnlaces: true,
      }),
    ).rejects.toMatchObject({ codigo: 'asistentes.enlace_rechazado' });
    // Sin la opción sigue el enlace (gestores de dotfiles del flujo antiguo).
    await editarConfigAgente(enlace, 'json', 'mcpServers', { url: 'x' });
    expect(JSON.parse(leer(real))).toEqual({ mcpServers: { wolfcore: { url: 'x' } } });
  });

  it('Claude Code: la carpeta que cuenta es ~, no ~/.claude', async () => {
    const m = await montar();
    m.instalados.add('claude-code');
    const real = path.join(m.inicio, 'otra');
    if (!unir(real, path.join(m.inicio, '.claude'))) return;
    escribir(m.ruta('claude-code'), '{}');
    // ~/.claude es una unión, pero el archivo real vive en ~: no es un obstáculo.
    await aplicar(m, 'claude-code');
    expect(leer(m.ruta('claude-code'))).toContain('wolfcore');
  });
});

describe('opencode V1 y V2', () => {
  it('sin mcp.servers escribe en mcp.wolfcore (V1)', async () => {
    const m = await montar();
    m.instalados.add('opencode');
    escribir(m.ruta('opencode'), '{"mcp":{"otro":{"type":"local"}}}');
    await aplicar(m, 'opencode');
    const o = JSON.parse(leer(m.ruta('opencode'))) as { mcp: Record<string, unknown> };
    expect(Object.keys(o.mcp)).toEqual(['otro', 'wolfcore']);
  });

  it('con mcp.servers escribe en mcp.servers.wolfcore y lo reconoce como conectado', async () => {
    const m = await montar();
    m.instalados.add('opencode');
    escribir(m.ruta('opencode'), '{"mcp":{"servers":{"otro":{"type":"local"}},"opcion":1}}');
    await aplicar(m, 'opencode');
    const o = JSON.parse(leer(m.ruta('opencode'))) as {
      mcp: { servers: Record<string, unknown>; opcion: number; wolfcore?: unknown };
    };
    expect(Object.keys(o.mcp.servers)).toEqual(['otro', 'wolfcore']);
    expect(o.mcp.wolfcore).toBeUndefined();
    expect(o.mcp.opcion).toBe(1);
    expect((await m.as.estado()).find((x) => x.id === 'opencode')!.estado).toBe('conectado');
    await aplicar(m, 'opencode', 'quitar');
    expect(JSON.parse(leer(m.ruta('opencode')))).toEqual({
      mcp: { servers: { otro: { type: 'local' } }, opcion: 1 },
    });
  });

  it('una entrada V1 con mcp.servers presente se reconoce y «Quitar» la quita de donde está', async () => {
    const m = await montar();
    m.instalados.add('opencode');
    escribir(
      m.ruta('opencode'),
      '{"mcp":{"servers":{"otro":{"type":"local"}},"wolfcore":{"type":"remote","url":"x"}}}',
    );
    expect((await m.as.estado()).find((x) => x.id === 'opencode')!.estado).toBe('conectado');
    await aplicar(m, 'opencode', 'quitar');
    expect(JSON.parse(leer(m.ruta('opencode')))).toEqual({
      mcp: { servers: { otro: { type: 'local' } } },
    });
  });
});

describe('opencode.jsonc', () => {
  it('si la entrada está en opencode.jsonc, el estado lo indica y «Quitar» actúa ahí', async () => {
    const m = await montar();
    m.instalados.add('opencode');
    const jsonc = path.join(path.dirname(m.ruta('opencode')), 'opencode.jsonc');
    escribir(
      jsonc,
      '{\n  // mis servidores\n  "mcp": {\n    "wolfcore": { "type": "remote", "url": "x" },\n    "b": { "type": "local" }\n  }\n}\n',
    );
    const e = (await m.as.estado()).find((x) => x.id === 'opencode')!;
    expect(e.estado).toBe('conectado');
    expect(e.archivoConfig).toBe(jsonc);
    await aplicar(m, 'opencode', 'quitar');
    const t = leer(jsonc);
    expect(t).toContain('// mis servidores');
    expect(t).not.toContain('wolfcore');
    expect(t).toContain('"b"');
    expect(copias(jsonc)).toHaveLength(1);
  });
});

describe('Huella: se verifica donde se escribe', () => {
  it('editarConfigAgente con huellaEsperada que no coincide falla con vista_desfasada, sin reintento', async () => {
    const m = await montar();
    const ruta = path.join(m.inicio, 'c.json');
    escribir(ruta, '{}');
    let llamadas = 0;
    await expect(
      editarConfigAgente(
        ruta,
        'json',
        'mcpServers',
        { url: 'x' },
        undefined,
        {
          antesDeReemplazar: async () => {
            llamadas++;
          },
        },
        undefined,
        { huellaEsperada: 'a'.repeat(64) },
      ),
    ).rejects.toMatchObject({ codigo: 'asistentes.vista_desfasada' });
    expect(llamadas).toBe(0);
    expect(leer(ruta)).toBe('{}');
  });

  it('si el archivo cambia justo antes de escribir y lo mostrado ya no vale, no reintenta', async () => {
    const m = await montar();
    m.instalados.add('codex');
    escribir(m.ruta('codex'), 'a = 1\n');
    const v = await m.as.vistaPrevia('codex', 'conectar');
    // Otro programa modifica el archivo antes de que se aplique.
    escribir(m.ruta('codex'), 'a = 2\n');
    await expect(m.as.aplicar('codex', 'conectar', v.huella, true)).rejects.toMatchObject({
      codigo: 'asistentes.vista_desfasada',
    });
    expect(leer(m.ruta('codex'))).toBe('a = 2\n');
  });

  it('Claude Code: lo ajeno que cambia entre la vista previa y aplicar NO desfasa y se conserva', async () => {
    const m = await montar();
    m.instalados.add('claude-code');
    escribir(m.ruta('claude-code'), '{"numStartups":1,"mcpServers":{"otro":{"command":"x"}}}');
    const v = await m.as.vistaPrevia('claude-code', 'conectar');
    // Claude Code reescribe su archivo: otro contador, otro proyecto.
    escribir(
      m.ruta('claude-code'),
      '{"numStartups":2,"projects":{"C:/p":{"x":1}},"mcpServers":{"otro":{"command":"x"}}}',
    );
    await m.as.aplicar('claude-code', 'conectar', v.huella, true);
    const o = JSON.parse(leer(m.ruta('claude-code'))) as Record<string, unknown>;
    expect(o['numStartups']).toBe(2);
    expect(o['projects']).toEqual({ 'C:/p': { x: 1 } });
    expect(Object.keys(o['mcpServers'] as object)).toEqual(['otro', 'wolfcore']);
  });

  it('Claude Code: si lo que cambia es la entrada wolfcore, sí desfasa', async () => {
    const m = await montar();
    m.instalados.add('claude-code');
    escribir(m.ruta('claude-code'), '{"mcpServers":{"wolfcore":{"url":"vieja"}}}');
    const v = await m.as.vistaPrevia('claude-code', 'quitar');
    escribir(m.ruta('claude-code'), '{"mcpServers":{}}');
    // Quitar una entrada que ya no está: la huella (null) coincide y no hay nada que hacer.
    const r = await m.as.aplicar('claude-code', 'quitar', v.huella, true);
    expect(r.cambiado).toBe(false);
  });
});

describe('Permisos de lo que se escribe (no en Windows)', () => {
  it.skipIf(process.platform === 'win32')(
    'la copia enmascarada y el archivo nuevo conservan el modo del original',
    async () => {
      const m = await montar();
      m.instalados.add('gemini-cli');
      escribir(
        m.ruta('gemini-cli'),
        JSON.stringify({ mcpServers: { wolfcore: { url: URL_MCP, headers: { A: TOKEN } } } }),
      );
      chmodSync(m.ruta('gemini-cli'), 0o600);
      const r = await aplicar(m, 'gemini-cli');
      expect(statSync(r.respaldo!).mode & 0o777).toBe(0o600);
      expect(statSync(m.ruta('gemini-cli')).mode & 0o777).toBe(0o600);
    },
  );
});

// Lo que antes cubría el registro antiguo de Agentes, ahora por el único camino de escritura.
describe.each([
  ['opencode', 'opencode.json', 'mcp'],
  ['gemini-cli', 'gemini-settings.json', 'mcpServers'],
  ['qwen-code', 'qwen-settings.json', 'mcpServers'],
  ['copilot-cli', 'copilot-mcp-config.json', 'mcpServers'],
] as const)('Conectar con fixtures reales: %s', (id, fixture, seccion) => {
  const FIXTURES = path.join(__dirname, 'fixtures', 'agentes');

  it('conserva entradas ajenas, deja copia y nunca escribe el token', async () => {
    const m = await montar();
    m.instalados.add(id);
    const antes = readFileSync(path.join(FIXTURES, fixture), 'utf8');
    escribir(m.ruta(id), antes);
    const r = await aplicar(m, id);
    expect(r.cambiado).toBe(true);
    expect(leer(r.respaldo!)).toBe(antes);
    const obj = parseJsonc(leer(m.ruta(id))) as Record<string, Record<string, unknown>>;
    const original = parseJsonc(antes) as Record<string, Record<string, unknown>>;
    expect(obj[seccion]!['otro']).toBeDefined();
    expect(obj[seccion]!['wolfcore']).toBeDefined();
    for (const k of Object.keys(original)) {
      if (k !== seccion) expect(obj[k]).toEqual(original[k]);
    }
    for (const f of readdirSync(path.dirname(m.ruta(id)))) {
      expect(readFileSync(path.join(path.dirname(m.ruta(id)), f), 'utf8')).not.toContain(TOKEN);
    }
    expect(leer(m.ruta(id))).toContain('WOLFCORE_MCP_TOKEN');
    await aplicar(m, id, 'quitar');
    const sin = parseJsonc(leer(m.ruta(id))) as Record<string, Record<string, unknown>>;
    expect(sin[seccion]!['wolfcore']).toBeUndefined();
    expect(sin[seccion]!['otro']).toBeDefined();
  });

  it('sin archivo previo lo crea con solo la entrada wolfcore y sin copia', async () => {
    const m = await montar();
    m.instalados.add(id);
    const r = await aplicar(m, id);
    expect(r.respaldo).toBeNull();
    const obj = parseJsonc(leer(m.ruta(id))) as Record<string, Record<string, unknown>>;
    expect(Object.keys(obj[seccion]!)).toEqual(['wolfcore']);
  });

  it('un archivo ilegible o de más de 5 MB no se toca', async () => {
    const m = await montar();
    m.instalados.add(id);
    for (const t of [
      '{ "theme": "dark", ',
      JSON.stringify({ relleno: 'x'.repeat(5 * 1024 * 1024 + 10) }),
    ]) {
      escribir(m.ruta(id), t);
      await expect(m.as.vistaPrevia(id, 'conectar')).rejects.toMatchObject({
        codigo: 'agentes.config_ilegible',
      });
      expect(leer(m.ruta(id))).toBe(t);
      expect(readdirSync(path.dirname(m.ruta(id)))).toEqual([path.basename(m.ruta(id))]);
    }
  });
});

describe('Un solo camino de escritura de configuraciones ajenas', () => {
  const src = path.join(__dirname, '..', 'src');
  const fuentes = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory()
        ? fuentes(path.join(dir, e.name))
        : e.name.endsWith('.ts')
          ? [path.join(dir, e.name)]
          : [],
    );

  it('solo asistentes.ts llama a editarConfigAgente; Agentes ya no registra ni quita el MCP', () => {
    const llaman = fuentes(src)
      .filter((f) => /\beditarConfigAgente\(/.test(readFileSync(f, 'utf8')))
      .map((f) => path.relative(src, f).split(path.sep).join('/'))
      .sort();
    // La definición vive en configArchivo.ts; la única llamada es la de «Conectar asistentes».
    expect(llaman).toEqual(['agentes/configArchivo.ts', 'asistentes/asistentes.ts']);
    for (const f of fuentes(src)) {
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/registrarMcp|quitarMcp/);
    }
  });
});

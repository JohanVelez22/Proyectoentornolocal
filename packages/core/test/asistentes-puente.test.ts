import { parse as parseJsonc } from 'jsonc-parser';
import { parse as parseToml } from 'smol-toml';
import { describe, expect, it } from 'vitest';
import { parse as parseYaml } from 'yaml';
import type { IdAsistente } from '../src/asistentes/asistentes';
import { TOKEN, URL_MCP, WOLF_FALSO, aplicar, escribir, leer, montar } from './asistentesAyuda';

/**
 * M4: el token del MCP cambia en cada arranque, así que el modo normal de conectar un asistente es
 * el puente `wolf mcp` (stdio): su entrada no lleva ni token ni variable ni dirección, y sigue
 * valiendo tras reiniciar WolfCore Dev. HTTP queda como alternativa.
 */
const AGENTES_CLI = [
  'claude-code',
  'codex',
  'opencode',
  'copilot-cli',
  'hermes',
  'gemini-cli',
  'qwen-code',
] as const satisfies readonly IdAsistente[];

/** La entrada `wolfcore` escrita en el archivo del asistente. */
function entrada(m: Awaited<ReturnType<typeof montar>>, id: IdAsistente): Record<string, unknown> {
  const texto = leer(m.ruta(id));
  const obj = (
    id === 'codex' ? parseToml(texto) : id === 'hermes' ? parseYaml(texto) : parseJsonc(texto)
  ) as Record<string, Record<string, Record<string, unknown>>>;
  const seccion =
    id === 'codex' || id === 'hermes' ? 'mcp_servers' : id === 'opencode' ? 'mcp' : 'mcpServers';
  return obj[seccion]!['wolfcore']!;
}

describe('conectar por el puente `wolf mcp` (M4)', () => {
  it('es el modo por omisión de todos los agentes: ni token, ni variable, ni dirección', async () => {
    const m = await montar();
    for (const id of AGENTES_CLI) m.instalados.add(id);
    const estados = await m.as.estado();
    for (const id of AGENTES_CLI) {
      const e = estados.find((x) => x.id === id)!;
      expect(e.modos, id).toEqual(['puente', 'http']);
      expect(e.puente, id).toBe(true);
      expect(e.variable, id).toBeNull();
      // Sin pedir un modo: el puente.
      const v = await m.as.vistaPrevia(id, 'conectar');
      expect(v.variable, id).toBeNull();
      await m.as.aplicar(id, 'conectar', v.huella, true);
      const t = leer(m.ruta(id));
      expect(t, id).not.toContain('WOLFCORE_MCP_TOKEN');
      expect(t, id).not.toContain(URL_MCP);
      expect(t, id).not.toContain(TOKEN);
      const w = entrada(m, id);
      // Cada agente con la forma de su archivo: comando y argumento, o la lista de opencode.
      if (id === 'opencode') expect(w['command']).toEqual([WOLF_FALSO, 'mcp']);
      else {
        expect(w['command'], id).toBe(WOLF_FALSO);
        expect(w['args'], id).toEqual(['mcp']);
      }
    }
    for (const e of await m.as.estado()) {
      if (!(AGENTES_CLI as readonly string[]).includes(e.id)) continue;
      expect(e, e.id).toMatchObject({ estado: 'conectado', modo: 'puente', antiguo: false });
    }
  });

  it('un registro antiguo por HTTP se reconoce y se cambia al puente con una vista previa', async () => {
    const m = await montar();
    m.instalados.add('claude-code').add('codex');
    for (const id of ['claude-code', 'codex'] as const) {
      await aplicar(m, id, 'conectar', 'http');
      const antes = (await m.as.estado()).find((x) => x.id === id)!;
      expect(antes, id).toMatchObject({ modo: 'http', antiguo: true, puente: false });
      expect(antes.variable).toBe('WOLFCORE_MCP_TOKEN');
      const v = await m.as.vistaPrevia(id, 'conectar', 'puente');
      expect(v.sinCambios).toBe(false);
      expect(v.lineas.some((l) => l.tipo === 'menos')).toBe(true);
      await m.as.aplicar(id, 'conectar', v.huella, true, 'puente');
      const t = leer(m.ruta(id));
      expect(t, id).not.toContain('WOLFCORE_MCP_TOKEN');
      expect(t, id).not.toContain(URL_MCP);
      expect(entrada(m, id)['args'], id).toEqual(['mcp']);
      const despues = (await m.as.estado()).find((x) => x.id === id)!;
      expect(despues, id).toMatchObject({ modo: 'puente', antiguo: false });
    }
  });

  it('una huella de la vista previa de un modo no sirve para escribir el otro', async () => {
    const m = await montar();
    m.instalados.add('gemini-cli');
    escribir(m.ruta('gemini-cli'), '{"mcpServers":{}}');
    const v = await m.as.vistaPrevia('gemini-cli', 'conectar', 'http');
    await expect(
      m.as.aplicar('gemini-cli', 'conectar', v.huella, true, 'puente'),
    ).rejects.toMatchObject({ codigo: 'asistentes.vista_desfasada' });
  });

  it('sin el cliente `wolf`, los agentes siguen conectando por HTTP y no se ofrece el cambio', async () => {
    const m = await montar();
    m.wolf.comando = null;
    m.instalados.add('codex');
    const e = (await m.as.estado()).find((x) => x.id === 'codex')!;
    expect(e.modos).toEqual(['http']);
    expect(e.conectable).toBe(true);
    const v = await m.as.vistaPrevia('codex', 'conectar');
    expect(v.variable).toBe('WOLFCORE_MCP_TOKEN');
    await m.as.aplicar('codex', 'conectar', v.huella, true);
    expect((await m.as.estado()).find((x) => x.id === 'codex')).toMatchObject({
      modo: 'http',
      antiguo: false,
    });
    // Pedir el puente sin el cliente dice qué falta.
    await expect(m.as.vistaPrevia('codex', 'conectar', 'puente')).rejects.toMatchObject({
      codigo: 'asistentes.cli_inactiva',
    });
    // Cursor solo admite el puente: pedirle HTTP no escribe nada.
    m.wolf.comando = WOLF_FALSO;
    await expect(m.as.vistaPrevia('cursor', 'conectar', 'http')).rejects.toMatchObject({
      codigo: 'asistentes.no_compatible',
    });
  });

  it('«copiar configuración» da la entrada del puente por omisión y la de HTTP si se pide', async () => {
    const m = await montar();
    const puente = await m.as.configuracion('claude-code');
    expect(JSON.parse(puente)).toEqual({
      mcpServers: { wolfcore: { type: 'stdio', command: WOLF_FALSO, args: ['mcp'] } },
    });
    const http = await m.as.configuracion('claude-code', 'http');
    expect(http).toContain(URL_MCP);
    expect(http).toContain('${WOLFCORE_MCP_TOKEN}');
    expect(http).not.toContain(TOKEN);
  });
});

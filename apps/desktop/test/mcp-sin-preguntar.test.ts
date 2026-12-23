import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ConfigSchema } from '@pel/core';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';
import { p11cEs } from '../src/renderer/i18n/p11c/es';

/**
 * B2: apagar un servicio, cerrar un túnel y traer cambios piden confirmación cuando los llama un
 * asistente. «Permitir sin preguntar» nace apagado y solo lo cambia un booleano exacto.
 */
type Manejador = (e: unknown, ...a: unknown[]) => Promise<{ ok: boolean; valor?: unknown }>;

function montar() {
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn as Manejador) };
  const permitirMcpSinPreguntar = vi.fn(async (v: boolean) => v);
  registrarIpc(
    { eventos: { on: () => () => undefined }, permitirMcpSinPreguntar } as unknown as NucleoIpc,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: () => undefined } },
    {} as never,
    () => true,
  );
  const llamar = (...a: unknown[]) => canales.get('entorno:mcp.permitirSinPreguntar')!({}, ...a);
  return { permitirMcpSinPreguntar, llamar };
}

const seccion = readFileSync(
  path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'SeccionMcp.vue'),
  'utf8',
);

describe('«Permitir sin preguntar» del MCP (B2)', () => {
  it('nace apagado, también con una configuración de antes', () => {
    expect(ConfigSchema.parse({}).mcp.sinPreguntar).toBe(false);
    expect(ConfigSchema.parse({ mcp: { activo: true, puerto: 7790 } }).mcp.sinPreguntar).toBe(
      false,
    );
  });

  it('el canal existe y solo acepta true o false exactos', async () => {
    expect(RUTAS_IPC).toContain('mcp.permitirSinPreguntar');
    const { permitirMcpSinPreguntar, llamar } = montar();
    for (const malo of ['true', 1, null, undefined, {}, 'si']) {
      expect((await llamar(malo)).ok, String(malo)).toBe(false);
    }
    expect(permitirMcpSinPreguntar).not.toHaveBeenCalled();
    expect(await llamar(true)).toMatchObject({ ok: true, valor: true });
    expect(permitirMcpSinPreguntar).toHaveBeenCalledWith(true);
  });

  it('Ajustes lo muestra como interruptor, con lo que deja pasar y lo que no', () => {
    expect(seccion).toContain('data-prueba="mcp-sin-preguntar"');
    expect(seccion).toContain('sinPreguntar.value = c.mcp.sinPreguntar === true');
    expect(seccion).toContain('api().mcp.permitirSinPreguntar(valor)');
    expect(p11cEs.ui.mcp.sinPreguntar).toBe('Permitir sin preguntar');
    expect(p11cEs.ui.mcp.sinPreguntarAyuda).toMatch(/siempre piden confirmación/);
  });

  it('dice que el ajuste también cubre crear eventos y que la agenda se puede leer', async () => {
    // Quien ya lo tenía activado lo hereda para crear_evento_agenda: el texto lo dice, en todos.
    expect(p11cEs.ui.mcp.sinPreguntarAyuda).toMatch(/crear un evento en su agenda/);
    expect(p11cEs.ui.mcp.sinPreguntarAyuda).toMatch(/también vale para crear eventos/);
    expect(seccion).toContain('data-mcp-aviso-agenda');
    expect(seccion).toContain('p.avisoAgenda');
    const es = p11cEs.ui.mcp;
    for (const l of [
      'en',
      'de',
      'fr',
      'hi',
      'id',
      'it',
      'ja',
      'ko',
      'nl',
      'pl',
      'pt',
      'ru',
      'tr',
      'uk',
      'zh',
    ]) {
      const m = (await import(`../src/renderer/i18n/p11c/${l}.ts`)) as Record<string, unknown>;
      const textos = Object.values(m).find(
        (v) => typeof v === 'object' && v !== null && 'ui' in v,
      ) as typeof p11cEs;
      expect(textos.ui.mcp.avisoAgenda, l).toMatch(/Google/);
      expect(textos.ui.mcp.avisoAgenda, l).not.toBe(es.avisoAgenda);
      expect(textos.ui.mcp.sinPreguntarAyuda, l).not.toBe(es.sinPreguntarAyuda);
    }
  });
});

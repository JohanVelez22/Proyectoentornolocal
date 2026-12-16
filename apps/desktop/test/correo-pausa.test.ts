import { readFileSync } from 'node:fs';
import path from 'node:path';
import { CentroAvisos, CorreoAvisos, MAX_FALLOS_SEGUIDOS, type Nucleo } from '@pel/core';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AVISO_CORREO_PAUSADO, avisoCorreoPausado } from '../src/main/correoP4';
import { MANEJADORES_P4, type ContextoP4 } from '../src/main/p4Ipc';
import { textoAviso } from '../src/shared/textosAvisos';

/**
 * N8: cuando los correos se pausan por fallos seguidos, la persona se entera en la campana, con
 * cuánto dura la pausa y un «Reintentar» que la levanta. Sin SMTP: el envío es de mentira.
 */
let carpeta = '';
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'correo-pausa-'));
});
afterEach(() => rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

function montar() {
  let ahora = 1_800_000_000_000;
  let falla = true;
  const avisos = new CentroAvisos({
    archivo: path.join(carpeta, 'avisos.json'),
    emitir: () => undefined,
    ahora: () => new Date(ahora),
  });
  const correo = new CorreoAvisos({
    config: () =>
      Promise.resolve({
        activo: true,
        proveedorId: 'mio',
        para: 'destino@example.com',
        alarmas: true,
        version: true,
        repos: true,
      }),
    proveedor: (id) => Promise.resolve({ id } as never),
    clave: () => Promise.resolve('clave-de-prueba'),
    enviar: () =>
      Promise.resolve(
        falla ? { ok: false, codigo: 'correo.auth' } : { ok: true, idMensaje: '<1>' },
      ),
    // Lo mismo que hace el proceso principal al arrancar.
    alPausar: (hasta) => void avisos.publicar(avisoCorreoPausado(hasta, ahora)),
    ahora: () => ahora,
  });
  const s = { correoAvisos: () => correo } as unknown as ContextoP4;
  return {
    avisos,
    correo,
    s,
    arreglar: () => void (falla = false),
    pasar: (ms: number) => void (ahora += ms),
  };
}
const MENSAJE = { asunto: 'Recordatorio', texto: 'Texto' };

describe('pausa de los avisos por correo (N8)', () => {
  it('la pausa sale en la campana con su duración y la acción «Reintentar»', async () => {
    const m = montar();
    for (let i = 0; i < MAX_FALLOS_SEGUIDOS; i++) await m.correo.avisar('alarmas', MENSAJE);
    const lista = m.avisos.lista();
    expect(lista).toHaveLength(1);
    expect(lista[0]).toMatchObject({ codigo: AVISO_CORREO_PAUSADO, nivel: 'aviso' });
    expect(lista[0]!.datos['n']).toBe(1);
    const t = textoAviso('es', lista[0]!);
    expect(t.accion).toBe('Reintentar');
    expect(t.cuerpo).toContain('1 h');
    // Una segunda pausa (tras caducar la primera) vuelve a avisar: no se agrupa con la anterior.
    m.pasar(60 * 60_000);
    await m.correo.avisar('alarmas', MENSAJE);
    expect(m.avisos.lista()).toHaveLength(2);
    expect(m.avisos.lista()[0]!.datos['n']).toBe(2);
  });

  it('el canal «reintentar» levanta la pausa y el siguiente aviso sale', async () => {
    const m = montar();
    for (let i = 0; i < MAX_FALLOS_SEGUIDOS; i++) await m.correo.avisar('alarmas', MENSAJE);
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('pausado');
    m.arreglar();
    const estado = await MANEJADORES_P4['avisosCorreo.reintentar'](null as unknown as Nucleo, m.s);
    expect(estado).toMatchObject({ pausado: false, pausadoHasta: null });
    expect(await m.correo.avisar('alarmas', MENSAJE)).toBe('enviado');
  });

  it('el botón del aviso en la campana reintenta en vez de navegar', () => {
    const vue = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'PanelAvisos.vue'),
      'utf8',
    );
    expect(vue).toContain("const CORREO_PAUSADO = 'avisos.correo_pausado'");
    expect(vue).toMatch(
      /if \(a\.codigo === CORREO_PAUSADO\) \{\s+api\(\)\s+\.avisosCorreo\.reintentar\(\)/,
    );
    const principal = readFileSync(path.join(__dirname, '..', 'src', 'main', 'index.ts'), 'utf8');
    expect(principal).toMatch(
      /alPausar: \(hasta\) => void n\.avisos\.publicar\(avisoCorreoPausado/,
    );
  });
});

import { describe, expect, it, vi } from 'vitest';
import type { LecturaCli } from '../src/cli/archivoCli';
import { ejecutarCli, SALIDA, type DepsCli } from '../src/cli/cliente';
import {
  ErrorEnvioMcp,
  LIMITE_MENSAJE_MCP,
  type EnviarMcp,
  type RespuestaMcp,
} from '../src/cli/puenteMcp';

const TOKEN_CLI = 'token-de-la-cli-0123456789abcdefghij';
const OK: LecturaCli = {
  ok: true,
  archivo: { puerto: 4321, token: TOKEN_CLI, pid: 99, version: { app: '1.0.0', idioma: 'es' } },
};
const INIT = '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}';
const NOTIF = '{"jsonrpc":"2.0","method":"notifications/initialized"}';

async function* entradaDe(...trozos: string[]): AsyncGenerator<string> {
  for (const t of trozos) {
    await Promise.resolve();
    yield t;
  }
}

function montar(
  o: {
    lecturas?: LecturaCli[];
    enviar?: EnviarMcp;
    entrada?: AsyncIterable<string | Buffer>;
  } = {},
) {
  const out: string[] = [];
  const err: string[] = [];
  const lecturas = o.lecturas ?? [OK];
  let i = 0;
  const enviar: EnviarMcp =
    o.enviar ??
    vi.fn(async () => ({
      estado: 200,
      cuerpo: '{"jsonrpc":"2.0","id":1,"result":{"ok":true}}',
    }));
  const d: DepsCli = {
    leerCliJson: async () => lecturas[Math.min(i++, lecturas.length - 1)]!,
    salida: { out: (t) => out.push(t), err: (t) => err.push(t) },
    idioma: () => 'es',
    cwd: 'C:/x',
    tty: false,
    preguntar: async () => null,
    mcp: { entrada: o.entrada ?? entradaDe(`${INIT}\n`), enviar },
  };
  return { d, out, err, enviar };
}

interface Mensaje {
  jsonrpc?: string;
  id?: unknown;
  result?: unknown;
  error?: { code: number; message: string };
}
const respuestas = (out: string[]): Mensaje[] => out.map((l) => JSON.parse(l) as Mensaje);

describe('wolf mcp: puente stdio', () => {
  it('reenvía la línea tal cual con el puerto y el token, y escribe la respuesta en una línea', async () => {
    const { d, out, enviar } = montar();
    expect(await ejecutarCli(['mcp'], d)).toBe(SALIDA.BIEN);
    expect(enviar).toHaveBeenCalledWith(
      { puerto: 4321, token: TOKEN_CLI },
      INIT,
      expect.any(AbortSignal),
    );
    expect(out).toEqual(['{"jsonrpc":"2.0","id":1,"result":{"ok":true}}']);
  });

  it('una respuesta con saltos de línea se escribe en una sola línea', async () => {
    const { d, out } = montar({
      enviar: async () => ({
        estado: 200,
        cuerpo: '{\n  "jsonrpc": "2.0",\n  "id": 1,\n  "result": {}\n}',
      }),
    });
    await ejecutarCli(['mcp'], d);
    expect(out).toHaveLength(1);
    expect(out[0]).not.toContain('\n');
    expect(JSON.parse(out[0]!)).toMatchObject({ id: 1 });
  });

  it('una notificación (202 sin cuerpo) no escribe nada', async () => {
    const { d, out } = montar({
      entrada: entradaDe(`${NOTIF}\n`),
      enviar: async () => ({ estado: 202, cuerpo: '' }),
    });
    expect(await ejecutarCli(['mcp'], d)).toBe(SALIDA.BIEN);
    expect(out).toEqual([]);
  });

  it('JSON roto responde -32700 con id null y no llama al servidor', async () => {
    const { d, out, enviar } = montar({ entrada: entradaDe('{no es json\n') });
    await ejecutarCli(['mcp'], d);
    expect(respuestas(out)).toEqual([
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: expect.any(String) } },
    ]);
    expect(enviar).not.toHaveBeenCalled();
  });

  it('JSON válido que no es un mensaje (número, texto, null) responde -32600', async () => {
    const { d, out, enviar } = montar({ entrada: entradaDe('42\n"x"\nnull\n') });
    await ejecutarCli(['mcp'], d);
    expect(respuestas(out).map((r) => r.error?.code)).toEqual([-32600, -32600, -32600]);
    expect(enviar).not.toHaveBeenCalled();
  });

  it('una línea enorme se rechaza con un error y el puente sigue con la siguiente', async () => {
    const enorme = 'x'.repeat(LIMITE_MENSAJE_MCP + 10);
    const { d, out, enviar } = montar({
      // La línea llega partida en varios trozos.
      entrada: entradaDe(enorme.slice(0, 700_000), `${enorme.slice(700_000)}\n`, `${INIT}\n`),
    });
    expect(await ejecutarCli(['mcp'], d)).toBe(SALIDA.BIEN);
    const r = respuestas(out);
    expect(r[0]).toMatchObject({ id: null, error: { code: -32600 } });
    expect(r[1]).toMatchObject({ id: 1, result: { ok: true } });
    expect(enviar).toHaveBeenCalledTimes(1);
  });

  it('reenvía un lote (array) tal cual', async () => {
    const lote = `[${INIT},${NOTIF}]`;
    const { d, enviar } = montar({ entrada: entradaDe(`${lote}\n`) });
    await ejecutarCli(['mcp'], d);
    expect(enviar).toHaveBeenCalledWith(expect.anything(), lote, expect.any(AbortSignal));
  });

  it('varias líneas en un mismo trozo y una línea partida entre trozos', async () => {
    const { d, enviar } = montar({
      entrada: entradaDe(`${INIT}\n${NOTIF}\n{"jsonrpc":"2.0","id":2,`, '"method":"ping"}\n'),
      enviar: vi.fn(async () => ({ estado: 202, cuerpo: '' })),
    });
    await ejecutarCli(['mcp'], d);
    expect(enviar).toHaveBeenCalledTimes(3);
  });

  it('sin salto de línea final, el último mensaje también se atiende', async () => {
    const { d, enviar } = montar({ entrada: entradaDe(INIT) });
    await ejecutarCli(['mcp'], d);
    expect(enviar).toHaveBeenCalledTimes(1);
  });

  describe('la app no está lista', () => {
    it('app cerrada: error -32000 con el id de la petición y texto en español', async () => {
      const { d, out, enviar } = montar({ lecturas: [{ ok: false, motivo: 'ausente' }] });
      expect(await ejecutarCli(['mcp'], d)).toBe(SALIDA.BIEN);
      const [r] = respuestas(out);
      expect(r).toMatchObject({ jsonrpc: '2.0', id: 1, error: { code: -32000 } });
      expect(r?.error?.message).toMatch(/WolfCore Dev/);
      expect(enviar).not.toHaveBeenCalled();
    });

    it('una notificación con la app cerrada no genera respuesta', async () => {
      const { d, out } = montar({
        entrada: entradaDe(`${NOTIF}\n`),
        lecturas: [{ ok: false, motivo: 'ausente' }],
      });
      await ejecutarCli(['mcp'], d);
      expect(out).toEqual([]);
    });

    it('archivo de acceso inseguro o de otra sesión: error, sin usar su token', async () => {
      for (const motivo of ['inseguro', 'proceso', 'ilegible'] as const) {
        const { d, out, enviar } = montar({ lecturas: [{ ok: false, motivo }] });
        await ejecutarCli(['mcp'], d);
        expect(respuestas(out)[0]).toMatchObject({ id: 1, error: { code: -32000 } });
        expect(enviar).not.toHaveBeenCalled();
      }
    });

    it('relee cli.json en cada mensaje: si la app se abre después, el siguiente funciona', async () => {
      const { d, out, enviar } = montar({
        entrada: entradaDe(`${INIT}\n`, `${INIT.replace('"id":1', '"id":2')}\n`),
        lecturas: [{ ok: false, motivo: 'ausente' }, OK],
        enviar: vi.fn(async () => ({
          estado: 200,
          cuerpo: '{"jsonrpc":"2.0","id":2,"result":{}}',
        })),
      });
      await ejecutarCli(['mcp'], d);
      const r = respuestas(out);
      expect(r[0]).toMatchObject({ id: 1, error: { code: -32000 } });
      expect(r[1]).toMatchObject({ id: 2, result: {} });
      expect(enviar).toHaveBeenCalledTimes(1);
    });
  });

  describe('errores del servidor de órdenes', () => {
    it('no responde y no autorizado salen como error -32000 con su texto', async () => {
      for (const tipo of ['no-responde', 'no-autorizado'] as const) {
        const { d, out } = montar({
          enviar: async () => {
            throw new ErrorEnvioMcp(tipo);
          },
        });
        await ejecutarCli(['mcp'], d);
        expect(respuestas(out)[0]).toMatchObject({ id: 1, error: { code: -32000 } });
      }
    });

    it('MCP apagado (503 cli.mcp_apagado) explica cómo encenderlo', async () => {
      const { d, out } = montar({
        enviar: async (): Promise<RespuestaMcp> => ({
          estado: 503,
          cuerpo: '{"ok":false,"error":{"codigo":"cli.mcp_apagado"}}',
        }),
      });
      await ejecutarCli(['mcp'], d);
      expect(respuestas(out)[0]?.error?.message).toMatch(/MCP/);
    });

    it('una respuesta 200 que no es JSON se informa como error, nunca se pasa a stdout', async () => {
      const { d, out } = montar({
        enviar: async () => ({ estado: 200, cuerpo: '<html>hola</html>' }),
      });
      await ejecutarCli(['mcp'], d);
      expect(out).toHaveLength(1);
      expect(respuestas(out)[0]).toMatchObject({ id: 1, error: { code: -32000 } });
      expect(out[0]).not.toContain('html');
    });
  });

  it('por stdout solo salen mensajes JSON-RPC y el token de la CLI nunca aparece', async () => {
    const { d, out, err } = montar({
      entrada: entradaDe('basura\n', `${INIT}\n`, '42\n'),
      enviar: async () => {
        throw new ErrorEnvioMcp('no-responde');
      },
    });
    await ejecutarCli(['mcp'], d);
    for (const l of out) expect(JSON.parse(l)).toMatchObject({ jsonrpc: '2.0' });
    expect([...out, ...err].join('\n')).not.toContain(TOKEN_CLI);
  });

  describe('cancelación de una llamada (notifications/cancelled)', () => {
    const LLAMADA =
      '{"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"borrar_base"}}';
    const cancelar = (id: unknown): string =>
      JSON.stringify({
        jsonrpc: '2.0',
        method: 'notifications/cancelled',
        params: { requestId: id },
      });

    /** Una entrada que deja pasar un rato entre líneas (la llamada ya está en vuelo). */
    async function* conPausas(...lineas: string[]): AsyncGenerator<string> {
      for (const l of lineas) {
        yield `${l}\n`;
        await new Promise((r) => setTimeout(r, 40));
      }
    }

    /** Un servidor que no contesta hasta que le cortan la conexión (como una confirmación abierta). */
    function servidorQueEspera() {
      const senales: AbortSignal[] = [];
      const cuerpos: string[] = [];
      const enviar: EnviarMcp = (_a, cuerpo, senal) =>
        new Promise<RespuestaMcp>((resolve, reject) => {
          cuerpos.push(cuerpo);
          if (!senal) return;
          senales.push(senal);
          const t = setTimeout(
            () => resolve({ estado: 200, cuerpo: '{"jsonrpc":"2.0","id":7,"result":{}}' }),
            400,
          );
          senal.addEventListener('abort', () => {
            clearTimeout(t);
            reject(new ErrorEnvioMcp('no-responde'));
          });
        });
      return { enviar, senales, cuerpos };
    }

    it('corta la conexión de esa llamada, no reenvía la cancelación y no escribe respuesta', async () => {
      const s = servidorQueEspera();
      const { d, out } = montar({ entrada: conPausas(LLAMADA, cancelar(7)), enviar: s.enviar });
      expect(await ejecutarCli(['mcp'], d)).toBe(SALIDA.BIEN);
      expect(s.senales).toHaveLength(1);
      expect(s.senales[0]!.aborted).toBe(true);
      expect(s.cuerpos).toEqual([LLAMADA]);
      expect(out).toEqual([]);
    });

    it('cancelar otro id (o el mismo número como texto) no toca la llamada en vuelo', async () => {
      const s = servidorQueEspera();
      const { d, out } = montar({
        entrada: conPausas(LLAMADA, cancelar(8), cancelar('7'), cancelar(null)),
        enviar: s.enviar,
      });
      expect(await ejecutarCli(['mcp'], d)).toBe(SALIDA.BIEN);
      expect(s.senales[0]!.aborted).toBe(false);
      // Las que traen un id se atienden aquí; una sin id válido sigue su camino al servidor.
      expect(s.cuerpos).toEqual([LLAMADA, cancelar(null)]);
      expect(respuestas(out).some((r) => r.id === 7)).toBe(true);
    });
  });

  it('espera a lo que está en vuelo cuando se cierra la entrada', async () => {
    let soltar: () => void = () => undefined;
    const lento = new Promise<void>((r) => {
      soltar = r;
    });
    const { d, out } = montar({
      enviar: async () => {
        await lento;
        return { estado: 200, cuerpo: '{"jsonrpc":"2.0","id":1,"result":{}}' };
      },
    });
    const fin = ejecutarCli(['mcp'], d);
    await new Promise((r) => setTimeout(r, 30));
    expect(out).toEqual([]);
    soltar();
    expect(await fin).toBe(SALIDA.BIEN);
    expect(out).toHaveLength(1);
  });

  describe('la orden', () => {
    it('--help explica wolf mcp', async () => {
      const { d, out } = montar();
      expect(await ejecutarCli(['mcp', '--help'], d)).toBe(SALIDA.BIEN);
      expect(out.join('\n')).toContain('wolf mcp');
    });

    it('argumentos de más son un error de uso', async () => {
      const { d } = montar();
      expect(await ejecutarCli(['mcp', 'algo'], d)).toBe(SALIDA.USO);
    });

    it('sin el puente disponible (otro entorno) es un error, no un cuelgue', async () => {
      const { d } = montar();
      delete d.mcp;
      expect(await ejecutarCli(['mcp'], d)).toBe(SALIDA.ERROR);
    });

    it('el uso general de wolf menciona mcp en los cuatro idiomas', async () => {
      for (const idioma of ['es', 'en', 'pt', 'fr'] as const) {
        const { d, out } = montar();
        d.idioma = () => idioma;
        await ejecutarCli(['--help'], d);
        expect(out.join('\n'), idioma).toContain('wolf mcp');
      }
    });
  });
});

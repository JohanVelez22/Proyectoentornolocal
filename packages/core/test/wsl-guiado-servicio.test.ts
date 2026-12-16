import { describe, expect, it } from 'vitest';
import { esErrorWolf } from '../src/errores';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { WslGuiado } from '../src/wsl/guiado';

// G3s: la guía de WSL con la plataforma falsa: nada de UAC, wsl.exe ni reinicios reales.
const LISTO = {
  estado: 'listo' as const,
  ruta: 'C:\\Windows\\System32\\wsl.exe',
  distribuciones: [
    { nombre: 'Ubuntu', porDefecto: true, estado: 'Running', version: 2 as const, interna: false },
  ],
};

function montar() {
  const p = new PlataformaFalsa();
  return { p, wsl: new WslGuiado({ plataforma: p }) };
}
const codigo = async (f: () => Promise<unknown>): Promise<string> => {
  try {
    await f();
  } catch (e) {
    return esErrorWolf(e) ? e.codigo : `otro: ${String(e)}`;
  }
  return 'sin-error';
};

describe('etapa de la guía', () => {
  it('sin WSL ni requisitos conocidos: no instalado', async () => {
    const { wsl } = montar();
    expect((await wsl.estado()).etapa).toBe('no-instalado');
  });

  it('virtualización apagada en el firmware: se dice antes de instalar', async () => {
    const { p, wsl } = montar();
    p.diagnosticoWslFalso = { ...p.diagnosticoWslFalso, virtualizacion: 'no' };
    expect((await wsl.estado()).etapa).toBe('virtualizacion-apagada');
  });

  it('reinicio pendiente', async () => {
    const { p, wsl } = montar();
    p.diagnosticoWslFalso = { ...p.diagnosticoWslFalso, reinicioPendiente: 'si' };
    expect((await wsl.estado()).etapa).toBe('reinicio-pendiente');
  });

  it('motor sin distribución, y listo con una (las internas de Docker no cuentan)', async () => {
    const { p, wsl } = montar();
    p.diagnosticoWslFalso = { ...p.diagnosticoWslFalso, motor: 'si' };
    p.wslFalso = { ...LISTO, estado: 'sin-distribuciones', distribuciones: [] };
    expect((await wsl.estado()).etapa).toBe('sin-distribucion');
    p.wslFalso = {
      ...LISTO,
      distribuciones: [
        { nombre: 'docker-desktop', porDefecto: false, estado: 'x', version: 2, interna: true },
      ],
    };
    expect((await wsl.estado()).etapa).toBe('sin-distribucion');
    p.wslFalso = LISTO;
    expect((await wsl.estado()).etapa).toBe('listo');
  });

  it('usuario de Linux: «no» mientras la distribución principal siga con root (P3)', async () => {
    const { p, wsl } = montar();
    p.diagnosticoWslFalso = { ...p.diagnosticoWslFalso, motor: 'si' };
    // Sin distribución propia no hay usuario que crear todavía.
    expect(await wsl.estado()).toMatchObject({ distroPrincipal: null, usuarioCreado: 'no' });
    p.wslFalso = {
      ...LISTO,
      distribuciones: [
        { nombre: 'docker-desktop', porDefecto: true, estado: 'x', version: 2, interna: true },
        { nombre: 'Debian', porDefecto: false, estado: 'Stopped', version: 2, interna: false },
      ],
    };
    // No se pudo leer el registro: no se afirma nada.
    expect(await wsl.estado()).toMatchObject({
      distroPrincipal: 'Debian',
      usuarioCreado: 'desconocido',
    });
    p.diagnosticoWslFalso = { ...p.diagnosticoWslFalso, uidPorDistro: { Debian: 0, Ubuntu: 1000 } };
    expect((await wsl.estado()).usuarioCreado).toBe('no');
    p.diagnosticoWslFalso = { ...p.diagnosticoWslFalso, uidPorDistro: { Debian: 1000 } };
    expect((await wsl.estado()).usuarioCreado).toBe('si');
    // Manda la predeterminada que no es interna.
    p.wslFalso = LISTO;
    p.diagnosticoWslFalso = { ...p.diagnosticoWslFalso, uidPorDistro: { Ubuntu: 0, Debian: 1000 } };
    expect(await wsl.estado()).toMatchObject({ distroPrincipal: 'Ubuntu', usuarioCreado: 'no' });
  });

  it('si el motor ya responde, un reinicio pendiente ajeno no tapa «listo»', async () => {
    const { p, wsl } = montar();
    p.diagnosticoWslFalso = { ...p.diagnosticoWslFalso, motor: 'si', reinicioPendiente: 'si' };
    p.wslFalso = LISTO;
    expect((await wsl.estado()).etapa).toBe('listo');
  });
});

describe('instalar WSL', () => {
  it('sin confirmado === true no hace nada (ni truthy)', async () => {
    const { p, wsl } = montar();
    for (const c of [undefined, false, 1, 'true', {}]) {
      expect(await codigo(() => wsl.instalar('Ubuntu', c))).toBe('wsl.sin_confirmar');
    }
    expect(p.instalarWslPedidos).toEqual([]);
  });

  it('solo distribuciones de la lista cerrada', async () => {
    const { p, wsl } = montar();
    for (const d of ['calc', 'Ubuntu;calc', 7, '', undefined, 'ubuntu']) {
      expect(await codigo(() => wsl.instalar(d, true)), String(d)).toBe('wsl.distro_invalida');
    }
    expect(p.instalarWslPedidos).toEqual([]);
  });

  it('con la virtualización apagada no pide ningún permiso', async () => {
    const { p, wsl } = montar();
    p.diagnosticoWslFalso = { ...p.diagnosticoWslFalso, virtualizacion: 'no' };
    expect(await codigo(() => wsl.instalar('Ubuntu', true))).toBe('wsl.virtualizacion_apagada');
    expect(p.instalarWslPedidos).toEqual([]);
  });

  it('instala (una sola petición) y avisa que hace falta reiniciar si el motor aún no responde', async () => {
    const { p, wsl } = montar();
    const r = await wsl.instalar('Debian', true);
    expect(p.instalarWslPedidos).toEqual(['Debian']);
    expect(r.estado).toBe('instalado');
    expect(r.reinicioNecesario).toBe(true);
    expect(r.pasos).toEqual([
      { comando: 'wsl.exe --install -d Debian --no-launch', resultado: 'ok' },
    ]);
    expect(p.reinicioPedidos).toBe(0);
  });

  it('solo el motor con null', async () => {
    const { p, wsl } = montar();
    await wsl.instalar(null, true);
    expect(p.instalarWslPedidos).toEqual([null]);
  });

  it('nunca reinicia por su cuenta, ni siquiera tras instalar', async () => {
    const { p, wsl } = montar();
    await wsl.instalar('Ubuntu', true);
    expect(p.reinicioPedidos).toBe(0);
  });

  it('UAC cancelado, plazo y fallo se informan con el registro', async () => {
    const { p, wsl } = montar();
    p.uacCancelado = true;
    expect((await wsl.instalar('Ubuntu', true)).estado).toBe('cancelado');
    p.uacCancelado = false;
    p.resultadoInstalarWsl = { ok: false, motivo: 'tiempo' };
    expect((await wsl.instalar('Ubuntu', true)).estado).toBe('tiempo');
    p.resultadoInstalarWsl = { ok: false, motivo: 'error', detalle: 'paso 1' };
    const r = await wsl.instalar('Ubuntu', true);
    expect(r.estado).toBe('fallo');
    expect(r.reinicioNecesario).toBe(false);
  });

  it('no deja instalar dos veces a la vez', async () => {
    const { p, wsl } = montar();
    const a = wsl.instalar('Ubuntu', true);
    expect(await codigo(() => wsl.instalar('Debian', true))).toBe('wsl.ocupado');
    await a;
    expect(p.instalarWslPedidos).toEqual(['Ubuntu']);
  });
});

describe('reinicio', () => {
  it('exige una confirmación firme y separada; programa y cancela', async () => {
    const { p, wsl } = montar();
    expect(await codigo(() => wsl.reiniciar(undefined))).toBe('wsl.sin_confirmar');
    expect(await codigo(() => wsl.reiniciar('si'))).toBe('wsl.sin_confirmar');
    expect(p.reinicioPedidos).toBe(0);
    expect(await wsl.reiniciar(true)).toEqual({ programado: true });
    expect(p.reinicioPedidos).toBe(1);
    expect(await wsl.cancelarReinicio()).toEqual({ cancelado: true });
    expect(p.cancelarReinicioPedidos).toBe(1);
  });
});

describe('reinicio programado visible al volver a la vista', () => {
  it('el estado trae la hora programada hasta que se cancela o pasa', async () => {
    const p = new PlataformaFalsa();
    let ahora = 1_000_000;
    const wsl = new WslGuiado({ plataforma: p, ahora: () => ahora });
    expect((await wsl.estado()).reinicioProgramadoMs).toBeNull();
    await wsl.reiniciar(true);
    expect((await wsl.estado()).reinicioProgramadoMs).toBe(1_060_000);
    ahora = 1_030_000;
    expect((await wsl.estado()).reinicioProgramadoMs).toBe(1_060_000);
    await wsl.cancelarReinicio();
    expect((await wsl.estado()).reinicioProgramadoMs).toBeNull();
    await wsl.reiniciar(true);
    ahora = 1_100_000;
    expect((await wsl.estado()).reinicioProgramadoMs).toBeNull();
  });

  it('si no se pudo programar, no se guarda hora', async () => {
    const p = new PlataformaFalsa();
    p.programarReinicio = async () => ({ ok: false, motivo: 'error' });
    const wsl = new WslGuiado({ plataforma: p });
    await expect(wsl.reiniciar(true)).rejects.toThrow();
    expect((await wsl.estado()).reinicioProgramadoMs).toBeNull();
  });
});

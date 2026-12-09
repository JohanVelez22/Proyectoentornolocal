import { describe, expect, it } from 'vitest';
import { esErrorWolf } from '../src/errores';
import { EdicionPro } from '../src/edicionWindows/edicionPro';
import { PlataformaFalsa } from '../src/plataforma/falsa';

// G3s: Home a Pro con la plataforma falsa: ningún UAC, ningún cambio de servicios ni reinicio.
function montar(id = 'CoreSingleLanguage', clase: 'home' | 'pro' | 'otra' = 'home') {
  const p = new PlataformaFalsa();
  p.edicionFalsa = { id, clase };
  return { p, ed: new EdicionPro({ plataforma: p }) };
}
const codigo = async (f: () => Promise<unknown>): Promise<string> => {
  try {
    await f();
  } catch (e) {
    return esErrorWolf(e) ? e.codigo : `otro: ${String(e)}`;
  }
  return 'sin-error';
};

describe('cambiar a Pro', () => {
  it('exige DOS confirmaciones estrictas (diálogo y casilla)', async () => {
    const { p, ed } = montar();
    const casos: [unknown, unknown][] = [
      [undefined, true],
      [true, undefined],
      [true, false],
      [1, true],
      ['true', true],
      [false, false],
    ];
    for (const [a, b] of casos) {
      const c = await codigo(() => ed.cambiarAPro(a, b));
      expect(
        ['edicion.sin_confirmar', 'edicion.sin_entender'],
        `${String(a)}/${String(b)}`,
      ).toContain(c);
    }
    expect(p.cambiarAProLlamadas).toBe(0);
  });

  it('sin la casilla «entiendo» el código es edicion.sin_entender', async () => {
    const { ed } = montar();
    expect(await codigo(() => ed.cambiarAPro(true, false))).toBe('edicion.sin_entender');
    expect(await codigo(() => ed.cambiarAPro(false, true))).toBe('edicion.sin_confirmar');
  });

  it('si ya es Pro (o no es Home, o no se pudo leer) no hace nada', async () => {
    const { p, ed } = montar('Professional', 'pro');
    expect(await codigo(() => ed.cambiarAPro(true, true))).toBe('edicion.no_es_home');
    p.edicionFalsa = { id: 'Enterprise', clase: 'pro' };
    expect(await codigo(() => ed.cambiarAPro(true, true))).toBe('edicion.no_es_home');
    p.edicionFalsa = { id: 'Starter', clase: 'otra' };
    expect(await codigo(() => ed.cambiarAPro(true, true))).toBe('edicion.no_es_home');
    p.edicionFalsa = null;
    expect(await codigo(() => ed.cambiarAPro(true, true))).toBe('edicion.no_leida');
    expect(p.cambiarAProLlamadas).toBe(0);
  });

  it('en Home: una sola petición, registro de los cinco pasos y aviso de reinicio', async () => {
    const { p, ed } = montar();
    const r = await ed.cambiarAPro(true, true);
    expect(p.cambiarAProLlamadas).toBe(1);
    expect(r.estado).toBe('hecho');
    expect(r.reinicioEsperado).toBe(true);
    expect(r.pasos.map((x) => x.comando)).toEqual([
      'sc.exe config LicenseManager start= auto',
      'net.exe start LicenseManager',
      'sc.exe config wuauserv start= auto',
      'net.exe start wuauserv',
      'changepk.exe /productkey VK7JG-NPHTM-C97JM-9MPGT-3V66T',
    ]);
    expect(r.pasos.every((x) => x.resultado === 'ok')).toBe(true);
    expect(p.reinicioPedidos).toBe(0);
  });

  it('cancelado, plazo y fallo', async () => {
    const { p, ed } = montar();
    p.uacCancelado = true;
    const c = await ed.cambiarAPro(true, true);
    expect(c.estado).toBe('cancelado');
    expect(c.reinicioEsperado).toBe(false);
    expect(c.pasos.every((x) => x.resultado === 'no-ejecutado')).toBe(true);
    p.uacCancelado = false;
    p.resultadoCambiarAPro = { ok: false, motivo: 'tiempo' };
    expect((await ed.cambiarAPro(true, true)).estado).toBe('tiempo');
    p.resultadoCambiarAPro = { ok: false, motivo: 'error', detalle: 'paso 5' };
    expect((await ed.cambiarAPro(true, true)).estado).toBe('fallo');
  });

  it('no deja lanzarlo dos veces a la vez', async () => {
    const { p, ed } = montar();
    const a = ed.cambiarAPro(true, true);
    expect(await codigo(() => ed.cambiarAPro(true, true))).toBe('edicion.ocupado');
    await a;
    expect(p.cambiarAProLlamadas).toBe(1);
  });
});

describe('punto de restauración', () => {
  it('exige confirmado === true', async () => {
    const { p, ed } = montar();
    expect(await codigo(() => ed.crearPuntoRestauracion(undefined))).toBe('edicion.sin_confirmar');
    expect(p.puntoRestauracionLlamadas).toBe(0);
  });

  it('creado, cancelado y protección apagada (con su explicación, sin error)', async () => {
    const { p, ed } = montar();
    expect((await ed.crearPuntoRestauracion(true)).estado).toBe('creado');
    p.uacCancelado = true;
    expect((await ed.crearPuntoRestauracion(true)).estado).toBe('cancelado');
    p.uacCancelado = false;
    p.resultadoPuntoRestauracion = { ok: false, motivo: 'error', detalle: 'proteccion-sistema' };
    expect((await ed.crearPuntoRestauracion(true)).estado).toBe('proteccion-apagada');
    p.resultadoPuntoRestauracion = { ok: false, motivo: 'error', detalle: 'punto-reciente' };
    expect((await ed.crearPuntoRestauracion(true)).estado).toBe('reciente');
    p.resultadoPuntoRestauracion = { ok: false, motivo: 'tiempo' };
    expect((await ed.crearPuntoRestauracion(true)).estado).toBe('tiempo');
    p.resultadoPuntoRestauracion = { ok: false, motivo: 'error', detalle: 'código 9' };
    expect((await ed.crearPuntoRestauracion(true)).estado).toBe('fallo');
  });
});

describe('Protección del sistema (lectura sin administrador)', () => {
  it('se lee de la plataforma sin pedir ningún permiso', async () => {
    const { p, ed } = montar();
    p.proteccionFalsa = { estado: 'apagada', porDirectiva: false };
    expect(await ed.proteccion()).toEqual({ estado: 'apagada', porDirectiva: false });
    expect(p.puntoRestauracionLlamadas).toBe(0);
  });

  it('abrir devuelve si se pudo lanzar y no recibe argumentos', async () => {
    const { p, ed } = montar();
    expect(await ed.abrirProteccion()).toEqual({ abierta: true });
    p.resultadoAbrirProteccion = false;
    expect(await ed.abrirProteccion()).toEqual({ abierta: false });
    expect(p.proteccionAbierta).toBe(2);
  });
});

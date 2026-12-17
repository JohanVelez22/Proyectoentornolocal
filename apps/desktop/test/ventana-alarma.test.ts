import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { AvisoAgenda } from '@pel/core';
import {
  ALTO_ALARMA,
  ALTO_FILA_ALARMA,
  ANCHO_ALARMA,
  CSP_ALARMA,
  GestorAlarmas,
  accionAlarma,
  altoVentanaAlarma,
  opcionesVentanaAlarma,
  posicionVentanaAlarma,
  registrarIpcAlarma,
} from '../src/main/ventanaAlarma';
import { AvisosAgenda } from '../src/main/avisosAgenda';
import { textosMain } from '../src/main/textos';
import { textosP4Main } from '../src/shared/textosP4';
import { CANALES_ALARMA, MAX_ALARMAS_VISIBLES } from '../src/shared/alarma';
import { horaLocalAInstante, instanteAHoraLocal } from '../src/renderer/utilidades/alarma';

/** P4b: ventana emergente de la alarma. Sin Electron, sin sonido y sin notificaciones reales. */

const AHORA = 1_800_000_000_000;
const id = (n: number): string => n.toString(16).padStart(16, '0');

const aviso = (n: number, o: Partial<AvisoAgenda> = {}): AvisoAgenda => ({
  id: id(n),
  recordatorioId: id(1000 + n),
  titulo: `Recordatorio ${n}`,
  motivo: `Motivo ${n}`,
  programado: AHORA,
  disparado: AHORA,
  perdido: false,
  sonido: 'campana',
  ...o,
});

function montar() {
  const m = {
    mostradas: [] as number[],
    enviados: [] as { ids: string[]; mas: number }[],
    cierres: 0,
    llamadas: [] as string[],
    pendientes: new Set<string>(),
    abiertas: 0,
    falla: false,
  };
  const gestor = new GestorAlarmas({
    ventana: {
      mostrar: (alto) => void m.mostradas.push(alto),
      enviar: (e) => void m.enviados.push({ ids: e.alarmas.map((a) => a.id), mas: e.mas }),
      cerrar: () => void m.cierres++,
    },
    agenda: {
      posponer: (i, min) => {
        m.llamadas.push(`posponer ${i} ${min}`);
        if (m.falla) return Promise.reject(new Error('no'));
        m.pendientes.delete(i);
        return Promise.resolve();
      },
      aplazar: (i, hasta) => {
        m.llamadas.push(`aplazar ${i} ${hasta}`);
        m.pendientes.delete(i);
        return Promise.resolve();
      },
      descartar: (i) => {
        m.llamadas.push(`descartar ${i}`);
        m.pendientes.delete(i);
        return Promise.resolve();
      },
      pendientes: () => Promise.resolve([...m.pendientes]),
    },
    idioma: () => 'es',
    abrirAgenda: () => void m.abiertas++,
    ahora: () => AHORA,
  });
  const sonar = (a: AvisoAgenda): boolean => {
    m.pendientes.add(a.id);
    return gestor.sonar(a);
  };
  return { m, gestor, sonar };
}

describe('ventana emergente de la alarma: qué se muestra', () => {
  it('un recordatorio que vence abre la ventana con su nombre, motivo y tono', () => {
    const { m, gestor, sonar } = montar();
    expect(sonar(aviso(1))).toBe(true);
    expect(m.mostradas).toEqual([ALTO_ALARMA]);
    expect(gestor.estado()).toEqual({
      alarmas: [
        {
          id: id(1),
          titulo: 'Recordatorio 1',
          motivo: 'Motivo 1',
          programado: AHORA,
          sonido: 'campana',
        },
      ],
      mas: 0,
      idioma: 'es',
      formatoHora: 'sistema',
    });
  });

  it('un aviso previo o uno perdido con la app cerrada no abren la ventana', () => {
    const { m, sonar } = montar();
    expect(sonar(aviso(1, { previoMin: 60 }))).toBe(false);
    expect(sonar(aviso(2, { perdido: true }))).toBe(false);
    expect(sonar(aviso(3, { id: '../../etc' }))).toBe(false);
    expect(m.mostradas).toEqual([]);
  });

  it('varias alarmas comparten UNA ventana: la más nueva arriba y el resto se cuenta', () => {
    const { m, gestor, sonar } = montar();
    for (let i = 1; i <= MAX_ALARMAS_VISIBLES + 2; i++) sonar(aviso(i));
    const e = gestor.estado();
    expect(e.alarmas.map((a) => a.id)).toEqual([id(5), id(4), id(3)]);
    expect(e.mas).toBe(2);
    expect(m.mostradas.at(-1)).toBe(ALTO_ALARMA + (MAX_ALARMAS_VISIBLES - 1) * ALTO_FILA_ALARMA);
  });

  it('el mismo recordatorio no se apila: queda su aviso más reciente', () => {
    const { gestor, sonar } = montar();
    sonar(aviso(1));
    sonar(aviso(2, { recordatorioId: id(1001) }));
    expect(gestor.estado().alarmas.map((a) => a.id)).toEqual([id(2)]);
  });
});

describe('ventana emergente de la alarma: botones', () => {
  it('«Posponer 5 o 10 min», «Otra hora» y «Hecho» llaman a la Agenda y quitan la alarma', async () => {
    const { m, gestor, sonar } = montar();
    sonar(aviso(1));
    sonar(aviso(2));
    sonar(aviso(3));
    await gestor.accion(id(1), { tipo: 'posponer', minutos: 10 });
    await gestor.accion(id(2), { tipo: 'aplazar', hasta: AHORA + 3_600_000 });
    expect(m.cierres).toBe(0);
    await gestor.accion(id(3), { tipo: 'hecho' });
    expect(m.llamadas).toEqual([
      `posponer ${id(1)} 10`,
      `aplazar ${id(2)} ${AHORA + 3_600_000}`,
      `descartar ${id(3)}`,
    ]);
    expect(gestor.estado().alarmas).toEqual([]);
    expect(m.cierres).toBe(1);
  });

  it('si la Agenda rechaza la acción, la alarma sigue en la ventana', async () => {
    const { m, gestor, sonar } = montar();
    sonar(aviso(1));
    m.falla = true;
    await expect(gestor.accion(id(1), { tipo: 'posponer', minutos: 5 })).rejects.toThrow();
    expect(gestor.estado().alarmas).toHaveLength(1);
    expect(m.cierres).toBe(0);
  });

  it('lo que se atiende en la Agenda de la ventana principal sale de la emergente', async () => {
    const { m, gestor, sonar } = montar();
    sonar(aviso(1));
    sonar(aviso(2));
    m.pendientes.delete(id(1));
    await gestor.sincronizar();
    expect(gestor.estado().alarmas.map((a) => a.id)).toEqual([id(2)]);
    m.pendientes.clear();
    await gestor.sincronizar();
    expect(m.cierres).toBe(1);
  });

  it('cerrar la ventana no descarta nada en la Agenda', () => {
    const { m, gestor, sonar } = montar();
    sonar(aviso(1));
    gestor.alCerrarVentana();
    expect(m.llamadas).toEqual([]);
    expect(m.pendientes.has(id(1))).toBe(true);
    expect(gestor.estado().alarmas).toEqual([]);
  });

  it('rechaza ids ajenos, minutos fuera de la lista y horas pasadas o a más de un año', async () => {
    const { m, gestor, sonar } = montar();
    sonar(aviso(1));
    await expect(gestor.accion(id(9), { tipo: 'hecho' })).rejects.toThrow('Argumento no válido');
    await expect(gestor.accion('x', { tipo: 'hecho' })).rejects.toThrow('Argumento no válido');
    for (const mala of [
      null,
      'hecho',
      { tipo: 'borrar' },
      { tipo: 'posponer', minutos: 60 },
      { tipo: 'posponer', minutos: '5' },
      { tipo: 'aplazar', hasta: AHORA },
      { tipo: 'aplazar', hasta: AHORA - 1 },
      { tipo: 'aplazar', hasta: AHORA + 400 * 86_400_000 },
      { tipo: 'aplazar', hasta: 1.5 },
    ]) {
      expect(() => accionAlarma(mala, AHORA)).toThrow('Argumento no válido');
    }
    expect(m.llamadas).toEqual([]);
  });
});

describe('ventana emergente de la alarma: la ventana', () => {
  it('pequeña, sin marco, siempre encima, sin Node y con sesión propia en memoria', () => {
    const o = opcionesVentanaAlarma({ preload: '/p/alarma.cjs', alto: 248 });
    expect(o).toMatchObject({
      width: ANCHO_ALARMA,
      height: 248,
      show: false,
      frame: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      resizable: false,
    });
    expect(o.webPreferences).toMatchObject({
      preload: '/p/alarma.cjs',
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
    });
    expect(o.webPreferences.partition.startsWith('persist:')).toBe(false);
  });

  it('abajo a la derecha del área de trabajo, sin salirse', () => {
    const alto = altoVentanaAlarma(2);
    const p = posicionVentanaAlarma({ x: 0, y: 0, width: 1920, height: 1040 }, alto);
    expect(p.x + ANCHO_ALARMA).toBeLessThan(1920);
    expect(p.y + alto).toBeLessThan(1040);
    expect(altoVentanaAlarma(0)).toBe(ALTO_ALARMA);
    expect(altoVentanaAlarma(99)).toBe(altoVentanaAlarma(MAX_ALARMAS_VISIBLES));
  });

  it('la CSP de la página es la declarada y no permite ninguna conexión', () => {
    const html = readFileSync(
      join(__dirname, '..', 'src', 'renderer', 'alarma', 'index.html'),
      'utf8',
    );
    expect(html).toContain(`content="${CSP_ALARMA}"`);
    expect(CSP_ALARMA).toContain("connect-src 'none'");
    expect(CSP_ALARMA).not.toContain('http');
  });

  it('sus canales solo atienden a la propia ventana (marco principal)', async () => {
    const { gestor, sonar } = montar();
    sonar(aviso(1));
    const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
    const marco = {};
    const propia = { mainFrame: marco };
    registrarIpcAlarma({ handle: (c, fn) => void canales.set(c, fn) }, gestor, (e) => e === propia);
    expect([...canales.keys()].sort()).toEqual([CANALES_ALARMA.accion, CANALES_ALARMA.estado]);
    const estado = canales.get(CANALES_ALARMA.estado)!;
    expect(estado({ sender: propia, senderFrame: marco })).toMatchObject({ mas: 0 });
    expect(() => estado({ sender: { mainFrame: marco }, senderFrame: marco })).toThrow(
      'Origen no permitido',
    );
    expect(() => estado({ sender: propia, senderFrame: {} })).toThrow('Origen no permitido');
    expect(() => estado(null)).toThrow('Origen no permitido');
    await canales.get(CANALES_ALARMA.accion)!({ sender: propia, senderFrame: marco }, id(1), {
      tipo: 'hecho',
    });
    expect(gestor.estado().alarmas).toEqual([]);
  });

  it('«Otra hora»: el campo de fecha y hora local va y vuelve al mismo instante', () => {
    const t = new Date(2027, 0, 15, 9, 30).getTime();
    expect(instanteAHoraLocal(t)).toBe('2027-01-15T09:30');
    expect(horaLocalAInstante('2027-01-15T09:30')).toBe(t);
    expect(horaLocalAInstante('2027-01-15T09:30:00')).toBe(t);
    for (const malo of ['', 'mañana', '2027-02-31T10:00', '2027-01-15 09:30', '2027-01-15T25:00']) {
      expect(horaLocalAInstante(malo)).toBeNull();
    }
  });
});

describe('notificación del sistema de un recordatorio (P4b)', () => {
  function notificador() {
    const creadas: { title: string; body: string; silent: boolean }[] = [];
    const a = new AvisosAgenda({
      soportada: () => true,
      crear: (o) => {
        creadas.push(o);
        return { show: () => undefined, on: () => undefined };
      },
      textos: () => textosMain('es'),
      textosP4: () => textosP4Main('es'),
      alClic: () => undefined,
    });
    return { a, creadas };
  }

  it('va en silencio cuando la ventana de la alarma ya suena, y lleva el motivo', () => {
    const { a, creadas } = notificador();
    a.recordatorio(aviso(1), { silencio: true });
    a.recordatorio(aviso(2, { motivo: '' }));
    expect(creadas).toEqual([
      { title: 'Recordatorio', body: 'Recordatorio 1\nMotivo 1', silent: true },
      { title: 'Recordatorio', body: 'Recordatorio 2', silent: false },
    ]);
  });

  it('un aviso previo dice cuánto falta', () => {
    const { a, creadas } = notificador();
    a.recordatorio(aviso(1, { previoMin: 1440 }));
    a.recordatorio(aviso(1, { previoMin: 60 }));
    a.recordatorio(aviso(1, { previoMin: 10 }));
    expect(creadas.map((c) => c.title)).toEqual([
      'Recordatorio próximo · Falta 1 día',
      'Recordatorio próximo · Falta 1 hora',
      'Recordatorio próximo · Faltan 10 minutos',
    ]);
  });
});

import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AlmacenChat, CorreoAvisos, IDIOMAS_UI, type MensajeCorreo, type Nucleo } from '@pel/core';
import { MANEJADORES_P4, cambiosP4, type ContextoP4 } from '../src/main/p4Ipc';
import { mensajeCorreoAlarma, mensajeCorreoAviso } from '../src/main/correoP4';
import { ServicioActualizador, type ConfigActualizaciones } from '../src/main/actualizador';
import { IDIOMAS_TEXTOS_P4, textosP4Main } from '../src/shared/textosP4';
import { CODIGOS_AVISO, textoAviso } from '../src/shared/textosAvisos';
import { correoValido } from '../src/renderer/utilidades/p4';

/**
 * P4b: rutas IPC del historial de Zen-Pas, los ajustes y los avisos por correo. Sin red, sin correo
 * real y sin la carpeta de datos real: un almacén en una carpeta temporal y un envío de mentira.
 */

/** Los 16 idiomas completos (los parciales de F6 salen en inglés). */
const PARCIALES = ['vi', 'th', 'sv', 'cs', 'ro', 'el'];
const COMPLETOS = (IDIOMAS_UI as readonly string[]).filter((i) => !PARCIALES.includes(i));

let carpeta = '';
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'p4-ipc-'));
});
afterEach(() => rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

function montar(o: { historial?: boolean } = {}) {
  const enviados: { para: string; mensaje: MensajeCorreo }[] = [];
  const cfg = {
    historial: o.historial ?? true,
    remotos: { activo: true, minutos: 30 },
    correo: {
      activo: false,
      proveedorId: 'mio' as string | null,
      para: 'destino@example.com',
      alarmas: true,
      version: true,
      repos: true,
    },
  };
  const archivo = path.join(carpeta, 'etc', 'zenpas.json');
  const historialZenpas = new AlmacenChat({ archivo, persistir: () => cfg.historial });
  const correo = new CorreoAvisos({
    config: () => Promise.resolve({ ...cfg.correo }),
    proveedor: (id) =>
      id === 'mio'
        ? Promise.resolve({
            id: 'mio',
            nombre: 'Mío',
            host: 'smtp.example.com',
            puerto: 587,
            seguridad: 'starttls',
            usuario: 'yo@example.com',
          })
        : Promise.reject(new Error('no existe')),
    clave: () => Promise.resolve('clave-secreta-del-smtp'),
    enviar: (_p, _k, para, mensaje) => {
      enviados.push({ para, mensaje });
      return Promise.resolve({ ok: true, idMensaje: '<1@x>' });
    },
  });
  const configurados: unknown[] = [];
  const novedades: unknown[][] = [];
  const abiertas: string[] = [];
  const n = {
    historialZenpas,
    config: { leer: () => Promise.resolve({ p4: cfg }) },
    smtp: {
      proveedor: (id: string) =>
        id === 'mio' ? Promise.resolve({ id }) : Promise.reject(new Error('correo.no_existe')),
    },
    configurarP4: (c: unknown) => {
      configurados.push(c);
      return Promise.resolve(cfg);
    },
    remotos: {
      estado: () => Promise.resolve({ repos: [] }),
      revisar: () => Promise.resolve({ repos: [], revisando: false }),
    },
    novedadesRemoto: (id: string, actualizar: boolean) => {
      novedades.push(['leer', id, actualizar]);
      return Promise.resolve({ repo: null, github: { estado: 'pendiente' } });
    },
    marcarNovedadesLeidas: (id: string, ids: string[] | null) => {
      novedades.push(['leidas', id, ids]);
      return Promise.resolve();
    },
    urlNovedadGithub: (_id: string, novedad: string) =>
      Promise.resolve(`https://github.com/acme/tienda/issues/${novedad.split(':')[1]}`),
  } as unknown as Nucleo;
  const s: ContextoP4 = {
    chat: () => ({ buscar: (q) => Promise.resolve([{ q } as never]) }),
    correoAvisos: () => correo,
    textosP4: () => textosP4Main('es'),
    abrirUrl: (url) => {
      abiertas.push(url);
      return Promise.resolve();
    },
  };
  return { n, s, enviados, configurados, archivo, cfg, novedades, abiertas };
}

const ruta = <K extends keyof typeof MANEJADORES_P4>(k: K) =>
  MANEJADORES_P4[k] as (n: Nucleo, s: ContextoP4, ...a: unknown[]) => unknown;

describe('IPC del historial de Zen-Pas (P4b)', () => {
  it('guarda cada turno en disco sin secretos y permite retomarlo, buscarlo y renombrarlo', async () => {
    const { n, s, archivo } = montar();
    const clave = 'sk-proj-AbCdEfGh1234567890ZyXwVuTs';
    const r = (await ruta('zenpas.guardarTurno')(
      n,
      s,
      null,
      `¿Cómo enciendo Nginx? mi token es ${clave}`,
      'En Servicios, pulse Encender.',
    )) as { id: string; titulo: string };
    expect(r.id).toMatch(/^c-[a-f0-9]{16}$/);
    await ruta('zenpas.guardarTurno')(n, s, r.id, 'Y ¿cómo lo apago?', 'Con el mismo botón.');
    expect(readFileSync(archivo, 'utf8')).not.toContain(clave);
    const lista = (await ruta('zenpas.conversaciones')(n, s)) as { id: string }[];
    expect(lista.map((c) => c.id)).toEqual([r.id]);
    const c = (await ruta('zenpas.obtener')(n, s, r.id)) as { mensajes: { rol: string }[] };
    expect(c.mensajes.map((m) => m.rol)).toEqual(['usuario', 'asistente', 'usuario', 'asistente']);
    const hallados = (await ruta('zenpas.buscar')(n, s, 'APAGO')) as { id: string }[];
    expect(hallados.map((h) => h.id)).toEqual([r.id]);
    await ruta('zenpas.renombrar')(n, s, r.id, 'Nginx');
    expect(((await ruta('zenpas.conversaciones')(n, s)) as { titulo: string }[])[0]!.titulo).toBe(
      'Nginx',
    );
  });

  it('borrar exige la confirmación exacta', async () => {
    const { n, s } = montar();
    const r = (await ruta('zenpas.guardarTurno')(n, s, null, 'Hola', 'Hola.')) as { id: string };
    for (const malo of [undefined, false, 'true', 1]) {
      expect(() => ruta('zenpas.borrar')(n, s, r.id, malo)).toThrow();
    }
    expect(await ruta('zenpas.conversaciones')(n, s)).toHaveLength(1);
    await ruta('zenpas.borrar')(n, s, r.id, true);
    expect(await ruta('zenpas.conversaciones')(n, s)).toEqual([]);
  });

  it('con «Guardar el historial» apagado no se escribe nada en disco', async () => {
    const { n, s, archivo } = montar({ historial: false });
    await ruta('zenpas.guardarTurno')(n, s, null, 'Pregunta privada', 'Respuesta.');
    let texto = '';
    try {
      texto = readFileSync(archivo, 'utf8');
    } catch {
      // Ni siquiera existe el archivo.
    }
    expect(texto).not.toContain('Pregunta privada');
  });

  it('valida ids, textos y consultas antes de llegar al almacén', async () => {
    const { n, s } = montar();
    await expect(ruta('zenpas.guardarTurno')(n, s, '../x', 'a', 'b')).rejects.toThrow();
    await expect(ruta('zenpas.guardarTurno')(n, s, null, '   ', 'b')).rejects.toThrow();
    await expect(ruta('zenpas.guardarTurno')(n, s, null, 'a', 7)).rejects.toThrow();
    expect(() => ruta('zenpas.obtener')(n, s, 'c-zz')).toThrow();
    expect(() => ruta('zenpas.buscar')(n, s, 'x'.repeat(101))).toThrow();
    expect(() => ruta('chat.buscar')(n, s, {})).toThrow();
    expect(await ruta('chat.buscar')(n, s, 'hola')).toEqual([{ q: 'hola' }]);
  });
});

describe('IPC de los ajustes de P4 y de los avisos por correo', () => {
  it('acepta solo claves conocidas y valores en rango', () => {
    expect(cambiosP4({ historial: false })).toEqual({ historial: false });
    expect(cambiosP4({ remotos: { activo: false, minutos: 60 } })).toEqual({
      remotos: { activo: false, minutos: 60 },
    });
    expect(
      cambiosP4({ correo: { activo: true, proveedorId: 'mio', para: ' yo@example.com ' } }),
    ).toEqual({ correo: { activo: true, proveedorId: 'mio', para: 'yo@example.com' } });
    expect(cambiosP4({ correo: { proveedorId: null, para: '', repos: false } })).toEqual({
      correo: { proveedorId: null, para: '', repos: false },
    });
    for (const malo of [
      null,
      [],
      { otra: 1 },
      { historial: 'si' },
      { remotos: { minutos: 29 } },
      { remotos: { minutos: 30.5 } },
      { remotos: { minutos: 100_000 } },
      { remotos: { clave: 1 } },
      { correo: { para: 'no es un correo' } },
      { correo: { para: 'a@b.c, otro@b.c' } },
      { correo: { proveedorId: '../x' } },
      { correo: { clave: 'secreta' } },
      { correo: { alarmas: 1 } },
    ]) {
      expect(() => cambiosP4(malo)).toThrow('Argumento no válido');
    }
  });

  it('configurar comprueba que el proveedor existe y no acepta una contraseña', async () => {
    const { n, s, configurados } = montar();
    await ruta('p4.configurar')(n, s, { correo: { proveedorId: 'mio', activo: true } });
    expect(configurados).toEqual([{ correo: { proveedorId: 'mio', activo: true } }]);
    await expect(
      ruta('p4.configurar')(n, s, { correo: { proveedorId: 'otro' } }),
    ).rejects.toThrow();
    await expect(ruta('p4.configurar')(n, s, { correo: { contrasena: 'x' } })).rejects.toThrow(
      'Argumento no válido',
    );
    expect(configurados).toHaveLength(1);
  });

  it('«Enviar prueba» exige la confirmación y no devuelve ni la clave ni el texto', async () => {
    const { n, s, enviados } = montar();
    for (const malo of [undefined, false, 'true']) {
      await expect(ruta('avisosCorreo.probar')(n, s, malo)).rejects.toMatchObject({
        codigo: 'chat.sin_confirmar',
      });
    }
    expect(enviados).toEqual([]);
    const r = await ruta('avisosCorreo.probar')(n, s, true);
    expect(r).toEqual({ ok: true, idMensaje: '<1@x>' });
    expect(enviados).toHaveLength(1);
    expect(enviados[0]!.para).toBe('destino@example.com');
    expect(enviados[0]!.mensaje.asunto).toBe('Prueba de avisos de WolfCore Dev');
    expect(JSON.stringify(r)).not.toContain('clave-secreta');
    expect(await ruta('avisosCorreo.estado')(n, s)).toEqual({
      enviadosHoy: 1,
      pausado: false,
      pausadoHasta: null,
    });
  });

  it('la dirección se valida igual en la ventana', () => {
    expect(correoValido(' yo@example.com ')).toBe(true);
    for (const malo of ['', 'yo', 'yo@', 'a b@c.d', 'a@b.c,d@e.f', `${'a'.repeat(70)}@b.c`]) {
      expect(correoValido(malo)).toBe(false);
    }
  });
});

describe('qué sale por correo y con qué texto (P4b)', () => {
  const t = textosP4Main('es');

  it('solo los avisos de cambios remotos y de versión nueva de la app', () => {
    const texto = {
      titulo: 'Commits nuevos en Tienda',
      cuerpo: '3 commits nuevos en origin/main.',
    };
    expect(mensajeCorreoAviso({ codigo: 'git.cambios_remotos' }, texto, t)).toEqual({
      categoria: 'repos',
      mensaje: {
        asunto: 'Commits nuevos en Tienda',
        texto: '3 commits nuevos en origin/main.\n\nEnviado por WolfCore Dev desde su equipo.',
      },
    });
    expect(mensajeCorreoAviso({ codigo: 'app.version_nueva' }, texto, t)?.categoria).toBe(
      'version',
    );
    expect(mensajeCorreoAviso({ codigo: 'avisos.servicio_caido' }, texto, t)).toBeNull();
  });

  it('una alarma lleva el nombre, la fecha y el motivo; lo perdido no se envía', () => {
    const base = {
      id: 'a'.repeat(16),
      recordatorioId: 'b'.repeat(16),
      titulo: 'Llamar\n al cliente',
      motivo: 'Revisar el presupuesto',
      programado: new Date(2027, 0, 15, 9, 30).getTime(),
      disparado: 0,
      perdido: false,
      sonido: 'suave' as const,
    };
    const m = mensajeCorreoAlarma(base, t, 'es')!;
    expect(m.asunto).toBe('Recordatorio: Llamar al cliente');
    expect(m.texto).toContain('2027');
    expect(m.texto).toContain('Revisar el presupuesto');
    expect(m.texto.endsWith('Enviado por WolfCore Dev desde su equipo.')).toBe(true);
    expect(mensajeCorreoAlarma({ ...base, previoMin: 60 }, t, 'es')!.texto).toMatch(
      /^Falta 1 hora\n/,
    );
    expect(mensajeCorreoAlarma({ ...base, perdido: true }, t, 'es')).toBeNull();
  });
});

describe('textos de P4 del proceso principal y de los avisos', () => {
  it('los 16 idiomas completos tienen los suyos, con las mismas marcas', () => {
    expect([...IDIOMAS_TEXTOS_P4].sort()).toEqual([...COMPLETOS].sort());
    const marcas = (x: string): string[] => (x.match(/\{[a-z]+\}/g) ?? []).sort();
    const es = textosP4Main('es');
    for (const i of IDIOMAS_TEXTOS_P4) {
      const ti = textosP4Main(i);
      for (const k of Object.keys(es.agenda) as (keyof typeof es.agenda)[]) {
        expect(ti.agenda[k].trim(), `${i}.agenda.${k}`).not.toBe('');
        expect(marcas(ti.agenda[k]), `${i}.agenda.${k}`).toEqual(marcas(es.agenda[k]));
      }
      for (const orden of [
        '/agenda',
        '/recordar',
        '/editar_recordatorio',
        '/borrar_recordatorio',
      ]) {
        expect(ti.agenda.ayuda, `${i}: ${orden}`).toContain(orden);
      }
      expect(marcas(ti.correoAlarmaAsunto)).toEqual(['{titulo}']);
      if (i !== 'es') expect(ti.agenda.creado, i).not.toBe(es.agenda.creado);
    }
    expect(textosP4Main('vi')).toBe(textosP4Main('en'));
  });

  it('los avisos nuevos tienen texto en los 16 idiomas y limpian sus datos', () => {
    expect(CODIGOS_AVISO).toEqual(
      expect.arrayContaining(['git.cambios_remotos', 'app.version_nueva']),
    );
    const remoto = {
      tipo: 'github' as const,
      codigo: 'git.cambios_remotos',
      datos: { nombre: 'Tienda', n: 3, rama: 'origin/main' },
    };
    expect(textoAviso('es', remoto)).toMatchObject({
      titulo: 'Commits nuevos en Tienda',
      cuerpo: '3 commits nuevos en origin/main.',
    });
    expect(textoAviso('es', { ...remoto, datos: { ...remoto.datos, n: 1 } }).cuerpo).toBe(
      '1 commit nuevo en origin/main.',
    );
    const version = {
      tipo: 'version-nueva' as const,
      codigo: 'app.version_nueva',
      datos: { version: '1.4.0' },
    };
    expect(textoAviso('es', version).titulo).toBe('WolfCore Dev 1.4.0 disponible');
    const titulos = new Set<string>();
    for (const i of COMPLETOS) {
      const tr = textoAviso(i as never, remoto);
      expect(tr.titulo, i).toContain('Tienda');
      expect(tr.cuerpo, i).toContain('origin/main');
      expect(textoAviso(i as never, version).titulo, i).toContain('1.4.0');
      titulos.add(tr.titulo);
    }
    expect(titulos.size).toBe(COMPLETOS.length);
    // Datos raros no llegan al texto.
    const raro = textoAviso('es', {
      ...remoto,
      datos: { nombre: 'C:\\secreto\\ruta', n: 'muchos', rama: 'x y; rm -rf' },
    });
    expect(`${raro.titulo} ${raro.cuerpo}`).not.toMatch(/secreto|rm -rf|muchos/);
  });
});

describe('aviso de versión nueva de la app: una vez por versión (P4b)', () => {
  function armar(publicada: { version: string }) {
    const avisadas: string[] = [];
    let guardado: ConfigActualizaciones = {
      buscarAlAbrir: true,
      omitida: null,
      ultimaComprobacion: null,
      avisada: null,
    };
    const crear = (): ServicioActualizador =>
      new ServicioActualizador({
        motor: {
          comprobar: () => Promise.resolve({ version: publicada.version, notas: null }),
          descargar: () => Promise.resolve(),
          instalar: () => undefined,
        },
        versionActual: () => '1.0.0',
        empaquetada: true,
        claveConfigurada: true,
        confirmarInstalacion: () => Promise.resolve(false),
        leer: () => Promise.resolve({ ...guardado }),
        guardar: (c) => {
          guardado = { ...guardado, ...c };
          return Promise.resolve();
        },
        respaldoPrevio: () => Promise.resolve('x'),
        emitir: () => undefined,
        avisarVersion: (v) => void avisadas.push(v),
      });
    return { avisadas, crear, guardado: () => guardado };
  }

  it('avisa la primera vez y no en cada arranque ni en cada «Buscar ahora»', async () => {
    const publicada = { version: '1.1.0' };
    const m = armar(publicada);
    const s = m.crear();
    await s.iniciar();
    await s.comprobar();
    await s.comprobar({ manual: true });
    // Otro arranque de la app: lo ya avisado está guardado.
    const otro = m.crear();
    await otro.iniciar();
    await otro.comprobar();
    expect(m.avisadas).toEqual(['1.1.0']);
    expect(m.guardado().avisada).toBe('1.1.0');
    // Una versión posterior sí vuelve a avisar.
    publicada.version = '1.2.0';
    await otro.comprobar();
    expect(m.avisadas).toEqual(['1.1.0', '1.2.0']);
  });

  it('sin versión nueva no avisa', async () => {
    const m = armar({ version: '1.0.0' });
    const s = m.crear();
    await s.iniciar();
    await s.comprobar();
    expect(m.avisadas).toEqual([]);
  });
});

describe('IPC de las novedades del remoto (P11)', () => {
  it('lee, actualiza y marca como leídas con argumentos validados', async () => {
    const { n, s, novedades } = montar();
    await ruta('remotos.novedades')(n, s, 'tienda');
    await ruta('remotos.novedades')(n, s, 'tienda', true);
    await ruta('remotos.marcarLeidas')(n, s, 'tienda', ['issue:3', 'coment:99']);
    await ruta('remotos.marcarLeidas')(n, s, 'tienda', null);
    expect(novedades).toEqual([
      ['leer', 'tienda', false],
      ['leer', 'tienda', true],
      ['leidas', 'tienda', ['issue:3', 'coment:99']],
      ['leidas', 'tienda', null],
    ]);
    for (const malo of [['../x'], ['issue:abc'], [], 'issue:1', [7], undefined]) {
      expect(() => ruta('remotos.marcarLeidas')(n, s, 'tienda', malo)).toThrow(/no válido/);
    }
    expect(() => ruta('remotos.novedades')(n, s, '', false)).toThrow(/no válido/);
    expect(() => ruta('remotos.novedades')(n, s, 'tienda', 'sí')).toThrow(/no válido/);
  });

  it('«Abrir» solo abre la dirección que da el núcleo y marca la novedad como leída', async () => {
    const { n, s, novedades, abiertas } = montar();
    await ruta('remotos.abrirNovedad')(n, s, 'tienda', 'issue:3');
    expect(abiertas).toEqual(['https://github.com/acme/tienda/issues/3']);
    expect(novedades).toEqual([['leidas', 'tienda', ['issue:3']]]);
    await expect(
      ruta('remotos.abrirNovedad')(n, s, 'tienda', 'https://malo.example') as Promise<unknown>,
    ).rejects.toThrow(/no válido/);
    expect(abiertas).toHaveLength(1);
  });

  it('el aviso de novedades de GitHub tiene texto en los 16 idiomas, sin rutas', () => {
    expect(CODIGOS_AVISO).toContain('git.novedades_github');
    for (const idioma of COMPLETOS) {
      const t = textoAviso(
        idioma as never,
        {
          tipo: 'github',
          codigo: 'git.novedades_github',
          datos: { nombre: 'Tienda', n: 3, repo: 'acme/tienda' },
        } as never,
      );
      expect(t.titulo, idioma).toContain('Tienda');
      expect(t.cuerpo, idioma).toContain('acme/tienda');
      expect(t.cuerpo, idioma).toContain('3');
      expect(`${t.titulo}${t.cuerpo}`, idioma).not.toMatch(/[{}]/);
    }
  });
});

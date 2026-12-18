import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { utils as utilidadesSsh } from 'ssh2';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ClavesSsh,
  comentarioDeClaveValido,
  fraseDeClaveValida,
  generarParQueAbre,
  interpretarPublica,
  nombreDeClaveValido,
  type EjecutarGenerador,
} from '../src/clavesSsh/clavesSsh';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import type { Ejecutor } from '../src/plataforma/tipos';
import { PlataformaWindows } from '../src/plataforma/win';

/**
 * Claves SSH (P8). TODO ocurre en una carpeta personal inventada dentro de la carpeta temporal del
 * sistema: estas pruebas no leen ni escriben jamás la carpeta `.ssh` real de quien las ejecuta.
 */
const temporales: string[] = [];
afterEach(async () => {
  for (const t of temporales.splice(0)) await fs.rm(t, { recursive: true, force: true });
});

/** Frase inventada para las pruebas; no protege nada real. */
const FRASE = 'frase inventada de prueba';
const GENERADOR_FALSO = path.resolve('generador-falso-de-claves');

async function preparar(o: { generador?: string | null; falla?: boolean } = {}) {
  const inicio = await fs.mkdtemp(path.join(os.tmpdir(), 'wolfcore-ssh-prueba-'));
  temporales.push(inicio);
  const llamadas: { ejecutable: string; argumentos: string[] }[] = [];
  /** Hace lo que haría el generador del sistema: deja la clave y su `.pub` donde dice `-f`. */
  const ejecutar: EjecutarGenerador = async (ejecutable, argumentos) => {
    llamadas.push({ ejecutable, argumentos });
    if (o.falla) throw new Error('generador');
    const destino = argumentos[argumentos.indexOf('-f') + 1]!;
    const comentario = argumentos[argumentos.indexOf('-C') + 1]!;
    const par = utilidadesSsh.generateKeyPairSync('ed25519', { comment: comentario });
    await fs.writeFile(destino, par.private);
    await fs.writeFile(`${destino}.pub`, `${par.public}\n`);
  };
  const servicio = new ClavesSsh({
    carpetaInicio: () => inicio,
    generador: () => (o.generador === undefined ? GENERADOR_FALSO : o.generador),
    ejecutar,
  });
  const ssh = path.join(inicio, '.ssh');
  return { servicio, inicio, ssh, llamadas };
}

const publicaDePrueba = (comentario = 'prueba'): string =>
  utilidadesSsh.generateKeyPairSync('ed25519', { comment: comentario }).public;

describe('Claves SSH: validaciones', () => {
  it('el nombre es un archivo simple, nunca una ruta ni un nombre reservado', () => {
    for (const bueno of ['id_ed25519', 'github', 'id_ed25519_trabajo', 'clave-2.personal']) {
      expect(nombreDeClaveValido(bueno), bueno).toBe(true);
    }
    for (const malo of [
      '',
      '.oculta',
      '../id_ed25519',
      '..\\id_ed25519',
      'carpeta/clave',
      'C:clave',
      'clave nueva',
      'clave.pub',
      'clave.',
      'config',
      'known_hosts',
      'authorized_keys',
      'CON',
      'nul.txt',
      'com1',
      '-f',
      'clave;calc',
      'a'.repeat(65),
      7,
      null,
    ]) {
      expect(nombreDeClaveValido(malo), String(malo)).toBe(false);
    }
  });

  it('la etiqueta es corta, de una línea y no empieza por guion', () => {
    for (const bueno of ['', 'ana@example.com', 'Portátil de Ana', 'trabajo_2026+github']) {
      expect(comentarioDeClaveValido(bueno), bueno).toBe(true);
    }
    for (const malo of ['-N', 'a\nb', 'a"b', 'a;b', '$(id)', 'x'.repeat(101), 7, null]) {
      expect(comentarioDeClaveValido(malo), String(malo)).toBe(false);
    }
  });

  it('la frase va vacía o con 8 caracteres o más, sin caracteres de control', () => {
    expect(fraseDeClaveValida('')).toBe(true);
    expect(fraseDeClaveValida(FRASE)).toBe(true);
    expect(fraseDeClaveValida('12345678')).toBe(true);
    for (const mala of ['1234567', 'con\nsalto de línea', 'x'.repeat(257), 7, null, undefined]) {
      expect(fraseDeClaveValida(mala), String(mala)).toBe(false);
    }
  });
});

describe('Claves SSH: leer una clave pública', () => {
  it('saca tipo, etiqueta y huella de una clave bien formada', () => {
    const linea = publicaDePrueba('ana@example.com');
    const r = interpretarPublica(`# una nota\n${linea}\n`)!;
    expect(r.tipo).toBe('ssh-ed25519');
    expect(r.comentario).toBe('ana@example.com');
    expect(r.publica).toBe(linea);
    expect(r.huella).toMatch(/^SHA256:[A-Za-z0-9+/]{43}$/);
  });

  it('no entrega nada que no sea una clave pública (por ejemplo, una privada mal nombrada)', () => {
    const par = utilidadesSsh.generateKeyPairSync('ed25519', {});
    expect(interpretarPublica(par.private)).toBeNull();
    expect(interpretarPublica('')).toBeNull();
    expect(interpretarPublica('ssh-ed25519 AAAA')).toBeNull();
    // El cuerpo dice otro algoritmo que el del principio de la línea.
    expect(interpretarPublica(publicaDePrueba().replace('ssh-ed25519', 'ssh-rsa'))).toBeNull();
    expect(interpretarPublica('texto cualquiera con espacios')).toBeNull();
  });
});

describe('Claves SSH: ver las públicas', () => {
  it('sin carpeta .ssh: lista vacía y no crea nada', async () => {
    const t = await preparar();
    const e = await t.servicio.estado();
    expect(e).toEqual({ carpeta: t.ssh, existe: false, claves: [], generadorDelSistema: true });
    expect(existsSync(t.ssh)).toBe(false);
  });

  it('lista solo archivos .pub válidos y nunca devuelve el contenido de una privada', async () => {
    const t = await preparar({ generador: null });
    await fs.mkdir(t.ssh);
    const par = utilidadesSsh.generateKeyPairSync('ed25519', { comment: 'ana@example.com' });
    await fs.writeFile(path.join(t.ssh, 'id_ed25519'), par.private);
    await fs.writeFile(path.join(t.ssh, 'id_ed25519.pub'), `${par.public}\n`);
    await fs.writeFile(path.join(t.ssh, 'suelta.pub'), `${publicaDePrueba('sin pareja')}\n`);
    // Trampas: una privada con nombre de pública, un archivo enorme, otros archivos y una carpeta.
    await fs.writeFile(path.join(t.ssh, 'trampa.pub'), par.private);
    await fs.writeFile(path.join(t.ssh, 'enorme.pub'), 'x'.repeat(20_000));
    await fs.writeFile(path.join(t.ssh, 'known_hosts'), 'example.com ssh-ed25519 AAAA');
    await fs.writeFile(path.join(t.ssh, 'config'), 'Host *');
    await fs.mkdir(path.join(t.ssh, 'carpeta.pub'));

    const e = await t.servicio.estado();
    expect(e.existe).toBe(true);
    expect(e.generadorDelSistema).toBe(false);
    expect(e.claves.map((c) => `${c.archivo}:${c.tienePrivada}`)).toEqual([
      'id_ed25519.pub:true',
      'suelta.pub:false',
    ]);
    expect(e.claves[0]).toMatchObject({
      tipo: 'ssh-ed25519',
      comentario: 'ana@example.com',
      publica: par.public,
    });
    // Nada de lo devuelto contiene la privada.
    expect(JSON.stringify(e)).not.toContain('PRIVATE KEY');
    expect(JSON.stringify(e)).not.toContain(par.private.split('\n')[1]);
  });
});

describe('Claves SSH: crear una ed25519', () => {
  it('sin frase usa el generador del sistema por ruta absoluta, con argumentos fijos', async () => {
    const t = await preparar();
    const r = await t.servicio.crear({ comentario: 'ana@example.com' });
    expect(r).toMatchObject({ ok: true, metodo: 'sistema', conFrase: false });
    if (!r.ok) return;
    expect(r.clave).toMatchObject({
      archivo: 'id_ed25519.pub',
      tipo: 'ssh-ed25519',
      comentario: 'ana@example.com',
      tienePrivada: true,
    });
    expect(t.llamadas).toHaveLength(1);
    const { ejecutable, argumentos } = t.llamadas[0]!;
    expect(ejecutable).toBe(GENERADOR_FALSO);
    expect(path.isAbsolute(ejecutable)).toBe(true);
    expect(argumentos.slice(0, 7)).toEqual([
      '-q',
      '-t',
      'ed25519',
      '-N',
      '',
      '-C',
      'ana@example.com',
    ]);
    // La clave se genera en una carpeta temporal propia dentro de .ssh, no en su sitio final.
    const destino = argumentos[8]!;
    expect(argumentos[7]).toBe('-f');
    expect(path.dirname(path.dirname(destino))).toBe(t.ssh);
    expect(path.basename(path.dirname(destino))).toMatch(/^\.wolfcore-nueva-/);
    // Quedan la privada y la pública, y nada más (la carpeta temporal se retira).
    expect((await fs.readdir(t.ssh)).sort()).toEqual(['id_ed25519', 'id_ed25519.pub']);
    expect((await fs.readFile(path.join(t.ssh, 'id_ed25519.pub'), 'utf8')).trim()).toBe(
      r.clave.publica,
    );
    // El resultado no lleva la privada.
    expect(JSON.stringify(r)).not.toContain('PRIVATE KEY');
  });

  it('con frase NO llama al generador: la frase nunca llega a una línea de órdenes', async () => {
    const t = await preparar();
    const r = await t.servicio.crear({ nombre: 'github', comentario: 'ana', frase: FRASE });
    expect(r).toMatchObject({ ok: true, metodo: 'interna', conFrase: true });
    expect(t.llamadas).toEqual([]);
    const privada = await fs.readFile(path.join(t.ssh, 'github'), 'utf8');
    expect(privada.startsWith('-----BEGIN OPENSSH PRIVATE KEY-----')).toBe(true);
    // La privada quedó cifrada: no se abre sin la frase ni con otra, y sí con la suya.
    expect(utilidadesSsh.parseKey(privada)).toBeInstanceOf(Error);
    expect(utilidadesSsh.parseKey(privada, 'otra frase distinta')).toBeInstanceOf(Error);
    const abierta = utilidadesSsh.parseKey(privada, FRASE);
    expect(abierta).not.toBeInstanceOf(Error);
    // La frase no queda escrita en ningún archivo ni en el resultado.
    for (const archivo of await fs.readdir(t.ssh)) {
      expect(await fs.readFile(path.join(t.ssh, archivo), 'utf8')).not.toContain(FRASE);
    }
    expect(JSON.stringify(r)).not.toContain(FRASE);
    if (r.ok) expect(r.clave.publica).toMatch(/^ssh-ed25519 \S+ ana$/);
  });

  it('si la biblioteca da una clave que no se abre, genera otra (pasa 1 de cada 256 veces)', () => {
    let veces = 0;
    const par = generarParQueAbre('ana', '', ((tipo: 'ed25519', o: object) => {
      const bueno = utilidadesSsh.generateKeyPairSync(tipo, o);
      return ++veces === 1 ? { ...bueno, private: bueno.private.slice(0, 120) } : bueno;
    }) as never);
    expect(veces).toBeGreaterThanOrEqual(2);
    expect(utilidadesSsh.parseKey(par.private)).not.toBeInstanceOf(Error);
    for (let i = 0; i < 1500; i++) {
      const p = generarParQueAbre('', '');
      const abierta = utilidadesSsh.parseKey(p.private);
      if (abierta instanceof Error) expect.fail(`clave ${i}: ${abierta.message}`);
    }
  });

  it('sin generador del sistema la crea la biblioteca, también sin frase', async () => {
    const t = await preparar({ generador: null });
    const r = await t.servicio.crear({});
    expect(r).toMatchObject({ ok: true, metodo: 'interna', conFrase: false });
    const privada = await fs.readFile(path.join(t.ssh, 'id_ed25519'), 'utf8');
    expect(utilidadesSsh.parseKey(privada)).not.toBeInstanceOf(Error);
    expect(t.llamadas).toEqual([]);
  });

  it('JAMÁS sobrescribe: si existe la privada o su .pub, no toca nada', async () => {
    const t = await preparar();
    await fs.mkdir(t.ssh);
    await fs.writeFile(path.join(t.ssh, 'id_ed25519'), 'PRIVADA ORIGINAL');
    await fs.writeFile(path.join(t.ssh, 'id_ed25519.pub'), 'PUBLICA ORIGINAL');
    await fs.writeFile(path.join(t.ssh, 'solo-publica.pub'), 'OTRA PUBLICA');
    await fs.writeFile(path.join(t.ssh, 'solo-privada'), 'OTRA PRIVADA');
    for (const nombre of ['id_ed25519', 'solo-publica', 'solo-privada']) {
      for (const frase of ['', FRASE]) {
        expect(await t.servicio.crear({ nombre, frase }), `${nombre}/${frase}`).toEqual({
          ok: false,
          motivo: 'existe',
        });
      }
    }
    expect(t.llamadas).toEqual([]);
    expect(await fs.readFile(path.join(t.ssh, 'id_ed25519'), 'utf8')).toBe('PRIVADA ORIGINAL');
    expect(await fs.readFile(path.join(t.ssh, 'id_ed25519.pub'), 'utf8')).toBe('PUBLICA ORIGINAL');
    expect(await fs.readFile(path.join(t.ssh, 'solo-publica.pub'), 'utf8')).toBe('OTRA PUBLICA');
    expect(await fs.readFile(path.join(t.ssh, 'solo-privada'), 'utf8')).toBe('OTRA PRIVADA');
    expect((await fs.readdir(t.ssh)).sort()).toEqual([
      'id_ed25519',
      'id_ed25519.pub',
      'solo-privada',
      'solo-publica.pub',
    ]);
  });

  it('tampoco sobrescribe si el archivo aparece mientras se genera la clave', async () => {
    const inicio = await fs.mkdtemp(path.join(os.tmpdir(), 'wolfcore-ssh-prueba-'));
    temporales.push(inicio);
    const ssh = path.join(inicio, '.ssh');
    for (const aparece of ['id_ed25519', 'id_ed25519.pub']) {
      await fs.rm(ssh, { recursive: true, force: true });
      const servicio = new ClavesSsh({
        carpetaInicio: () => inicio,
        generador: () => GENERADOR_FALSO,
        ejecutar: async (_e, argumentos) => {
          const destino = argumentos[argumentos.indexOf('-f') + 1]!;
          const par = utilidadesSsh.generateKeyPairSync('ed25519', {});
          await fs.writeFile(destino, par.private);
          await fs.writeFile(`${destino}.pub`, `${par.public}\n`);
          // Otro programa deja un archivo con ese nombre justo ahora.
          await fs.writeFile(path.join(ssh, aparece), 'DE OTRO PROGRAMA');
        },
      });
      expect(await servicio.crear({}), aparece).toEqual({ ok: false, motivo: 'existe' });
      // Solo queda lo del otro programa, intacto: ni media clave nuestra ni la carpeta temporal.
      expect(await fs.readdir(ssh), aparece).toEqual([aparece]);
      expect(await fs.readFile(path.join(ssh, aparece), 'utf8')).toBe('DE OTRO PROGRAMA');
    }
  });

  it('datos no válidos: no crea nada ni llama al generador', async () => {
    const t = await preparar();
    expect(await t.servicio.crear({ nombre: '../fuera' })).toEqual({ ok: false, motivo: 'nombre' });
    expect(await t.servicio.crear({ nombre: 'config' })).toEqual({ ok: false, motivo: 'nombre' });
    expect(await t.servicio.crear({ comentario: 'a\nb' })).toEqual({
      ok: false,
      motivo: 'comentario',
    });
    expect(await t.servicio.crear({ frase: 'corta' })).toEqual({ ok: false, motivo: 'frase' });
    expect(await t.servicio.crear({ frase: 7 })).toEqual({ ok: false, motivo: 'frase' });
    expect(t.llamadas).toEqual([]);
    expect(existsSync(t.ssh)).toBe(false);
    expect(existsSync(path.join(t.inicio, 'fuera'))).toBe(false);
  });

  it('si el generador falla o no deja una clave válida, no queda nada a medias', async () => {
    const t = await preparar({ falla: true });
    expect(await t.servicio.crear({})).toEqual({ ok: false, motivo: 'fallo' });
    expect(await fs.readdir(t.ssh)).toEqual([]);

    const inicio = await fs.mkdtemp(path.join(os.tmpdir(), 'wolfcore-ssh-prueba-'));
    temporales.push(inicio);
    const raro = new ClavesSsh({
      carpetaInicio: () => inicio,
      generador: () => GENERADOR_FALSO,
      ejecutar: async (_e, argumentos) => {
        const destino = argumentos[argumentos.indexOf('-f') + 1]!;
        await fs.writeFile(destino, 'basura');
        await fs.writeFile(`${destino}.pub`, 'esto no es una clave');
      },
    });
    expect(await raro.crear({})).toEqual({ ok: false, motivo: 'fallo' });
    expect(await fs.readdir(path.join(inicio, '.ssh'))).toEqual([]);
  });

  it('una ruta de generador que no es absoluta no se ejecuta', async () => {
    const t = await preparar({ generador: 'ssh-keygen' });
    const r = await t.servicio.crear({});
    expect(r).toMatchObject({ ok: true, metodo: 'interna' });
    expect(t.llamadas).toEqual([]);
  });
});

describe('Claves SSH: con el generador real del sistema, si lo hay', () => {
  const candidatos = [
    path.join(process.env['SystemRoot'] ?? 'C:\\Windows', 'System32', 'OpenSSH', 'ssh-keygen.exe'),
    '/usr/bin/ssh-keygen',
  ];
  const real = candidatos.find((c) => existsSync(c));

  it.skipIf(!real)('crea una clave que el propio OpenSSH da por buena', async () => {
    const inicio = await fs.mkdtemp(path.join(os.tmpdir(), 'wolfcore-ssh-prueba-'));
    temporales.push(inicio);
    const servicio = new ClavesSsh({ carpetaInicio: () => inicio, generador: () => real! });
    const r = await servicio.crear({ nombre: 'real', comentario: 'prueba@example.com' });
    expect(r).toMatchObject({ ok: true, metodo: 'sistema' });
    const ssh = path.join(inicio, '.ssh');
    expect((await fs.readdir(ssh)).sort()).toEqual(['real', 'real.pub']);
    const privada = await fs.readFile(path.join(ssh, 'real'), 'utf8');
    const abierta = utilidadesSsh.parseKey(privada);
    expect(abierta).not.toBeInstanceOf(Error);
    if (r.ok) {
      expect(r.clave.comentario).toBe('prueba@example.com');
      expect(r.clave.tipo).toBe('ssh-ed25519');
    }
    // Segunda vez con el mismo nombre: no se sobrescribe.
    expect(await servicio.crear({ nombre: 'real' })).toEqual({ ok: false, motivo: 'existe' });
    expect(await fs.readFile(path.join(ssh, 'real'), 'utf8')).toBe(privada);
  });
});

describe('Claves SSH: dónde está el generador del sistema', () => {
  const nunca: Ejecutor = async () => {
    throw new Error('no debe ejecutarse nada para saber dónde está');
  };

  it('en Windows es siempre el de System32, por ruta absoluta; el PATH no decide', () => {
    const esperado = 'D:\\Windows\\System32\\OpenSSH\\ssh-keygen.exe';
    const vistas: string[] = [];
    const p = new PlataformaWindows(nunca, undefined, {
      entorno: { SystemRoot: 'D:\\Windows', PATH: 'C:\\plantado' },
      existeRuta: (r) => {
        vistas.push(r);
        return r === esperado || r === 'C:\\plantado\\ssh-keygen.exe';
      },
    });
    expect(p.generadorClavesSsh()).toBe(esperado);
    expect(vistas).toEqual([esperado]);
  });

  it('si Windows no lo trae, no hay generador (la clave la crea la biblioteca)', () => {
    const p = new PlataformaWindows(nunca, undefined, {
      entorno: { SystemRoot: 'D:\\Windows', PATH: 'C:\\plantado' },
      existeRuta: (r) => r === 'C:\\plantado\\ssh-keygen.exe',
    });
    expect(p.generadorClavesSsh()).toBeNull();
    expect(new PlataformaFalsa().generadorClavesSsh()).toBeNull();
  });
});

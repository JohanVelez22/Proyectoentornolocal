import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  FORMATOS_OCULTOS,
  ServicioPortapapeles,
  atajoVisible,
  idElemento,
  indiceElemento,
  opcionesVentanaPortapapeles,
  type DepsPortapapeles,
} from '../src/main/portapapeles';
import { MAX_PORTAPAPELES } from '../src/shared/portapapeles';

/**
 * Portapapeles de WolfCore Dev. Todo con un portapapeles falso en memoria: estas pruebas nunca
 * leen ni escriben el portapapeles real de la persona.
 */
function falso(o: { cifrado?: boolean; archivo?: Buffer | null } = {}) {
  const pp = {
    texto: '',
    png: null as Buffer | null,
    formatos: [] as string[],
    archivo: o.archivo ?? null,
    avisos: 0,
    reloj: 1_000,
  };
  const cifradoSi = o.cifrado ?? true;
  const deps: DepsPortapapeles = {
    formatos: async () => pp.formatos,
    tiene: async (f) => pp.formatos.includes(f),
    leerTexto: async () => pp.texto,
    leerImagen: async () =>
      pp.png
        ? { png: pp.png, ancho: 4, alto: 3, miniatura: () => 'data:image/png;base64,AA==' }
        : null,
    escribirTexto: async (t) => {
      pp.texto = t;
      pp.png = null;
    },
    escribirImagen: async (b) => {
      pp.png = b;
      pp.texto = '';
    },
    cargar: async () => pp.archivo,
    guardar: async (b) => {
      pp.archivo = b;
    },
    cifrado: {
      disponible: () => cifradoSi,
      // «Cifrado» de prueba reversible: basta para comprobar que se usa siempre.
      cifrar: (t) => Buffer.from(`X${Buffer.from(t).toString('base64')}`),
      descifrar: (b) => Buffer.from(b.toString().slice(1), 'base64').toString(),
    },
    ahora: () => pp.reloj++,
    alCambio: () => void pp.avisos++,
  };
  const copiar = (t: string): void => {
    pp.texto = t;
    pp.png = null;
    pp.formatos = ['text/plain'];
  };
  return { pp, deps, copiar };
}

const EXTRA = { atajo: 'Ctrl+Alt+V', atajoLibre: true };

describe('ServicioPortapapeles', () => {
  it('apagado no guarda nada; al activar, lo ya copiado no entra', async () => {
    const { deps, copiar } = falso();
    const s = new ServicioPortapapeles(deps);
    await s.iniciar();
    copiar('antes');
    expect(await s.revisar()).toBe(false);
    await s.activar(true);
    expect(await s.revisar()).toBe(false);
    copiar('después');
    expect(await s.revisar()).toBe(true);
    expect(s.estado(EXTRA).elementos.map((e) => e.texto)).toEqual(['después']);
  });

  it('no repite lo mismo y sube arriba lo que se vuelve a copiar', async () => {
    const { deps, copiar } = falso();
    const s = new ServicioPortapapeles(deps);
    await s.iniciar();
    await s.activar(true);
    copiar('a');
    await s.revisar();
    expect(await s.revisar()).toBe(false);
    copiar('b');
    await s.revisar();
    copiar('a');
    await s.revisar();
    expect(s.estado(EXTRA).elementos.map((e) => e.texto)).toEqual(['a', 'b']);
  });

  it(`guarda como mucho ${MAX_PORTAPAPELES}: el más viejo se sustituye`, async () => {
    const { deps, copiar } = falso();
    const s = new ServicioPortapapeles(deps);
    await s.iniciar();
    await s.activar(true);
    for (let i = 1; i <= MAX_PORTAPAPELES + 3; i++) {
      copiar(`t${i}`);
      await s.revisar();
    }
    const l = s.estado(EXTRA).elementos;
    expect(l).toHaveLength(MAX_PORTAPAPELES);
    expect(l[0]!.texto).toBe(`t${MAX_PORTAPAPELES + 3}`);
    expect(l.some((e) => e.texto === 't1' || e.texto === 't3')).toBe(false);
  });

  it.each(FORMATOS_OCULTOS)('no guarda lo que un gestor de contraseñas marca (%s)', async (f) => {
    const { pp, deps, copiar } = falso();
    const s = new ServicioPortapapeles(deps);
    await s.iniciar();
    await s.activar(true);
    copiar('secreto');
    pp.formatos.push(f);
    expect(await s.revisar()).toBe(false);
    expect(s.estado(EXTRA).elementos).toHaveLength(0);
  });

  it('guarda una imagen que Windows permite en el historial (CanIncludeInClipboardHistory = 1)', async () => {
    const { pp, deps } = falso();
    const valores: Record<string, Buffer> = {};
    const s = new ServicioPortapapeles({ ...deps, valor: async (f) => valores[f] ?? null });
    await s.iniciar();
    await s.activar(true);
    pp.png = Buffer.from([1, 2, 3]);
    pp.formatos = ['image/png', 'CanIncludeInClipboardHistory'];
    valores['CanIncludeInClipboardHistory'] = Buffer.from([1, 0, 0, 0]);
    expect(await s.revisar()).toBe(true);
    expect(s.estado(EXTRA).elementos[0]?.tipo).toBe('imagen');
    // Con 0 se respeta y no se guarda.
    pp.png = Buffer.from([4, 5, 6]);
    valores['CanIncludeInClipboardHistory'] = Buffer.from([0, 0, 0, 0]);
    expect(await s.revisar()).toBe(false);
    expect(s.estado(EXTRA).elementos).toHaveLength(1);
  });

  it('una captura (Recortes, Impr Pant) con la marca de Windows ilegible se guarda; un texto no', async () => {
    const { pp, deps } = falso();
    const s = new ServicioPortapapeles({ ...deps, valor: async () => null });
    await s.iniciar();
    await s.activar(true);
    pp.png = Buffer.from([7, 8, 9]);
    pp.formatos = ['image/png', 'CanIncludeInClipboardHistory'];
    expect(await s.revisar()).toBe(true);
    expect(s.estado(EXTRA).elementos[0]?.tipo).toBe('imagen');
    // Un texto con la marca ilegible puede venir de un gestor de contraseñas: no se apunta.
    pp.png = null;
    pp.texto = 'clave-secreta';
    pp.formatos = ['text/plain', 'CanIncludeInClipboardHistory'];
    expect(await s.revisar()).toBe(false);
    // Y si además lleva la marca de «no vigilar», tampoco la imagen.
    pp.texto = '';
    pp.png = Buffer.from([1, 1, 1]);
    pp.formatos = [
      'image/png',
      'CanIncludeInClipboardHistory',
      'ExcludeClipboardContentFromMonitorProcessing',
    ];
    expect(await s.revisar()).toBe(false);
    expect(s.estado(EXTRA).elementos).toHaveLength(1);
  });

  it('cambia el orden arrastrando: lleva un elemento a la posición pedida', async () => {
    const { deps, copiar } = falso();
    const s = new ServicioPortapapeles(deps);
    await s.iniciar();
    await s.activar(true);
    for (const t of ['a', 'b', 'c']) {
      copiar(t);
      await s.revisar();
    }
    const ids = (): string[] => s.estado(EXTRA).elementos.map((e) => e.texto);
    expect(ids()).toEqual(['c', 'b', 'a']);
    const a = s.estado(EXTRA).elementos[2]!.id;
    await s.mover(a, 0);
    expect(ids()).toEqual(['a', 'c', 'b']);
    await s.mover(a, 99);
    expect(ids()).toEqual(['c', 'b', 'a']);
    await expect(s.mover('0'.repeat(16), 0)).rejects.toThrow();
  });

  it('la posición pedida se valida: entero dentro del historial', () => {
    expect(indiceElemento(0)).toBe(0);
    for (const malo of [-1, 1.5, '2', null, MAX_PORTAPAPELES]) {
      expect(() => indiceElemento(malo)).toThrow(/indice/);
    }
  });

  it('ignora texto vacío o en blanco', async () => {
    const { deps, copiar } = falso();
    const s = new ServicioPortapapeles(deps);
    await s.iniciar();
    await s.activar(true);
    copiar('   \n');
    expect(await s.revisar()).toBe(false);
  });

  it('guarda imágenes con su tamaño y miniatura, sin devolver el PNG a la ventana', async () => {
    const { pp, deps } = falso();
    const s = new ServicioPortapapeles(deps);
    await s.iniciar();
    await s.activar(true);
    pp.png = Buffer.from([1, 2, 3, 4]);
    expect(await s.revisar()).toBe(true);
    const [e] = s.estado(EXTRA).elementos;
    expect(e).toMatchObject({ tipo: 'imagen', ancho: 4, alto: 3, tamano: 4 });
    expect(e!.vista).toMatch(/^data:image\/png/);
    expect(e).not.toHaveProperty('png');
    expect(e).not.toHaveProperty('firma');
  });

  it('usar vuelve a copiarlo, lo sube y no lo duplica en la siguiente vuelta', async () => {
    const { pp, deps, copiar } = falso();
    const s = new ServicioPortapapeles(deps);
    await s.iniciar();
    await s.activar(true);
    copiar('uno');
    await s.revisar();
    copiar('dos');
    await s.revisar();
    const uno = s.estado(EXTRA).elementos[1]!;
    await s.usar(uno.id);
    expect(pp.texto).toBe('uno');
    expect(await s.revisar()).toBe(false);
    expect(s.estado(EXTRA).elementos.map((e) => e.texto)).toEqual(['uno', 'dos']);
  });

  it('borrar y vaciar avisan del cambio', async () => {
    const { pp, deps, copiar } = falso();
    const s = new ServicioPortapapeles(deps);
    await s.iniciar();
    await s.activar(true);
    copiar('x');
    await s.revisar();
    copiar('y');
    await s.revisar();
    const antes = pp.avisos;
    await s.borrar(s.estado(EXTRA).elementos[0]!.id);
    expect(s.estado(EXTRA).elementos.map((e) => e.texto)).toEqual(['x']);
    await s.vaciar();
    expect(s.estado(EXTRA).elementos).toHaveLength(0);
    expect(pp.avisos).toBe(antes + 2);
    await expect(s.borrar('0123456789abcdef')).rejects.toThrow();
  });

  it('se guarda cifrado y se recupera al volver a abrir', async () => {
    const a = falso();
    const s = new ServicioPortapapeles(a.deps);
    await s.iniciar();
    await s.activar(true);
    a.copiar('recuérdame');
    await s.revisar();
    expect(a.pp.archivo!.toString()).not.toContain('recuérdame');
    const b = falso({ archivo: a.pp.archivo });
    const s2 = new ServicioPortapapeles(b.deps);
    await s2.iniciar();
    expect(s2.estaActivo()).toBe(true);
    expect(s2.estado(EXTRA).elementos.map((e) => e.texto)).toEqual(['recuérdame']);
  });

  it('sin cifrado del sistema no escribe nada en disco y lo dice', async () => {
    const { pp, deps, copiar } = falso({ cifrado: false });
    const s = new ServicioPortapapeles(deps);
    await s.iniciar();
    await s.activar(true);
    copiar('solo en memoria');
    await s.revisar();
    expect(pp.archivo).toBeNull();
    expect(s.estado(EXTRA).persistente).toBe(false);
  });

  it('un archivo dañado no rompe nada: empieza de cero', async () => {
    const { deps } = falso({ archivo: Buffer.from('basura') });
    const s = new ServicioPortapapeles(deps);
    await expect(s.iniciar()).resolves.toBeUndefined();
    expect(s.estado(EXTRA).elementos).toHaveLength(0);
  });
});

describe('ventanita del portapapeles', () => {
  it('ids: solo 16 hex', () => {
    expect(idElemento('0123456789abcdef')).toBe('0123456789abcdef');
    for (const v of ['', '../x', 123, null, '0123456789ABCDEF', '0123456789abcdef0'])
      expect(() => idElemento(v)).toThrow();
  });

  it('atajo según el sistema', () => {
    expect(atajoVisible('darwin')).toBe('⌘⌥V');
    expect(atajoVisible('win32')).toBe('Ctrl+Alt+V');
    expect(atajoVisible('linux')).toBe('Ctrl+Alt+V');
  });

  it.each(['win32', 'darwin', 'linux'] as const)('aislada y sin Node en %s', (plataforma) => {
    const o = opcionesVentanaPortapapeles({ preload: 'p.cjs', plataforma });
    expect(o.webPreferences).toMatchObject({
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
    });
    expect(o.webPreferences.partition).not.toMatch(/^persist:/);
    expect(o).toMatchObject({ frame: false, alwaysOnTop: true, skipTaskbar: true, show: false });
  });

  it('la página no tiene red ni orígenes remotos', () => {
    const html = readFileSync(join(__dirname, '../src/renderer/portapapeles/index.html'), 'utf8');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("default-src 'self'");
    expect(html).not.toMatch(/https?:\/\//);
  });
});

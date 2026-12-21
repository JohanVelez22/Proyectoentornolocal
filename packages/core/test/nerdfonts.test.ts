import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { claveValida } from '../src/catalogo/comun';
import {
  FUENTES_NERD,
  fuenteNerdFonts,
  claveNerd,
  huellaOficialNerd,
  RELEASE_NERDFONTS,
  VERSION_NERDFONTS,
} from '../src/catalogo/fuentes/nerdfonts';
import { huellaFuerte } from '../src/catalogo/huellas';
import { Instalador } from '../src/catalogo/instalador';
import { Eventos, type EventosNucleo } from '../src/eventos';
import {
  FuentesNerd,
  elegirEstilosNerd,
  esDeFuente,
  type DepsFuentesNerd,
} from '../src/herramientas/fuentesNerd';
import {
  carpetaFuentesUsuario,
  dentroDeCarpeta,
  scriptInstalarFuentes,
  scriptQuitarFuentes,
  valoresDeFuentes,
  type FuenteRegistrada,
} from '../src/plataforma/fuentesWin';
import { Rutas } from '../src/rutas';
import { fetchFalso, fixture } from './catalogo-falso';
import { carpetaTemporal } from './temporales';

const ctx = {
  f: (() => Promise.reject(new Error('sin red'))) as typeof fetch,
  idCatalogo: 'win-x64' as const,
};

describe('catálogo de Nerd Fonts (G1d): release oficial con huella fijada', () => {
  it('cada huella fijada es la del SHA-256.txt oficial del release', () => {
    const sumas = fixture('nerdfonts-SHA-256.txt');
    for (const f of FUENTES_NERD) {
      expect(huellaOficialNerd(sumas, `${f.id}.zip`), f.id).toBe(f.sha256);
      expect(f.sha256).toMatch(/^[0-9a-f]{64}$/);
    }
  });

  it('están TODAS las fuentes del release y cada huella es el digest de GitHub (fixture)', () => {
    const datos = JSON.parse(fixture('nerdfonts-digests-v3.5.1.json')) as {
      tag: string;
      assets: { name: string; size: number; digest: string }[];
    };
    expect(datos.tag).toBe(`v${VERSION_NERDFONTS}`);
    const zips = datos.assets.map((a) => a.name.replace(/\.zip$/, '')).sort();
    expect(FUENTES_NERD.map((f) => f.id).sort()).toEqual(zips);
    expect(FUENTES_NERD.length).toBeGreaterThanOrEqual(70);
    expect(new Set(FUENTES_NERD.map((f) => f.id)).size).toBe(FUENTES_NERD.length);
    expect(new Set(FUENTES_NERD.map((f) => f.familia)).size).toBe(FUENTES_NERD.length);
    for (const f of FUENTES_NERD) {
      const a = datos.assets.find((x) => x.name === `${f.id}.zip`)!;
      expect(a.digest, f.id).toBe(`sha256:${f.sha256}`);
      expect(f.bytes, f.id).toBe(a.size);
    }
  });

  it('elegirEstilosNerd: el prefijo propio (ttf u otf) o, si no está, el que traiga el paquete', () => {
    const hack = FUENTES_NERD.find((f) => f.id === 'Hack')!;
    expect(
      elegirEstilosNerd(hack, [
        'HackNerdFont-Regular.ttf',
        'HackNerdFont-Bold.ttf',
        'HackNerdFontMono-Regular.ttf',
        'README.md',
      ]),
    ).toEqual({
      prefijo: 'HackNerdFont',
      archivos: ['HackNerdFont-Regular.ttf', 'HackNerdFont-Bold.ttf'],
    });
    const fira = FUENTES_NERD.find((f) => f.id === 'FiraMono')!;
    expect(fira.extension).toBe('otf');
    expect(elegirEstilosNerd(fira, ['FiraMonoNerdFont-Regular.otf'])?.archivos).toEqual([
      'FiraMonoNerdFont-Regular.otf',
    ]);
    // Fuente sin nombres comprobados: se toma el prefijo que empiece por su raíz, nunca Mono/Propo.
    const monaspace = FUENTES_NERD.find((f) => f.id === 'Monaspace')!;
    expect(monaspace.verificada).toBe(false);
    expect(
      elegirEstilosNerd(monaspace, [
        'MonaspiceXeNerdFontMono-Regular.otf',
        'MonaspiceNeNerdFont-Regular.otf',
        'MonaspiceNeNerdFont-Bold.otf',
        'MonaspiceArNerdFont-Regular.otf',
      ]),
    ).toEqual({
      prefijo: 'MonaspiceArNerdFont',
      archivos: ['MonaspiceArNerdFont-Regular.otf'],
    });
    expect(elegirEstilosNerd(monaspace, ['README.md', 'LICENSE'])).toBeNull();
    // Su raíz reconoce lo que se registró con otro prefijo; las verificadas, solo el suyo.
    expect(esDeFuente(monaspace, 'C:\\F\\MonaspiceArNerdFont-Regular.otf')).toBe(true);
    const iosevka = FUENTES_NERD.find((f) => f.id === 'IosevkaTerm')!;
    expect(esDeFuente(iosevka, 'IosevkaTermSlabNerdFont-Regular.ttf')).toBe(false);
  });

  it('las no comprobadas confirman la extracción con README.md; las demás, con su Regular', async () => {
    const v = await fuenteNerdFonts.listar(ctx);
    for (const f of FUENTES_NERD) {
      const x = v.find((y) => y.version === claveNerd(f.id))!;
      expect(x.ejecutable, f.id).toBe(
        f.verificada === false ? 'README.md' : `${f.prefijo}-Regular.${f.extension ?? 'ttf'}`,
      );
    }
  });

  it('huellaOficialNerd: sin la línea, con otra forma o de otro archivo da null', () => {
    expect(huellaOficialNerd('', 'Hack.zip')).toBeNull();
    expect(huellaOficialNerd(`${'a'.repeat(63)}  Hack.zip`, 'Hack.zip')).toBeNull();
    expect(huellaOficialNerd(`${'a'.repeat(64)}  Otra.zip`, 'Hack.zip')).toBeNull();
    expect(huellaOficialNerd(`${'A'.repeat(64)}  Hack.zip\r\n`, 'Hack.zip')).toBe('a'.repeat(64));
  });

  it('una entrada por fuente: URL oficial, huella SHA-256 fuerte, clave válida y sin consultar la red', async () => {
    const v = await fuenteNerdFonts.listar(ctx);
    expect(v).toHaveLength(FUENTES_NERD.length);
    expect(FUENTES_NERD.map((f) => f.id)).toEqual(
      expect.arrayContaining(['FiraCode', 'JetBrainsMono', 'CascadiaCode', 'Hack', 'Meslo']),
    );
    for (const x of v) {
      const id = x.version.slice(VERSION_NERDFONTS.length + 1);
      expect(x.url).toBe(`${RELEASE_NERDFONTS}v${VERSION_NERDFONTS}/${id}.zip`);
      expect(x.url).toMatch(
        /^https:\/\/github\.com\/ryanoasis\/nerd-fonts\/releases\/download\/v[\d.]+\/[\w-]+\.zip$/,
      );
      expect(huellaFuerte(x.huella ?? null)).toBe(true);
      expect(claveValida(x.version), x.version).toBe(true);
    }
    // Son datos: las mismas en los tres sistemas.
    expect(await fuenteNerdFonts.listar({ ...ctx, idCatalogo: 'linux-x64' as never })).toEqual(v);
  });
});

describe('Instalador con una fuente Nerd Font', () => {
  let rutas: Rutas;
  beforeEach(async () => {
    rutas = new Rutas(await carpetaTemporal('pel-nf-'));
    await rutas.asegurar();
  });
  const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');

  it('sin huella: catalogo.sin_huella ANTES de pedir nada y sin confirmarSinHuella', async () => {
    const v = { ...(await fuenteNerdFonts.listar(ctx))[0]!, sha256: null, huella: null };
    const ff = fetchFalso({ [v.url]: Buffer.from('x') });
    const inst = new Instalador(rutas, new Eventos<EventosNucleo>(), ff.f, {
      esperasReintentoMs: [],
    });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
    expect(ff.pedidas).toEqual([]);
  });

  it('un paquete que no coincide con la huella fijada no se instala', async () => {
    const v = (await fuenteNerdFonts.listar(ctx))[0]!;
    const ff = fetchFalso({ [v.url]: Buffer.from('no soy el zip oficial') });
    const inst = new Instalador(rutas, new Eventos<EventosNucleo>(), ff.f, {
      esperasReintentoMs: [],
    });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
    expect(existsSync(rutas.bin('nerdfonts', v.version))).toBe(false);
  });

  it('la huella fijada se compara con lo descargado (zip falso con huella de prueba)', async () => {
    const v0 = (await fuenteNerdFonts.listar(ctx))[0]!;
    const zip = Buffer.from('PK-no-es-un-zip-de-verdad');
    const v = {
      ...v0,
      sha256: sha(zip),
      huella: { algoritmo: 'sha256' as const, valor: sha(zip) },
    };
    const ff = fetchFalso({ [v.url]: zip });
    const inst = new Instalador(rutas, new Eventos<EventosNucleo>(), ff.f, {
      esperasReintentoMs: [],
    });
    // La huella coincide pero el contenido no es un zip: falla al extraer, sin dejar nada.
    await expect(inst.instalar(v)).rejects.toBeDefined();
    expect(ff.pedidas).toEqual([v.url]);
    expect(existsSync(rutas.bin('nerdfonts', v.version))).toBe(false);
  });
});

describe('FuentesNerd: instalar y quitar solo lo del usuario', () => {
  const carpeta = 'C:\\Users\\yo\\AppData\\Local\\Microsoft\\Windows\\Fonts';
  const hack = FUENTES_NERD.find((f) => f.id === 'Hack')!;
  let usuario: FuenteRegistrada[];
  let todas: string[];
  let paquete: string;
  const llamadas = {
    copiar: vi.fn<DepsFuentesNerd['copiarYRegistrar']>(async () => undefined),
    quitar: vi.fn<DepsFuentesNerd['quitar']>(async () => undefined),
    borrar: vi.fn<DepsFuentesNerd['borrarPaquete']>(async () => undefined),
    instalarPaquete: vi.fn<DepsFuentesNerd['instalarPaquete']>(async () => paquete),
  };

  const armar = (): FuentesNerd =>
    new FuentesNerd({
      version: async (clave) =>
        (await fuenteNerdFonts.listar(ctx)).find((x) => x.version === clave) ?? null,
      instalarPaquete: llamadas.instalarPaquete,
      borrarPaquete: llamadas.borrar,
      carpetaUsuario: () => carpeta,
      delUsuario: async () => usuario,
      todas: async () => todas,
      copiarYRegistrar: llamadas.copiar,
      quitar: llamadas.quitar,
    } satisfies DepsFuentesNerd);

  beforeEach(async () => {
    vi.clearAllMocks();
    usuario = [];
    todas = [];
    paquete = await carpetaTemporal('pel-nf-paquete-');
    await mkdir(paquete, { recursive: true });
    for (const n of [
      'HackNerdFont-Regular.ttf',
      'HackNerdFont-Bold.ttf',
      'HackNerdFont-Italic.ttf',
      'HackNerdFont-BoldItalic.ttf',
      'HackNerdFontMono-Regular.ttf',
      'HackNerdFontPropo-Regular.ttf',
      'README.md',
    ]) {
      await writeFile(path.join(paquete, n), 'x');
    }
  });

  it('detecta qué hay: de usuario, del sistema o nada', async () => {
    usuario = [
      {
        nombre: 'HackNerdFont-Regular (TrueType)',
        archivo: `${carpeta}\\HackNerdFont-Regular.ttf`,
      },
      { nombre: 'HackNerdFont-Bold (TrueType)', archivo: `${carpeta}\\HackNerdFont-Bold.ttf` },
    ];
    todas = ['FiraCodeNerdFont-Regular (TrueType)', 'FiraCodeNerdFont-Regular.ttf'];
    const e = await armar().estado();
    const de = (id: string) => e.fuentes.find((f) => f.id === id)!;
    expect(de('Hack')).toMatchObject({ instalada: 'usuario', archivos: 2 });
    expect(de('FiraCode').instalada).toBe('sistema');
    expect(de('Meslo').instalada).toBe('no');
    expect(e.version).toBe(VERSION_NERDFONTS);
  });

  it('instala solo los 4 estilos principales (no Mono ni Propo) y borra el paquete descargado', async () => {
    await armar().instalar('Hack');
    expect(llamadas.instalarPaquete).toHaveBeenCalledTimes(1);
    const [dir, origenes] = llamadas.copiar.mock.calls[0]!;
    expect(dir).toBe(carpeta);
    expect(origenes.map((o) => path.basename(o)).sort()).toEqual([
      'HackNerdFont-Bold.ttf',
      'HackNerdFont-BoldItalic.ttf',
      'HackNerdFont-Italic.ttf',
      'HackNerdFont-Regular.ttf',
    ]);
    expect(llamadas.borrar).toHaveBeenCalledWith(claveNerd('Hack'));
  });

  it('un paquete sin el estilo Regular falla y aun así no deja el paquete', async () => {
    await mkdir(paquete, { recursive: true });
    const vacio = await carpetaTemporal('pel-nf-vacio-');
    llamadas.instalarPaquete.mockResolvedValueOnce(vacio);
    await expect(armar().instalar('Hack')).rejects.toMatchObject({
      codigo: 'herramientas.fuente_fallo',
    });
    expect(llamadas.copiar).not.toHaveBeenCalled();
    expect(llamadas.borrar).toHaveBeenCalled();
    expect(await readdir(vacio)).toEqual([]);
  });

  it('rechaza ids que no son del catálogo (nunca una ruta ni un nombre libre)', async () => {
    for (const malo of ['../Hack', 'C:\\x', '', 7, 'hack', 'Hack.zip']) {
      await expect(armar().instalar(malo)).rejects.toMatchObject({
        codigo: 'ia.argumento_invalido',
      });
      await expect(armar().quitar(malo, true)).rejects.toMatchObject({
        codigo: 'ia.argumento_invalido',
      });
    }
    expect(llamadas.instalarPaquete).not.toHaveBeenCalled();
  });

  it('quitar exige confirmación y solo toca las de usuario de esa fuente', async () => {
    usuario = [
      {
        nombre: 'HackNerdFont-Regular (TrueType)',
        archivo: `${carpeta}\\HackNerdFont-Regular.ttf`,
      },
      {
        nombre: 'FiraCodeNerdFont-Regular (TrueType)',
        archivo: `${carpeta}\\FiraCodeNerdFont-Regular.ttf`,
      },
    ];
    await expect(armar().quitar('Hack', false)).rejects.toMatchObject({
      codigo: 'ia.reglas_sin_confirmar',
    });
    expect(llamadas.quitar).not.toHaveBeenCalled();
    await armar().quitar('Hack', true);
    expect(llamadas.quitar).toHaveBeenCalledWith(carpeta, [usuario[0]]);
  });

  it('una fuente que solo está en el sistema no se puede quitar', async () => {
    todas = ['HackNerdFont-Regular (TrueType)'];
    await expect(armar().quitar('Hack', true)).rejects.toMatchObject({
      codigo: 'herramientas.fuente_no_es_tuya',
    });
    expect(llamadas.quitar).not.toHaveBeenCalled();
  });

  it('esDeFuente compara el nombre de archivo por prefijo y no confunde Mono ni Propo', () => {
    expect(esDeFuente(hack, `${carpeta}\\HackNerdFont-Bold.ttf`)).toBe(true);
    expect(esDeFuente(hack, `${carpeta}\\HackNerdFontMono-Bold.ttf`)).toBe(false);
    expect(esDeFuente(hack, `${carpeta}\\Otra-HackNerdFont-Bold.ttf`)).toBe(false);
  });
});

describe('Windows: fuentes por usuario (solo HKCU y su carpeta)', () => {
  const carpeta = 'C:\\Users\\yo\\AppData\\Local\\Microsoft\\Windows\\Fonts';

  it('la carpeta del usuario sale de LOCALAPPDATA y solo con unidad', () => {
    expect(carpetaFuentesUsuario({ LOCALAPPDATA: 'C:\\Users\\yo\\AppData\\Local' })).toBe(carpeta);
    expect(carpetaFuentesUsuario({ LOCALAPPDATA: 'AppData\\Local' })).toBeNull();
    expect(carpetaFuentesUsuario({})).toBeNull();
  });

  it('interpreta lo que imprime reg query y filtra lo que está dentro de la carpeta', () => {
    const salida = [
      '',
      'HKEY_CURRENT_USER\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Fonts',
      `    HackNerdFont-Regular (TrueType)    REG_SZ    ${carpeta}\\HackNerdFont-Regular.ttf`,
      '    Otra (TrueType)    REG_SZ    C:\\Windows\\Fonts\\otra.ttf',
      '',
    ].join('\r\n');
    const v = valoresDeFuentes(salida);
    expect(v).toHaveLength(2);
    expect(v.filter((f) => dentroDeCarpeta(carpeta, f.archivo)).map((f) => f.nombre)).toEqual([
      'HackNerdFont-Regular (TrueType)',
    ]);
    expect(dentroDeCarpeta(carpeta, `${carpeta}\\..\\..\\x.ttf`)).toBe(false);
    expect(dentroDeCarpeta(carpeta, carpeta)).toBe(false);
    expect(dentroDeCarpeta(carpeta, 'D:\\otra\\a.ttf')).toBe(false);
  });

  it('el script de instalar solo toca HKCU y la carpeta del usuario, con literales', () => {
    const s = scriptInstalarFuentes(carpeta, ['C:\\tmp\\HackNerdFont-Regular.ttf']);
    expect(s).toContain("HKCU:\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Fonts'");
    expect(s).toContain(`'${carpeta}'`);
    expect(s).toContain("'C:\\tmp\\HackNerdFont-Regular.ttf'");
    expect(s).not.toContain('HKLM');
    expect(s.includes(String.raw`C:\Windows\Fonts`)).toBe(false);
    expect(s).not.toContain('Start-Process');
    expect(s).not.toContain('RunAs');
  });

  it('rechaza orígenes que no son fuentes o no tienen unidad', () => {
    for (const malo of [
      'C:\\tmp\\a.exe',
      'tmp\\a.ttf',
      'C:\\tmp\\a b.ttf;calc.ttf',
      'C:\\tmp\\.ttf',
    ]) {
      expect(() => scriptInstalarFuentes(carpeta, [malo]), malo).toThrow();
    }
  });

  it('el script de quitar rechaza todo lo que no esté dentro de la carpeta del usuario', () => {
    const ok = {
      nombre: 'HackNerdFont-Regular (TrueType)',
      archivo: `${carpeta}\\HackNerdFont-Regular.ttf`,
    };
    const s = scriptQuitarFuentes(carpeta, [ok]);
    expect(s).toContain("'HackNerdFont-Regular (TrueType)'");
    expect(s).toContain('DeleteValue');
    expect(s).not.toContain('Remove-ItemProperty');
    expect(s).not.toContain('HKLM');
    // Nombres con comodines o corchetes: nunca llegan al script.
    for (const nombre of [
      '*',
      '[a]',
      'Hack* (TrueType)',
      'a?b (TrueType)',
      'sin sufijo',
      "x' (TrueType)",
    ]) {
      expect(
        () => scriptQuitarFuentes(carpeta, [{ nombre, archivo: ok.archivo }]),
        nombre,
      ).toThrow();
    }
    for (const archivo of [
      'C:\\Windows\\Fonts\\arial.ttf',
      `${carpeta}\\..\\..\\x.ttf`,
      'D:\\x\\a.ttf',
      `${carpeta}\\a.dll`,
    ]) {
      expect(() => scriptQuitarFuentes(carpeta, [{ nombre: 'n', archivo }]), archivo).toThrow();
    }
  });
});

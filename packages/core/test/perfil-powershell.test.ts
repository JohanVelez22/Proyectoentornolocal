import { mkdir, readdir, readFile, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  aplicarPerfil,
  bloquePerfil,
  calcularPerfil,
  huellaPerfil,
  MARCA_FIN_PERFIL,
  MARCA_INICIO_PERFIL,
  ponerBloquePerfil,
  quitarBloquePerfil,
  vistaPreviaPerfil,
} from '../src/herramientas/perfilPowerShell';
import { carpetaTemporal } from './temporales';

// F6 (idea 27): el `$PROFILE` solo se toca con vista previa, copia con fecha, escritura atómica y
// un bloque entre marcas. Todo sobre carpetas temporales: nunca el perfil real.
const EXE = 'C:\\Users\\Ana\\AppData\\Local\\WolfCoreDev\\bin\\ohmyposh\\33.4.1\\oh-my-posh.exe';
const bloque = bloquePerfil({ ejecutable: EXE });

describe('bloquePerfil', () => {
  it('va entre las marcas, con la ruta como literal de PowerShell y sin ejecutar nada al generarse', () => {
    expect(bloque.startsWith(`${MARCA_INICIO_PERFIL}\n`)).toBe(true);
    expect(bloque.trimEnd().endsWith(MARCA_FIN_PERFIL)).toBe(true);
    expect(bloque).toContain(`& '${EXE}' init pwsh | Invoke-Expression`);
    expect(bloque).toContain(`Test-Path -LiteralPath '${EXE}'`);
  });

  it('una ruta con comillas (también las tipográficas) las duplica y no abre un literal', () => {
    const b = bloquePerfil({
      ejecutable: "C:\\Users\\O'Brien\\oh-my-posh.exe",
      config: 'C:\\d’x\\t.json',
    });
    expect(b).toContain("'C:\\Users\\O''Brien\\oh-my-posh.exe'");
    expect(b).toContain("--config 'C:\\d’’x\\t.json'");
  });
});

describe('texto del perfil: poner y quitar', () => {
  const propio = 'Set-Alias ll Get-ChildItem\r\n# mi perfil\r\n';

  it('sin perfil: se crea solo con el bloque', () => {
    expect(ponerBloquePerfil(null, bloque)).toEqual({ texto: bloque, accion: 'crear' });
  });

  it('con contenido y CRLF: lo ajeno queda igual y el bloque va al final con CRLF', () => {
    const r = ponerBloquePerfil(propio, bloque);
    expect(r.accion).toBe('agregar');
    expect(r.texto.startsWith(propio)).toBe(true);
    expect(r.texto.slice(propio.length)).not.toMatch(/(?<!\r)\n/);
    expect(r.texto).toContain(MARCA_FIN_PERFIL);
  });

  it('con LF se queda en LF; con BOM lo conserva', () => {
    const lf = ponerBloquePerfil('a\nb\n', bloque).texto;
    expect(lf).not.toContain('\r');
    const bom = ponerBloquePerfil('\ufeffa\r\n', bloque).texto;
    expect(bom.startsWith('\ufeffa\r\n')).toBe(true);
  });

  it('ida y vuelta: poner y quitar deja el archivo como estaba (byte a byte)', () => {
    for (const original of [propio, 'a\nb\n', '', '\ufeffx\r\n']) {
      const puesto = ponerBloquePerfil(original, bloque).texto;
      expect(quitarBloquePerfil(puesto).texto, JSON.stringify(original)).toBe(original);
    }
  });

  it('reemplaza el bloque propio en su sitio y respeta lo de antes y lo de después', () => {
    const v1 = ponerBloquePerfil(`antes\r\n`, bloque).texto + 'despues\r\n';
    const nuevo = bloquePerfil({ ejecutable: 'C:\\otra\\oh-my-posh.exe' });
    const r = ponerBloquePerfil(v1, nuevo);
    expect(r.accion).toBe('reemplazar');
    expect(r.texto.startsWith('antes\r\n')).toBe(true);
    expect(r.texto.endsWith('despues\r\n')).toBe(true);
    expect(r.texto).toContain('C:\\otra\\oh-my-posh.exe');
    expect(r.texto).not.toContain('WolfCoreDev');
  });

  it('el mismo bloque otra vez: sin cambios', () => {
    const v1 = ponerBloquePerfil('x\n', bloque).texto;
    expect(ponerBloquePerfil(v1, bloque).accion).toBe('sin_cambios');
  });

  it('quitar sin bloque o sin archivo: nada que quitar', () => {
    expect(quitarBloquePerfil('x\n').accion).toBe('sin_cambios');
    expect(quitarBloquePerfil(null).accion).toBe('sin_cambios');
  });

  it('marcas rotas (inicio sin fin, fin sin inicio, dos bloques, orden inverso): error y nada que escribir', () => {
    const rota = [
      `${MARCA_INICIO_PERFIL}\nx\n`,
      `x\n${MARCA_FIN_PERFIL}\n`,
      `${bloque}${bloque}`,
      `${MARCA_FIN_PERFIL}\n${MARCA_INICIO_PERFIL}\n`,
    ];
    for (const t of rota) {
      expect(() => ponerBloquePerfil(t, bloque), t).toThrowError(
        expect.objectContaining({ codigo: 'ia.reglas_marcas_rotas' }),
      );
      expect(() => quitarBloquePerfil(t), t).toThrowError(
        expect.objectContaining({ codigo: 'ia.reglas_marcas_rotas' }),
      );
    }
  });

  it('una ruta con letras no ASCII: perfil nuevo o ASCII lleva BOM; con otro texto no ASCII sin BOM se rechaza', () => {
    const b = bloquePerfil({ ejecutable: 'C:\\Users\\José\\oh-my-posh.exe' });
    expect(ponerBloquePerfil(null, b).texto.startsWith('\ufeff')).toBe(true);
    expect(ponerBloquePerfil('a\n', b).texto.startsWith('\ufeffa')).toBe(true);
    expect(() => ponerBloquePerfil('# canción\n', b)).toThrowError(
      expect.objectContaining({ codigo: 'agentes.config_ilegible' }),
    );
  });

  it('calcularPerfil con null quita y con bloque pone', () => {
    const v = calcularPerfil('x\n', bloque).texto;
    expect(calcularPerfil(v, null).accion).toBe('quitar');
  });
});

describe('vista previa y aplicar sobre archivos temporales', () => {
  async function carpeta(): Promise<{ raiz: string; perfil: string }> {
    const raiz = await carpetaTemporal('pel-perfil-');
    const dir = path.join(raiz, 'Documents', 'PowerShell');
    await mkdir(dir, { recursive: true });
    return { raiz, perfil: path.join(dir, 'Microsoft.PowerShell_profile.ps1') };
  }
  const AHORA = new Date(2026, 10, 29, 10, 30, 0);

  it('la vista previa no escribe nada (ni el perfil ni carpetas)', async () => {
    const { raiz, perfil } = await carpeta();
    const v = await vistaPreviaPerfil(perfil, bloque, { raizSinEnlaces: raiz });
    expect(v).toMatchObject({ existe: false, accion: 'crear', cambia: true, hayBloque: false });
    expect(v.despues).toBe(bloque);
    expect(await readdir(path.dirname(perfil))).toEqual([]);
  });

  it('aplicar crea el perfil, y la siguiente vez hace copia con fecha del anterior', async () => {
    const { raiz, perfil } = await carpeta();
    const v1 = await vistaPreviaPerfil(perfil, bloque, { raizSinEnlaces: raiz });
    const r1 = await aplicarPerfil(perfil, bloque, {
      raizSinEnlaces: raiz,
      huellaEsperada: v1.huella,
      ahora: AHORA,
    });
    expect(r1).toEqual({ respaldo: null, cambiado: true });
    expect(await readFile(perfil, 'utf8')).toBe(bloque);

    await writeFile(perfil, `mio\r\n${bloque}`);
    const nuevo = bloquePerfil({ ejecutable: 'C:\\x\\oh-my-posh.exe' });
    const v2 = await vistaPreviaPerfil(perfil, nuevo, { raizSinEnlaces: raiz });
    const r2 = await aplicarPerfil(perfil, nuevo, {
      raizSinEnlaces: raiz,
      huellaEsperada: v2.huella,
      ahora: AHORA,
    });
    expect(r2.respaldo).toMatch(
      /Microsoft\.PowerShell_profile\.ps1\.wolfcore-20261129-103000\.bak$/,
    );
    expect(await readFile(r2.respaldo!, 'utf8')).toBe(`mio\r\n${bloque}`);
    expect(await readFile(perfil, 'utf8')).toBe(`mio\r\n${nuevo.replaceAll('\n', '\r\n')}`);
    // Sin restos de temporales de la escritura atómica.
    expect((await readdir(path.dirname(perfil))).filter((n) => n.includes('.pel-tmp-'))).toEqual(
      [],
    );
  });

  it('quitar el bloque deja lo del usuario y hace copia', async () => {
    const { raiz, perfil } = await carpeta();
    await writeFile(perfil, 'Set-Alias a b\r\n');
    const p = await vistaPreviaPerfil(perfil, bloque, { raizSinEnlaces: raiz });
    await aplicarPerfil(perfil, bloque, {
      raizSinEnlaces: raiz,
      huellaEsperada: p.huella,
      ahora: AHORA,
    });
    const q = await vistaPreviaPerfil(perfil, null, { raizSinEnlaces: raiz });
    expect(q.hayBloque).toBe(true);
    const r = await aplicarPerfil(perfil, null, {
      raizSinEnlaces: raiz,
      huellaEsperada: q.huella,
      ahora: AHORA,
    });
    expect(r.cambiado).toBe(true);
    expect(await readFile(perfil, 'utf8')).toBe('Set-Alias a b\r\n');
  });

  it('con otra huella que la de la vista previa: asistentes.vista_desfasada y no escribe', async () => {
    const { raiz, perfil } = await carpeta();
    await writeFile(perfil, 'x\n');
    await expect(
      aplicarPerfil(perfil, bloque, { raizSinEnlaces: raiz, huellaEsperada: huellaPerfil('otra') }),
    ).rejects.toMatchObject({ codigo: 'asistentes.vista_desfasada' });
    expect(await readFile(perfil, 'utf8')).toBe('x\n');
    expect(await readdir(path.dirname(perfil))).toEqual(['Microsoft.PowerShell_profile.ps1']);
  });

  it('si el archivo cambia entre la lectura y el reemplazo: agentes.config_en_uso y se conserva lo nuevo', async () => {
    const { raiz, perfil } = await carpeta();
    await writeFile(perfil, 'x\n');
    const v = await vistaPreviaPerfil(perfil, bloque, { raizSinEnlaces: raiz });
    await expect(
      aplicarPerfil(
        perfil,
        bloque,
        { raizSinEnlaces: raiz, huellaEsperada: v.huella, ahora: AHORA },
        { antesDeReemplazar: () => writeFile(perfil, 'escrito por otro programa\n') },
      ),
    ).rejects.toMatchObject({ codigo: 'agentes.config_en_uso' });
    expect(await readFile(perfil, 'utf8')).toBe('escrito por otro programa\n');
    expect((await readdir(path.dirname(perfil))).filter((n) => n.includes('.pel-tmp-'))).toEqual(
      [],
    );
  });

  it('marcas rotas en el archivo real: error y nada cambia (ni copia)', async () => {
    const { raiz, perfil } = await carpeta();
    await writeFile(perfil, `${MARCA_INICIO_PERFIL}\nhuérfana\n`);
    await expect(vistaPreviaPerfil(perfil, bloque, { raizSinEnlaces: raiz })).rejects.toMatchObject(
      {
        codigo: 'ia.reglas_marcas_rotas',
      },
    );
    expect(await readdir(path.dirname(perfil))).toEqual(['Microsoft.PowerShell_profile.ps1']);
  });

  it('UTF-16 o un archivo con bytes que no son UTF-8: agentes.config_ilegible', async () => {
    const { raiz, perfil } = await carpeta();
    await writeFile(perfil, Buffer.from([0xff, 0xfe, 0x61, 0x00]));
    await expect(vistaPreviaPerfil(perfil, bloque, { raizSinEnlaces: raiz })).rejects.toMatchObject(
      {
        codigo: 'agentes.config_ilegible',
      },
    );
    await writeFile(perfil, Buffer.from([0x61, 0xe9, 0x62]));
    await expect(vistaPreviaPerfil(perfil, bloque, { raizSinEnlaces: raiz })).rejects.toMatchObject(
      {
        codigo: 'agentes.config_ilegible',
      },
    );
  });

  it('un perfil enorme no se lee: agentes.config_ilegible (demasiado_grande)', async () => {
    const { raiz, perfil } = await carpeta();
    await writeFile(perfil, Buffer.alloc(1024 * 1024 + 1, 0x61));
    await expect(vistaPreviaPerfil(perfil, bloque, { raizSinEnlaces: raiz })).rejects.toMatchObject(
      {
        codigo: 'agentes.config_ilegible',
        datos: expect.objectContaining({ motivo: 'demasiado_grande' }),
      },
    );
  });

  it('un enlace al perfil (o una carpeta intermedia enlazada) se rechaza', async () => {
    const { raiz, perfil } = await carpeta();
    const real = path.join(raiz, 'real.ps1');
    await writeFile(real, 'x\n');
    await symlink(real, perfil, 'file').catch(() => undefined);
    const hayEnlace = await readFile(perfil, 'utf8').then(
      () => true,
      () => false,
    );
    if (!hayEnlace) return; // sin permiso para crear enlaces en este equipo
    await expect(vistaPreviaPerfil(perfil, bloque, { raizSinEnlaces: raiz })).rejects.toMatchObject(
      {
        codigo: 'asistentes.enlace_rechazado',
      },
    );
  });

  it('el módulo no lanza procesos ni ejecuta el perfil', async () => {
    const fuente = await readFile(
      path.join(__dirname, '../src/herramientas/perfilPowerShell.ts'),
      'utf8',
    );
    expect(fuente).not.toMatch(/child_process|spawn|execFile|exec\(/);
  });
});

describe('M1: perfil fuera de la carpeta de inicio (OneDrive en otra unidad, redirección)', () => {
  it('una unión en un nivel superior de la ruta se rechaza aunque la ruta no cuelgue de la raíz', async () => {
    const base = await carpetaTemporal('pel-perfil-union-');
    const inicio = path.join(base, 'inicio');
    const real = path.join(base, 'real', 'Documents', 'PowerShell');
    await mkdir(inicio, { recursive: true });
    await mkdir(real, { recursive: true });
    await writeFile(path.join(real, 'Microsoft.PowerShell_profile.ps1'), 'x\n');
    const union = path.join(base, 'enlace');
    try {
      await symlink(path.join(base, 'real'), union, 'junction');
    } catch {
      return; // sin permiso para crear uniones en este equipo
    }
    const perfil = path.join(union, 'Documents', 'PowerShell', 'Microsoft.PowerShell_profile.ps1');
    await expect(
      vistaPreviaPerfil(perfil, bloque, { raizSinEnlaces: inicio }),
    ).rejects.toMatchObject({
      codigo: 'asistentes.enlace_rechazado',
    });
    await expect(
      aplicarPerfil(perfil, bloque, { raizSinEnlaces: inicio, huellaEsperada: huellaPerfil('x') }),
    ).rejects.toMatchObject({ codigo: 'asistentes.enlace_rechazado' });
    expect(await readFile(path.join(real, 'Microsoft.PowerShell_profile.ps1'), 'utf8')).toBe('x\n');
  });

  it('sin raíz de inicio también se revisa desde la raíz de la unidad', async () => {
    const base = await carpetaTemporal('pel-perfil-union2-');
    const real = path.join(base, 'real');
    await mkdir(real, { recursive: true });
    const union = path.join(base, 'enlace');
    try {
      await symlink(real, union, 'junction');
    } catch {
      return;
    }
    await expect(vistaPreviaPerfil(path.join(union, 'p.ps1'), bloque)).rejects.toMatchObject({
      codigo: 'asistentes.enlace_rechazado',
    });
  });
});

describe('N2: la propia raíz de inicio no puede ser un enlace', () => {
  it('una raíz convertida en unión se rechaza', async () => {
    const base = await carpetaTemporal('pel-perfil-raiz-');
    const real = path.join(base, 'real');
    await mkdir(path.join(real, 'Documents'), { recursive: true });
    const raiz = path.join(base, 'inicio');
    try {
      await symlink(real, raiz, 'junction');
    } catch {
      return;
    }
    await expect(
      vistaPreviaPerfil(path.join(raiz, 'Documents', 'p.ps1'), bloque, { raizSinEnlaces: raiz }),
    ).rejects.toMatchObject({ codigo: 'asistentes.enlace_rechazado' });
  });
});

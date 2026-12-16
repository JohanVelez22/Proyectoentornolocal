import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { OhMyPosh, type DependenciasOhMyPosh } from '../src/herramientas/ohMyPosh';
import { VERSION_OHMYPOSH } from '../src/catalogo/fuentes/ohmyposh';
import { MARCA_FIN_PERFIL } from '../src/herramientas/perfilPowerShell';
import { carpetaDocumentos, hayNerdFont, powershellSistema } from '../src/plataforma/ohMyPoshWin';
import { carpetaTemporal } from './temporales';

// F6: servicio de Oh My Posh con dobles. Nunca toca el $PROFILE real ni descarga ni lanza PowerShell.
const EXE = 'C:\\Datos\\bin\\ohmyposh\\33.4.1\\oh-my-posh.exe';

async function montar(
  extra: Partial<DependenciasOhMyPosh> = {},
): Promise<{ omp: OhMyPosh; inicio: string; docs: string }> {
  const inicio = await carpetaTemporal('pel-omp-svc-');
  const docs = path.join(inicio, 'Documents');
  await mkdir(docs, { recursive: true });
  const omp = new OhMyPosh({
    documentos: async () => docs,
    inicio,
    instalado: async () => ({ ruta: EXE, version: VERSION_OHMYPOSH }),
    integridad: async () => 'ok',
    hayPwsh7: async () => true,
    fuentes: async () => ['MesloLGMNerdFont-Regular.ttf'],
    hayNerdFont,
    ahora: () => new Date(2026, 10, 29, 12, 0, 0),
    ...extra,
  });
  return { omp, inicio, docs };
}

describe('Oh My Posh: estado', () => {
  it('lista los dos PowerShell con su perfil bajo Documentos, sin crear nada', async () => {
    const { omp, docs } = await montar();
    const e = await omp.estado();
    expect(e).toMatchObject({
      instalado: true,
      ejecutable: EXE,
      integridad: 'ok',
      fuenteNerd: 'detectada',
      versionOficial: VERSION_OHMYPOSH,
    });
    expect(e.perfiles.map((p) => [p.id, p.ruta, p.existe, p.hayBloque])).toEqual([
      ['pwsh7', path.join(docs, 'PowerShell', 'Microsoft.PowerShell_profile.ps1'), false, false],
      [
        'ps5',
        path.join(docs, 'WindowsPowerShell', 'Microsoft.PowerShell_profile.ps1'),
        false,
        false,
      ],
    ]);
    expect(await readdir(docs)).toEqual([]);
  });

  it('sin el programa: integridad ausente; sin fuente Nerd: no detectada; sin pwsh7: no instalado', async () => {
    const { omp } = await montar({
      instalado: async () => null,
      integridad: async () => 'ausente',
      hayPwsh7: async () => false,
      fuentes: async () => ['arial.ttf', 'segoeui.ttf'],
    });
    const e = await omp.estado();
    expect(e).toMatchObject({
      instalado: false,
      ejecutable: null,
      integridad: 'ausente',
      fuenteNerd: 'no-detectada',
    });
    expect(e.perfiles.find((p) => p.id === 'pwsh7')!.instalado).toBe(false);
    expect(e.perfiles.find((p) => p.id === 'ps5')!.instalado).toBe(true);
  });

  it('detecta el bloque de un perfil existente sin ejecutarlo', async () => {
    const { omp, docs } = await montar();
    const dir = path.join(docs, 'WindowsPowerShell');
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'Microsoft.PowerShell_profile.ps1'), 'x\n');
    let e = await omp.estado();
    expect(e.perfiles.find((p) => p.id === 'ps5')).toMatchObject({
      existe: true,
      hayBloque: false,
    });
    const v = await omp.vista('ps5', 'poner');
    await omp.aplicar('ps5', 'poner', v.huella, true);
    e = await omp.estado();
    expect(e.perfiles.find((p) => p.id === 'ps5')).toMatchObject({ existe: true, hayBloque: true });
  });
});

describe('Oh My Posh: vista previa y aplicar', () => {
  it('vista previa no escribe; aplicar escribe el bloque con la ruta del programa y queda la copia', async () => {
    const { omp, docs } = await montar();
    const perfil = path.join(docs, 'PowerShell', 'Microsoft.PowerShell_profile.ps1');
    const v = await omp.vista('pwsh7', 'poner');
    expect(v.despues).toContain(EXE);
    expect(await readdir(docs)).toEqual([]);
    const r = await omp.aplicar('pwsh7', 'poner', v.huella, true);
    expect(r.cambiado).toBe(true);
    expect(await readFile(perfil, 'utf8')).toContain(MARCA_FIN_PERFIL);
    const v2 = await omp.vista('pwsh7', 'quitar');
    const r2 = await omp.aplicar('pwsh7', 'quitar', v2.huella, true);
    expect(r2.respaldo).toMatch(/\.wolfcore-20261129-120000\.bak$/);
    expect(await readFile(perfil, 'utf8')).toBe('');
  });

  it('con el programa alterado o ausente: no se escribe el perfil (pero sí se puede quitar el bloque)', async () => {
    const alterado = await montar({ integridad: async () => 'alterado' });
    await expect(alterado.omp.vista('ps5', 'poner')).rejects.toMatchObject({
      codigo: 'herramientas.ohmyposh_alterado',
    });
    const ausente = await montar({
      instalado: async () => null,
      integridad: async () => 'ausente',
    });
    await expect(ausente.omp.vista('ps5', 'poner')).rejects.toMatchObject({
      codigo: 'herramientas.ohmyposh_no_instalado',
    });
    await expect(ausente.omp.vista('ps5', 'quitar')).resolves.toMatchObject({ cambia: false });
  });

  it('argumentos fuera de la lista cerrada: ia.argumento_invalido', async () => {
    const { omp } = await montar();
    await expect(omp.vista('cmd' as never, 'poner')).rejects.toMatchObject({
      codigo: 'ia.argumento_invalido',
    });
    await expect(omp.vista('ps5', 'borrar' as never)).rejects.toMatchObject({
      codigo: 'ia.argumento_invalido',
    });
    await expect(omp.aplicar('ps5', 'poner', 'zz', true)).rejects.toMatchObject({
      codigo: 'ia.argumento_invalido',
    });
  });

  it('sin carpeta Documentos: error del catálogo, sin escribir', async () => {
    const { omp } = await montar({ documentos: async () => null });
    await expect(omp.vista('ps5', 'poner')).rejects.toMatchObject({
      codigo: 'agentes.config_ilegible',
    });
  });

  it('la huella de otra vista previa no escribe', async () => {
    const { omp, docs } = await montar();
    await expect(omp.aplicar('ps5', 'poner', 'a'.repeat(64), true)).rejects.toMatchObject({
      codigo: 'asistentes.vista_desfasada',
    });
    expect(await readdir(docs)).toEqual([]);
  });
});

describe('Windows: lecturas sin ejecutar el perfil', () => {
  const ENTORNO = { SystemRoot: 'C:\\Windows', USERPROFILE: 'C:\\Users\\Ana' } as NodeJS.ProcessEnv;

  it('Documentos se pregunta a PowerShell del sistema con -NoProfile y por ruta absoluta', async () => {
    let llamada: { archivo: string; args: string[] } | undefined;
    const r = await carpetaDocumentos(ENTORNO, async (archivo, args) => {
      llamada = { archivo, args };
      return 'D:\\OneDrive\\Documentos\r\n';
    });
    expect(r).toBe('D:\\OneDrive\\Documentos');
    expect(llamada!.archivo).toBe(powershellSistema(ENTORNO));
    expect(llamada!.archivo).toMatch(
      /^C:\\Windows\\System32\\WindowsPowerShell\\v1\.0\\powershell\.exe$/i,
    );
    expect(llamada!.args).toContain('-NoProfile');
  });

  it('si PowerShell falla o contesta algo que no es una ruta, usa USERPROFILE\\Documents', async () => {
    expect(await carpetaDocumentos(ENTORNO, async () => Promise.reject(new Error('x')))).toBe(
      'C:\\Users\\Ana\\Documents',
    );
    expect(await carpetaDocumentos(ENTORNO, async () => '..\\raro')).toBe(
      'C:\\Users\\Ana\\Documents',
    );
    expect(await carpetaDocumentos({} as NodeJS.ProcessEnv, async () => '')).toBeNull();
  });

  it('hayNerdFont reconoce los nombres habituales y no confunde fuentes normales', () => {
    expect(hayNerdFont(['CaskaydiaCoveNFM-Regular.ttf'])).toBe(true);
    expect(hayNerdFont(['FiraCodeNerdFont-Bold.ttf'])).toBe(true);
    expect(hayNerdFont(['arial.ttf', 'segoeui.ttf', 'consola.ttf', 'seguiemj.ttf'])).toBe(false);
  });
});

describe('instalación de Oh My Posh en el núcleo', () => {
  it('nunca pasa confirmarSinHuella ni calcula huellas: instala la entrada fijada del catálogo', async () => {
    const fuente = await readFile(path.join(__dirname, '../src/nucleo.ts'), 'utf8');
    const i = fuente.indexOf('async ohMyPoshInstalar()');
    const cuerpo = fuente.slice(i, fuente.indexOf('ohMyPoshVista(', i));
    expect(cuerpo).toContain("listar('ohmyposh')");
    expect(cuerpo).toContain('this.instalador.instalar(v)');
    expect(cuerpo).not.toMatch(/confirmarSinHuella|createHash|sha256/);
  });
});

describe('instalar la fuente Meslo (G2t): catálogo de Nerd Fonts, no `oh-my-posh font install`', () => {
  it('con confirmado === true llama al instalador del catálogo, sin pasarle ningún programa', async () => {
    const llamadas: unknown[][] = [];
    const { omp } = await montar({
      instalarFuente: async (...a: unknown[]) => void llamadas.push(a),
    });
    await omp.instalarFuente(true);
    expect(llamadas).toEqual([[]]);
  });

  it('sin confirmado === true exacto no instala; un fallo raro sale con el error del catálogo', async () => {
    let n = 0;
    const { omp } = await montar({ instalarFuente: async () => void n++ });
    for (const malo of [false, undefined, 1, 'true']) {
      await expect(omp.instalarFuente(malo as never)).rejects.toMatchObject({
        codigo: 'ia.reglas_sin_confirmar',
      });
    }
    expect(n).toBe(0);
    const roto = await montar({
      instalarFuente: async () => {
        throw new Error('boom');
      },
    });
    await expect(roto.omp.instalarFuente(true)).rejects.toMatchObject({
      codigo: 'herramientas.fuente_fallo',
    });
  });

  it('el núcleo la instala con la entrada Meslo del catálogo de Nerd Fonts (huella fijada) y no queda `font install`', async () => {
    const dir = path.join(__dirname, '../src');
    const nucleo = await readFile(path.join(dir, 'nucleo.ts'), 'utf8');
    expect(nucleo).toContain("instalarFuente: () => this.fuentesNerd().instalar('Meslo')");
    for (const f of ['nucleo.ts', 'herramientas/ohMyPosh.ts', 'plataforma/ohMyPoshWin.ts']) {
      const t = await readFile(path.join(dir, f), 'utf8');
      expect(t).not.toMatch(/'font',\s*'install'|font install/);
    }
    expect(await readFile(path.join(dir, 'plataforma/ohMyPoshWin.ts'), 'utf8')).not.toContain(
      'instalarFuenteMeslo',
    );
  });
});

describe('B1 y B3: confirmación explícita y ejecutable rehasheado sin caché', () => {
  it('aplicar sin confirmado === true no escribe nada (núcleo)', async () => {
    const { omp, docs } = await montar();
    const v = await omp.vista('ps5', 'poner');
    for (const malo of [false, undefined, 1, 'true']) {
      await expect(omp.aplicar('ps5', 'poner', v.huella, malo as never)).rejects.toMatchObject({
        codigo: 'ia.reglas_sin_confirmar',
      });
    }
    expect(await readdir(docs)).toEqual([]);
  });

  it('poner pide la integridad SIN caché; la vista previa puede usar la caché', async () => {
    const llamadas: (boolean | undefined)[] = [];
    const { omp } = await montar({
      integridad: async (sinCache) => {
        llamadas.push(sinCache);
        return 'ok';
      },
    });
    const v = await omp.vista('ps5', 'poner');
    await omp.aplicar('ps5', 'poner', v.huella, true);
    expect(llamadas[0]).toBeFalsy();
    expect(llamadas.at(-1)).toBe(true);
  });

  it('un ejecutable alterado entre la vista previa y aplicar bloquea la escritura', async () => {
    let estado: 'ok' | 'alterado' = 'ok';
    const { omp, docs } = await montar({ integridad: async () => estado });
    const v = await omp.vista('ps5', 'poner');
    estado = 'alterado';
    await expect(omp.aplicar('ps5', 'poner', v.huella, true)).rejects.toMatchObject({
      codigo: 'herramientas.ohmyposh_alterado',
    });
    expect(await readdir(docs)).toEqual([]);
  });
});

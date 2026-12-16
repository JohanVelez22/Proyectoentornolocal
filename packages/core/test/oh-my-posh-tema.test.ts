import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { VERSION_OHMYPOSH } from '../src/catalogo/fuentes/ohmyposh';
import { OhMyPosh, type DependenciasOhMyPosh } from '../src/herramientas/ohMyPosh';
import {
  bloquePerfil,
  MARCA_FIN_PERFIL,
  MARCA_INICIO_PERFIL,
} from '../src/herramientas/perfilPowerShell';
import { hayNerdFont } from '../src/plataforma/ohMyPoshWin';
import { carpetaTemporal } from './temporales';

// G2t: el bloque del perfil con un tema oficial. Dobles: nada toca el perfil real.
const EXE = 'C:\\Datos\\bin\\ohmyposh\\33.4.1\\oh-my-posh.exe';
const TEMAS = 'C:\\Datos\\bin\\ohmyposhtemas\\33.4.1';
const rutaDe = (id: string): string => `${TEMAS}\\${id}.omp.json`;

async function montar(extra: Partial<DependenciasOhMyPosh> = {}) {
  const inicio = await carpetaTemporal('pel-omp-tema-');
  const docs = path.join(inicio, 'Documents');
  await mkdir(docs, { recursive: true });
  const rutaTema = vi.fn(async (id: unknown) => {
    if (typeof id !== 'string' || !['agnoster', 'paradox', "o'brien"].includes(id)) {
      throw Object.assign(new Error('no'), { codigo: 'ia.argumento_invalido' });
    }
    return rutaDe(id);
  });
  const omp = new OhMyPosh({
    documentos: async () => docs,
    inicio,
    instalado: async () => ({ ruta: EXE, version: VERSION_OHMYPOSH }),
    integridad: async () => 'ok',
    hayPwsh7: async () => true,
    fuentes: async () => [],
    hayNerdFont,
    ahora: () => new Date(2026, 10, 30, 12, 0, 0),
    rutaTema,
    ...extra,
  });
  const perfil = path.join(docs, 'WindowsPowerShell', 'Microsoft.PowerShell_profile.ps1');
  return { omp, perfil, rutaTema };
}

describe('bloquePerfil con tema', () => {
  it('guarda el tema con Test-Path y, si falta, arranca sin él (nunca un error en cada terminal)', () => {
    const b = bloquePerfil({ ejecutable: EXE, tema: rutaDe('agnoster') });
    expect(b.startsWith(`${MARCA_INICIO_PERFIL}\n`)).toBe(true);
    expect(b).toContain(`$wolfTema = '${rutaDe('agnoster')}'`);
    expect(b).toContain('if (Test-Path -LiteralPath $wolfTema) {');
    expect(b).toContain(`& '${EXE}' init pwsh --config $wolfTema | Invoke-Expression`);
    expect(b).toContain(`& '${EXE}' init pwsh | Invoke-Expression`);
    expect(b).not.toContain('\r');
    expect(b.trimEnd().endsWith(MARCA_FIN_PERFIL)).toBe(true);
  });

  it('la ruta del tema va como literal: las comillas (también las tipográficas) se duplican', () => {
    const b = bloquePerfil({ ejecutable: EXE, tema: "C:\\o'b\\d’x.omp.json" });
    expect(b).toContain("$wolfTema = 'C:\\o''b\\d’’x.omp.json'");
  });

  it('sin tema queda como antes', () => {
    expect(bloquePerfil({ ejecutable: EXE })).toContain(`& '${EXE}' init pwsh | Invoke-Expression`);
    expect(bloquePerfil({ ejecutable: EXE })).not.toContain('wolfTema');
  });
});

describe('Oh My Posh con tema', () => {
  it('la vista previa muestra el bloque con la ruta del tema y no escribe', async () => {
    const { omp, perfil } = await montar();
    const v = await omp.vista('ps5', 'poner', 'agnoster');
    expect(v.despues).toContain(rutaDe('agnoster'));
    await expect(readFile(perfil)).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('aplicar rehashea el tema sin caché y escribe lo mismo que mostró la vista', async () => {
    const { omp, perfil, rutaTema } = await montar();
    const v = await omp.vista('ps5', 'poner', 'agnoster');
    const r = await omp.aplicar('ps5', 'poner', v.huella, true, 'agnoster');
    expect(r.cambiado).toBe(true);
    expect(rutaTema).toHaveBeenLastCalledWith('agnoster', true);
    expect(await readFile(perfil, 'utf8')).toBe(v.despues);
  });

  it('cambiar de tema reemplaza el mismo bloque (una sola marca) y el estado dice cuál es', async () => {
    const { omp, perfil } = await montar();
    const v1 = await omp.vista('ps5', 'poner', 'agnoster');
    await omp.aplicar('ps5', 'poner', v1.huella, true, 'agnoster');
    expect((await omp.estado()).perfiles.find((p) => p.id === 'ps5')!.tema).toBe('agnoster');
    const v2 = await omp.vista('ps5', 'poner', 'paradox');
    expect(v2.accion).toBe('reemplazar');
    await omp.aplicar('ps5', 'poner', v2.huella, true, 'paradox');
    const texto = await readFile(perfil, 'utf8');
    expect(texto.split(MARCA_FIN_PERFIL).length).toBe(2);
    expect(texto).toContain('paradox.omp.json');
    expect(texto).not.toContain('agnoster.omp.json');
    expect((await omp.estado()).perfiles.find((p) => p.id === 'ps5')!.tema).toBe('paradox');
  });

  it('un nombre con comilla simple no abre el literal', async () => {
    const { omp, perfil } = await montar();
    const v = await omp.vista('ps5', 'poner', "o'brien");
    await omp.aplicar('ps5', 'poner', v.huella, true, "o'brien");
    expect(await readFile(perfil, 'utf8')).toContain("o''brien.omp.json'");
  });

  it('un tema fuera de la lista (o sin la función de temas) falla antes de escribir', async () => {
    const { omp, perfil } = await montar();
    await expect(omp.vista('ps5', 'poner', '../x')).rejects.toBeDefined();
    await expect(omp.aplicar('ps5', 'poner', 'a'.repeat(64), true, 'zeta')).rejects.toBeDefined();
    await expect(readFile(perfil)).rejects.toMatchObject({ code: 'ENOENT' });
    const sin = await montar({ rutaTema: undefined });
    await expect(sin.omp.vista('ps5', 'poner', 'agnoster')).rejects.toMatchObject({
      codigo: 'herramientas.tema_invalido',
    });
  });

  it('un tema que no es un texto es argumento inválido; al quitar el tema se ignora', async () => {
    const { omp } = await montar();
    await expect(omp.vista('ps5', 'poner', 5 as never)).rejects.toMatchObject({
      codigo: 'ia.argumento_invalido',
    });
    await expect(omp.vista('ps5', 'quitar', 'agnoster')).resolves.toMatchObject({ cambia: false });
  });
});

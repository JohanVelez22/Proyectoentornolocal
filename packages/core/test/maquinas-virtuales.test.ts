import { describe, expect, it, vi } from 'vitest';
import { abrirMaquinaVirtual, maquinasVirtuales } from '../src/plataforma/maquinasVirtuales';

/** Con dobles: no se mira el disco real ni se abre ningún programa. */
const deps = (sistema: NodeJS.Platform, rutas: string[] = []) => ({
  sistema,
  inicio: '/casa/ana',
  existe: (r: string) => rutas.includes(r),
  lanzar: vi.fn(async () => undefined),
});

describe('máquinas virtuales por sistema', () => {
  it('en Windows no ofrece nada: ahí está Windows Sandbox', () => {
    expect(maquinasVirtuales(deps('win32'))).toEqual([]);
  });

  it('en Linux recomienda GNOME Boxes y detecta también lo instalado con Flatpak', () => {
    const r = maquinasVirtuales(
      deps('linux', ['/casa/ana/.local/share/flatpak/exports/bin/org.gnome.Boxes']),
    );
    expect(r.map((x) => [x.id, x.instalado, x.recomendado])).toEqual([
      ['cajas', true, true],
      ['virtManager', false, false],
      ['virtualbox', false, false],
    ]);
  });

  it('en macOS recomienda UTM y mira /Applications y la carpeta del usuario', () => {
    const r = maquinasVirtuales(
      deps('darwin', ['/Applications/UTM.app', '/casa/ana/Applications/VMware Fusion.app']),
    );
    expect(r.filter((x) => x.instalado).map((x) => x.id)).toEqual(['utm', 'vmware']);
    expect(r[0]).toMatchObject({ id: 'utm', recomendado: true });
  });

  it('los sitios son https y ningún comando pide administrador', () => {
    for (const s of ['linux', 'darwin'] as const) {
      for (const p of maquinasVirtuales(deps(s))) {
        expect(p.web).toMatch(/^https:\/\//);
        expect(p.comando ?? '').not.toMatch(/sudo|curl|[|;&]/);
      }
    }
  });

  it('abre con la ruta absoluta; en macOS, con open', async () => {
    const l = deps('linux', ['/usr/bin/virt-manager']);
    await abrirMaquinaVirtual('virtManager', l);
    expect(l.lanzar).toHaveBeenCalledWith('/usr/bin/virt-manager', []);
    const m = deps('darwin', ['/Applications/UTM.app']);
    await abrirMaquinaVirtual('utm', m);
    expect(m.lanzar).toHaveBeenCalledWith('/usr/bin/open', ['-a', '/Applications/UTM.app']);
  });

  it('lo que no está instalado, o no es de este sistema, se rechaza sin lanzar nada', async () => {
    const l = deps('linux');
    await expect(abrirMaquinaVirtual('cajas', l)).rejects.toMatchObject({
      codigo: 'sandbox.no_disponible',
    });
    await expect(abrirMaquinaVirtual('utm', l)).rejects.toMatchObject({
      codigo: 'sandbox.no_disponible',
    });
    expect(l.lanzar).not.toHaveBeenCalled();
  });
});

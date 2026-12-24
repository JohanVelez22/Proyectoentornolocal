import { describe, expect, it } from 'vitest';
import path from 'node:path';
import { extraerDmg } from '../src/catalogo/extraerDmg';
import { ErrorWolf } from '../src/errores';
import type { Ejecutor } from '../src/plataforma/tipos';

interface Llamada {
  cmd: string;
  args: string[];
}

function ejecutorFalso(resultados: Record<string, { codigo: number }> = {}): {
  exec: Ejecutor;
  llamadas: Llamada[];
} {
  const llamadas: Llamada[] = [];
  const exec: Ejecutor = async (cmd, args) => {
    llamadas.push({ cmd, args });
    const clave = args[0] ?? '';
    const codigo = resultados[clave]?.codigo ?? 0;
    return { codigo, stdout: '', stderr: '' };
  };
  return { exec, llamadas };
}

const opcionesCon = (apps: string[], registro: { monte?: string; limpiado?: string }) => ({
  crearMonte: async () => {
    registro.monte = '/tmp/wolf-dmg-xyz';
    return registro.monte;
  },
  listar: async () => apps,
  limpiar: async (d: string) => {
    registro.limpiado = d;
  },
});

describe('extraerDmg', () => {
  it('monta de solo lectura, copia el único .app con ditto y desmonta', async () => {
    const { exec, llamadas } = ejecutorFalso();
    const reg: { monte?: string; limpiado?: string } = {};
    await extraerDmg(exec, '/d/DBeaver.dmg', '/stage', opcionesCon(['DBeaver.app'], reg));

    const attach = llamadas.find((l) => l.args[0] === 'attach')!;
    expect(attach.cmd).toContain('hdiutil');
    expect(attach.args).toContain('-readonly');
    expect(attach.args).toContain('-nobrowse');
    expect(attach.args).toContain('-mountpoint');
    expect(attach.args).toContain('/tmp/wolf-dmg-xyz');
    expect(attach.args).toContain('/d/DBeaver.dmg');

    const ditto = llamadas.find((l) => l.cmd.includes('ditto'))!;
    expect(ditto.args).toEqual([
      path.join('/tmp/wolf-dmg-xyz', 'DBeaver.app'),
      path.join('/stage', 'DBeaver.app'),
    ]);

    const detach = llamadas.find((l) => l.args[0] === 'detach')!;
    expect(detach.args).toContain('/tmp/wolf-dmg-xyz');
    expect(reg.limpiado).toBe('/tmp/wolf-dmg-xyz');
  });

  it('desmonta y limpia aunque falle la copia', async () => {
    const { exec, llamadas } = ejecutorFalso({ '/stage': { codigo: 1 } } as never);
    // la copia (ditto) falla: su primer arg no es 'attach'/'detach', forzamos por el nombre del cmd
    const execFalla: Ejecutor = async (cmd, args) => {
      const r = await exec(cmd, args);
      return cmd.includes('ditto') ? { codigo: 1, stdout: '', stderr: '' } : r;
    };
    const reg: { monte?: string; limpiado?: string } = {};
    await expect(
      extraerDmg(execFalla, '/d/x.dmg', '/stage', opcionesCon(['DBeaver.app'], reg)),
    ).rejects.toBeInstanceOf(ErrorWolf);
    expect(llamadas.some((l) => l.args[0] === 'detach')).toBe(true);
    expect(reg.limpiado).toBe('/tmp/wolf-dmg-xyz');
  });

  it('falla si el .dmg no monta (no intenta copiar)', async () => {
    const { exec, llamadas } = ejecutorFalso({ attach: { codigo: 1 } });
    const reg: { monte?: string; limpiado?: string } = {};
    await expect(
      extraerDmg(exec, '/d/x.dmg', '/stage', opcionesCon(['DBeaver.app'], reg)),
    ).rejects.toBeInstanceOf(ErrorWolf);
    expect(llamadas.some((l) => l.cmd.includes('ditto'))).toBe(false);
    expect(reg.limpiado).toBe('/tmp/wolf-dmg-xyz');
  });

  it('falla si no hay exactamente una aplicación', async () => {
    const { exec } = ejecutorFalso();
    const reg: { monte?: string; limpiado?: string } = {};
    await expect(
      extraerDmg(exec, '/d/x.dmg', '/stage', opcionesCon([], reg)),
    ).rejects.toBeInstanceOf(ErrorWolf);
    await expect(
      extraerDmg(exec, '/d/x.dmg', '/stage', opcionesCon(['A.app', 'B.app'], reg)),
    ).rejects.toBeInstanceOf(ErrorWolf);
  });
});

/**
 * La máquina desechable de verdad (Linux con KVM y QEMU, dentro de xvfb): baja la imagen oficial,
 * comprueba su huella, la abre y fotografía la ventana. En Arch, que arranca en una consola, además
 * escribe una orden dentro: lee un archivo de la carpeta compartida y lo manda por la red a este
 * equipo. Solo corre si se pide con WOLFCORE_DESECHABLE=arch|fedora|ubuntu|debian.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Desechables, lanzarMaquina } from '../../src/sandbox/desechable';
import { IDS_DESECHABLES } from '../../src/sandbox/imagenesDesechables';
import { dormir, esperar } from './comun';

const id = IDS_DESECHABLES.find((x) => x === process.env.WOLFCORE_DESECHABLE);
const MIN = 60_000;
const foto = (nombre: string): void => {
  execFileSync('import', ['-window', 'root', `desechable-${nombre}.png`]);
};

describe.skipIf(!id)('Máquina desechable de verdad', () => {
  it(
    'se descarga, se abre, ve la carpeta y la red, y al cerrarla no queda nada',
    async () => {
      const base = mkdtempSync(path.join(os.tmpdir(), 'wc-maquina-'));
      const proyecto = path.join(base, 'mi proyecto');
      mkdirSync(proyecto);
      writeFileSync(path.join(proyecto, 'hola.txt'), 'desde-la-carpeta');
      const visitas: string[] = [];
      const servidor = http.createServer((q, r) => {
        visitas.push(q.url ?? '');
        r.end('ok\n');
      });
      await new Promise<void>((r) => servidor.listen(8123, '127.0.0.1', r));

      let ultimo = 0;
      const d = new Desechables({
        carpeta: path.join(base, 'maquinas'),
        temporal: path.join(base, 'run'),
        emitir: (p) => {
          const pct = p.total ? Math.floor((p.recibidos / p.total) * 10) : 0;
          if (pct !== ultimo) console.log(p.fase, `${(ultimo = pct) * 10} %`);
        },
        lanzar: lanzarMaquina,
      });
      try {
        const antes = await d.estado();
        console.log(JSON.stringify(antes));
        expect(antes.virtualizacion.estado).toBe('ok');
        expect(antes.programa.estado).toBe('ok');
        expect(await d.descargar(id!)).toBe('lista');
        await d.abrir(id!, { red: true, carpeta: proyecto });
        if (id === 'arch') {
          await dormir(75_000);
          foto('arch-consola');
          const ventana = execFileSync('xdotool', ['search', '--name', 'WolfCore'], {
            encoding: 'utf8',
          })
            .trim()
            .split('\n')
            .pop()!;
          execFileSync('xdotool', ['windowfocus', ventana]);
          const orden =
            'for d in /dev/sd?1; do mount $d /mnt; done; curl http://10.0.2.2:8123/$(cat /mnt/hola.txt)';
          execFileSync('xdotool', ['type', '--delay', '60', orden]);
          execFileSync('xdotool', ['key', 'Return']);
          await dormir(15_000);
          foto('arch-orden');
          await esperar(
            'la visita de la máquina',
            async () => (visitas.includes('/desde-la-carpeta') ? true : null),
            MIN,
          );
        } else {
          for (const s of [30, 90, 150]) {
            await dormir(s === 30 ? 30_000 : MIN);
            foto(`${id!}-${s}s`);
          }
        }
        expect((await d.estado()).maquinas.find((m) => m.id === id)?.abierta).toBe(true);
      } finally {
        execFileSync('pkill', ['-f', 'qemu-system']);
        servidor.close();
      }
      await esperar(
        'el cierre',
        async () => ((await d.estado()).maquinas.some((m) => m.abierta) ? null : true),
        MIN,
      );
      await d.borrar(id!, true);
    },
    35 * MIN,
  );
});

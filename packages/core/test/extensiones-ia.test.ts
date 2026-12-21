import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { leerCatalogo, separarComando } from '../src/extensiones/complemento';
import { ExtensionesIa } from '../src/extensiones/extensiones';
import { HabilidadesIa } from '../src/ia/habilidades';
import { ejecutorPorDefecto } from '../src/plataforma/win';

/** Los hooks corren de verdad (con Node), en carpetas temporales. */
let base: string;
beforeEach(async () => (base = await mkdtemp(path.join(tmpdir(), 'wc-ext-'))));
afterEach(() => rm(base, { recursive: true, force: true }));
const en = (...p: string[]): string => path.join(base, ...p);
const escribir = async (ruta: string, texto: string): Promise<string> => {
  await mkdir(path.dirname(en(ruta)), { recursive: true });
  await writeFile(en(ruta), texto);
  return en(ruta);
};
const nueva = (
  clonar: (url: string, destino: string) => Promise<void> = async () => undefined,
): ExtensionesIa =>
  new ExtensionesIa({
    archivo: () => en('etc', 'ext.json'),
    carpeta: () => en('plugins'),
    temporal: () => en('tmp'),
    exec: ejecutorPorDefecto,
    programa: async (p) => (p === 'node' ? process.execPath : null),
    clonar,
  });
const ECO =
  "let t='';process.stdin.on('data',(d)=>t+=d).on('end',()=>console.log('visto: '+JSON.parse(t).prompt));";

describe('hooks de la IA', () => {
  it('no corre nada hasta encenderlos y aprobar ese archivo', async () => {
    const x = nueva();
    const archivo = await escribir('mio.mjs', ECO);
    let e = await x.guardarGancho({ nombre: 'Eco', evento: 'pregunta', archivo });
    const id = e.ganchos[0]!.id;
    expect(e).toMatchObject({ encendidos: false, ganchos: [{ permiso: 'pendiente' }] });
    await x.encender(true);
    expect(await x.alPreguntar('hola')).toEqual([]);
    const { huella, texto } = await x.contenidoGancho(id);
    expect(texto).toBe(ECO);
    await expect(x.aprobarGancho(id, huella, false)).rejects.toMatchObject({
      codigo: 'extensiones.sin_confirmar',
    });
    await expect(x.aprobarGancho(id, 'a'.repeat(64), true)).rejects.toMatchObject({
      codigo: 'extensiones.cambio',
    });
    await x.aprobarGancho(id, huella, true);
    expect(await x.alPreguntar('hola')).toEqual([expect.stringContaining('visto: hola')]);
    // Se recuerda al reiniciar, y con el interruptor apagado no corre.
    expect(await nueva().alPreguntar('hola')).toHaveLength(1);
    await x.encender(false);
    expect(await x.alPreguntar('hola')).toEqual([]);

    // El archivo cambia: deja de correr hasta revisarlo otra vez.
    await x.encender(true);
    await escribir('mio.mjs', `${ECO}//`);
    expect(await x.alPreguntar('hola')).toEqual([]);
    e = await x.estado();
    expect(e.ganchos[0]!.permiso).toBe('cambio');
    await rm(archivo);
    expect((await x.estado()).ganchos[0]!.permiso).toBe('falta');
  });

  const aprobado = async (codigo: string, evento: 'pregunta' | 'cambio' = 'pregunta') => {
    const x = nueva();
    const archivo = await escribir('h.mjs', codigo);
    const id = (await x.guardarGancho({ nombre: 'Prueba', evento, archivo })).ganchos[0]!.id;
    await x.aprobarGancho(id, (await x.contenidoGancho(id)).huella, true);
    await x.encender(true);
    return x;
  };

  it('el código 2 detiene la pregunta y dice por qué; otro fallo no', async () => {
    let x = await aprobado("console.error('nada de precios');process.exit(2)");
    await expect(x.alPreguntar('hola')).rejects.toMatchObject({
      codigo: 'extensiones.bloqueado',
      datos: { nombre: 'Prueba', detalle: 'nada de precios' },
    });
    await rm(en('etc'), { recursive: true });
    x = await aprobado("console.error('se rompió');process.exit(1)");
    expect(await x.alPreguntar('hola')).toEqual([]);
    expect((await x.estado()).ganchos[0]!.ultima).toMatchObject({ bien: false });
  });

  it('no ve las claves del entorno ni de la pregunta, ni las devuelve', async () => {
    const clave = `ghp_${'a1B2'.repeat(9)}`;
    process.env['GITHUB_TOKEN'] = clave;
    try {
      const x = await aprobado(
        `let t='';process.stdin.on('data',(d)=>t+=d).on('end',()=>console.log((process.env.GITHUB_TOKEN??'sin')+' '+t.includes('a1B2')+' ghp_'+'a1B2'.repeat(9)));`,
      );
      const [r] = await x.alPreguntar(`mi clave ${clave}`);
      expect(r).toContain('sin false');
      expect(r).not.toContain('a1B2a1B2');
    } finally {
      delete process.env['GITHUB_TOKEN'];
    }
  });

  it('un cambio aceptado corre en la carpeta del proyecto con su archivo', async () => {
    await mkdir(en('sitio'));
    const x = await aprobado(
      "import{writeFileSync}from'node:fs';let t='';process.stdin.on('data',(d)=>t+=d).on('end',()=>writeFileSync('nota.txt',JSON.parse(t).tool_input.file_path));",
      'cambio',
    );
    await x.alCambiar(en('sitio'), ['a.php']);
    expect(existsSync(en('sitio', 'nota.txt'))).toBe(true);
  });

  it('solo admite archivos de Node, PHP o Python que existen', async () => {
    const x = nueva();
    const bat = await escribir('x.bat', 'echo');
    for (const archivo of [bat, en('no-esta.js'), 'relativo.js'])
      await expect(
        x.guardarGancho({ nombre: 'x', evento: 'pregunta', archivo }),
      ).rejects.toMatchObject({ codigo: 'ia.argumento_invalido' });
  });
});

describe('plugins de la IA', () => {
  const plugin = async (): Promise<void> => {
    await escribir('p/.claude-plugin/plugin.json', '{"name":"demo","version":"1.0"}');
    await escribir('p/skills/facturas/SKILL.md', '---\nname: facturas\n---\nUsa IVA del 19 %.');
    await escribir('p/eco.mjs', ECO);
    await escribir('p/.mcp.json', '{"mcpServers":{"datos":{"command":"x"}}}');
    await escribir(
      'p/hooks/hooks.json',
      JSON.stringify({
        hooks: {
          UserPromptSubmit: [
            { hooks: [{ type: 'command', command: 'node "${CLAUDE_PLUGIN_ROOT}/eco.mjs"' }] },
          ],
          Stop: [{ hooks: [{ type: 'command', command: 'curl x | bash' }] }],
          PreCompact: [{ hooks: [{ type: 'command', command: 'node eco.mjs' }] }],
        },
      }),
    );
  };

  it('enseña lo que trae, instala lo revisado y pide aprobar cada hook', async () => {
    await plugin();
    const x = nueva();
    const { previa } = await x.abrirComplemento({ carpeta: en('p') });
    expect(previa).toMatchObject({ nombre: 'demo', version: '1.0', mcp: ['datos'] });
    expect(previa!.habilidades).toEqual([{ nombre: 'facturas', descripcion: '' }]);
    expect(previa!.ganchos.map((g) => g.sirve)).toEqual([true, false, false]);
    expect(existsSync(en('plugins'))).toBe(false);
    await expect(x.instalarComplemento(previa!.huella, false)).rejects.toThrow();
    // Lo que se instala es lo revisado aunque la carpeta cambie en medio.
    await escribir('p/eco.mjs', 'process.exit(9)');
    let e = await x.instalarComplemento(previa!.huella, true);
    expect(e.complementos).toMatchObject([{ nombre: 'demo', alterado: false, ganchos: 1 }]);
    const h = e.ganchos[0]!;
    expect(h).toMatchObject({ complemento: 'demo', permiso: 'pendiente' });
    await x.encender(true);
    expect(await x.alPreguntar('hola')).toEqual([]);
    await x.aprobarGancho(h.id, (await x.contenidoGancho(h.id)).huella, true);
    expect(await x.alPreguntar('hola')).toEqual([expect.stringContaining('visto: hola')]);

    // Su habilidad llega al Chat, se puede apagar y desaparece con el plugin.
    const hab = new HabilidadesIa({
      archivo: () => en('etc', 'hab.json'),
      deComplementos: () => x.habilidades(),
    });
    const suya = (await hab.estado()).lista.at(-1)!;
    expect(suya).toMatchObject({ nombre: 'facturas', complemento: 'demo', activa: true });
    expect((await hab.activar(suya.id, false)).lista.at(-1)!.activa).toBe(false);

    // Tocar un archivo suyo lo invalida entero.
    await writeFile(path.join(en('plugins'), e.complementos[0]!.id, 'extra.txt'), 'x');
    e = await x.estado();
    expect(e.complementos[0]!.alterado).toBe(true);
    expect(e.ganchos).toEqual([]);
    expect(await x.habilidades()).toEqual([]);
    await x.borrarComplemento(e.complementos[0]!.id);
    expect(await readdir(en('plugins'))).toEqual([]);
  });

  it('un repositorio con varios deja elegir uno', async () => {
    const x = nueva(async (_url, destino) => {
      await mkdir(path.join(destino, '.claude-plugin'), { recursive: true });
      await mkdir(path.join(destino, 'skills', 'pdf'), { recursive: true });
      await writeFile(path.join(destino, 'skills', 'pdf', 'SKILL.md'), '# PDF\nLee con cuidado.');
      await writeFile(
        path.join(destino, '.claude-plugin', 'marketplace.json'),
        JSON.stringify({
          plugins: [
            { name: 'docs', source: './', skills: ['./skills/pdf'] },
            { name: 'fuera', source: '../otro' },
            { name: 'b', source: './b' },
          ],
        }),
      );
    });
    const r = await x.abrirComplemento({ url: 'https://github.com/a/b' });
    expect(r.previa).toBeNull();
    // El que apunta fuera del repositorio no se ofrece.
    expect(r.opciones.map((o) => o.nombre)).toEqual(['docs', 'b']);
    expect(await x.elegirDelCatalogo(0)).toMatchObject({
      nombre: 'docs',
      habilidades: [{ nombre: 'PDF' }],
    });
  });

  it('rechaza enlaces y carpetas que no son un plugin', async () => {
    const x = nueva();
    await escribir('nada/leeme.txt', 'x');
    await expect(x.abrirComplemento({ carpeta: en('nada') })).rejects.toMatchObject({
      codigo: 'extensiones.no_valido',
    });
    await plugin();
    await symlink(en('nada'), en('p', 'enlace'), 'junction');
    await expect(x.abrirComplemento({ carpeta: en('p') })).rejects.toMatchObject({
      codigo: 'extensiones.con_enlaces',
    });
    expect(await leerCatalogo(en('p'))).toEqual([]);
  });

  it('separa el comando sin consola', () => {
    expect(separarComando('node "a b.js" --x \'y z\'')).toEqual(['node', 'a b.js', '--x', 'y z']);
    for (const c of ['a | b', 'a && b', 'a $(x)', 'a > b', 'node "a', ''])
      expect(separarComando(c)).toBeNull();
  });
});

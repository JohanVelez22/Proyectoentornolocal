import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  COMANDO_INSTALAR_OHMYBASH,
  COMANDO_INSTALAR_OHMYZSH,
  FIJADO_OHMYBASH,
  FIJADO_OHMYZSH,
  PromptWsl,
  type DepsPromptWsl,
} from '../src/herramientas/promptWsl';
import type { ResultadoWsl } from '../src/plataforma/wslWin';
import { carpetaTemporal } from './temporales';

// G2t: Oh My Zsh / Oh My Bash dentro de WSL. Todo con dobles: la «distribución» es una carpeta
// temporal y el ejecutor es un espía; nunca se lanza wsl.exe ni se toca un WSL real.
const WSL_EXE = 'C:\\Windows\\System32\\wsl.exe';
const LISTA: ResultadoWsl = {
  estado: 'listo',
  ruta: WSL_EXE,
  distribuciones: [
    { nombre: 'Ubuntu', porDefecto: true, estado: 'Running', version: 2, interna: false },
    { nombre: 'Debian', porDefecto: false, estado: 'Stopped', version: 2, interna: false },
    { nombre: 'docker-desktop', porDefecto: false, estado: 'Running', version: 2, interna: true },
  ],
};
const ZSHRC = [
  'export ZSH="$HOME/.oh-my-zsh"',
  'ZSH_THEME="robbyrussell"',
  'source $ZSH/oh-my-zsh.sh',
  '',
].join('\n');

let raiz: string;
let lista: ResultadoWsl;
let salidaSonda: string;
let modoArchivo: string;
let ejecutar: ReturnType<typeof vi.fn<DepsPromptWsl['ejecutar']>>;
let svc: PromptWsl;

const esInstalador = (args: string[]): boolean => (args[5] ?? '').includes('git init');

const home = (u = 'johan'): string => path.join(raiz, 'Ubuntu', 'home', u);

async function crearUsuario(u = 'johan', conOmz = true): Promise<void> {
  await mkdir(home(u), { recursive: true });
  if (conOmz) {
    await mkdir(path.join(home(u), '.oh-my-zsh', 'themes'), { recursive: true });
    for (const t of ['robbyrussell', 'agnoster', 'ys']) {
      await writeFile(path.join(home(u), '.oh-my-zsh', 'themes', `${t}.zsh-theme`), '# tema');
    }
    await writeFile(path.join(home(u), '.oh-my-zsh', 'themes', 'README.md'), 'x');
    await writeFile(path.join(home(u), '.zshrc'), ZSHRC);
  }
}

beforeEach(async () => {
  raiz = await carpetaTemporal('pel-wsl-');
  lista = LISTA;
  salidaSonda = 'johan\nzsh\nbash\ngit\n';
  modoArchivo = '600';
  // args[5] es el comando que corre dentro de la distro: usuario, modo, chmod, instalador o sonda.
  ejecutar = vi.fn<DepsPromptWsl['ejecutar']>(async (_a, args) => {
    const c = args[5] ?? '';
    if (esInstalador(args)) return { codigo: 0, salida: 'ok' };
    if (c === 'id -un') return { codigo: 0, salida: 'johan\n' };
    if (c.startsWith('stat ')) return { codigo: 0, salida: `${modoArchivo}\n` };
    if (c.startsWith('chmod ')) return { codigo: 0, salida: '' };
    return { codigo: 0, salida: salidaSonda };
  });
  svc = new PromptWsl({
    listar: async () => lista,
    raiz: (d) => path.join(raiz, d),
    ejecutar,
    ahora: () => new Date(2026, 10, 30, 12, 0, 0),
  });
});

describe('estado y detalle', () => {
  it('sin WSL o sin distribuciones lo dice; las internas de Docker no se ofrecen', async () => {
    lista = { estado: 'no-disponible', ruta: null, distribuciones: [] };
    expect((await svc.estado()).estado).toBe('no-disponible');
    lista = LISTA;
    const e = await svc.estado();
    expect(e.estado).toBe('listo');
    expect(e.distros.map((d) => d.nombre)).toEqual(['Ubuntu', 'Debian']);
  });

  it('detalle: usuarios de /home, programas de la sonda constante y qué hay instalado por usuario', async () => {
    await crearUsuario('johan');
    await crearUsuario('maria', false);
    await mkdir(path.join(home('maria'), '.oh-my-bash'), { recursive: true });
    await mkdir(path.join(raiz, 'Ubuntu', 'home', 'lost+found'), { recursive: true });
    await mkdir(path.join(raiz, 'Ubuntu', 'etc'), { recursive: true });
    await writeFile(
      path.join(raiz, 'Ubuntu', 'etc', 'passwd'),
      [
        'root:x:0:0:root:/root:/bin/bash',
        'johan:x:1000:1000:,,,:/home/johan:/usr/bin/zsh',
        'maria:x:1001:1001::/home/maria:/bin/bash',
        'malo:x:1002:1002::/home/malo',
      ].join('\n'),
    );
    const d = await svc.detalle('Ubuntu');
    expect(d.usuarios.map((u) => [u.nombre, u.shell])).toEqual([
      ['johan', 'zsh'],
      ['maria', 'bash'],
    ]);
    expect(d).toMatchObject({
      distro: 'Ubuntu',
      predeterminado: 'johan',
      herramientas: { zsh: true, bash: true, git: true },
    });
    expect(d.usuarios.map((u) => [u.nombre, u.ohMyZsh, u.ohMyBash])).toEqual([
      ['johan', true, false],
      ['maria', false, true],
    ]);
    // La sonda es un comando CONSTANTE dentro de la distribución pedida, sin nada del usuario.
    const [exe, args] = ejecutar.mock.calls[0]!;
    expect(exe).toBe(WSL_EXE);
    expect(args.slice(0, 5)).toEqual(['-d', 'Ubuntu', '--exec', 'sh', '-c']);
    expect(args).toHaveLength(6);
  });

  it('un shell sin zsh se nota; una sonda que falla deja todo en falso sin romper', async () => {
    await crearUsuario();
    salidaSonda = 'johan\nbash\n';
    expect((await svc.detalle('Ubuntu')).herramientas).toEqual({
      zsh: false,
      bash: true,
      git: false,
    });
    ejecutar.mockRejectedValueOnce(new Error('no'));
    const d = await svc.detalle('Ubuntu');
    expect(d.predeterminado).toBeNull();
    expect(d.herramientas.zsh).toBe(false);
  });

  it('el tema actual sale del bloque marcado de cada archivo', async () => {
    await crearUsuario();
    const v = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster');
    await svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster', v.huellaBase, v.huella, true);
    const u = (await svc.detalle('Ubuntu')).usuarios[0]!;
    expect(u.zshrc).toEqual({ existe: true, tema: 'agnoster', anterior: { tema: null } });
    expect(u.bashrc).toEqual({ existe: false, tema: null, anterior: null });
  });

  it('distribución fuera de la lista (o interna, o con otro texto): wsl.distro_invalida', async () => {
    for (const malo of ['Otra', 'docker-desktop', 'Ubuntu; calc', '', 5, null, '../Ubuntu']) {
      await expect(svc.detalle(malo as never)).rejects.toMatchObject({
        codigo: 'wsl.distro_invalida',
      });
    }
  });
});

describe('instalar el framework (clon de un commit fijado dentro de la distribución)', () => {
  beforeEach(async () => {
    await crearUsuario('johan', false);
  });

  it('el comando es una constante y solo cambia el nombre de la distribución', async () => {
    const r = await svc.comando('ohmyzsh', 'Debian');
    expect(r.ejecutable).toBe(WSL_EXE);
    // `--exec`: sin la shell de inicio de la distribución (que expandiría `$`).
    expect(r.args).toEqual(['-d', 'Debian', '--exec', 'sh', '-c', COMANDO_INSTALAR_OHMYZSH]);
    // Lo que se muestra es EXACTAMENTE lo que se ejecuta.
    expect(r.comando).toBe(`wsl.exe -d Debian --exec sh -c '${COMANDO_INSTALAR_OHMYZSH}'`);
    const b = await svc.comando('ohmybash', 'Ubuntu');
    expect(b.args).toEqual(['-d', 'Ubuntu', '--exec', 'sh', '-c', COMANDO_INSTALAR_OHMYBASH]);
    expect(b.comando).toBe(`wsl.exe -d Ubuntu --exec sh -c '${COMANDO_INSTALAR_OHMYBASH}'`);
  });

  it('el instalador clona un commit FIJADO y lo verifica: sin curl, wget ni «| sh»', () => {
    expect(FIJADO_OHMYZSH).toMatch(/^[0-9a-f]{40}$/);
    expect(FIJADO_OHMYBASH).toMatch(/^[0-9a-f]{40}$/);
    const casos: [string, string, string, string][] = [
      [
        COMANDO_INSTALAR_OHMYZSH,
        FIJADO_OHMYZSH,
        'https://github.com/ohmyzsh/ohmyzsh.git',
        'templates/zshrc.zsh-template',
      ],
      [
        COMANDO_INSTALAR_OHMYBASH,
        FIJADO_OHMYBASH,
        'https://github.com/ohmybash/oh-my-bash.git',
        'templates/bashrc.osh-template',
      ],
    ];
    for (const [k, sha, url, plantilla] of casos) {
      expect(k).not.toMatch(/curl|wget|\|\s*(?:ba)?sh|master|raw\.githubusercontent/);
      expect(k).not.toMatch(/[`']|\$\{|&&/);
      expect(k.startsWith('set -e; [ ! -e ~/.oh-my-')).toBe(true);
      expect(k).toContain(`git fetch -q --depth 1 ${url} ${sha}`);
      expect(k).toContain(`[ "$(git rev-parse HEAD)" = ${sha} ]`);
      expect(k).toContain(plantilla);
      // el SHA solo aparece donde debe (pedirlo y verificarlo)
      expect(k.split(sha)).toHaveLength(3);
    }
  });

  it('sin confirmado === true exacto no ejecuta nada', async () => {
    for (const malo of [false, undefined, 1, 'true', {}]) {
      await expect(svc.instalar('ohmyzsh', 'Ubuntu', malo)).rejects.toMatchObject({
        codigo: 'wsl.sin_confirmar',
      });
    }
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it('programa o distribución no válidos: no ejecuta nada', async () => {
    await expect(svc.instalar('ohmyfish' as never, 'Ubuntu', true)).rejects.toMatchObject({
      codigo: 'ia.argumento_invalido',
    });
    for (const d of ['Otra', 'docker-desktop', 'Ubuntu && calc']) {
      await expect(svc.instalar('ohmyzsh', d, true)).rejects.toMatchObject({
        codigo: 'wsl.distro_invalida',
      });
    }
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it('faltan programas (zsh, git): lo dice y no ejecuta el instalador', async () => {
    salidaSonda = 'johan\nbash\n';
    await expect(svc.instalar('ohmyzsh', 'Ubuntu', true)).rejects.toMatchObject({
      codigo: 'herramientas.wsl_faltan_requisitos',
      datos: { faltan: 'zsh, git' },
    });
    expect(ejecutar).toHaveBeenCalledTimes(1); // solo la sonda
  });

  it('con todo listo ejecuta EXACTAMENTE wsl.exe -d <distro> --exec sh -c <constante>', async () => {
    const r = await svc.instalar('ohmybash', 'Debian', true);
    expect(r.estado).toBe('instalado');
    const [exe, args, plazo] = ejecutar.mock.calls.at(-1)!;
    expect(exe).toBe(WSL_EXE);
    expect(args).toEqual(['-d', 'Debian', '--exec', 'sh', '-c', COMANDO_INSTALAR_OHMYBASH]);
    expect(plazo).toBeGreaterThanOrEqual(60_000);
  });

  it('si ya está instalado para el usuario predeterminado, no vuelve a ejecutarlo', async () => {
    await crearUsuario('johan', true);
    const r = await svc.instalar('ohmyzsh', 'Ubuntu', true);
    expect(r.estado).toBe('ya-instalado');
    expect(ejecutar).toHaveBeenCalledTimes(1);
  });

  it('el instalador falla: error del catálogo con el código de salida', async () => {
    ejecutar.mockImplementation(async (_a, args) =>
      esInstalador(args)
        ? { codigo: 7, salida: 'fatal: no resuelve github.com' }
        : { codigo: 0, salida: salidaSonda },
    );
    await expect(svc.instalar('ohmyzsh', 'Ubuntu', true)).rejects.toMatchObject({
      codigo: 'herramientas.wsl_instalacion_fallo',
      datos: { codigo: 7 },
    });
  });

  it('un solo instalador a la vez', async () => {
    let soltar!: () => void;
    const espera = new Promise<void>((r) => (soltar = r));
    ejecutar.mockImplementation(async (_a, args) => {
      if (esInstalador(args)) await espera;
      return { codigo: 0, salida: salidaSonda };
    });
    const primera = svc.instalar('ohmyzsh', 'Ubuntu', true);
    await vi.waitFor(() => expect(ejecutar.mock.calls.some((c) => esInstalador(c[1]))).toBe(true));
    await expect(svc.instalar('ohmyzsh', 'Ubuntu', true)).rejects.toMatchObject({
      codigo: 'wsl.ocupado',
    });
    soltar();
    await primera;
  });
});

describe('tema en ~/.zshrc con el patrón de archivos ajenos', () => {
  beforeEach(async () => {
    await crearUsuario();
  });

  it('lista los temas instalados (solo nombres válidos)', async () => {
    expect(await svc.temas('Ubuntu', 'johan', 'ohmyzsh')).toEqual([
      'agnoster',
      'robbyrussell',
      'ys',
    ]);
    expect(await svc.temas('Ubuntu', 'johan', 'ohmybash')).toEqual([]);
  });

  it('vista previa no escribe; aplicar copia con fecha, escribe atómico y deja el resto igual', async () => {
    const v = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster');
    expect(v.cambia).toBe(true);
    expect(v.ruta).toBe(path.join(home(), '.zshrc'));
    expect(v.diff.some((l) => l.tipo === 'agrega' && l.texto === 'ZSH_THEME="agnoster"')).toBe(
      true,
    );
    expect(await readFile(v.ruta, 'utf8')).toBe(ZSHRC);
    const r = await svc.aplicarTema(
      'Ubuntu',
      'johan',
      'ohmyzsh',
      'agnoster',
      v.huellaBase,
      v.huella,
      true,
    );
    expect(r.respaldo).toMatch(/\.zshrc\.wolfcore-20261130-120000\.bak$/);
    expect(await readFile(r.respaldo!, 'utf8')).toBe(ZSHRC);
    const nuevo = await readFile(v.ruta, 'utf8');
    expect(nuevo).toBe(v.despues);
    expect(nuevo).not.toContain('\r');
  });

  it('quitar borra solo el bloque; Deshacer vuelve a la última copia', async () => {
    const v = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'ys');
    await svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', 'ys', v.huellaBase, v.huella, true);
    const q = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', null);
    expect(q.despues).toBe(ZSHRC);
    await svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', null, q.huellaBase, q.huella, true);
    expect(await readFile(q.ruta, 'utf8')).toBe(ZSHRC);
    const d = await svc.deshacerVista('Ubuntu', 'johan', 'ohmyzsh');
    expect(d.despues).toContain('ZSH_THEME="ys"');
    await svc.deshacer('Ubuntu', 'johan', 'ohmyzsh', d.huellaBase, d.huella, true);
    expect(await readFile(q.ruta, 'utf8')).toContain('ZSH_THEME="ys"');
  });

  it('solo el usuario predeterminado: el de otra persona de la distribución se rechaza sin escribir', async () => {
    await crearUsuario('maria');
    for (const f of [
      () => svc.vistaTema('Ubuntu', 'maria', 'ohmyzsh', 'agnoster'),
      () => svc.temas('Ubuntu', 'maria', 'ohmyzsh'),
      () => svc.aplicarTema('Ubuntu', 'maria', 'ohmyzsh', 'agnoster', 'a', 'b', true),
      () => svc.deshacer('Ubuntu', 'maria', 'ohmyzsh', 'a', 'b', true),
    ]) {
      await expect(f()).rejects.toMatchObject({ codigo: 'ia.argumento_invalido' });
    }
    expect(await readFile(path.join(home('maria'), '.zshrc'), 'utf8')).toBe(ZSHRC);
    // Si la sonda no dice quién es, tampoco se escribe.
    ejecutar.mockImplementation(async () => ({ codigo: 1, salida: '' }));
    const otro = new PromptWsl({
      listar: async () => lista,
      raiz: (d) => path.join(raiz, d),
      ejecutar,
    });
    await expect(otro.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'ys')).rejects.toMatchObject({
      codigo: 'ia.argumento_invalido',
    });
  });

  it('lee el modo del archivo antes de escribir y lo devuelve después con un comando constante', async () => {
    modoArchivo = '600';
    const pasos: string[] = [];
    const base = ejecutar.getMockImplementation()!;
    ejecutar.mockImplementation(async (a, args, p) => {
      pasos.push(args[5] ?? '');
      return base(a, args, p);
    });
    const dentro = new PromptWsl({
      listar: async () => lista,
      raiz: (d) => path.join(raiz, d),
      ejecutar,
      ganchos: { antesDeReemplazar: async () => void pasos.push('<escribe>') },
    });
    const v = await dentro.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'ys');
    pasos.length = 0;
    const r = await dentro.aplicarTema(
      'Ubuntu',
      'johan',
      'ohmyzsh',
      'ys',
      v.huellaBase,
      v.huella,
      true,
    );
    expect(r.modo).toBe('restaurado');
    expect(pasos.filter((p) => p !== 'id -un')).toEqual([
      'stat -c %a ~/.zshrc',
      '<escribe>',
      'chmod 600 ~/.zshrc',
    ]);
    const chmod = ejecutar.mock.calls.find((c) => (c[1][5] ?? '').startsWith('chmod'))!;
    expect(chmod[0]).toBe(WSL_EXE);
    expect(chmod[1]).toEqual(['-d', 'Ubuntu', '--exec', 'sh', '-c', 'chmod 600 ~/.zshrc']);
  });

  it('un modo que no son 3 o 4 cifras octales no se usa; sin cambio o si falla, no rompe la escritura', async () => {
    for (const malo of ['600; calc', '$(x)', '99', '12345', '']) {
      modoArchivo = malo;
      const v = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'ys');
      const r = await svc.aplicarTema(
        'Ubuntu',
        'johan',
        'ohmyzsh',
        'ys',
        v.huellaBase,
        v.huella,
        true,
      );
      expect(r).toMatchObject({ cambiado: true, modo: 'no-aplica' });
      await svc.aplicarTema(
        'Ubuntu',
        'johan',
        'ohmyzsh',
        null,
        (await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', null)).huellaBase,
        (await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', null)).huella,
        true,
      );
    }
    expect(ejecutar.mock.calls.some((c) => (c[1][5] ?? '').startsWith('chmod'))).toBe(false);
    // chmod que falla: el archivo ya está escrito y se avisa.
    modoArchivo = '640';
    const base = ejecutar.getMockImplementation()!;
    ejecutar.mockImplementation(async (a, args, p) =>
      (args[5] ?? '').startsWith('chmod') ? { codigo: 1, salida: '' } : base(a, args, p),
    );
    const v = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster');
    const r = await svc.aplicarTema(
      'Ubuntu',
      'johan',
      'ohmyzsh',
      'agnoster',
      v.huellaBase,
      v.huella,
      true,
    );
    expect(r).toMatchObject({ cambiado: true, modo: 'no-restaurado' });
    expect(await readFile(v.ruta, 'utf8')).toBe(v.despues);
  });

  it('Deshacer toca solo el bloque: lo que se cambió fuera después se conserva', async () => {
    const v = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster');
    await svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster', v.huellaBase, v.huella, true);
    const externo = `${(await readFile(v.ruta, 'utf8')).replace('source $ZSH', 'plugins=(git)\nsource $ZSH')}alias ll="ls -l"\n`;
    await writeFile(v.ruta, externo);
    const d = await svc.deshacerVista('Ubuntu', 'johan', 'ohmyzsh');
    expect(d.despues).not.toContain('agnoster');
    expect(d.despues).toContain('plugins=(git)');
    expect(d.despues).toContain('alias ll="ls -l"');
    await svc.deshacer('Ubuntu', 'johan', 'ohmyzsh', d.huellaBase, d.huella, true);
    const final = await readFile(v.ruta, 'utf8');
    expect(final).toBe(
      `${ZSHRC.replace('source $ZSH', 'plugins=(git)\nsource $ZSH')}alias ll="ls -l"\n`,
    );
  });

  it('con un bloque anterior distinto, Deshacer restaura ese bloque (no el archivo entero)', async () => {
    const a = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'ys');
    await svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', 'ys', a.huellaBase, a.huella, true);
    const b = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster');
    await svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster', b.huellaBase, b.huella, true);
    await writeFile(b.ruta, `# nuevo\n${await readFile(b.ruta, 'utf8')}`);
    const d = await svc.deshacerVista('Ubuntu', 'johan', 'ohmyzsh');
    await svc.deshacer('Ubuntu', 'johan', 'ohmyzsh', d.huellaBase, d.huella, true);
    const final = await readFile(b.ruta, 'utf8');
    expect(final.startsWith('# nuevo\n')).toBe(true);
    expect(final).toContain('ZSH_THEME="ys"');
    expect(final).not.toContain('agnoster');
  });

  it('exige confirmado === true y que el archivo siga igual que en la vista', async () => {
    const v = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster');
    for (const malo of [false, undefined, 'true']) {
      await expect(
        svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster', v.huellaBase, v.huella, malo),
      ).rejects.toMatchObject({ codigo: 'herramientas.config_sin_confirmar' });
    }
    await writeFile(path.join(home(), '.zshrc'), `${ZSHRC}# otro\n`);
    await expect(
      svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster', v.huellaBase, v.huella, true),
    ).rejects.toMatchObject({ codigo: 'asistentes.vista_desfasada' });
  });

  it('tema que no está instalado, usuario que no existe o programa raro: argumento inválido', async () => {
    for (const [u, p, t] of [
      ['johan', 'ohmyzsh', 'inventado'],
      ['johan', 'ohmyzsh', '../../etc/passwd'],
      ['root', 'ohmyzsh', 'agnoster'],
      ['../x', 'ohmyzsh', 'agnoster'],
      ['johan', 'ohmyfish', 'agnoster'],
    ]) {
      await expect(
        svc.vistaTema('Ubuntu', u as string, p as never, t as string),
      ).rejects.toMatchObject({ codigo: 'ia.argumento_invalido' });
    }
  });

  it('un .zshrc con CRLF o sin la línea que carga Oh My Zsh no se toca', async () => {
    await writeFile(path.join(home(), '.zshrc'), ZSHRC.replace(/\n/g, '\r\n'));
    await expect(svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster')).rejects.toMatchObject({
      codigo: 'agentes.config_ilegible',
    });
    await writeFile(path.join(home(), '.zshrc'), 'ZSH_THEME="x"\n');
    await expect(svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster')).rejects.toMatchObject({
      codigo: 'agentes.config_ilegible',
    });
  });

  it('Oh My Bash: temas por carpeta y bloque en ~/.bashrc', async () => {
    await mkdir(path.join(home(), '.oh-my-bash', 'themes', 'agnoster'), { recursive: true });
    await writeFile(
      path.join(home(), '.oh-my-bash', 'themes', 'agnoster', 'agnoster.theme.sh'),
      '#',
    );
    await mkdir(path.join(home(), '.oh-my-bash', 'themes', 'vacio'), { recursive: true });
    await writeFile(
      path.join(home(), '.bashrc'),
      'OSH_THEME="font"\nsource "$OSH"/oh-my-bash.sh\n',
    );
    expect(await svc.temas('Ubuntu', 'johan', 'ohmybash')).toEqual(['agnoster']);
    const v = await svc.vistaTema('Ubuntu', 'johan', 'ohmybash', 'agnoster');
    expect(v.ruta).toBe(path.join(home(), '.bashrc'));
    expect(v.despues).toContain('OSH_THEME="agnoster"');
  });

  // «Volver al aspecto anterior»: la pantalla sabe SI hay a qué volver y a qué (para ofrecer el
  // botón solo entonces y decirlo antes de escribir); lo que restaura es solo el bloque marcado.
  it('aspecto anterior: nada antes de aplicar; después, el de antes (sin tema o el tema previo)', async () => {
    const zshrc = async () => (await svc.detalle('Ubuntu')).usuarios[0]!.zshrc;
    expect((await zshrc()).anterior).toBeNull();
    const a = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'ys');
    await svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', 'ys', a.huellaBase, a.huella, true);
    expect(await zshrc()).toMatchObject({ tema: 'ys', anterior: { tema: null } });
    const b = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster');
    await svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster', b.huellaBase, b.huella, true);
    expect(await zshrc()).toMatchObject({ tema: 'agnoster', anterior: { tema: 'ys' } });
    const d = await svc.deshacerVista('Ubuntu', 'johan', 'ohmyzsh');
    expect(d.temaAnterior).toBe('ys');
  });

  it('volver al aspecto anterior deja el archivo EXACTAMENTE como estaba antes de aplicar', async () => {
    const original = await readFile(path.join(home(), '.zshrc'), 'utf8');
    const v = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster');
    await svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster', v.huellaBase, v.huella, true);
    const d = await svc.deshacerVista('Ubuntu', 'johan', 'ohmyzsh');
    expect(d.temaAnterior).toBeNull();
    expect(d.despues).toBe(original);
    const r = await svc.deshacer('Ubuntu', 'johan', 'ohmyzsh', d.huellaBase, d.huella, true);
    expect(r).toMatchObject({ cambiado: true, modo: 'restaurado' });
    expect(await readFile(v.ruta, 'utf8')).toBe(original);
    // Solo wsl.exe con comandos constantes (usuario, modo y chmod): nada más se ejecutó.
    for (const [exe, args] of ejecutar.mock.calls) {
      expect(exe).toBe(WSL_EXE);
      expect(args.slice(0, 5)).toEqual(['-d', 'Ubuntu', '--exec', 'sh', '-c']);
      expect(args[5]).toMatch(
        /^(id -un|stat -c %a ~\/\.zshrc|chmod 600 ~\/\.zshrc|id -un; for .*)$/,
      );
    }
  });

  it('lo que la persona escribió después (fuera y DENTRO de las marcas) no se pierde al volver', async () => {
    const v = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster');
    await svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', 'agnoster', v.huellaBase, v.huella, true);
    const editado = (await readFile(v.ruta, 'utf8'))
      .replace('ZSH_THEME="agnoster"\n', 'ZSH_THEME="agnoster"\nexport EDITOR=nano\n')
      .concat('alias gs="git status"\n');
    await writeFile(v.ruta, editado);
    const d = await svc.deshacerVista('Ubuntu', 'johan', 'ohmyzsh');
    await svc.deshacer('Ubuntu', 'johan', 'ohmyzsh', d.huellaBase, d.huella, true);
    const final = await readFile(v.ruta, 'utf8');
    expect(final).not.toContain('WolfCore Dev');
    expect(final).not.toContain('agnoster');
    expect(final).toBe(
      `${ZSHRC.replace('source $ZSH', 'export EDITOR=nano\nsource $ZSH')}alias gs="git status"\n`,
    );
  });

  it('si el aspecto anterior ya es el de ahora, no se ofrece volver', async () => {
    const v = await svc.vistaTema('Ubuntu', 'johan', 'ohmyzsh', 'ys');
    await svc.aplicarTema('Ubuntu', 'johan', 'ohmyzsh', 'ys', v.huellaBase, v.huella, true);
    // La persona quita el bloque a mano: el archivo ya está como antes de aplicar.
    await writeFile(v.ruta, ZSHRC);
    expect((await svc.detalle('Ubuntu')).usuarios[0]!.zshrc.anterior).toBeNull();
  });
});

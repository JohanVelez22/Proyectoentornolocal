import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  calcularBloqueMarcado,
  envolverBloque,
  hayBloqueMarcado,
  marcaFinBloque,
  marcaInicioBloque,
} from '../src/herramientas/bloqueMarcado';
import {
  IDS_INTEGRACION,
  INTEGRACIONES,
  bloqueIntegracion,
  cuerpoIntegracion,
} from '../src/herramientas/integracionesTerminal';
import {
  COMANDO_OFICIAL_ATUIN,
  COMANDO_OFICIAL_OHMYZSH,
  GESTORES,
  IDS_PIEZA,
  PAQUETE_VALIDO,
  PIEZAS,
  comandoPieza,
  gestoresDe,
} from '../src/herramientas/piezasTerminal';
import {
  TerminalPiezas,
  comandoSondaWsl,
  leerDestino,
  leerSondaWsl,
  lineaTerminalWsl,
  type DepsTerminalPiezas,
} from '../src/herramientas/terminalPiezas';
import {
  buscarEjecutablePiezas,
  comandoInstalarModulo,
  gestoresLocales,
  raicesConfiables,
  versionEjecutable,
  versionDeSalida,
} from '../src/plataforma/piezasTerminalPlat';
import type { ResultadoWsl } from '../src/plataforma/wslWin';

// Personalizar terminal y Utilidades de terminal. Todo simulado: ningún instalador real, ningún
// perfil real ni nada del sistema; los archivos viven en una carpeta temporal.

describe('bloque marcado genérico', () => {
  const bloque = envolverBloque('fzf', ['echo hola']);

  it('lleva las marcas de la pieza, es LF y termina en salto', () => {
    expect(bloque).toBe(
      '# >>> WolfCore Dev: fzf (no editar a mano) >>>\necho hola\n# <<< WolfCore Dev: fzf <<<\n',
    );
  });

  it('crea el archivo, lo agrega al final y es idempotente', () => {
    expect(calcularBloqueMarcado(null, 'fzf', bloque, '.zshrc')).toEqual({
      texto: bloque,
      accion: 'crear',
    });
    const base = 'export A=1\n';
    const r = calcularBloqueMarcado(base, 'fzf', bloque, '.zshrc');
    expect(r.accion).toBe('agregar');
    expect(r.texto.startsWith(`${base}\n${marcaInicioBloque('fzf', true)}`)).toBe(true);
    const otra = calcularBloqueMarcado(r.texto, 'fzf', bloque, '.zshrc');
    expect(otra).toEqual({ texto: r.texto, accion: 'sin_cambios' });
  });

  it('quitar devuelve el archivo byte a byte (con la línea en blanco que puso WolfCore)', () => {
    for (const base of ['export A=1\n', 'export A=1', 'a\r\nb\r\n', '\uFEFFx\n']) {
      const puesto = calcularBloqueMarcado(base, 'zoxide', envolverBloque('zoxide', ['z']), 'f');
      const quitado = calcularBloqueMarcado(puesto.texto, 'zoxide', null, 'f');
      expect(quitado.accion).toBe('quitar');
      expect(quitado.texto.replace(/\r?\n$/, '')).toBe(base.replace(/\r?\n$/, ''));
    }
  });

  it('conserva CRLF y BOM y reemplaza en su sitio', () => {
    const v1 = envolverBloque('bat', ['uno']);
    const v2 = envolverBloque('bat', ['dos']);
    const base = '\uFEFFa\r\nb\r\n';
    const puesto = calcularBloqueMarcado(base, 'bat', v1, 'f').texto;
    expect(puesto.startsWith('\uFEFF')).toBe(true);
    expect(puesto).toContain('\r\nuno\r\n');
    const cambiado = calcularBloqueMarcado(`${puesto}fin\r\n`, 'bat', v2, 'f');
    expect(cambiado.accion).toBe('reemplazar');
    expect(cambiado.texto).toContain('dos\r\n# <<< WolfCore Dev: bat <<<\r\nfin\r\n');
  });

  it('no confunde piezas con nombres parecidos ni toca el bloque de Oh My Posh', () => {
    const omp =
      '# >>> WolfCore Dev: Oh My Posh (no editar a mano) >>>\nx\n# <<< WolfCore Dev: Oh My Posh <<<\n';
    const puesto = calcularBloqueMarcado(omp, 'Historial', envolverBloque('Historial', ['h']), 'p');
    expect(hayBloqueMarcado(puesto.texto, 'Historial')).toBe(true);
    expect(hayBloqueMarcado(puesto.texto, 'Historia')).toBe(false);
    expect(calcularBloqueMarcado(puesto.texto, 'Historial', null, 'p').texto).toBe(omp);
  });

  it('marcas rotas o repetidas: error sin escribir', () => {
    const roto = `${marcaInicioBloque('fzf')}\nx\n`;
    expect(() => calcularBloqueMarcado(roto, 'fzf', bloque, '.zshrc')).toThrowError(
      expect.objectContaining({ codigo: 'ia.reglas_marcas_rotas' }),
    );
    const doble = `${bloque}${bloque}`;
    expect(() => calcularBloqueMarcado(doble, 'fzf', null, '.zshrc')).toThrowError(
      expect.objectContaining({ codigo: 'ia.reglas_marcas_rotas' }),
    );
    const invertido = `${marcaFinBloque('fzf')}\n${marcaInicioBloque('fzf')}\n`;
    expect(() => calcularBloqueMarcado(invertido, 'fzf', bloque, '.zshrc')).toThrowError(
      expect.objectContaining({ codigo: 'ia.reglas_marcas_rotas' }),
    );
  });

  it('rechaza piezas raras y cuerpos no ASCII o con saltos', () => {
    expect(() => envolverBloque('a>>>b\n', ['x'])).toThrowError(
      expect.objectContaining({ codigo: 'ia.argumento_invalido' }),
    );
    expect(() => envolverBloque('fzf', ['café'])).toThrow();
    expect(() => envolverBloque('fzf', ['a\nb'])).toThrow();
  });
});

describe('integraciones', () => {
  it('cada integración da un bloque ASCII en cada archivo que admite (y solo en esos)', () => {
    for (const id of IDS_INTEGRACION) {
      for (const a of ['pwsh7', 'ps5', 'zshrc', 'bashrc', 'gitconfig'] as const) {
        if (INTEGRACIONES[id].archivos.includes(a)) {
          const b = bloqueIntegracion(id, a);
          expect(b.startsWith(marcaInicioBloque(INTEGRACIONES[id].marca))).toBe(true);
          expect(b.endsWith(`${marcaFinBloque(INTEGRACIONES[id].marca)}\n`)).toBe(true);
        } else {
          expect(() => cuerpoIntegracion(id, a)).toThrowError(
            expect.objectContaining({ codigo: 'ia.argumento_invalido' }),
          );
        }
      }
    }
  });

  it('los bloques comprueban que el programa exista antes de usarlo', () => {
    expect(bloqueIntegracion('zoxide', 'zshrc')).toContain('command -v zoxide');
    expect(bloqueIntegracion('zoxide', 'pwsh7')).toContain('Get-Command zoxide');
    expect(bloqueIntegracion('ps-iconos', 'ps5')).toContain(
      'Get-Module -ListAvailable -Name Terminal-Icons',
    );
    expect(bloqueIntegracion('ps-autocompletado', 'pwsh7')).toContain("[version]'2.2.0'");
    expect(bloqueIntegracion('fzf', 'pwsh7')).toContain('PSFzf');
    expect(bloqueIntegracion('atuin', 'zshrc')).toContain('--disable-up-arrow');
    expect(bloqueIntegracion('atuin', 'zshrc')).not.toMatch(/sync|login|register/);
  });

  it('historial sin duplicados en las tres shells', () => {
    expect(bloqueIntegracion('ps-historial', 'pwsh7')).toContain('-HistoryNoDuplicates');
    expect(bloqueIntegracion('historial', 'zshrc')).toContain('HIST_IGNORE_ALL_DUPS');
    expect(bloqueIntegracion('historial', 'bashrc')).toContain('erasedups');
  });

  it('delta va en .gitconfig con secciones de git', () => {
    const b = bloqueIntegracion('delta', 'gitconfig');
    expect(b).toContain('[core]\n\tpager = delta');
    expect(b).toContain('[interactive]\n\tdiffFilter = delta --color-only');
  });
});

describe('catálogo y comandos por gestor', () => {
  it('todos los paquetes del catálogo tienen un nombre válido', () => {
    for (const id of IDS_PIEZA) {
      for (const v of Object.values(PIEZAS[id].paquetes))
        expect(PAQUETE_VALIDO.test(v!)).toBe(true);
    }
  });

  it('winget: id exacto, origen oficial y alcance de usuario (sin UAC)', () => {
    const c = comandoPieza('fzf', 'winget')!;
    expect(c.argv).toEqual([
      'winget',
      'install',
      '--id',
      'junegunn.fzf',
      '--exact',
      '--source',
      'winget',
      '--scope',
      'user',
      '--accept-source-agreements',
      '--accept-package-agreements',
      '--disable-interactivity',
    ]);
    expect(c.sudo).toBe(false);
    expect(comandoPieza('btop', 'winget')!.texto).toContain('aristocratos.btop4win');
  });

  it('apt, dnf y pacman piden sudo; brew no', () => {
    expect(comandoPieza('fd', 'apt')).toMatchObject({
      texto: 'sudo apt-get install fd-find',
      sudo: true,
    });
    expect(comandoPieza('cmatrix', 'dnf')!.texto).toBe('sudo dnf install cmatrix');
    expect(comandoPieza('eza', 'pacman')!.texto).toBe('sudo pacman -S --needed eza');
    expect(comandoPieza('delta', 'brew')).toMatchObject({
      texto: 'brew install git-delta',
      sudo: false,
    });
  });

  it('Galería de PowerShell: solo el usuario actual', () => {
    const c = comandoPieza('terminalIcons', 'psgallery')!;
    expect(c.texto).toBe(
      'Install-Module -Name Terminal-Icons -Scope CurrentUser -Repository PSGallery -Force',
    );
    const m = comandoInstalarModulo(
      'Terminal-Icons',
      c.argv.slice(1),
      { SystemRoot: 'C:\\Windows' },
      null,
    );
    expect(m.ejecutable).toBe('C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe');
    expect(m.args.slice(0, 4)).toEqual(['-NoProfile', '-NonInteractive', '-NoLogo', '-Command']);
    expect(m.args[4]).toBe(
      "Install-Module -Name 'Terminal-Icons' -Scope 'CurrentUser' -Repository 'PSGallery' -Force",
    );
    expect(() => comandoInstalarModulo("x'; rm", [], {}, null)).toThrow();
  });

  it('atuin: apt y dnf oficiales y su script oficial solo para copiar (nunca se ejecuta)', () => {
    expect(comandoPieza('atuin', 'apt')).toMatchObject({
      texto: 'sudo apt-get install atuin',
      sudo: true,
    });
    expect(comandoPieza('atuin', 'dnf')).toMatchObject({ texto: 'sudo dnf install atuin' });
    expect(comandoPieza('atuin', 'pacman')!.texto).toContain('atuin');
    const oficial = comandoPieza('atuin', 'oficial')!;
    expect(oficial.texto).toBe(COMANDO_OFICIAL_ATUIN);
    expect(oficial.texto).toContain('https://setup.atuin.sh');
    expect(oficial.argv).toEqual([]);
    expect(oficial.sudo).toBe(false);
    // Oh My Zsh conserva el suyo.
    expect(comandoPieza('ohmyzsh', 'oficial')!.texto).toBe(COMANDO_OFICIAL_OHMYZSH);
    expect(gestoresDe('atuin')).toEqual(['brew', 'apt', 'dnf', 'pacman', 'oficial']);
  });

  it('Oh My Zsh: solo el comando oficial para copiar; sin gestor no hay comando', () => {
    expect(comandoPieza('ohmyzsh', 'oficial')!.texto).toBe(COMANDO_OFICIAL_OHMYZSH);
    expect(comandoPieza('lavat', 'apt')).toBeNull();
    expect(gestoresDe('lavat')).toEqual([]);
    expect(gestoresDe('psreadline')).toEqual(['psgallery']);
    expect(GESTORES).not.toContain('scoop');
  });

  it('en Windows solo winget es nativo para los efectos: el resto es solo WSL', () => {
    for (const id of [
      'pipes',
      'cbonsai',
      'asciiquarium',
      'ttyClock',
      'cmatrix',
      'lavat',
    ] as const) {
      expect(PIEZAS[id].windows).toBe('wsl');
    }
    expect(PIEZAS.btop.windows).toBe('nativo');
    expect(PIEZAS.atuin.windows).toBe('wsl');
  });
});

describe('detección por plataforma', () => {
  it('gestores locales por ruta fija', () => {
    const existe = (r: string): boolean =>
      ['/usr/bin/apt-get', '/home/linuxbrew/.linuxbrew/bin/brew', '/usr/bin/sudo'].includes(r);
    expect(gestoresLocales('linux', {}, existe)).toEqual({
      winget: null,
      brew: '/home/linuxbrew/.linuxbrew/bin/brew',
      apt: '/usr/bin/apt-get',
      dnf: null,
      pacman: null,
      sudo: '/usr/bin/sudo',
    });
    expect(gestoresLocales('macos', {}, (r) => r === '/opt/homebrew/bin/brew').brew).toBe(
      '/opt/homebrew/bin/brew',
    );
    expect(gestoresLocales('macos', {}, () => true).apt).toBeNull();
  });

  it('busca ejecutables solo en rutas absolutas del PATH y en los enlaces de winget', () => {
    const entorno = { Path: '.;bin;C:\\Herr', LOCALAPPDATA: 'C:\\Users\\u\\AppData\\Local' };
    const hay = new Set([
      'C:\\Users\\u\\AppData\\Local\\Microsoft\\WinGet\\Links\\fzf.exe',
      'bin\\rg.exe',
    ]);
    expect(buscarEjecutablePiezas('fzf', 'windows', entorno, (r) => hay.has(r))).toBe(
      'C:\\Users\\u\\AppData\\Local\\Microsoft\\WinGet\\Links\\fzf.exe',
    );
    expect(buscarEjecutablePiezas('rg', 'windows', entorno, (r) => hay.has(r))).toBeNull();
    expect(
      buscarEjecutablePiezas('fzf', 'linux', { PATH: 'rel:/opt/x' }, (r) => r === '/opt/x/fzf'),
    ).toBe('/opt/x/fzf');
  });

  it('solo pide --version a ejecutables de carpetas de confianza', async () => {
    const entorno = {
      LOCALAPPDATA: 'C:\\Users\\u\\AppData\\Local',
      ProgramFiles: 'C:\\Program Files',
    };
    const ejecutar = vi.fn(async () => ({ codigo: 0, salida: 'ripgrep 14.1.1\n' }));
    expect(raicesConfiables('windows', entorno)).toContain(
      'C:\\Users\\u\\AppData\\Local\\Microsoft\\WinGet',
    );
    expect(
      await versionEjecutable(
        'C:\\Users\\u\\AppData\\Local\\Microsoft\\WinGet\\Links\\rg.exe',
        'windows',
        entorno,
        ejecutar,
      ),
    ).toBe('14.1.1');
    expect(await versionEjecutable('C:\\Temp\\rg.exe', 'windows', entorno, ejecutar)).toBeNull();
    expect(await versionEjecutable('/tmp/rg', 'linux', {}, ejecutar)).toBeNull();
    expect(ejecutar).toHaveBeenCalledTimes(1);
    expect(versionDeSalida('fzf 0.56.3 (brew)')).toBe('0.56.3');
  });

  it('la sonda de WSL es constante y se lee por prefijos', () => {
    const c = comandoSondaWsl();
    expect(c).toContain('command -v "$p"');
    expect(c).not.toMatch(/[`]|\$\(/);
    const s = leerSondaWsl(
      'ana\nx:fzf\nx:apt-get\nf:/usr/share/bash-completion/bash_completion\nd:.oh-my-zsh\n',
      0,
    );
    expect(s.usuario).toBe('ana');
    expect([...s.exes]).toEqual(['fzf', 'apt-get']);
    expect(leerSondaWsl('ana', 1).usuario).toBeNull();
  });

  it('destinos: local o wsl:<distro válida>', () => {
    expect(leerDestino(undefined)).toEqual({ tipo: 'local' });
    expect(leerDestino('wsl:Ubuntu-24.04')).toEqual({ tipo: 'wsl', distro: 'Ubuntu-24.04' });
    for (const malo of ['wsl:', 'wsl:a b', 'wsl:;rm', 'otro', 3]) {
      expect(() => leerDestino(malo)).toThrowError(
        expect.objectContaining({ codigo: 'ia.argumento_invalido' }),
      );
    }
  });

  it('la línea de terminal de WSL solo admite palabras del catálogo', () => {
    expect(lineaTerminalWsl(['sudo', 'apt-get', 'install', 'cmatrix'])).toBe(
      "sudo apt-get install cmatrix; printf '\\n[WolfCore Dev] Enter: '; read wolf_x",
    );
    expect(() => lineaTerminalWsl(['x;rm'])).toThrow();
    expect(() => lineaTerminalWsl(['$(x)'])).toThrow();
  });
});

describe('servicio TerminalPiezas (simulado)', () => {
  let dir: string;
  let inicio: string;
  let docs: string;
  let modulos: string;
  let raizWsl: string;
  let terminal: { cwd: string; comando: string[] }[];
  let ejecutados: { archivo: string; args: string[] }[];

  const WSL: ResultadoWsl = {
    estado: 'listo',
    ruta: 'C:\\Windows\\System32\\wsl.exe',
    distribuciones: [
      { nombre: 'Ubuntu', porDefecto: true, estado: 'Running', version: 2, interna: false },
      { nombre: 'docker-desktop', porDefecto: false, estado: 'Running', version: 2, interna: true },
    ],
  };

  function deps(extra: Partial<DepsTerminalPiezas> = {}): DepsTerminalPiezas {
    return {
      sistema: 'windows',
      inicio,
      documentos: async () => docs,
      rutaPerfilPs: (d, id) =>
        path.join(d, id === 'pwsh7' ? 'PowerShell' : 'WindowsPowerShell', 'perfil.ps1'),
      carpetasModulos: () => [modulos],
      gestores: () => ({
        winget: 'C:\\winget.exe',
        brew: null,
        apt: null,
        dnf: null,
        pacman: null,
        sudo: null,
      }),
      pwsh7: async () => null,
      comandoModulo: (m) => ({
        ejecutable: 'C:\\ps.exe',
        args: ['-Command', `Install-Module ${m}`],
      }),
      buscar: (b) =>
        b === 'fzf'
          ? 'C:\\WinGet\\Links\\fzf.exe'
          : b === 'btop4win'
            ? 'C:\\b\\btop4win.exe'
            : null,
      version: async () => '0.56.3',
      ejecutar: async (archivo, args) => {
        ejecutados.push({ archivo, args });
        if (args.includes('sh')) {
          const cmd = args.at(-1)!;
          if (cmd.startsWith('id -un')) return { codigo: 0, salida: 'ana\nx:cmatrix\nx:apt-get\n' };
          if (cmd.startsWith('stat')) return { codigo: 0, salida: '600\n' };
          return { codigo: 0, salida: '' };
        }
        return { codigo: 0, salida: 'Instalado correctamente' };
      },
      abrirTerminal: async (cwd, comando) => {
        terminal.push({ cwd, comando });
      },
      wsl: {
        listar: async () => WSL,
        raiz: () => raizWsl,
        ejecutar: async (archivo, args) => {
          ejecutados.push({ archivo, args });
          const cmd = args.at(-1)!;
          if (cmd.startsWith('id -un'))
            return { codigo: 0, salida: 'ana\nx:cmatrix\nx:apt-get\nd:.oh-my-zsh\n' };
          if (cmd.startsWith('stat')) return { codigo: 0, salida: '600\n' };
          return { codigo: 0, salida: '' };
        },
      },
      ahora: () => new Date('2026-12-03T10:00:00Z'),
      ...extra,
    };
  }

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'wolf-piezas-'));
    inicio = path.join(dir, 'inicio');
    docs = path.join(inicio, 'Documentos');
    modulos = path.join(dir, 'Modules');
    raizWsl = path.join(dir, 'wsl');
    await mkdir(path.join(docs, 'PowerShell'), { recursive: true });
    await mkdir(path.join(modulos, 'Terminal-Icons', '0.11.0'), { recursive: true });
    await mkdir(path.join(modulos, 'PSReadLine', '2.0.0'), { recursive: true });
    await mkdir(path.join(modulos, 'PSReadLine', '2.3.6'), { recursive: true });
    await mkdir(path.join(raizWsl, 'home', 'ana'), { recursive: true });
    terminal = [];
    ejecutados = [];
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('estado local en Windows: módulos por carpeta, ejecutables y avisos de solo WSL', async () => {
    const e = await new TerminalPiezas(deps()).estado('local');
    const de = (id: string) => e.piezas.find((x) => x.id === id)!;
    expect(e.distros).toEqual(['Ubuntu']);
    expect(e.gestores).toEqual(['winget', 'psgallery']);
    expect(de('terminalIcons')).toMatchObject({ instalado: true, version: '0.11.0' });
    expect(de('psreadline')).toMatchObject({ instalado: true, version: '2.3.6' });
    expect(de('fzf')).toMatchObject({ instalado: true, version: '0.56.3', gestores: ['winget'] });
    expect(de('btop')).toMatchObject({ instalado: true, probar: true });
    expect(de('cmatrix')).toMatchObject({ disponible: 'solo-wsl', gestores: [], probar: false });
    expect(de('lavat').disponible).toBe('solo-wsl');
    expect(e.archivos.map((a) => a.id)).toEqual(['pwsh7', 'ps5', 'gitconfig']);
    expect(ejecutados).toEqual([]);
  });

  it('modo de cada comando: app (winget, Galería), terminal (WSL) y copiar (oficial)', async () => {
    const s = new TerminalPiezas(deps());
    expect(await s.comando('fzf', 'winget', 'local')).toMatchObject({ modo: 'app' });
    expect(await s.comando('psfzf', 'psgallery', 'local')).toMatchObject({ modo: 'app' });
    expect(await s.comando('cmatrix', 'apt', 'wsl:Ubuntu')).toEqual({
      pieza: 'cmatrix',
      gestor: 'apt',
      texto: 'wsl -d Ubuntu -- sudo apt-get install cmatrix',
      modo: 'terminal',
    });
    expect(await s.comando('ohmyzsh', 'oficial', 'wsl:Ubuntu')).toMatchObject({ modo: 'copiar' });
    await expect(s.comando('cmatrix', 'apt', 'local')).rejects.toMatchObject({
      codigo: 'herramientas.pieza_no_disponible',
    });
    await expect(s.comando('fzf', 'scoop', 'local')).rejects.toMatchObject({
      codigo: 'ia.argumento_invalido',
    });
  });

  it('instalar exige confirmado === true y ejecuta winget por su ruta sin shell', async () => {
    const s = new TerminalPiezas(deps());
    await expect(s.instalar('fzf', 'winget', 'local', 'true')).rejects.toMatchObject({
      codigo: 'herramientas.config_sin_confirmar',
    });
    expect(ejecutados).toEqual([]);
    await s.instalar('fzf', 'winget', 'local', true);
    expect(ejecutados).toHaveLength(1);
    expect(ejecutados[0]!.archivo).toBe('C:\\winget.exe');
    expect(ejecutados[0]!.args).toContain('--scope');
    expect(ejecutados[0]!.args).toContain('junegunn.fzf');
  });

  it('con winget, la confirmación dice qué acuerdos se aceptan y el comando es el que se ejecuta', async () => {
    const s = new TerminalPiezas(deps());
    const c = await s.comando('fzf', 'winget', 'local');
    expect(c.acuerdos).toEqual({ nombre: 'fzf', id: 'junegunn.fzf', comando: c.texto });
    expect(c.texto).toContain('--accept-source-agreements');
    expect(c.texto).toContain('--accept-package-agreements');
    await s.instalar('fzf', 'winget', 'local', true);
    expect(c.texto).toBe(['winget', ...ejecutados[0]!.args].join(' '));
    // Sin winget no hay acuerdos que avisar.
    expect((await s.comando('psfzf', 'psgallery', 'local')).acuerdos).toBeUndefined();
  });

  it('lo que pide sudo no se instala en segundo plano: abre una terminal visible', async () => {
    const s = new TerminalPiezas(deps());
    await expect(s.instalar('cmatrix', 'apt', 'wsl:Ubuntu', true)).rejects.toMatchObject({
      codigo: 'herramientas.pieza_requiere_terminal',
    });
    await s.abrirInstalacion('cmatrix', 'apt', 'wsl:Ubuntu', true);
    expect(terminal).toEqual([
      {
        cwd: inicio,
        comando: [
          'C:\\Windows\\System32\\wsl.exe',
          '-d',
          'Ubuntu',
          '--exec',
          'sh',
          '-c',
          "sudo apt-get install cmatrix; printf '\\n[WolfCore Dev] Enter: '; read wolf_x",
        ],
      },
    ]);
    await expect(
      s.abrirInstalacion('cmatrix', 'apt', 'wsl:docker-desktop', true),
    ).rejects.toMatchObject({
      codigo: 'wsl.distro_invalida',
    });
  });

  it('un fallo del gestor es un ErrorWolf con su código', async () => {
    const s = new TerminalPiezas(
      deps({ ejecutar: async () => ({ codigo: 2316632084, salida: 'x' }) }),
    );
    await expect(s.instalar('bat', 'winget', 'local', true)).rejects.toMatchObject({
      codigo: 'herramientas.pieza_instalacion_fallo',
    });
  });

  it('Probar abre una terminal externa con el efecto (WSL) o el monitor (Windows)', async () => {
    const s = new TerminalPiezas(deps());
    await s.probar('cmatrix', 'wsl:Ubuntu');
    await s.probar('btop', 'local');
    expect(terminal.map((t) => t.comando)).toEqual([
      ['C:\\Windows\\System32\\wsl.exe', '-d', 'Ubuntu', '--exec', 'cmatrix'],
      ['C:\\b\\btop4win.exe'],
    ]);
    await expect(s.probar('pipes', 'wsl:Ubuntu')).rejects.toMatchObject({
      codigo: 'herramientas.pieza_no_instalada',
    });
    await expect(s.probar('cmatrix', 'local')).rejects.toMatchObject({
      codigo: 'herramientas.pieza_no_disponible',
    });
  });

  it('perfil de PowerShell: vista previa, aplicar con copia y quitar (idempotente)', async () => {
    const perfil = path.join(docs, 'PowerShell', 'perfil.ps1');
    await writeFile(perfil, '# mío\r\n');
    const s = new TerminalPiezas(deps());
    const v = await s.vista('ps-iconos', 'pwsh7', 'local', 'poner');
    expect(v.cambia).toBe(true);
    expect(
      v.diff.some((l) => l.tipo === 'agrega' && l.texto.includes('Import-Module Terminal-Icons')),
    ).toBe(true);
    await expect(
      s.aplicar('ps-iconos', 'pwsh7', 'local', 'poner', v.huellaBase, v.huella, false),
    ).rejects.toMatchObject({ codigo: 'herramientas.config_sin_confirmar' });
    const r = await s.aplicar('ps-iconos', 'pwsh7', 'local', 'poner', v.huellaBase, v.huella, true);
    expect(r.cambiado).toBe(true);
    expect(r.respaldo).toBeTruthy();
    expect(await readFile(perfil, 'utf8')).toContain(
      '\r\nImport-Module Terminal-Icons'.replace('Import', '  Import'),
    );
    const otra = await s.vista('ps-iconos', 'pwsh7', 'local', 'poner');
    expect(otra.cambia).toBe(false);
    const e = await s.estado('local');
    expect(e.archivos.find((a) => a.id === 'pwsh7')!.bloques).toEqual(['ps-iconos']);
    const q = await s.vista('ps-iconos', 'pwsh7', 'local', 'quitar');
    await s.aplicar('ps-iconos', 'pwsh7', 'local', 'quitar', q.huellaBase, q.huella, true);
    expect(await readFile(perfil, 'utf8')).toBe('# mío\r\n');
  });

  it('la vista previa caduca si el archivo cambia antes de aplicar', async () => {
    const s = new TerminalPiezas(deps());
    const v = await s.vista('delta', 'gitconfig', 'local', 'poner');
    await writeFile(path.join(inicio, '.gitconfig'), '[user]\n\tname = ana\n');
    await expect(
      s.aplicar('delta', 'gitconfig', 'local', 'poner', v.huellaBase, v.huella, true),
    ).rejects.toMatchObject({ codigo: 'asistentes.vista_desfasada' });
  });

  it('WSL: escribe el .zshrc del usuario de la distribución y le devuelve sus permisos', async () => {
    const zshrc = path.join(raizWsl, 'home', 'ana', '.zshrc');
    await writeFile(zshrc, 'source $ZSH/oh-my-zsh.sh\n');
    const s = new TerminalPiezas(deps());
    const e = await s.estado('wsl:Ubuntu');
    expect(e.usuario).toBe('ana');
    expect(e.gestores).toEqual(['apt', 'oficial']);
    expect(e.piezas.find((x) => x.id === 'cmatrix')).toMatchObject({
      instalado: true,
      probar: true,
    });
    expect(e.piezas.find((x) => x.id === 'ohmyzsh')!.instalado).toBe(true);
    expect(e.piezas.find((x) => x.id === 'psreadline')!.disponible).toBe('no');
    const v = await s.vista('zoxide', 'zshrc', 'wsl:Ubuntu', 'poner');
    const r = await s.aplicar(
      'zoxide',
      'zshrc',
      'wsl:Ubuntu',
      'poner',
      v.huellaBase,
      v.huella,
      true,
    );
    expect(r).toMatchObject({ cambiado: true, modo: 'restaurado' });
    expect(await readFile(zshrc, 'utf8')).toContain('eval "$(zoxide init zsh)"');
    const chmod = ejecutados.find((x) => x.args.at(-1)!.startsWith('chmod'));
    expect(chmod!.args.at(-1)).toBe('chmod 600 ~/.zshrc');
    await expect(s.vista('zoxide', 'pwsh7', 'wsl:Ubuntu', 'poner')).rejects.toMatchObject({
      codigo: 'ia.argumento_invalido',
    });
  });

  it('argumentos de la ventana se validan antes de tocar nada', async () => {
    const s = new TerminalPiezas(deps());
    await expect(s.vista('../x', 'zshrc', 'local', 'poner')).rejects.toMatchObject({
      codigo: 'ia.argumento_invalido',
    });
    await expect(s.vista('fzf', '/etc/passwd', 'local', 'poner')).rejects.toMatchObject({
      codigo: 'ia.argumento_invalido',
    });
    await expect(s.vista('fzf', 'zshrc', 'local', 'poner')).rejects.toMatchObject({
      codigo: 'ia.argumento_invalido',
    });
    await expect(s.aplicar('fzf', 'pwsh7', 'local', 'poner', 'x', 'y', true)).rejects.toMatchObject(
      { codigo: 'ia.argumento_invalido' },
    );
  });
});

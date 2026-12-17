import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { COMANDOS_HOME_A_PRO } from '../src/renderer/utilidades/comandosEdicion';
import { pasosHomeAPro } from '../../../packages/core/src/plataforma/edicionProWin';
import { comandoDePaso } from '../../../packages/core/src/plataforma/pasosElevadosWin';

// G3s: Home a Pro. Comprobaciones sobre el código fuente: no se abre ninguna ventana ni se ejecuta nada.
const RAIZ = join(__dirname, '..', '..', '..');
const VUE = readFileSync(
  join(
    RAIZ,
    'apps',
    'desktop',
    'src',
    'renderer',
    'componentes',
    'herramientas',
    'EdicionWindows.vue',
  ),
  'utf8',
);

function fuentes(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    if (n === 'node_modules' || n === 'out' || n === 'release' || n === 'dist') return [];
    const p = join(dir, n);
    return statSync(p).isDirectory() ? fuentes(p) : /\.(ts|vue|mjs|js)$/.test(n) ? [p] : [];
  });
}

const CLAVE_5x5 = /\b[A-Z0-9]{5}(?:-[A-Z0-9]{5}){4}\b/g;
const CLAVE_GENERICA = 'VK7JG-NPHTM-C97JM-9MPGT-3V66T';

describe('Home a Pro: la interfaz', () => {
  it('muestra los comandos que se ejecutan y son los mismos que los del núcleo', () => {
    expect([...COMANDOS_HOME_A_PRO]).toEqual(pasosHomeAPro().map(comandoDePaso));
    expect(VUE).toMatch(/COMANDOS_HOME_A_PRO/);
  });

  it('el cambio solo se manda con el diálogo y la casilla «Entiendo…», con confirmaciones exactas', () => {
    expect(VUE.match(/edicionCambiarAPro\(/g)).toHaveLength(1);
    expect(VUE).toMatch(/edicionCambiarAPro\(true, true\)/);
    expect(VUE).toMatch(/if \(!entiende\.value\) return/);
    expect(VUE).toMatch(/:disabled="!entiende"/);
    expect(VUE).toMatch(/:auto-focus="false"/);
    expect(VUE).toMatch(/:mask-closable="false"/);
    // El botón principal solo abre el diálogo.
    expect(VUE).toMatch(/data-testid="edw-cambiar"[\s\S]*?@click="pedirCambio"/);
    const pedir = /function pedirCambio\(\)[^{]*\{([\s\S]*?)\n\}/.exec(VUE)?.[1] ?? '';
    expect(pedir).not.toMatch(/api\(\)/);
  });

  it('el punto de restauración manda la confirmación exacta y nunca corre solo', () => {
    expect(VUE).toMatch(/edicionPuntoRestauracion\(true\)/);
    const montaje = /onMounted\(([\s\S]*?)\);?\n/.exec(VUE)?.[0] ?? '';
    expect(montaje).not.toMatch(/Punto|Cambiar|crear|cambiar/i);
  });

  it('el aviso de «sin activar» se muestra antes del botón y también dentro del diálogo', () => {
    const aviso = VUE.indexOf('data-testid="edw-aviso"');
    const boton = VUE.indexOf('data-testid="edw-cambiar"');
    expect(aviso).toBeGreaterThan(0);
    expect(aviso).toBeLessThan(boton);
    expect(VUE.match(/\{\{ t\.aviso \}\}/g)).toHaveLength(2);
  });

  it('si ya es Pro solo lo dice: sin botones de cambio', () => {
    const rama = /<p\s+v-else-if="edicion\?\.clase === 'pro'"[\s\S]*?<\/p>/.exec(VUE)?.[0] ?? '';
    expect(rama).toMatch(/edw-ya-pro/);
    expect(rama).not.toMatch(/NButton|@click/);
    // Todo lo accionable cuelga de la rama Home.
    const home = VUE.indexOf('v-if="edicion?.clase === \'home\'"');
    expect(VUE.indexOf('edw-cambiar')).toBeGreaterThan(home);
    expect(VUE.indexOf('edw-punto"')).toBeGreaterThan(home);
  });
});

describe(
  'Home a Pro: nunca otra clave, KMS ni activadores en el código',
  { timeout: 30_000 },
  () => {
    const dirs = [join(RAIZ, 'packages', 'core', 'src'), join(RAIZ, 'apps', 'desktop', 'src')];
    const archivos = dirs.flatMap(fuentes);

    it('la clave genérica es la única clave de 25 caracteres que existe en el código', () => {
      expect(archivos.length).toBeGreaterThan(300);
      const claves = new Set<string>();
      for (const f of archivos) {
        for (const m of readFileSync(f, 'utf8').matchAll(CLAVE_5x5)) claves.add(m[0]);
      }
      expect([...claves]).toEqual([CLAVE_GENERICA]);
    });

    it('ningún archivo del código usa slmgr, /skms, claves KMS (GVLK) ni activadores', () => {
      const PROHIBIDO = /W269N|slmgr|skms|\bkms\b|\/ato\b|activador de |crack/i;
      const malos = archivos
        .filter((f) => !/[\\/]i18n[\\/]/.test(f))
        // `crackTimes` es el nombre del campo de zxcvbn-ts (tiempo estimado para adivinar una
        // contraseña, QA 0.2.2 H-07), no un activador: solo ese identificador exacto se ignora.
        // `crack\\p{L}*` es una palabra que Zen-Pas reconoce para negarse a copiar el programa.
        .filter((f) =>
          PROHIBIDO.test(
            readFileSync(f, 'utf8')
              .replace(/\bcrackTimes\b/g, '')
              .replace('|crack\\\\p{L}*|', '|'),
          ),
        )
        .map((f) => f.slice(RAIZ.length));
      expect(malos).toEqual([]);
    });
  },
);

const TEXTOS_EDICION = [
  'aviso',
  'antesTitulo',
  'antesTexto',
  'puntoBoton',
  'puntoAyuda',
  'puntoCreado',
  'puntoApagada',
  'puntoCancelado',
  'puntoTiempo',
  'puntoFallo',
  'cambiar',
  'releer',
  'dlgTitulo',
  'dlgPasos',
  'dlgClave',
  'dlgReinicio',
  'dlgEntiendo',
  'dlgBoton',
  'resHecho',
  'resCancelado',
  'resTiempo',
  'resFallo',
  'intro',
  'guiaHome',
  'pasos',
  'abrir',
  'sinClaves',
];

describe('textos de Home a Pro en los idiomas', () => {
  it('cada texto existe y el aviso dice lo esencial', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const e = d.herramientas.edicionWindows as Record<string, unknown>;
      for (const k of TEXTOS_EDICION) expect(e[k], `${id}:edicionWindows.${k}`).toBeTruthy();
    }
    expect(diccionarios.es.herramientas.edicionWindows.aviso).toMatch(
      /clave genérica pública de Microsoft.*no es una licencia.*SIN ACTIVAR/s,
    );
  });
});

describe('G3s revisión: puntos de confirmación y comandos', () => {
  it('el punto de restauración solo se manda desde su diálogo', () => {
    expect(VUE.match(/edicionPuntoRestauracion\(/g)).toHaveLength(1);
    expect(VUE).toMatch(/data-testid="edw-punto"[\s\S]*?@click="dialogoPunto = true"/);
    expect(VUE).toMatch(/data-testid="edw-punto-confirmar" @click="crearPunto"/);
  });

  it('el comando que enseña el diálogo de WSL es el del núcleo, para cada distribución y sin ella', async () => {
    const { comandoInstalarWsl } = await import('../src/renderer/utilidades/comandosEdicion');
    const { pasosInstalarWsl, CATALOGO_DISTROS_WSL } =
      await import('../../../packages/core/src/plataforma/wslGuiadoWin');
    for (const d of [null, ...CATALOGO_DISTROS_WSL]) {
      expect(comandoInstalarWsl(d)).toBe(comandoDePaso(pasosInstalarWsl(d)[0]!));
    }
    const wsl = readFileSync(
      join(RAIZ, 'apps', 'desktop', 'src', 'renderer', 'componentes', 'herramientas', 'Wsl.vue'),
      'utf8',
    );
    expect(wsl).toMatch(/comandoInstalarWsl\(/);
    // El reinicio programado se recupera del estado al volver a la vista.
    expect(wsl).toMatch(/reinicioMs\.value = e\.reinicioProgramadoMs/);
    for (const [id, d] of Object.entries(diccionarios)) {
      const w = d.herramientas.wsl as Record<string, unknown>;
      const e = d.herramientas.edicionWindows as Record<string, unknown>;
      for (const k of ['rebHora', 'dlgComando']) expect(w[k], `${id}:${k}`).toBeTruthy();
      for (const k of ['puntoDlgTitulo', 'puntoDlgTexto', 'puntoDlgBoton']) {
        expect(e[k], `${id}:${k}`).toBeTruthy();
      }
    }
  });
});

describe('Home a Pro: versión y Protección del sistema (interfaz)', () => {
  it('lee la protección sin administrador al abrir y nunca crea el punto sola', () => {
    expect(VUE).toMatch(/edicionProteccion\(\)/);
    expect(VUE).toMatch(/edicionAbrirProteccion\(\)/);
    expect(VUE.match(/edicionAbrirProteccion\(/g)).toHaveLength(1);
    // El botón «Abrir» solo llama al abrir por el clic; no hay argumentos desde la ventana.
    expect(VUE).toMatch(/data-testid="edw-prot-abrir"[\s\S]*?@click="abrirProteccion"/);
    expect(VUE).toMatch(/data-testid="edw-prot-releer"[\s\S]*?@click="leerProteccion"/);
  });

  it('con la protección apagada no se puede pedir el punto (no hay UAC)', () => {
    expect(VUE).toMatch(/:disabled="protegidoApagado"/);
    expect(VUE).toMatch(/proteccion\.value\?\.estado === 'apagada'/);
  });

  it('avisa de Home Single Language y muestra la línea de versión', () => {
    expect(VUE).toMatch(/data-testid="edw-solo-idioma"/);
    expect(VUE).toMatch(/data-testid="edw-version"/);
  });

  it('los textos nuevos existen con los mismos pasos en todos los idiomas', () => {
    const base = diccionarios.es.herramientas.edicionWindows;
    expect(base.proteccionPasos).toHaveLength(6);
    expect(base.proteccionPasos.join(' ')).toContain('SystemPropertiesProtection');
    expect(base.proteccionPasos.join(' ')).toMatch(/Activar protección del sistema/);
    for (const [idioma, d] of Object.entries(diccionarios)) {
      const t = d.herramientas.edicionWindows;
      expect(t.proteccionPasos, idioma).toHaveLength(6);
      expect(t.soloIdiomaOpciones, idioma).toHaveLength(3);
      expect(t.compilacion('26300.9974'), idioma).toContain('26300.9974');
      expect(t.puntoReciente.length, idioma).toBeGreaterThan(10);
    }
  });
});

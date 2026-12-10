import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

// G3s: lo que la interfaz de WSL guiado y de Home a Pro no puede hacer, y que sus textos existan en
// los 16 idiomas. Son comprobaciones sobre el código fuente: no se abre ninguna ventana ni se ejecuta nada.
const COMP = join(__dirname, '..', 'src', 'renderer', 'componentes', 'herramientas');
const leer = (n: string): string => readFileSync(join(COMP, n), 'utf8');
const WSL = leer('Wsl.vue');
const EDICION = leer('EdicionWindows.vue');
const REGISTRO = leer('RegistroPasos.vue');

/** El cuerpo de una función del <script setup> (hasta la siguiente función de primer nivel). */
function funcion(codigo: string, nombre: string): string {
  const i = codigo.search(new RegExp(`(async )?function ${nombre}\\(`));
  expect(i, nombre).toBeGreaterThanOrEqual(0);
  const resto = codigo.slice(i);
  const fin = resto.slice(10).search(/\n(async )?function |\n<\/script>/);
  return resto.slice(0, fin < 0 ? undefined : fin + 10);
}

describe('las tres interfaces: lo que no hacen', () => {
  it.each([
    ['Wsl.vue', WSL],
    ['EdicionWindows.vue', EDICION],
    ['RegistroPasos.vue', REGISTRO],
  ])('%s no interpreta HTML, no importa Node ni abre nada por su cuenta', (_n, v) => {
    expect(v).not.toMatch(/v-html|innerHTML/);
    expect(v).not.toMatch(/from 'node:|require\(|child_process|openPath|openExternal/);
    expect(v).not.toMatch(/https?:\/\//);
    expect(v).not.toMatch(/process\.platform/);
  });

  it('nunca se pide nada elevado ni se reinicia al montar o en segundo plano', () => {
    for (const v of [WSL, EDICION]) {
      const montaje = /onMounted\(([\s\S]*?)\);?\n/.exec(v)?.[0] ?? '';
      expect(montaje).not.toMatch(/Instalar|Reiniciar|CambiarAPro|PuntoRestauracion/);
      expect(v).not.toMatch(/setInterval|setTimeout/);
    }
  });
});

describe('WSL guiado: la interfaz', () => {
  it('instalar solo se manda con la casilla marcada y la confirmación exacta (true)', () => {
    expect(WSL).toMatch(/api\(\)\.herramientas\.wslInstalar\(/);
    expect(WSL).toMatch(/eleccion\.value,\s*true/);
    expect(funcion(WSL, 'instalar')).toMatch(/if \(!entiendeInstalar\.value\) return/);
    expect(WSL).toMatch(/:disabled="!entiendeInstalar"/);
    // El diálogo no enfoca el botón peligroso y no se cierra por error al pulsar fuera.
    expect(WSL).toMatch(/:auto-focus="false"/);
    expect(WSL).toMatch(/:mask-closable="false"/);
  });

  it('el botón de instalar solo abre el diálogo: nada se ejecuta sin pasar por él', () => {
    expect(WSL).toMatch(/data-testid="wsl-instalar"[\s\S]*?@click="pedirInstalar"/);
    expect(funcion(WSL, 'pedirInstalar')).not.toMatch(/api\(\)/);
    const usos = WSL.match(/wslInstalar\(/g) ?? [];
    expect(usos).toHaveLength(1);
  });

  it('Opciones de Windows siempre visibles: Características e instalar con PowerShell (por el mismo diálogo)', () => {
    const seccion = /data-testid="wsl-windows"[\s\S]*?<\/section>/.exec(WSL)?.[0] ?? '';
    // Fuera de las secciones condicionales (no lleva v-if) y con los dos botones.
    expect(WSL).toMatch(/<section class="wsl-paso" data-testid="wsl-windows">/);
    expect(seccion).toMatch(
      /data-testid="wsl-caracteristicas"[\s\S]*?@click="abrirCaracteristicas"/,
    );
    expect(seccion).toMatch(/data-testid="wsl-instalar-ps"[\s\S]*?@click="pedirInstalar"/);
    expect(seccion).toContain('comandoActual');
    // P2: la orden va en un BloqueComando, que trae su propio «Copiar».
    expect(seccion).toContain('<BloqueComando :comandos="comandoActual"');
    expect(funcion(WSL, 'abrirCaracteristicas')).toMatch(/wslAbrirCaracteristicas\(\)/);
  });

  it('el reinicio es otra confirmación; «Reiniciar más tarde» no llama a nada', () => {
    const usos = WSL.match(/wslReiniciar\(/g) ?? [];
    expect(usos).toHaveLength(1);
    expect(funcion(WSL, 'reiniciarAhora')).toMatch(/wslReiniciar\(true\)/);
    expect(WSL).toMatch(/data-testid="wsl-reinicio-ahora"[\s\S]*?@click="dialogoReiniciar = true"/);
    expect(WSL).toMatch(/data-testid="wsl-reinicio-confirmar" @click="reiniciarAhora"/);
    const mastarde = /data-testid="wsl-reinicio-mastarde"([\s\S]*?)>\{\{ t\.rebMasTarde/.exec(
      WSL,
    )?.[1];
    expect(mastarde).toBeDefined();
    expect(mastarde).not.toMatch(/api\(\)|wslReiniciar|reiniciarAhora/);
    expect(WSL).toMatch(/wslCancelarReinicio\(\)/);
  });

  it('la distribución sale de la lista que da el núcleo (select), nunca de un campo libre', () => {
    expect(WSL).not.toMatch(/v-model:value="[^"]*"[^>]*type="text"/);
    expect(WSL).toMatch(/wslDistrosOfrecidas\(\)/);
    expect(WSL).not.toMatch(/<NInput/);
  });
});

const TEXTOS_WSL = [
  'comprobar',
  'etapaNoInstalado',
  'etapaVirtualizacionApagada',
  'etapaReinicioPendiente',
  'etapaSinDistribucion',
  'etapaListo',
  'paso1',
  'paso2',
  'paso3',
  'paso4',
  'reqArchivo',
  'reqMotor',
  'reqMaquinaVirtual',
  'reqSubsistema',
  'reqVirtualizacion',
  'reqReinicio',
  'valEncontrado',
  'valNoEncontrado',
  'valResponde',
  'valNoResponde',
  'valActivada',
  'valDesactivada',
  'valSi',
  'valNo',
  'valDesconocido',
  'reqNota',
  'virtApagada',
  'paso2Intro',
  'queInstalar',
  'soloMotor',
  'abrirCaracteristicas',
  'caracteristicasAyuda',
  'instalar',
  'dlgTitulo',
  'dlgInstalara',
  'dlgEfecto',
  'dlgUac',
  'dlgReinicio',
  'dlgEntiendo',
  'dlgBoton',
  'resInstalado',
  'resCancelado',
  'resTiempo',
  'resFallo',
  'rebTitulo',
  'rebTexto',
  'rebMasTarde',
  'rebAhora',
  'rebRecordatorio',
  'rebDlgTitulo',
  'rebDlgTexto',
  'rebDlgBoton',
  'rebProgramado',
  'rebCancelar',
  'rebCancelado',
  'listoTitulo',
  'listoTexto',
  'listoSinDistro',
  'listoPrimera',
];

describe('textos de WSL guiado y del registro en los 16 idiomas', () => {
  it('cada texto existe, no está vacío y el diálogo de reinicio habla de 60 segundos', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const w = d.herramientas.wsl as Record<string, unknown>;
      for (const k of TEXTOS_WSL) expect(w[k], `${id}:wsl.${k}`).toBeTruthy();
      expect(String(w['rebDlgTexto']), id).toMatch(/60/);
      expect(String(w['rebDlgBoton']), id).toMatch(/60/);
      const r = d.herramientas.registroPasos as Record<string, unknown>;
      for (const k of ['titulo', 'ok', 'fallo', 'noEjecutado', 'desconocido']) {
        expect(r[k], `${id}:registroPasos.${k}`).toBeTruthy();
      }
    }
  });
});

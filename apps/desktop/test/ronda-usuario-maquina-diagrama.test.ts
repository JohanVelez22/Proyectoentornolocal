import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';
import { en } from '../src/renderer/i18n/en';
import { es } from '../src/renderer/i18n/es';
import {
  compilacionPhp,
  partirRama,
  sinCompilacion,
} from '../src/renderer/utilidades/versionesCompactas';
import type { FilaVersion } from '../src/renderer/stores/versiones';

type Manejador = (evento: unknown, ...args: unknown[]) => unknown;
type Resultado = { ok: boolean; valor?: unknown; error?: { codigo?: string } };

const R = join(__dirname, '..', 'src', 'renderer');
const leer = (r: string): string => readFileSync(join(R, r), 'utf8');

function montarIpc() {
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn as Manejador) };
  const maquina = {
    estado: vi.fn(async () => ({ estado: 'sin_maquina' })),
    crear: vi.fn(async () => undefined),
    encender: vi.fn(async () => undefined),
    apagar: vi.fn(async () => undefined),
    cancelarOperacion: vi.fn(() => true),
  };
  const nucleo = { eventos: { on: () => () => undefined }, contenedores: { maquina } };
  registrarIpc(
    nucleo as unknown as NucleoIpc,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: () => undefined } },
    {
      elegirCarpeta: vi.fn(),
      elegirArchivo: vi.fn(),
      abrirUrl: vi.fn(),
      abrirGrabadora: vi.fn(),
      abrirCarpeta: vi.fn(),
      copiar: vi.fn(),
      version: vi.fn(),
      guardarArchivo: vi.fn(),
      elegirArchivos: vi.fn(),
    },
    () => true,
  );
  const llamar = async (ruta: string, ...a: unknown[]) =>
    (await canales.get(`entorno:${ruta}`)!({}, ...a)) as Resultado;
  return { maquina, llamar, canales };
}

describe('máquina de Podman: IPC (ronda usuario)', () => {
  it('las rutas existen y ninguna borra ni configura la máquina', () => {
    const { canales } = montarIpc();
    const rutas = RUTAS_IPC.filter((r) => r.startsWith('contenedores.maquina'));
    expect([...rutas].sort()).toEqual(
      [
        'contenedores.maquinaApagar',
        'contenedores.maquinaCancelar',
        'contenedores.maquinaEncender',
        'contenedores.maquinaEstado',
        'contenedores.maquinaPreparar',
      ].sort(),
    );
    for (const r of rutas) {
      expect(canales.has(`entorno:${r}`)).toBe(true);
      expect(r).not.toMatch(/borrar|quitar|eliminar|rm|set|reset|run|exec/i);
    }
  });

  it('preparar (crear) y apagar exigen confirmacion === true; sin ella no llegan al núcleo', async () => {
    const { maquina, llamar } = montarIpc();
    for (const c of [undefined, false, 'true', 1, {}]) {
      expect((await llamar('contenedores.maquinaPreparar', c)).error?.codigo).toBe(
        'contenedores.sin_confirmar',
      );
      expect((await llamar('contenedores.maquinaApagar', c)).error?.codigo).toBe(
        'contenedores.sin_confirmar',
      );
    }
    expect(maquina.crear).not.toHaveBeenCalled();
    expect(maquina.apagar).not.toHaveBeenCalled();
    expect((await llamar('contenedores.maquinaPreparar', true)).ok).toBe(true);
    expect(maquina.crear).toHaveBeenCalledWith(true);
    expect((await llamar('contenedores.maquinaApagar', true)).ok).toBe(true);
    expect((await llamar('contenedores.maquinaEncender')).ok).toBe(true);
    expect((await llamar('contenedores.maquinaCancelar')).valor).toBe(true);
  });

  it('el panel solo pasa `true` desde el botón del diálogo y explica la descarga y WSL', () => {
    const p = leer('componentes/contenedores/PanelMaquinaPodman.vue');
    expect(p).toContain('maquinaPreparar(true)');
    expect(p).toContain('maquinaApagar(true)');
    expect(p).toContain('@positive-click="confirmar"');
    expect(p).toContain('t.avisoCrear');
    expect(p).toContain("api().on('podman:maquina'");
    expect(es.maquinaPodman.avisoCrear).toMatch(/1 GB/);
    expect(es.maquinaPodman.avisoCrear).toMatch(/WSL/);
    expect(en.maquinaPodman.crear).toBe('Create and start the Podman machine');
    const v = leer('vistas/Contenedores.vue');
    expect(v).toContain('<PanelMaquinaPodman');
  });
});

describe('diagrama de la base: elegir tabla y panel (ronda usuario)', () => {
  const dialogo = leer('componentes/DialogoDiagrama.vue');
  const panel = leer('componentes/PanelTablaDiagrama.vue');

  it('el clic no alterna (un segundo evento del mismo gesto ya no quita la marca)', () => {
    expect(dialogo).not.toMatch(/elegida\.value === id \? null : id/);
    expect(dialogo).toMatch(/if \(elegida\.value !== id\) elegir\(id\)/);
  });

  it('el buscador elige y centra la tabla (y la redibuja si no estaba)', () => {
    expect(dialogo).toContain('@update:value="(v: string) => irATabla(v)"');
    expect(dialogo).toContain(':value="elegida ?? diagrama?.foco ?? null"');
    expect(dialogo).toMatch(/fitView\(\{ nodes: \[id\]/);
    expect(dialogo).toContain('rearmar(id, id)');
  });

  it('abre el panel con columnas, índices, relaciones en los dos sentidos y «Ver en Esquema»', () => {
    expect(dialogo).toContain('<PanelTablaDiagrama');
    expect(dialogo).toContain("emit('verEnEsquema', r)");
    for (const k of [
      'p.clavePrimaria',
      'p.claveForanea(',
      'c.porDefecto',
      't.indices',
      'p.referenciaA',
      'p.laReferencian',
      'p.verEnEsquema',
      "emit('ir', f.destino)",
      "emit('ir', f.origen)",
    ]) {
      expect(panel, k).toContain(k);
    }
    // Solo lee lo que ya trajo bd.esquema: ninguna llamada propia.
    expect(panel).not.toMatch(/api\(\)/);
    const bases = leer('vistas/BasesDeDatos.vue');
    expect(bases).toContain('@ver-en-esquema="verEnEsquema"');
    expect(bases).toContain(':tabla-inicial="tablaEsquema"');
    expect(leer('componentes/DialogoEsquema.vue')).toContain('elegir(props.tablaInicial)');
  });

  it('los textos del panel existen en es y en con los mismos parámetros', () => {
    expect(Object.keys(en.panelDiagrama).sort()).toEqual(Object.keys(es.panelDiagrama).sort());
    expect(es.panelDiagrama.claveForanea('clientes.id')).toContain('clientes.id');
    expect(en.panelDiagrama.porDefecto('0')).toContain('0');
  });
});

describe('PHP TS y NTS en la tabla de versiones (ronda usuario)', () => {
  const fila = (version: string, o: Partial<FilaVersion> = {}): FilaVersion =>
    ({
      version,
      instalada: false,
      encendida: false,
      actualizacion: null,
      predeterminada: false,
      huella: 'fuerte',
      instancia: null,
      puerto: null,
      bloqueada: false,
      ...o,
    }) as FilaVersion;

  it('la TS del mismo parche queda a la vista junto a la NTS (no en «anteriores»)', () => {
    const p = partirRama([fila('7.4.33'), fila('7.4.33-ts'), fila('7.4.32')]);
    expect(p.visibles.map((f) => f.version)).toEqual(['7.4.33', '7.4.33-ts']);
    expect(p.anteriores.map((f) => f.version)).toEqual(['7.4.32']);
    expect(compilacionPhp('7.4.33-ts')).toBe('ts');
    expect(compilacionPhp('7.4.33')).toBe('nts');
    expect(sinCompilacion('7.4.33-ts')).toBe('7.4.33');
  });

  it('cada tarjeta dice TS o NTS y la serie 7.4 lleva su nota (sin parches y Visual C++)', () => {
    expect(leer('componentes/GrupoRama.vue')).toContain('data-testid="nota-rama"');
    expect(leer('componentes/FilaVersion.vue')).toContain('textos.versionesAntiguas.compilacion');
    expect(es.versionesAntiguas.notas.php74).toMatch(/Visual C\+\+/);
    expect(es.versionesAntiguas.notas.php74).toMatch(/seguridad/);
  });
});

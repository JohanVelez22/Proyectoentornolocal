import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { VistaExportarProyecto, VistaImportarProyecto } from '../src/shared/api';
import { p11cEs } from '../src/renderer/i18n/p11c/es';
import {
  avisosArchivosExportar,
  balanceImportar,
  bloqueoArchivos,
  bloqueoDominio,
  bloqueoOpciones,
  casillasIniciales,
  casillasPosibles,
  claveNecesaria,
  esArchivoProyecto,
  lineasVista,
  nombreCarpetaValido,
  nombreDeDominio,
  nombreDominioValido,
  opcionesImportarProyecto,
  problemaClaveExportar,
  rutaDestino,
  type EstadoImportarProyecto,
} from '../src/renderer/utilidades/proyectoPortable';

const RENDERER = join(__dirname, '..', 'src', 'renderer');
const fuente = (...r: string[]): string => readFileSync(join(RENDERER, ...r), 'utf8');

function vistaExportar(extra: Partial<VistaExportarProyecto> = {}): VistaExportarProyecto {
  return {
    proyecto: {} as VistaExportarProyecto['proyecto'],
    base: { motor: 'mysql', version: '8.4', nombre: 'tienda', disponible: true, tamanoBytes: 10 },
    git: { remoto: 'https://github.com/yo/tienda.git', rama: 'main' },
    archivos: { total: 7, bytes: 100, excluidos: 3, repositorio: false, plantillasEnv: [] },
    env: { existe: true, ejemplo: 'archivo' },
    bytesEstimados: 110,
    ...extra,
  };
}

describe('exportar un proyecto: lógica del diálogo', () => {
  it('el .env nunca sale marcado y lo que no se puede incluir se desmarca', () => {
    expect(casillasIniciales(null)).toEqual({ archivos: true, base: false, env: false });
    expect(casillasIniciales(vistaExportar())).toEqual({ archivos: true, base: true, env: false });
    const sinNada = vistaExportar({ base: null, env: { existe: false, ejemplo: 'ninguno' } });
    expect(casillasPosibles({ archivos: true, base: true, env: true }, sinNada)).toEqual({
      archivos: true,
      base: false,
      env: false,
    });
  });

  it('la contraseña es obligatoria con el .env y opcional si solo va la base', () => {
    const conEnv = { archivos: true, base: false, env: true };
    const soloBase = { archivos: true, base: true, env: false };
    expect(problemaClaveExportar(conEnv, '', '')).toBe('corta');
    expect(problemaClaveExportar(conEnv, 'corta', 'corta')).toBe('corta');
    expect(problemaClaveExportar(conEnv, 'contraseña larga', 'otra distinta')).toBe('distinta');
    expect(problemaClaveExportar(conEnv, 'contraseña larga', 'contraseña larga')).toBeNull();
    expect(problemaClaveExportar(soloBase, '', '')).toBeNull();
    expect(problemaClaveExportar(soloBase, 'corta', 'corta')).toBe('corta');
  });

  it('la vista previa dice qué entra con cada casilla', () => {
    const v = vistaExportar();
    const claves = (c: Parameters<typeof lineasVista>[1], conClave = false): string[] =>
      lineasVista(v, c, conClave).map((l) => l.clave);
    expect(claves({ archivos: false, base: false, env: false })).toEqual(['datos', 'envEjemplo']);
    expect(claves({ archivos: true, base: true, env: false })).toEqual([
      'datos',
      'archivos',
      'base',
      'envEjemplo',
    ]);
    expect(claves({ archivos: true, base: true, env: true }, true)).toEqual([
      'datos',
      'archivos',
      'baseCifrada',
      'envCifrado',
    ]);
    const conGit = vistaExportar({
      archivos: { total: 9, bytes: 1, excluidos: 0, repositorio: true, plantillasEnv: [] },
    });
    expect(
      lineasVista(conGit, { archivos: true, base: false, env: false }, false).map((l) => l.clave),
    ).toContain('repositorio');
  });
});

describe('exportar: avisos de lo que viaja sin cifrar (N5)', () => {
  const t = p11cEs.ui.portable;

  it('avisa del historial de git cuando la carpeta .git entra', () => {
    const conGit = vistaExportar({
      archivos: { total: 9, bytes: 1, excluidos: 0, repositorio: true, plantillasEnv: [] },
    });
    expect(avisosArchivosExportar(conGit, t)).toEqual([t.avisoHistorial]);
    expect(t.avisoHistorial).toMatch(/historial completo de git/);
    expect(avisosArchivosExportar(vistaExportar(), t)).toEqual([]);
  });

  it('avisa de las plantillas del .env que viajan tal cual, nombrándolas', () => {
    const v = vistaExportar({
      archivos: {
        total: 9,
        bytes: 1,
        excluidos: 0,
        repositorio: false,
        plantillasEnv: ['.env.example', 'docker/.env.sample'],
      },
    });
    const avisos = avisosArchivosExportar(v, t);
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toContain('.env.example, docker/.env.sample');
    expect(avisos[0]).toMatch(/sin cifrar/);
    expect(avisos[0]).not.toContain('{archivos}');
  });

  it('el diálogo los muestra como advertencia mientras «Archivos» esté marcado', () => {
    const d = fuente('componentes', 'DialogoExportarProyecto.vue');
    expect(d).toMatch(
      /<NAlert\s+v-if="casillas\.archivos && avisosArchivos\.length"\s+type="warning"\s+data-aviso-archivos/,
    );
    expect(d).toContain('avisosArchivosExportar(vista.value, tp)');
  });
});

function estado(extra: Partial<EstadoImportarProyecto> = {}): EstadoImportarProyecto {
  const vista = {
    manifiesto: {
      proyecto: { tieneComposer: true, tienePackageJson: false, extension: 'test' },
      base: { motor: 'mysql', version: null, nombre: 'tienda' },
      incluye: {
        archivos: true,
        repositorio: false,
        base: true,
        baseCifrada: true,
        env: 'cifrado',
      },
    },
    dominio: 'tienda-2.test',
    origenes: ['paquete', 'carpeta'],
  } as unknown as VistaImportarProyecto;
  return {
    vista,
    origen: 'paquete',
    carpeta: 'C:\\Proyectos con espacios',
    nombreCarpeta: 'tienda niño',
    nombreDominio: 'tienda-2',
    sufijo: 'test',
    pideConfirmarPublico: false,
    dominioPublico: false,
    restaurarBase: true,
    nombreBase: 'tienda',
    usarEnv: true,
    clave: 'contraseña larga',
    instalarComposer: true,
    instalarNpm: true,
    confirmado: true,
    ...extra,
  };
}

describe('importar un proyecto: lógica del asistente', () => {
  it('valida el nombre de carpeta y el del dominio', () => {
    expect(nombreCarpetaValido('tienda niño')).toBe(true);
    for (const malo of ['', '..', 'a/b', 'a\\b', 'C:', 'x.', ' x', 'nul', 'con.txt']) {
      expect(nombreCarpetaValido(malo), malo).toBe(false);
    }
    expect(nombreDominioValido('tienda-2')).toBe(true);
    expect(nombreDominioValido('api.tienda')).toBe(true);
    for (const malo of ['', '-x', 'x-', 'con espacio', 'ñandú', 'a..b', '../x']) {
      expect(nombreDominioValido(malo), malo).toBe(false);
    }
    expect(nombreDeDominio('Tienda-2.test', 'test')).toBe('tienda-2');
    expect(nombreDeDominio('api.tienda.local', 'local')).toBe('api.tienda');
    expect(rutaDestino('C:\\Proyectos\\', 'tienda')).toBe('C:\\Proyectos\\tienda');
    expect(rutaDestino('/home/yo/proyectos', 'tienda')).toBe('/home/yo/proyectos/tienda');
    expect(esArchivoProyecto('Tienda.WOLFCORE')).toBe(true);
    expect(esArchivoProyecto('tienda.wolfcore.exe')).toBe(false);
  });

  it('cada paso dice por qué no se puede seguir', () => {
    expect(bloqueoArchivos(estado())).toBeNull();
    expect(bloqueoArchivos(estado({ carpeta: null }))).toBe('sin_carpeta');
    expect(bloqueoArchivos(estado({ nombreCarpeta: '../x' }))).toBe('nombre_invalido');
    expect(bloqueoArchivos(estado({ origen: 'carpeta', nombreCarpeta: '' }))).toBeNull();
    expect(bloqueoDominio(estado())).toBeNull();
    expect(bloqueoDominio(estado({ nombreDominio: 'mal dominio' }))).toBe('invalido');
    expect(bloqueoDominio(estado({ sufijo: 'com', pideConfirmarPublico: true }))).toBe(
      'falta_confirmar',
    );
    expect(bloqueoOpciones(estado())).toBeNull();
    expect(bloqueoOpciones(estado({ confirmado: false }))).toBe('falta_confirmar');
    expect(bloqueoOpciones(estado({ clave: '' }))).toBe('falta_clave');
    expect(bloqueoOpciones(estado({ nombreBase: 'mala; DROP' }))).toBe('base_invalida');
    // Sin .env ni base no hace falta la contraseña.
    const sin = estado({ clave: '', usarEnv: false, restaurarBase: false });
    expect(claveNecesaria(sin)).toBe(false);
    expect(bloqueoOpciones(sin)).toBeNull();
  });

  it('arma las opciones: confirmado, sin clave si no hace falta y solo lo que el archivo trae', () => {
    expect(opcionesImportarProyecto(estado())).toEqual({
      origen: 'paquete',
      carpeta: 'C:\\Proyectos con espacios',
      nombreCarpeta: 'tienda niño',
      dominio: 'tienda-2.test',
      restaurarBase: true,
      usarEnv: true,
      clave: 'contraseña larga',
      instalarComposer: true,
      // El proyecto no tiene package.json: no se pide npm aunque la casilla quedara marcada.
      instalarNpm: false,
      confirmado: true,
    });
    const o = opcionesImportarProyecto(
      estado({
        origen: 'carpeta',
        usarEnv: false,
        restaurarBase: false,
        sufijo: 'com',
        pideConfirmarPublico: true,
        dominioPublico: true,
      }),
    );
    expect(o).toMatchObject({ origen: 'carpeta', clave: null, dominioPublico: true });
    expect(o).not.toHaveProperty('nombreCarpeta');
    expect(opcionesImportarProyecto(estado({ nombreBase: 'tienda_2' })).nombreBase).toBe(
      'tienda_2',
    );
  });

  it('el balance distingue listo, con fallos y sin sitio', () => {
    const r = (sitioId: string | null, estadoPaso: 'listo' | 'fallo') =>
      ({ sitioId, pasos: [{ paso: 'archivos', estado: estadoPaso }] }) as never;
    expect(balanceImportar(r('s', 'listo'))).toBe('listo');
    expect(balanceImportar(r('s', 'fallo'))).toBe('parcial');
    expect(balanceImportar(r(null, 'listo'))).toBe('sin_sitio');
  });
});

describe('exportar e importar un proyecto: la interfaz', () => {
  const exportar = fuente('componentes', 'DialogoExportarProyecto.vue');
  const importar = fuente('componentes', 'AsistenteImportarProyecto.vue');
  const proyectos = fuente('vistas', 'Proyectos.vue');
  const tarjeta = fuente('componentes', 'TarjetaProyecto.vue');

  it('la tarjeta ofrece «Exportar proyecto…» y Proyectos el botón de importar y el soltar', () => {
    expect(tarjeta).toContain("key: 'exportar', label: textos.exportarProyecto.menu");
    expect(tarjeta).toContain("emit('exportar', props.sitio)");
    expect(proyectos).toContain('{{ tw.boton }}');
    expect(proyectos).toContain('@drop="alSoltar"');
    expect(proyectos).toContain('data-zona-arrastre');
    expect(proyectos).toContain('api().proyectoPortable.soltado(f)');
    expect(proyectos).toContain('<DialogoExportarProyecto');
    expect(proyectos).toContain('<AsistenteImportarProyecto');
  });

  it('las rutas solo salen de diálogos del proceso principal', () => {
    expect(exportar).toContain('api().proyectoPortable.elegirDestino(');
    expect(importar).toContain('api().proyectoPortable.elegirArchivo()');
    expect(importar).toContain('api().sistema.elegirCarpeta()');
    // Ninguna ruta se escribe a mano: no hay campo de texto ligado al archivo ni a la carpeta.
    for (const f of [exportar, importar]) {
      expect(f).not.toMatch(/v-model:value="(archivo|destino|form\.carpeta)"/);
    }
  });

  it('el .env va con aviso y contraseña, y la contraseña se suelta al terminar', () => {
    expect(exportar).toContain('data-aviso-env');
    expect(exportar).toContain('t.envAviso');
    expect(exportar.match(/type="password"/g)?.length).toBe(2);
    expect(exportar).toMatch(/finally \{\s+exportando\.value = false;\s+soltarClave\(\);/);
    expect(importar).toContain('type="password"');
    expect(importar).toMatch(/finally \{\s+form\.clave = '';/);
    // La contraseña no va a ningún store ni se guarda.
    for (const f of [exportar, importar]) {
      expect(f).not.toMatch(/localStorage|sessionStorage|defineStore/);
    }
  });

  it('importar pide confirmación, reutiliza los requisitos y avisa de que no se ejecutan scripts', () => {
    expect(importar).toContain('<RequisitosProyecto');
    expect(importar).toContain('useRequisitosProyecto<string>(');
    expect(importar).toContain('v-model:checked="form.confirmado"');
    expect(importar).toContain('t.opciones.sinScripts');
    expect(importar).toContain('<SelectorSufijo');
  });
});

describe('textos de exportar e importar un proyecto', () => {
  const IDIOMAS = [
    'es',
    'en',
    'pt',
    'fr',
    'de',
    'it',
    'ru',
    'zh',
    'ja',
    'ko',
    'hi',
    'tr',
    'id',
    'pl',
    'nl',
    'uk',
  ];

  it('los 16 idiomas tienen su módulo y conservan los nombres que no se traducen', () => {
    for (const id of IDIOMAS) {
      const t = fuente('i18n', 'exportarProyecto', `${id}.ts`);
      for (const fijo of ['.wolfcore', '.env', 'WolfCore Dev', 'composer install', 'npm install']) {
        expect(t, `${id}: ${fijo}`).toContain(fijo);
      }
      for (const marcador of ['{version}', '{maximo}', '{dominio}', '{nombre}']) {
        expect(t, `${id}: ${marcador}`).toContain(marcador);
      }
    }
  });

  it('en español se trata de usted', () => {
    const es = fuente('i18n', 'exportarProyecto', 'es.ts');
    expect(es).not.toMatch(/\b(elige|escribe|puedes|tienes|quieres|tu|tus)\b/i);
  });
});

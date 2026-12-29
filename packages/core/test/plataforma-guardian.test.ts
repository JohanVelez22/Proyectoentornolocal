import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * Prueba guardián de la capa Plataforma: fuera de `src/plataforma/` ningún módulo del núcleo
 * depende de Windows a mano. Se revisa el código sin comentarios (los comentarios pueden hablar
 * de Windows). Los datos del catálogo (`catalogo.json`) no se revisan: son por sistema a propósito.
 */
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src');
const PLATAFORMA = path.join(SRC, 'plataforma');

const PROHIBIDOS: { nombre: string; patron: RegExp }[] = [
  { nombre: 'process.platform', patron: /process\.platform/ },
  { nombre: 'path.win32', patron: /path\.win32/ },
  { nombre: 'PowerShell', patron: /\bpowershell\b/i },
  { nombre: 'netsh', patron: /\bnetsh\b/i },
  { nombre: "nombre '.exe'", patron: /\.exe['"`]/i },
];

/**
 * Excepciones explícitas (archivo relativo a src → motivo). Cualquier entrada nueva
 * necesita un motivo escrito aquí y en el informe de la tarea.
 */
const MOTIVO_CREAR_SCRIPTS =
  'Crear scripts: escribe el TEXTO de scripts .bat/.cmd/.ps1 y del lanzador C# (que nombra ' +
  'cmd.exe y powershell.exe) para que la persona los guarde; no detecta el sistema ni ejecuta ' +
  'nada. La ruta de csc.exe sale de plataforma.compiladorCsharp().';
const PERMITIDOS: Record<string, string> = {
  'crearScripts/tipos.ts': MOTIVO_CREAR_SCRIPTS,
  'crearScripts/plantillas.ts': MOTIVO_CREAR_SCRIPTS,
  'crearScripts/ejecutable.ts': MOTIVO_CREAR_SCRIPTS,
  'crearScripts/crearScripts.ts': MOTIVO_CREAR_SCRIPTS,
  // La familia «powershell» de un script (texto); el simulador LEE ese texto sin ejecutar nada.
  'crearScripts/propiasFormato.ts': MOTIVO_CREAR_SCRIPTS,
  'crearScripts/simulador.ts':
    'Consola de prueba de Crear scripts: interpreta en seco el TEXTO de un script .bat/.ps1/.sh ' +
    'para mostrar qué haría; no detecta el sistema, no abre procesos ni ejecuta nada.',
};

/**
 * Excepciones de UNA línea: archivo exacto + patrón exacto + la línea entera (sin espacios a los
 * lados). Cualquier otra línea del mismo archivo, otro patrón u otro archivo sigue vigilado.
 */
const EXCEPCIONES_LINEA: { archivo: string; patron: string; linea: string; motivo: string }[] = [
  {
    archivo: 'chat/codigo.ts',
    patron: 'PowerShell',
    linea: "powershell: 'ps1',",
    motivo:
      'Q11: clave de la tabla lenguaje→extensión de «Guardar como archivo»: es la etiqueta de un ' +
      'bloque de código (```powershell) para sugerir «codigo.ps1»; no ejecuta nada.',
  },
  {
    archivo: 'chat/archivoPedido.ts',
    patron: 'PowerShell',
    linea: 'const ordenes = /^(?:sh|bash|zsh|shell|console|ps1?|powershell|pwsh|bat|batch|cmd)$/i;',
    motivo: 'Etiqueta de lenguaje de un bloque de código Markdown; no ejecuta nada.',
  },
  {
    archivo: 'bd/pgadmin.ts',
    patron: "nombre '.exe'",
    linea: "const exe = path.join(raiz, 'runtime', 'pgAdmin4.exe');",
    motivo:
      'Solo NOMBRA el ejecutable de pgAdmin en Windows para armar su ruta; la rama es de la capa ' +
      'de arriba (recibe el sistema), no detecta nada ni abre procesos. pgAdmin solo viene en el ' +
      'paquete de Windows de PostgreSQL.',
  },
  {
    archivo: 'bd/pgadmin.ts',
    patron: "nombre '.exe'",
    linea: "path.join(raiz, 'python', 'python.exe'),",
    motivo: 'El Python que trae pgAdmin en Windows: misma razón que la línea de arriba.',
  },
  {
    archivo: 'bd/clientesVisuales.ts',
    patron: 'path.win32',
    linea: "const p = sistema === 'win32' ? path.win32 : path.posix;",
    motivo:
      'Arma la ruta del perfil de DBeaver y pgAdmin con el sistema que recibe de la capa de ' +
      'arriba; no detecta nada.',
  },
  {
    archivo: 'bd/clientesVisuales.ts',
    patron: 'path.win32',
    linea: 'const p = path.win32;',
    motivo: 'Rutas del pgAdmin que viene en el paquete de Windows de PostgreSQL; solo las nombra.',
  },
  {
    archivo: 'bd/clientesVisuales.ts',
    patron: "nombre '.exe'",
    linea: "python: p.join(raiz, 'python', 'python.exe'),",
    motivo: 'El Python que trae ese pgAdmin: solo arma su ruta.',
  },
  {
    archivo: 'herramientas/dbeaver.ts',
    patron: "nombre '.exe'",
    linea: "export const EXE_DBEAVER_WIN = 'dbeaver.exe';",
    motivo:
      'Solo NOMBRA el ejecutable de DBeaver en Windows para armar su ruta; el estado recibe el ' +
      'sistema como parámetro, no detecta nada ni abre procesos. DBeaver portátil solo se instala ' +
      'desde el catálogo en Windows.',
  },
];

export function lineaPermitida(archivo: string, patron: string, linea: string): boolean {
  const l = linea.trim();
  return EXCEPCIONES_LINEA.some(
    (e) => e.archivo === archivo && e.patron === patron && e.linea === l,
  );
}

function archivosTs(dir: string): string[] {
  const res: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const ruta = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (ruta !== PLATAFORMA) res.push(...archivosTs(ruta));
    } else if (e.name.endsWith('.ts')) res.push(ruta);
  }
  return res;
}

/** Quita comentarios de bloque y de línea (no los `//` de una URL, que van tras `:`). */
export function sinComentarios(codigo: string): string {
  return (
    codigo
      // Se conservan los saltos para que los números de línea sigan siendo los del archivo.
      .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ''))
      .split('\n')
      .map((l) => l.replace(/(^|[^:'"`\\])\/\/.*$/, '$1'))
      .join('\n')
  );
}

describe('guardián de la capa Plataforma', () => {
  it('quita comentarios sin tocar las URLs', () => {
    expect(sinComentarios("const u = 'https://x'; // powershell")).toBe("const u = 'https://x'; ");
    expect(sinComentarios('/* path.win32 */a')).toBe('a');
  });

  it('detecta cada patrón prohibido', () => {
    const ejemplos = [
      'if (process.platform === "win32") {}',
      'path.win32.join(a, b)',
      "run('powershell', [])",
      "run('netsh', [])",
      "const e = 'php.exe';",
    ];
    for (const [i, ej] of ejemplos.entries()) {
      expect(PROHIBIDOS[i]!.patron.test(sinComentarios(ej))).toBe(true);
    }
  });

  it('la excepción de una línea no cubre otros archivos, patrones ni líneas', () => {
    expect(lineaPermitida('chat/codigo.ts', 'PowerShell', "  powershell: 'ps1',")).toBe(true);
    // Otro archivo con la misma línea.
    expect(lineaPermitida('chat/servicio.ts', 'PowerShell', "powershell: 'ps1',")).toBe(false);
    expect(lineaPermitida('codigo.ts', 'PowerShell', "powershell: 'ps1',")).toBe(false);
    // Otro patrón en el mismo archivo.
    expect(lineaPermitida('chat/codigo.ts', 'netsh', "powershell: 'ps1',")).toBe(false);
    expect(lineaPermitida('chat/codigo.ts', "nombre '.exe'", "const e = 'php.exe';")).toBe(false);
    // Otra línea del mismo archivo que use la palabra (ejecutar, otro valor, más texto).
    expect(lineaPermitida('chat/codigo.ts', 'PowerShell', "run('powershell', [])")).toBe(false);
    expect(lineaPermitida('chat/codigo.ts', 'PowerShell', "powershell: 'exe',")).toBe(false);
    expect(
      lineaPermitida('chat/codigo.ts', 'PowerShell', "powershell: 'ps1', x: run('powershell'),"),
    ).toBe(false);
    // Y el archivo entero no está en la lista de archivos permitidos.
    expect(Object.hasOwn(PERMITIDOS, 'chat/codigo.ts')).toBe(false);
  });

  it('ningún módulo fuera de plataforma/ usa process.platform, path.win32, PowerShell, netsh ni .exe', () => {
    const violaciones: string[] = [];
    for (const archivo of archivosTs(SRC)) {
      const rel = path.relative(SRC, archivo).split(path.sep).join('/');
      if (Object.hasOwn(PERMITIDOS, rel)) continue;
      const lineas = sinComentarios(readFileSync(archivo, 'utf8')).split('\n');
      lineas.forEach((l, i) => {
        for (const p of PROHIBIDOS) {
          if (p.patron.test(l) && !lineaPermitida(rel, p.nombre, l))
            violaciones.push(`${rel}:${i + 1} (${p.nombre}): ${l.trim()}`);
        }
      });
    }
    expect(violaciones).toEqual([]);
  });
});

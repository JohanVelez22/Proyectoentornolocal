import type { TipoSitio } from '../../tipos';
import type { TipoRuntime } from '../../runtimes/runtimes';
import type { ProcesoProyecto } from '../../tipos';
import { nombreEjecutable } from '../../plataforma/sistema';
import type { PasoReceta } from '../config';
import { dominioDe, paso, pasoSitio, type Generador, type PedidoProyecto } from './comun';

/**
 * Plantillas de «Nuevo proyecto» que usan el comando oficial de cada framework (G2e): create-vite,
 * el CLI de Angular o de Nest, django-admin, dotnet new, rails new… Go, Rust (Axum), Express y
 * Next.js no ejecutan nada al generar: escriben su plantilla propia con versiones exactas.
 *
 * Seguridad (revisión opus de la ejecución de generadores):
 * - Los comandos son CONSTANTES de este archivo. Ni la interfaz ni un `wolfcore.yml` pueden traer un
 *   comando: el paso `generar-con-comando` solo recibe el id de la plantilla y el índice del comando.
 * - Lo único variable es `{nombre}` (el nombre del proyecto, ya validado: minúsculas, dígitos y
 *   guiones) y va como un argumento suelto: nunca pasa por una shell.
 * - Se ejecutan por la ruta absoluta del runtime del catálogo (Node, Python, Go, .NET, Ruby) con
 *   `resolverPrograma`; nunca el programa que haya en el PATH del usuario.
 * - Solo en una carpeta vacía (o con el `.venv` que ya creó la receta): nunca pisan un proyecto.
 *
 * Los comandos y sus opciones son los que documenta cada herramienta; hay que confirmarlos contra
 * las versiones actuales al publicar (cambian a menudo) y no se probaron contra los servicios reales.
 */

export type CategoriaPlantilla = 'frontend' | 'backend';

export interface DefPlantillaCli {
  categoria: CategoriaPlantilla;
  /** Nombre de la marca (no se traduce). */
  nombre: string;
  /** Runtime del catálogo que ejecuta los comandos. */
  runtime: Extract<TipoRuntime, 'node' | 'python' | 'go' | 'rust' | 'dotnet' | 'ruby'>;
  /** Comandos de generación, en orden (`{nombre}` se sustituye). El primero necesita la carpeta vacía. */
  comandos: readonly (readonly string[])[];
  /** Textos de los pasos de la receta (uno por comando). */
  titulos: readonly string[];
  /** Instalar las dependencias de Node al final (las herramientas se invocan con «sin instalar»). */
  npmInstall: boolean;
  /**
   * Archivos propios que se añaden tras los comandos. Go, Rust, Express y Next.js son solo esto
   * (sin comandos): sus plantillas escriben los archivos con las dependencias en versión exacta.
   */
  interna?: 'flask' | 'go' | 'rust' | 'express' | 'next' | 'node';
  /** Parche fijo para que el servidor de desarrollo acepte el dominio `.test`. */
  parche?: 'django-hosts' | 'rails-hosts' | 'nest-host';
  tipoSitio: TipoSitio;
  /** Comando del servidor (con `{puerto}`, solo en 127.0.0.1) que Nginx usa como destino. */
  arranque: readonly string[];
  /** Versiones que se piden al sitio: `latest` = la más nueva instalada. */
  runtimes?: Partial<Record<TipoRuntime, string>>;
}

const VITE_DEV = ['npm', 'run', 'dev', '--', '--port', '{puerto}', '--host', '127.0.0.1'] as const;
/** El python del .venv del proyecto (la receta lo pasa a ruta absoluta al guardar el sitio). */
const PY = `.venv\\Scripts\\${nombreEjecutable('python')}`;

export const PLANTILLAS_CLI = {
  react: {
    categoria: 'frontend',
    nombre: 'React',
    runtime: 'node',
    comandos: [['npm', 'create', 'vite@latest', '.', '--', '--template', 'react-ts']],
    titulos: ['Crear el proyecto React (create-vite)'],
    npmInstall: true,
    tipoSitio: 'node',
    arranque: VITE_DEV,
  },
  vue: {
    categoria: 'frontend',
    nombre: 'Vue',
    runtime: 'node',
    comandos: [['npm', 'create', 'vue@latest', '.', '--', '--default']],
    titulos: ['Crear el proyecto Vue (create-vue)'],
    npmInstall: true,
    tipoSitio: 'node',
    arranque: VITE_DEV,
  },
  svelte: {
    categoria: 'frontend',
    nombre: 'Svelte',
    runtime: 'node',
    comandos: [
      [
        'npx',
        '--yes',
        'sv@latest',
        'create',
        '.',
        '--template',
        'minimal',
        '--types',
        'ts',
        '--no-add-ons',
        '--no-install',
      ],
    ],
    titulos: ['Crear el proyecto Svelte (sv create)'],
    npmInstall: true,
    tipoSitio: 'node',
    arranque: VITE_DEV,
  },
  angular: {
    categoria: 'frontend',
    nombre: 'Angular',
    runtime: 'node',
    comandos: [
      [
        'npx',
        '--yes',
        '@angular/cli@latest',
        'new',
        '{nombre}',
        '--directory',
        '.',
        '--defaults',
        '--skip-git',
        '--skip-install',
        '--package-manager',
        'npm',
      ],
    ],
    titulos: ['Crear el proyecto Angular (ng new)'],
    npmInstall: true,
    tipoSitio: 'node',
    arranque: ['npm', 'start', '--', '--port', '{puerto}', '--host', '127.0.0.1'],
  },
  astro: {
    categoria: 'frontend',
    nombre: 'Astro',
    runtime: 'node',
    comandos: [
      [
        'npm',
        'create',
        'astro@latest',
        '.',
        '--',
        '--template',
        'basics',
        '--no-install',
        '--no-git',
        '--yes',
      ],
    ],
    titulos: ['Crear el proyecto Astro (create-astro)'],
    npmInstall: true,
    tipoSitio: 'node',
    arranque: VITE_DEV,
  },
  // Plantilla propia (sin create-next-app): Next, React y React DOM en versión exacta.
  next: {
    categoria: 'frontend',
    nombre: 'Next.js',
    runtime: 'node',
    comandos: [],
    titulos: [],
    npmInstall: true,
    interna: 'next',
    tipoSitio: 'node',
    arranque: ['npm', 'run', 'dev', '--', '-p', '{puerto}', '-H', '127.0.0.1'],
  },
  nuxt: {
    categoria: 'frontend',
    nombre: 'Nuxt',
    runtime: 'node',
    comandos: [
      [
        'npx',
        '--yes',
        'nuxi@latest',
        'init',
        '.',
        '--template',
        'minimal',
        '--no-install',
        '--no-gitInit',
        '--packageManager',
        'npm',
        '--force',
      ],
    ],
    titulos: ['Crear el proyecto Nuxt (nuxi init)'],
    npmInstall: true,
    tipoSitio: 'node',
    arranque: ['npm', 'run', 'dev', '--', '--port', '{puerto}', '--host', '127.0.0.1'],
  },
  // Plantilla propia (sin express-generator): Express en versión exacta, solo en 127.0.0.1.
  express: {
    categoria: 'backend',
    nombre: 'Express',
    runtime: 'node',
    comandos: [],
    titulos: [],
    npmInstall: true,
    interna: 'express',
    tipoSitio: 'node',
    // `app.js` lee el puerto de `PORT` y escucha en 127.0.0.1.
    arranque: ['npm', 'start'],
  },
  nest: {
    categoria: 'backend',
    nombre: 'NestJS',
    runtime: 'node',
    comandos: [
      [
        'npx',
        '--yes',
        '@nestjs/cli@latest',
        'new',
        '{nombre}',
        '--directory',
        '.',
        '--package-manager',
        'npm',
        '--skip-git',
        '--skip-install',
      ],
    ],
    titulos: ['Crear el proyecto NestJS (nest new)'],
    npmInstall: true,
    // `src/main.ts` escucha en todas las interfaces: el parche lo deja solo en 127.0.0.1.
    parche: 'nest-host',
    tipoSitio: 'node',
    arranque: ['npm', 'run', 'start:dev'],
  },
  django: {
    categoria: 'backend',
    nombre: 'Django',
    runtime: 'python',
    comandos: [
      ['python', '-m', 'pip', 'install', 'django'],
      ['python', '-m', 'django', 'startproject', '{nombre}', '.'],
    ],
    titulos: ['Instalar Django (pip)', 'Crear el proyecto Django (django-admin startproject)'],
    npmInstall: false,
    parche: 'django-hosts',
    // Un sitio con proceso de Python y proxy: el tipo `fastapi` es el que hoy lo representa.
    tipoSitio: 'fastapi',
    arranque: [PY, 'manage.py', 'runserver', '127.0.0.1:{puerto}', '--noreload'],
  },
  flask: {
    categoria: 'backend',
    nombre: 'Flask',
    runtime: 'python',
    comandos: [['python', '-m', 'pip', 'install', 'flask']],
    titulos: ['Instalar Flask (pip)'],
    npmInstall: false,
    interna: 'flask',
    tipoSitio: 'fastapi',
    arranque: [
      PY,
      '-m',
      'flask',
      '--app',
      'app',
      'run',
      '--host',
      '127.0.0.1',
      '--port',
      '{puerto}',
    ],
  },
  // Plantilla propia (sin `go mod init`): go.mod y main.go con la biblioteca estándar.
  go: {
    categoria: 'backend',
    nombre: 'Go',
    runtime: 'go',
    comandos: [],
    titulos: [],
    npmInstall: false,
    interna: 'go',
    tipoSitio: 'go',
    // El servidor lee el puerto de `PORT`.
    arranque: ['go', 'run', '.'],
    runtimes: { go: 'latest' },
  },
  // Plantilla propia: Axum y Tokio en versión exacta (`=x.y.z`); `cargo run` los descarga al arrancar.
  rust: {
    categoria: 'backend',
    nombre: 'Rust',
    runtime: 'rust',
    comandos: [],
    titulos: [],
    npmInstall: false,
    interna: 'rust',
    tipoSitio: 'rust',
    // El servidor lee el puerto de `PORT`.
    arranque: ['cargo', 'run'],
    runtimes: { rust: 'latest' },
  },
  dotnet: {
    categoria: 'backend',
    nombre: '.NET',
    runtime: 'dotnet',
    comandos: [['dotnet', 'new', 'web', '--name', '{nombre}', '--output', '.', '--no-restore']],
    titulos: ['Crear el proyecto ASP.NET Core (dotnet new)'],
    npmInstall: false,
    tipoSitio: 'aspnet',
    arranque: ['dotnet', 'run', '--urls', 'http://127.0.0.1:{puerto}'],
    runtimes: { dotnet: 'latest' },
  },
  rails: {
    categoria: 'backend',
    nombre: 'Rails',
    runtime: 'ruby',
    comandos: [
      ['ruby', '-S', 'gem', 'install', 'rails', '--no-document'],
      ['ruby', '-S', 'rails', 'new', '.', '--skip-git', '--skip-bundle'],
      ['ruby', '-S', 'bundle', 'install'],
    ],
    titulos: [
      'Instalar Rails (gem install)',
      'Crear el proyecto Rails (rails new)',
      'Instalar las gemas (bundle install)',
    ],
    npmInstall: false,
    parche: 'rails-hosts',
    tipoSitio: 'rails',
    arranque: [
      'ruby',
      '-S',
      'bundle',
      'exec',
      'rails',
      'server',
      '-b',
      '127.0.0.1',
      '-p',
      '{puerto}',
    ],
    runtimes: { ruby: 'latest' },
  },
  // Servidor Node mínimo (asistente de primeros pasos): sin comandos ni paquetes que descargar.
  node: {
    categoria: 'backend',
    nombre: 'Node.js',
    runtime: 'node',
    comandos: [],
    titulos: [],
    npmInstall: false,
    interna: 'node',
    tipoSitio: 'node',
    // El servidor lee el puerto de `PORT`.
    arranque: ['node', 'server.js'],
    runtimes: { node: 'latest' },
  },
} as const satisfies Record<string, DefPlantillaCli>;

export type TipoPlantillaCli = keyof typeof PLANTILLAS_CLI;
export const IDS_PLANTILLA_CLI = Object.keys(PLANTILLAS_CLI) as TipoPlantillaCli[];

export const esPlantillaCli = (id: unknown): id is TipoPlantillaCli =>
  typeof id === 'string' && Object.hasOwn(PLANTILLAS_CLI, id);

/** El servidor del proyecto como proceso supervisado: destino del proxy de Nginx (solo 127.0.0.1). */
function procesoServidor(def: DefPlantillaCli): ProcesoProyecto {
  return {
    id: 'servidor',
    nombre: 'servidor',
    comando: [...def.arranque],
    cwd: 'raiz',
    autoIniciar: true,
    reiniciar: true,
    puerto: null,
    proxy: true,
  };
}

/** Los generadores de las plantillas con comando oficial, por tipo. */
export function generadorCli(id: TipoPlantillaCli): Generador {
  const def: DefPlantillaCli = PLANTILLAS_CLI[id];
  const g: Generador = {
    tipoSitio: def.tipoSitio,
    ...(def.runtimes ? { runtimes: def.runtimes } : {}),
    dominio: dominioDe,
    motorPorDefecto: () => null,
    pasos(p: PedidoProyecto): PasoReceta[] {
      const pasos: PasoReceta[] = [];
      // Con Python el comando necesita el venv ya creado (django-admin y flask viven en él).
      if (def.runtime === 'python')
        pasos.push(paso('python-venv', 'Crear el entorno virtual (.venv)'));
      def.comandos.forEach((_c, i) => {
        const generar = paso('generar-con-comando', def.titulos[i] ?? def.titulos[0]!, {
          plantilla: id,
          indice: i,
          nombre: p.nombre,
        });
        // Django y Rails traen varios: cada paso de una receta lleva su propio id.
        pasos.push(i === 0 ? generar : { ...generar, id: `${generar.id}-${i + 1}` });
      });
      if (def.interna) {
        pasos.push(
          paso('copiar-plantilla-interna', 'Crear los archivos del proyecto', {
            plantilla: def.interna,
            nombre: p.nombre,
          }),
        );
      }
      if (def.npmInstall) {
        pasos.push(
          paso('comando', 'Instalar dependencias de Node (npm install)', {
            comando: ['npm', 'install'],
          }),
        );
      }
      pasos.push(pasoSitio(p, g, { procesos: [procesoServidor(def)] }));
      return pasos;
    },
  };
  return g;
}

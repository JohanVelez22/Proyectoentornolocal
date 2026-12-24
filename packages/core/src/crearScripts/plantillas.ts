/**
 * Plantillas de «Crear scripts»: scripts de ejemplo listos para Windows (.bat/.cmd/.ps1), Linux
 * (.sh) y macOS (.sh/.command), con unos pocos parámetros sencillos.
 *
 * Reglas que estas plantillas no rompen nunca:
 * - Ningún parámetro llega al script sin validar: cada uno tiene su forma (nombre, ruta, número,
 *   hora, URL) y nunca admite comillas, `$`, `%`, `!`, `^`, `&`, `|`, `;`, `<`, `>` ni saltos de
 *   línea. Así, ponga lo que ponga la persona, no se puede colar otra orden en el script.
 * - Las contraseñas nunca van en el script: se explica cómo usar el archivo de opciones del cliente
 *   (`~/.my.cnf`, `~/.pgpass`) o su variable de entorno.
 * - La auditoría de Linux solo LEE. Las que borran (rotación de copias, temporales) lo dicen en su
 *   cabecera y solo tocan lo suyo (archivos con su prefijo, o más antiguos que N días).
 * - Programar una tarea NUNCA se hace aquí: solo se devuelve la orden para que la persona la copie.
 */

import {
  type FamiliaScript,
  type SistemaScript,
  type TipoScript,
  extensionDe,
  familiaDe,
  nombreSencillo,
  tipoDelSistema,
} from './tipos';

export const PLANTILLAS_SCRIPT = [
  'copiaBd',
  'datosPrueba',
  'auditoriaLinux',
  'limpiezaTemporales',
  'respaldoCarpeta',
  'sitioResponde',
  'informeSistema',
] as const;
export type IdPlantillaScript = (typeof PLANTILLAS_SCRIPT)[number];

export const MOTORES_BD_SCRIPT = ['mysql', 'postgresql'] as const;
export type MotorBdScript = (typeof MOTORES_BD_SCRIPT)[number];

export type CampoPlantillaScript =
  | 'motor'
  | 'base'
  | 'usuario'
  | 'servidor'
  | 'puerto'
  | 'carpeta'
  | 'origen'
  | 'dias'
  | 'hora'
  | 'url'
  | 'filas';

export interface ParametrosPlantillaScript {
  motor?: MotorBdScript;
  base?: string;
  usuario?: string;
  servidor?: string;
  puerto?: number;
  carpeta?: string;
  origen?: string;
  dias?: number;
  hora?: string;
  url?: string;
  filas?: number;
}

export interface DefinicionPlantillaScript {
  id: IdPlantillaScript;
  sistemas: readonly SistemaScript[];
  campos: readonly CampoPlantillaScript[];
  /** Se puede programar para que corra sola cada día (se muestra la orden, nunca se programa). */
  programable: boolean;
  /** La plantilla borra algo (siempre lo suyo); la interfaz lo avisa además de los patrones. */
  borra: boolean;
}

const TODOS: readonly SistemaScript[] = ['windows', 'linux', 'macos'];

export const DEFINICIONES_PLANTILLA: Readonly<
  Record<IdPlantillaScript, DefinicionPlantillaScript>
> = {
  copiaBd: {
    id: 'copiaBd',
    sistemas: TODOS,
    campos: ['motor', 'base', 'usuario', 'servidor', 'puerto', 'carpeta', 'dias', 'hora'],
    programable: true,
    borra: true,
  },
  datosPrueba: {
    id: 'datosPrueba',
    sistemas: TODOS,
    campos: ['motor', 'base', 'usuario', 'servidor', 'puerto', 'filas'],
    programable: false,
    borra: false,
  },
  auditoriaLinux: {
    id: 'auditoriaLinux',
    sistemas: ['linux'],
    campos: ['carpeta'],
    programable: false,
    borra: false,
  },
  limpiezaTemporales: {
    id: 'limpiezaTemporales',
    sistemas: TODOS,
    campos: ['dias'],
    programable: false,
    borra: true,
  },
  respaldoCarpeta: {
    id: 'respaldoCarpeta',
    sistemas: TODOS,
    campos: ['origen', 'carpeta', 'dias', 'hora'],
    programable: true,
    borra: true,
  },
  sitioResponde: {
    id: 'sitioResponde',
    sistemas: TODOS,
    campos: ['url'],
    programable: false,
    borra: false,
  },
  informeSistema: {
    id: 'informeSistema',
    sistemas: TODOS,
    campos: ['carpeta'],
    programable: false,
    borra: false,
  },
};

export const LIMITES_PLANTILLA_SCRIPT = {
  dias: { min: 1, max: 365 },
  puerto: { min: 1, max: 65535 },
  filas: { min: 1, max: 500 },
  largoRuta: 240,
  largoNombre: 64,
  largoUrl: 300,
} as const;

/** Valores con los que se abre cada campo (las rutas dependen del sistema). */
export function parametrosPorDefectoScript(
  id: IdPlantillaScript,
  sistema: SistemaScript,
): ParametrosPlantillaScript {
  const win = sistema === 'windows';
  const carpetaDe = (sub: string): string => (win ? `C:\\Respaldos\\${sub}` : `~/respaldos/${sub}`);
  const comunes: ParametrosPlantillaScript = {
    motor: 'mysql',
    base: 'tienda',
    usuario: 'root',
    servidor: '127.0.0.1',
    puerto: 3306,
    dias: 7,
    hora: '02:00',
    filas: 50,
    url: 'https://example.com',
  };
  switch (id) {
    case 'copiaBd':
      return { ...comunes, carpeta: carpetaDe('bd') };
    case 'respaldoCarpeta':
      return {
        ...comunes,
        origen: win ? 'C:\\Proyectos' : '~/proyectos',
        carpeta: carpetaDe('carpetas'),
      };
    case 'auditoriaLinux':
      return { carpeta: '~/auditorias' };
    case 'informeSistema':
      return { carpeta: win ? 'C:\\Informes' : '~/informes' };
    default:
      return comunes;
  }
}

/* ───────────── Validación de parámetros ───────────── */

/** Caracteres que nunca entran en un valor: comillas, variables, redirecciones, controles. */
// eslint-disable-next-line no-control-regex -- se rechazan justo los caracteres de control
const PROHIBIDOS = /["'`$%!^&|;<>*?\x00-\x1f\x7f]/;

const esEntero = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

/** Nombre de base o de usuario: letras, números, guion bajo, guion y punto. */
export const nombreValidoScript = (v: unknown): v is string =>
  typeof v === 'string' &&
  v.length >= 1 &&
  v.length <= LIMITES_PLANTILLA_SCRIPT.largoNombre &&
  /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/.test(v);

/** Servidor: nombre de equipo o IP (sin espacios ni comillas). */
export const servidorValidoScript = (v: unknown): v is string =>
  typeof v === 'string' && v.length <= 253 && /^[A-Za-z0-9]([A-Za-z0-9.:-]*[A-Za-z0-9])?$/.test(v);

/**
 * Ruta para el sistema elegido. Windows: con unidad (`C:\…`). Linux y macOS: absoluta (`/…`) o
 * dentro de la carpeta personal (`~/…`). Sin `..`, sin paréntesis en Windows (rompen los bloques
 * de un .bat) y sin ninguno de los caracteres prohibidos.
 */
export function rutaValidaScript(v: unknown, sistema: SistemaScript): v is string {
  if (typeof v !== 'string' || v.length < 2 || v.length > LIMITES_PLANTILLA_SCRIPT.largoRuta)
    return false;
  if (PROHIBIDOS.test(v) || /(^|[\\/])\.\.([\\/]|$)/.test(v)) return false;
  if (sistema === 'windows') {
    return /^[A-Za-z]:\\[^()/:]*$/.test(v) && !/\\\\/.test(v);
  }
  return /^(\/|~\/)[^\\:()]*$/.test(v) && !v.includes('//');
}

export const horaValidaScript = (v: unknown): v is string =>
  typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

/** URL http(s) sencilla: sin espacios, comillas, `%` ni `!` (se citan igual en las tres familias). */
export const urlValidaScript = (v: unknown): v is string =>
  typeof v === 'string' &&
  v.length <= LIMITES_PLANTILLA_SCRIPT.largoUrl &&
  /^https?:\/\/[A-Za-z0-9.-]+(:\d{1,5})?(\/[A-Za-z0-9._~/?=&+#-]*)?$/.test(v);

export type ResultadoParametrosScript =
  | { ok: true; valores: Required<ParametrosPlantillaScript> }
  | { ok: false; campo: CampoPlantillaScript };

/** Valida solo los campos que usa la plantilla; los demás toman su valor por defecto. */
export function validarParametrosScript(
  id: IdPlantillaScript,
  sistema: SistemaScript,
  entrada: unknown,
): ResultadoParametrosScript {
  const p = (entrada !== null && typeof entrada === 'object' ? entrada : {}) as Record<
    string,
    unknown
  >;
  const base = { ...parametrosPorDefectoScript(id, sistema) } as Record<string, unknown>;
  const valores: Record<string, unknown> = {
    motor: 'mysql',
    base: 'tienda',
    usuario: 'root',
    servidor: '127.0.0.1',
    puerto: 3306,
    carpeta: sistema === 'windows' ? 'C:\\Respaldos' : '~/respaldos',
    origen: sistema === 'windows' ? 'C:\\Proyectos' : '~/proyectos',
    dias: 7,
    hora: '02:00',
    url: 'https://example.com',
    filas: 50,
    ...base,
  };
  for (const campo of DEFINICIONES_PLANTILLA[id].campos) {
    const v = p[campo] === undefined ? valores[campo] : p[campo];
    const ok =
      campo === 'motor'
        ? typeof v === 'string' && (MOTORES_BD_SCRIPT as readonly string[]).includes(v)
        : campo === 'base' || campo === 'usuario'
          ? nombreValidoScript(v)
          : campo === 'servidor'
            ? servidorValidoScript(v)
            : campo === 'puerto'
              ? esEntero(
                  v,
                  LIMITES_PLANTILLA_SCRIPT.puerto.min,
                  LIMITES_PLANTILLA_SCRIPT.puerto.max,
                )
              : campo === 'dias'
                ? esEntero(v, LIMITES_PLANTILLA_SCRIPT.dias.min, LIMITES_PLANTILLA_SCRIPT.dias.max)
                : campo === 'filas'
                  ? esEntero(
                      v,
                      LIMITES_PLANTILLA_SCRIPT.filas.min,
                      LIMITES_PLANTILLA_SCRIPT.filas.max,
                    )
                  : campo === 'hora'
                    ? horaValidaScript(v)
                    : campo === 'url'
                      ? urlValidaScript(v)
                      : rutaValidaScript(v, sistema);
    if (!ok) return { ok: false, campo };
    valores[campo] = v;
  }
  return { ok: true, valores: valores as Required<ParametrosPlantillaScript> };
}

/* ───────────── Citas y comentarios por familia ───────────── */

type Idioma = 'es' | 'en';
const idiomaDe = (i: string): Idioma => (i === 'es' ? 'es' : 'en');

/** Comentario de una línea en la familia del script. */
const comentar = (f: FamiliaScript, texto: string): string =>
  f === 'batch' ? `REM ${texto}` : `# ${texto}`;

/** Asignación de una variable con un valor YA validado. */
function asignar(f: FamiliaScript, nombre: string, valor: string | number): string {
  const v = String(valor);
  if (f === 'batch') return `set "${nombre}=${v}"`;
  if (f === 'powershell')
    return typeof valor === 'number' ? `$${nombre} = ${v}` : `$${nombre} = '${v}'`;
  // `~/…` no se expande entre comillas simples: la carpeta personal va aparte.
  if (v.startsWith('~/')) return `${nombre}="$HOME"'${v.slice(1)}'`;
  return `${nombre}='${v}'`;
}

const SHEBANG: Record<'linux' | 'macos', string> = {
  linux: '#!/usr/bin/env bash',
  macos: '#!/bin/bash',
};

/** Cabecera común: intérprete, título, aviso de revisar y lo que borra. */
function cabecera(
  f: FamiliaScript,
  sistema: SistemaScript,
  lineas: readonly string[],
  idioma: Idioma,
): string[] {
  const revisar =
    idioma === 'es'
      ? 'Generado con WolfCore Dev. Revíselo antes de usarlo.'
      : 'Generated with WolfCore Dev. Review it before using it.';
  const comentarios = [...lineas, revisar].map((l) => comentar(f, l));
  if (f === 'batch') return ['@echo off', 'setlocal', 'chcp 65001 >nul', ...comentarios, ''];
  if (f === 'powershell') return [...comentarios, "$ErrorActionPreference = 'Stop'", ''];
  return [SHEBANG[sistema === 'macos' ? 'macos' : 'linux'], ...comentarios, ''];
}

/* ───────────── Datos inventados ───────────── */

/** Generador pseudoaleatorio con semilla fija: el mismo SQL cada vez (y en las pruebas). */
function aleatorio(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOMBRES = ['Ana', 'Luis', 'Marta', 'Jorge', 'Lucia', 'Pedro', 'Sofia', 'Diego', 'Elena'];
const NOMBRES_2 = ['Carlos', 'Valeria', 'Andres', 'Paula', 'Mateo', 'Laura', 'Hugo', 'Nora'];
const APELLIDOS = ['Garcia', 'Lopez', 'Martinez', 'Perez', 'Gomez', 'Ruiz', 'Diaz', 'Torres'];
const CIUDADES = ['Bogota', 'Madrid', 'Lima', 'Quito', 'Medellin', 'Sevilla', 'Cali', 'Valencia'];
const PRODUCTOS = [
  'Teclado',
  'Raton',
  'Monitor',
  'Portatil',
  'Auriculares',
  'Camara web',
  'Silla',
  'Escritorio',
  'Lampara',
  'Disco SSD',
  'Memoria USB',
  'Altavoz',
];

/**
 * SQL con tres tablas (clientes, productos, pedidos) y filas inventadas. Solo crea: nada de
 * DROP ni DELETE. Los correos usan el dominio reservado `.test`, que no existe en internet.
 */
export function sqlDatosPrueba(motor: MotorBdScript, base: string, filas: number): string[] {
  const r = aleatorio(20261223);
  const elegir = <T>(l: readonly T[]): T => l[Math.floor(r() * l.length)]!;
  const pg = motor === 'postgresql';
  const id = pg ? 'SERIAL PRIMARY KEY' : 'INT AUTO_INCREMENT PRIMARY KEY';
  const nombresTodos = [...NOMBRES, ...NOMBRES_2];
  const nProductos = Math.max(5, Math.min(PRODUCTOS.length * 4, Math.ceil(filas / 4)));
  const nPedidos = filas * 2;
  const fecha = (): string => {
    const d = new Date(Date.UTC(2026, 0, 1) + Math.floor(r() * 360) * 86_400_000);
    return d.toISOString().slice(0, 10);
  };
  const lineas: string[] = [];
  if (pg) {
    lineas.push(`CREATE DATABASE ${base};`, `\\connect ${base}`);
  } else {
    lineas.push(
      `CREATE DATABASE IF NOT EXISTS \`${base}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
      `USE \`${base}\`;`,
    );
  }
  lineas.push(
    `CREATE TABLE IF NOT EXISTS clientes (id ${id}, nombre VARCHAR(80) NOT NULL, email VARCHAR(120) NOT NULL, ciudad VARCHAR(60), creado DATE);`,
    `CREATE TABLE IF NOT EXISTS productos (id ${id}, nombre VARCHAR(80) NOT NULL, precio DECIMAL(10,2) NOT NULL, stock INT NOT NULL);`,
    `CREATE TABLE IF NOT EXISTS pedidos (id ${id}, cliente_id INT NOT NULL, producto_id INT NOT NULL, cantidad INT NOT NULL, fecha DATE NOT NULL);`,
    'INSERT INTO clientes (nombre, email, ciudad, creado) VALUES',
  );
  for (let i = 1; i <= filas; i++) {
    const nombre = elegir(nombresTodos);
    const apellido = elegir(APELLIDOS);
    const email = `${nombre}.${apellido}${i}@ejemplo.test`.toLowerCase();
    lineas.push(
      `('${nombre} ${apellido}', '${email}', '${elegir(CIUDADES)}', '${fecha()}')${i === filas ? ';' : ','}`,
    );
  }
  lineas.push('INSERT INTO productos (nombre, precio, stock) VALUES');
  for (let i = 1; i <= nProductos; i++) {
    const nombre = `${PRODUCTOS[(i - 1) % PRODUCTOS.length]}${i > PRODUCTOS.length ? ` ${Math.ceil(i / PRODUCTOS.length)}` : ''}`;
    const precio = (5 + r() * 995).toFixed(2);
    lineas.push(
      `('${nombre}', ${precio}, ${Math.floor(r() * 200)})${i === nProductos ? ';' : ','}`,
    );
  }
  lineas.push('INSERT INTO pedidos (cliente_id, producto_id, cantidad, fecha) VALUES');
  for (let i = 1; i <= nPedidos; i++) {
    const cliente = 1 + Math.floor(r() * filas);
    const producto = 1 + Math.floor(r() * nProductos);
    lineas.push(
      `(${cliente}, ${producto}, ${1 + Math.floor(r() * 5)}, '${fecha()}')${i === nPedidos ? ';' : ','}`,
    );
  }
  return lineas;
}

/** Una línea escrita con `echo` en un .bat: se escapan los caracteres especiales de cmd. */
export function lineaEchoBatch(linea: string): string {
  if (linea === '') return 'echo.';
  return `echo ${linea.replace(/[\^&|<>()%]/g, (c) => (c === '%' ? '%%' : `^${c}`))}`;
}

/* ───────────── Programar (solo la orden) ───────────── */

export interface ProgramacionScript {
  sistema: SistemaScript;
  /** Orden para copiar en una consola (cmd en Windows, terminal en Linux y macOS). */
  orden: string;
  /** macOS: el .plist de launchd que hay que guardar antes de la orden. */
  archivo?: { nombre: string; contenido: string };
}

/** Ruta del ejemplo mientras el script aún no se ha guardado. */
export function rutaDeEjemplo(sistema: SistemaScript, nombre: string): string {
  if (sistema === 'windows') return `C:\\Scripts\\${nombre}`;
  return sistema === 'macos' ? `/Users/usted/scripts/${nombre}` : `/home/usted/scripts/${nombre}`;
}

const escaparXml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * La orden que programa el script cada día a la hora dada: Programador de tareas (schtasks) en
 * Windows, cron en Linux y launchd en macOS. Solo se devuelve; nunca se ejecuta aquí.
 */
export function ordenProgramacion(
  sistema: SistemaScript,
  tipo: TipoScript,
  ruta: string,
  hora: string,
  etiqueta: string,
): ProgramacionScript {
  const [hh, mm] = hora.split(':') as [string, string];
  const slug = nombreSencillo(etiqueta, 'tarea');
  if (sistema === 'windows') {
    const ejecutar =
      tipo === 'ps1'
        ? `powershell.exe -NoProfile -ExecutionPolicy Bypass -File \\"${ruta}\\"`
        : `\\"${ruta}\\"`;
    return {
      sistema,
      orden: `schtasks /Create /TN "WolfCore\\${slug}" /TR "${ejecutar}" /SC DAILY /ST ${hh}:${mm}`,
    };
  }
  if (sistema === 'linux') {
    const sinComillaSimple = ruta.replace(/'/g, '');
    const log = sinComillaSimple.replace(/\.[A-Za-z0-9]+$/, '') + '.log';
    return {
      sistema,
      orden: `(crontab -l 2>/dev/null; echo "${Number(mm)} ${Number(hh)} * * * /bin/bash '${sinComillaSimple}' >> '${log}' 2>&1") | crontab -`,
    };
  }
  const etiquetaPlist = `com.wolfcore.${slug}`;
  const nombrePlist = `${etiquetaPlist}.plist`;
  const contenido = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
    '<plist version="1.0">',
    '<dict>',
    '  <key>Label</key>',
    `  <string>${etiquetaPlist}</string>`,
    '  <key>ProgramArguments</key>',
    '  <array>',
    '    <string>/bin/bash</string>',
    `    <string>${escaparXml(ruta)}</string>`,
    '  </array>',
    '  <key>StartCalendarInterval</key>',
    '  <dict>',
    '    <key>Hour</key>',
    `    <integer>${Number(hh)}</integer>`,
    '    <key>Minute</key>',
    `    <integer>${Number(mm)}</integer>`,
    '  </dict>',
    '</dict>',
    '</plist>',
    '',
  ].join('\n');
  return {
    sistema,
    orden: `launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/${nombrePlist}`,
    archivo: { nombre: nombrePlist, contenido },
  };
}

/* ───────────── Las plantillas ───────────── */

type Valores = Required<ParametrosPlantillaScript>;

interface Contexto {
  f: FamiliaScript;
  sistema: SistemaScript;
  tipo: TipoScript;
  v: Valores;
  i: Idioma;
}

const tr = (i: Idioma, es: string, en: string): string => (i === 'es' ? es : en);

function copiaBd({ f, sistema, v, i }: Contexto): string[] {
  const mysql = v.motor === 'mysql';
  const titulo = tr(
    i,
    `Copia diaria de la base «${v.base}» (${mysql ? 'MySQL/MariaDB' : 'PostgreSQL'}), guardando ${v.dias} días.`,
    `Daily backup of the «${v.base}» database (${mysql ? 'MySQL/MariaDB' : 'PostgreSQL'}), keeping ${v.dias} days.`,
  );
  const clave = mysql
    ? tr(
        i,
        'La contraseña NO va aquí: póngala en el archivo de opciones de MySQL (~/.my.cnf o my.ini) o en MYSQL_PWD.',
        'The password is NOT stored here: put it in the MySQL option file (~/.my.cnf or my.ini) or in MYSQL_PWD.',
      )
    : tr(
        i,
        'La contraseña NO va aquí: póngala en ~/.pgpass (pgpass.conf en Windows) o en PGPASSWORD.',
        'The password is NOT stored here: put it in ~/.pgpass (pgpass.conf on Windows) or in PGPASSWORD.',
      );
  const rota = tr(
    i,
    `Al terminar borra SOLO las copias de esta base con más de ${v.dias} días.`,
    `When done it deletes ONLY this database's backups older than ${v.dias} days.`,
  );
  const l = cabecera(f, sistema, [titulo, clave, rota], i);
  const ext = mysql ? 'sql' : 'dump';
  if (f === 'powershell') {
    const volcar = mysql
      ? '& mysqldump --host=$Servidor --port=$Puerto --user=$Usuario --single-transaction --routines --events --result-file=$Archivo $Base'
      : '& pg_dump --host=$Servidor --port=$Puerto --username=$Usuario --format=custom --file=$Archivo $Base';
    l.push(
      asignar(f, 'Base', v.base),
      asignar(f, 'Usuario', v.usuario),
      asignar(f, 'Servidor', v.servidor),
      asignar(f, 'Puerto', v.puerto),
      asignar(f, 'Carpeta', v.carpeta),
      asignar(f, 'Dias', v.dias),
      '',
      'New-Item -ItemType Directory -Force -Path $Carpeta | Out-Null',
      "$Fecha = Get-Date -Format 'yyyy-MM-dd_HHmm'",
      `$Archivo = Join-Path $Carpeta "$Base-$Fecha.${ext}"`,
      volcar,
      `if ($LASTEXITCODE -ne 0) { Write-Error '${mysql ? 'mysqldump' : 'pg_dump'} failed'; exit 1 }`,
      ...(mysql
        ? [
            'Compress-Archive -LiteralPath $Archivo -DestinationPath "$Archivo.zip" -Force',
            'Remove-Item -LiteralPath $Archivo',
            '$Archivo = "$Archivo.zip"',
          ]
        : []),
      '',
      comentar(
        f,
        tr(i, 'Rotación: solo las copias de esta base.', "Rotation: only this database's backups."),
      ),
      `Get-ChildItem -LiteralPath $Carpeta -Filter "$Base-*.${ext}${mysql ? '.zip' : ''}" |`,
      '  Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-$Dias) } |',
      '  Remove-Item',
      `Write-Output "${tr(i, 'Copia creada', 'Backup created')}: $Archivo"`,
    );
    return l;
  }
  if (f === 'batch') {
    const volcar = mysql
      ? 'mysqldump --host=%SERVIDOR% --port=%PUERTO% --user=%USUARIO% --single-transaction --routines --events --result-file="%ARCHIVO%" %BASE%'
      : 'pg_dump --host=%SERVIDOR% --port=%PUERTO% --username=%USUARIO% --format=custom --file="%ARCHIVO%" %BASE%';
    l.push(
      asignar(f, 'BASE', v.base),
      asignar(f, 'USUARIO', v.usuario),
      asignar(f, 'SERVIDOR', v.servidor),
      asignar(f, 'PUERTO', v.puerto),
      asignar(f, 'CARPETA', v.carpeta),
      asignar(f, 'DIAS', v.dias),
      '',
      'if not exist "%CARPETA%" mkdir "%CARPETA%"',
      `for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HHmm"') do set "FECHA=%%i"`,
      `set "ARCHIVO=%CARPETA%\\%BASE%-%FECHA%.${ext}"`,
      volcar,
      `if errorlevel 1 (`,
      `  echo ${mysql ? 'mysqldump' : 'pg_dump'} failed.`,
      '  exit /b 1',
      ')',
      '',
      comentar(
        f,
        tr(i, 'Rotación: solo las copias de esta base.', "Rotation: only this database's backups."),
      ),
      `forfiles /p "%CARPETA%" /m "%BASE%-*.${ext}" /d -%DIAS% /c "cmd /c del /q @path" 2>nul`,
      `echo ${tr(i, 'Copia creada', 'Backup created')}: %ARCHIVO%`,
      'endlocal',
      'exit /b 0',
    );
    return l;
  }
  const volcar = mysql
    ? 'mysqldump --host="$SERVIDOR" --port="$PUERTO" --user="$USUARIO" --single-transaction --routines --events "$BASE" | gzip > "$ARCHIVO"'
    : 'pg_dump --host="$SERVIDOR" --port="$PUERTO" --username="$USUARIO" --format=custom --file="$ARCHIVO" "$BASE"';
  l.push(
    'set -euo pipefail',
    asignar(f, 'BASE', v.base),
    asignar(f, 'USUARIO', v.usuario),
    asignar(f, 'SERVIDOR', v.servidor),
    asignar(f, 'PUERTO', v.puerto),
    asignar(f, 'CARPETA', v.carpeta),
    asignar(f, 'DIAS', v.dias),
    '',
    'mkdir -p "$CARPETA"',
    'FECHA="$(date +%Y-%m-%d_%H%M)"',
    `ARCHIVO="$CARPETA/$BASE-$FECHA.${mysql ? 'sql.gz' : 'dump'}"`,
    volcar,
    '',
    comentar(
      f,
      tr(i, 'Rotación: solo las copias de esta base.', "Rotation: only this database's backups."),
    ),
    `find "$CARPETA" -maxdepth 1 -type f -name "$BASE-*.${mysql ? 'sql.gz' : 'dump'}" -mtime +"$DIAS" -delete`,
    `echo "${tr(i, 'Copia creada', 'Backup created')}: $ARCHIVO"`,
  );
  return l;
}

function datosPrueba({ f, sistema, v, i }: Contexto): string[] {
  const mysql = v.motor === 'mysql';
  const titulo = tr(
    i,
    `Crea la base «${v.base}» con clientes, productos y pedidos inventados (${v.filas} clientes).`,
    `Creates the «${v.base}» database with made-up customers, products and orders (${v.filas} customers).`,
  );
  const aviso = tr(
    i,
    'Solo crea: no borra tablas ni datos. Los correos usan el dominio .test, que no existe.',
    'It only creates: it does not drop tables or delete data. Emails use the .test domain, which does not exist.',
  );
  const clave = tr(
    i,
    'La contraseña se la pedirá el cliente o la toma de su archivo de opciones.',
    'The client will ask for the password or read it from its option file.',
  );
  const l = cabecera(f, sistema, [titulo, aviso, clave], i);
  const sql = sqlDatosPrueba(v.motor, v.base, v.filas);
  if (f === 'powershell') {
    const cliente = mysql
      ? '$Sql | & mysql --host=$Servidor --port=$Puerto --user=$Usuario -p'
      : '$Sql | & psql --host=$Servidor --port=$Puerto --username=$Usuario --dbname=postgres -v ON_ERROR_STOP=1';
    l.push(
      asignar(f, 'Usuario', v.usuario),
      asignar(f, 'Servidor', v.servidor),
      asignar(f, 'Puerto', v.puerto),
      '$OutputEncoding = [System.Text.UTF8Encoding]::new($false)',
      "$Sql = @'",
      ...sql,
      "'@",
      cliente,
      `if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }`,
      `Write-Output '${tr(i, 'Base creada con datos de prueba.', 'Database created with test data.')}'`,
    );
    return l;
  }
  if (f === 'batch') {
    const cliente = mysql
      ? 'mysql --host=%SERVIDOR% --port=%PUERTO% --user=%USUARIO% -p < "%SQL%"'
      : 'psql --host=%SERVIDOR% --port=%PUERTO% --username=%USUARIO% --dbname=postgres -v ON_ERROR_STOP=1 -f "%SQL%"';
    l.push(
      asignar(f, 'USUARIO', v.usuario),
      asignar(f, 'SERVIDOR', v.servidor),
      asignar(f, 'PUERTO', v.puerto),
      `set "SQL=%~dp0datos-${v.base}.sql"`,
      'type nul > "%SQL%"',
      ...sql.map((s) => `>>"%SQL%" ${lineaEchoBatch(s)}`),
      cliente,
      'if errorlevel 1 exit /b 1',
      `echo ${tr(i, 'Base creada con datos de prueba.', 'Database created with test data.')}`,
      'endlocal',
      'exit /b 0',
    );
    return l;
  }
  const cliente = mysql
    ? 'mysql --host="$SERVIDOR" --port="$PUERTO" --user="$USUARIO" -p <<\'SQL\''
    : 'psql --host="$SERVIDOR" --port="$PUERTO" --username="$USUARIO" --dbname=postgres -v ON_ERROR_STOP=1 <<\'SQL\'';
  l.push(
    'set -euo pipefail',
    asignar(f, 'USUARIO', v.usuario),
    asignar(f, 'SERVIDOR', v.servidor),
    asignar(f, 'PUERTO', v.puerto),
    '',
    cliente,
    ...sql,
    'SQL',
    `echo "${tr(i, 'Base creada con datos de prueba.', 'Database created with test data.')}"`,
  );
  return l;
}

function auditoriaLinux({ f, sistema, v, i }: Contexto): string[] {
  const s = (es: string, en: string): string => tr(i, es, en);
  const l = cabecera(
    f,
    sistema,
    [
      s(
        'Auditoría de seguridad de Linux, estilo laboratorio Red Hat (RHCSA).',
        'Linux security audit, Red Hat lab style (RHCSA).',
      ),
      s(
        'SOLO LEE: no cambia nada del sistema. Guarda un informe de texto.',
        'READ-ONLY: it changes nothing on the system. It saves a text report.',
      ),
      s(
        'Para ver todo (sudoers, contraseñas vacías, SSH efectivo), ejecútelo con sudo.',
        'To see everything (sudoers, empty passwords, effective SSH), run it with sudo.',
      ),
    ],
    i,
  );
  const sec = (es: string, en: string): string => `  seccion "${s(es, en)}"`;
  l.push(
    'set -u',
    asignar(f, 'CARPETA', v.carpeta),
    'mkdir -p "$CARPETA"',
    'INFORME="$CARPETA/auditoria-$(hostname)-$(date +%Y-%m-%d_%H%M).txt"',
    'seccion() { printf \'\\n===== %s =====\\n\' "$1"; }',
    'existe() { command -v "$1" >/dev/null 2>&1; }',
    '',
    '{',
    `  echo "${s('Informe de auditoría', 'Audit report')}: $(date)"`,
    `  echo "${s('Equipo', 'Host')}: $(hostname)  ${s('Usuario', 'User')}: $(id -un)  Kernel: $(uname -r)"`,
    '  if [ -r /etc/os-release ]; then . /etc/os-release; echo "${PRETTY_NAME:-}"; fi',
    `  if [ "$(id -u)" -ne 0 ]; then echo "${s('AVISO: sin sudo, algunas comprobaciones no se pueden leer.', 'NOTE: without sudo, some checks cannot be read.')}"; fi`,
    '',
    sec('Usuarios con UID 0 (debería ser solo root)', 'Users with UID 0 (should be root only)'),
    "  awk -F: '$3 == 0 {print $1}' /etc/passwd",
    sec('Usuarios con shell de inicio de sesión', 'Users with a login shell'),
    '  awk -F: \'$7 !~ /(nologin|false)$/ {print $1 " -> " $7}\' /etc/passwd',
    sec('Cuentas sin contraseña', 'Accounts without a password'),
    `  if [ -r /etc/shadow ]; then awk -F: '$2 == "" {print $1}' /etc/shadow; else echo "(${s('requiere sudo', 'requires sudo')})"; fi`,
    sec('Caducidad de contraseñas (/etc/login.defs)', 'Password ageing (/etc/login.defs)'),
    "  grep -E '^(PASS_MAX_DAYS|PASS_MIN_DAYS|PASS_WARN_AGE|PASS_MIN_LEN)' /etc/login.defs 2>/dev/null",
    sec('sudo: quién puede administrar', 'sudo: who can administer'),
    `  if [ -r /etc/sudoers ]; then grep -Ehv '^[[:space:]]*(#|$|Defaults)' /etc/sudoers /etc/sudoers.d/* 2>/dev/null; else echo "(${s('requiere sudo', 'requires sudo')})"; fi`,
    '  getent group wheel sudo 2>/dev/null',
    sec('SSH', 'SSH'),
    '  if existe sshd && [ "$(id -u)" -eq 0 ]; then sshd -T 2>/dev/null | grep -Ei \'^(permitrootlogin|passwordauthentication|pubkeyauthentication|port|x11forwarding|maxauthtries) \';',
    "  else grep -Ehi '^[[:space:]]*(PermitRootLogin|PasswordAuthentication|PubkeyAuthentication|Port|X11Forwarding|MaxAuthTries)' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/*.conf 2>/dev/null; fi",
    sec('Cortafuegos', 'Firewall'),
    '  if existe firewall-cmd; then firewall-cmd --state 2>&1; firewall-cmd --list-all 2>/dev/null',
    '  elif existe ufw; then ufw status verbose 2>&1',
    '  elif existe nft; then nft list ruleset 2>/dev/null | head -n 60',
    `  else echo "(${s('no se encontró firewalld, ufw ni nftables', 'firewalld, ufw or nftables not found')})"; fi`,
    sec('SELinux', 'SELinux'),
    `  if existe getenforce; then getenforce; sestatus 2>/dev/null | head -n 12; else echo "(${s('SELinux no está instalado', 'SELinux is not installed')})"; fi`,
    sec('Servicios que arrancan solos', 'Services enabled at boot'),
    '  if existe systemctl; then systemctl list-unit-files --type=service --state=enabled --no-pager 2>/dev/null; fi',
    sec('Servicios con fallos', 'Failed services'),
    '  if existe systemctl; then systemctl --failed --no-pager 2>/dev/null; fi',
    sec('Puertos a la escucha', 'Listening ports'),
    '  if existe ss; then ss -tulpn 2>/dev/null; elif existe netstat; then netstat -tulpn 2>/dev/null; fi',
    sec('Actualizaciones pendientes', 'Pending updates'),
    '  if existe dnf; then dnf -q check-update 2>/dev/null | head -n 60',
    '  elif existe yum; then yum -q check-update 2>/dev/null | head -n 60',
    '  elif existe apt; then apt list --upgradable 2>/dev/null | head -n 60; fi',
    sec('Archivos con SUID o SGID', 'Files with SUID or SGID'),
    '  find / -xdev \\( -perm -4000 -o -perm -2000 \\) -type f 2>/dev/null | head -n 100',
    sec('Archivos de /etc que cualquiera puede escribir', 'Files in /etc writable by anyone'),
    '  find /etc -xdev -type f -perm -0002 2>/dev/null',
    sec('Últimos inicios de sesión', 'Last logins'),
    '  last -n 10 2>/dev/null',
    sec('Disco y memoria', 'Disk and memory'),
    '  df -h -x tmpfs -x devtmpfs 2>/dev/null; free -h 2>/dev/null',
    '} > "$INFORME" 2>&1',
    `echo "${s('Informe guardado en', 'Report saved to')}: $INFORME"`,
  );
  return l;
}

function limpiezaTemporales({ f, sistema, v, i }: Contexto): string[] {
  const l = cabecera(
    f,
    sistema,
    [
      tr(
        i,
        `Borra los archivos temporales de su usuario con más de ${v.dias} días.`,
        `Deletes your user's temporary files older than ${v.dias} days.`,
      ),
      tr(
        i,
        'Los que estén en uso no se pueden borrar y se saltan.',
        'Files in use cannot be deleted and are skipped.',
      ),
    ],
    i,
  );
  if (f === 'powershell') {
    l.push(
      asignar(f, 'Dias', v.dias),
      '$Limite = (Get-Date).AddDays(-$Dias)',
      '$Viejos = Get-ChildItem -LiteralPath $env:TEMP -File -Recurse -ErrorAction SilentlyContinue |',
      '  Where-Object { $_.LastWriteTime -lt $Limite }',
      '$Bytes = ($Viejos | Measure-Object -Property Length -Sum).Sum',
      '$Viejos | Remove-Item -Force -ErrorAction SilentlyContinue',
      `Write-Output ("${tr(i, 'Revisados', 'Checked')}: {0}  ${tr(i, 'Espacio', 'Space')}: {1:N1} MB" -f @($Viejos).Count, ($Bytes / 1MB))`,
    );
    return l;
  }
  if (f === 'batch') {
    l.push(
      asignar(f, 'DIAS', v.dias),
      'forfiles /p "%TEMP%" /s /d -%DIAS% /c "cmd /c if @isdir==FALSE del /q @path" 2>nul',
      `echo ${tr(i, 'Limpieza terminada.', 'Cleanup finished.')}`,
      'endlocal',
      'exit /b 0',
    );
    return l;
  }
  l.push(
    'set -u',
    asignar(f, 'DIAS', v.dias),
    'CARPETA="${TMPDIR:-/tmp}"',
    'BORRADOS="$(find "$CARPETA" -xdev -user "$(id -un)" -type f -mtime +"$DIAS" -print -delete 2>/dev/null | wc -l)"',
    `echo "${tr(i, 'Archivos borrados', 'Files deleted')}: $BORRADOS"`,
  );
  return l;
}

function respaldoCarpeta({ f, sistema, v, i }: Contexto): string[] {
  const l = cabecera(
    f,
    sistema,
    [
      tr(
        i,
        `Comprime una carpeta en un archivo con la fecha y guarda ${v.dias} días de copias.`,
        `Compresses a folder into a dated archive and keeps ${v.dias} days of backups.`,
      ),
      tr(
        i,
        'Al terminar borra SOLO las copias «respaldo-…» más antiguas de la carpeta de destino.',
        'When done it deletes ONLY the older «respaldo-…» archives in the destination folder.',
      ),
    ],
    i,
  );
  if (f === 'powershell') {
    l.push(
      asignar(f, 'Origen', v.origen),
      asignar(f, 'Destino', v.carpeta),
      asignar(f, 'Dias', v.dias),
      '',
      'New-Item -ItemType Directory -Force -Path $Destino | Out-Null',
      "$Fecha = Get-Date -Format 'yyyy-MM-dd_HHmm'",
      '$Archivo = Join-Path $Destino "respaldo-$Fecha.zip"',
      "Compress-Archive -Path (Join-Path $Origen '*') -DestinationPath $Archivo",
      "Get-ChildItem -LiteralPath $Destino -Filter 'respaldo-*.zip' |",
      '  Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-$Dias) } |',
      '  Remove-Item',
      `Write-Output "${tr(i, 'Copia creada', 'Backup created')}: $Archivo"`,
    );
    return l;
  }
  if (f === 'batch') {
    l.push(
      asignar(f, 'ORIGEN', v.origen),
      asignar(f, 'DESTINO', v.carpeta),
      asignar(f, 'DIAS', v.dias),
      '',
      'if not exist "%DESTINO%" mkdir "%DESTINO%"',
      `for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HHmm"') do set "FECHA=%%i"`,
      'set "ARCHIVO=%DESTINO%\\respaldo-%FECHA%.zip"',
      'tar -a -c -f "%ARCHIVO%" -C "%ORIGEN%" .',
      'if errorlevel 1 exit /b 1',
      'forfiles /p "%DESTINO%" /m "respaldo-*.zip" /d -%DIAS% /c "cmd /c del /q @path" 2>nul',
      `echo ${tr(i, 'Copia creada', 'Backup created')}: %ARCHIVO%`,
      'endlocal',
      'exit /b 0',
    );
    return l;
  }
  l.push(
    'set -euo pipefail',
    asignar(f, 'ORIGEN', v.origen),
    asignar(f, 'DESTINO', v.carpeta),
    asignar(f, 'DIAS', v.dias),
    '',
    'mkdir -p "$DESTINO"',
    'ARCHIVO="$DESTINO/respaldo-$(date +%Y-%m-%d_%H%M).tar.gz"',
    'tar -czf "$ARCHIVO" -C "$ORIGEN" .',
    'find "$DESTINO" -maxdepth 1 -type f -name \'respaldo-*.tar.gz\' -mtime +"$DIAS" -delete',
    `echo "${tr(i, 'Copia creada', 'Backup created')}: $ARCHIVO"`,
  );
  return l;
}

function sitioResponde({ f, sistema, v, i }: Contexto): string[] {
  const l = cabecera(
    f,
    sistema,
    [
      tr(
        i,
        'Comprueba si un sitio web responde. Termina con 0 si responde bien y con 1 si no.',
        'Checks whether a website responds. Exits with 0 if it responds and 1 if not.',
      ),
    ],
    i,
  );
  const ok = tr(i, 'Responde', 'Responds');
  const mal = tr(i, 'No responde', 'Not responding');
  if (f === 'powershell') {
    l.push(
      asignar(f, 'Url', v.url),
      'try {',
      '  $Codigo = [int](Invoke-WebRequest -Uri $Url -Method Head -UseBasicParsing -TimeoutSec 15).StatusCode',
      '} catch {',
      '  $Codigo = if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { 0 }',
      '}',
      `if ($Codigo -ge 200 -and $Codigo -lt 400) { Write-Output "${ok} ($Codigo): $Url"; exit 0 }`,
      `Write-Output "${mal} ($Codigo): $Url"`,
      'exit 1',
    );
    return l;
  }
  if (f === 'batch') {
    l.push(
      asignar(f, 'URL', v.url),
      'set "CODIGO=0"',
      `for /f %%c in ('curl.exe -s -o NUL -w "%%{http_code}" --max-time 15 "%URL%"') do set "CODIGO=%%c"`,
      'set /a NUMERO=CODIGO',
      `if %NUMERO% GEQ 200 if %NUMERO% LSS 400 (`,
      `  echo ${ok} ^(%NUMERO%^)`,
      '  exit /b 0',
      ')',
      `echo ${mal} ^(%NUMERO%^)`,
      'exit /b 1',
    );
    return l;
  }
  l.push(
    'set -u',
    asignar(f, 'URL', v.url),
    `CODIGO="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$URL" || true)"`,
    'if [ "${CODIGO:-0}" -ge 200 ] 2>/dev/null && [ "$CODIGO" -lt 400 ]; then',
    `  echo "${ok} ($CODIGO): $URL"`,
    '  exit 0',
    'fi',
    `echo "${mal} (\${CODIGO:-0}): $URL"`,
    'exit 1',
  );
  return l;
}

function informeSistema({ f, sistema, v, i }: Contexto): string[] {
  const l = cabecera(
    f,
    sistema,
    [
      tr(
        i,
        'Guarda un informe del equipo: sistema, procesador, memoria, discos y red. Solo lee.',
        'Saves a computer report: system, processor, memory, disks and network. Read-only.',
      ),
    ],
    i,
  );
  const guardado = tr(i, 'Informe guardado en', 'Report saved to');
  if (f === 'powershell') {
    l.push(
      asignar(f, 'Carpeta', v.carpeta),
      'New-Item -ItemType Directory -Force -Path $Carpeta | Out-Null',
      '$Informe = Join-Path $Carpeta ("informe-{0}-{1}.txt" -f $env:COMPUTERNAME, (Get-Date -Format \'yyyy-MM-dd_HHmm\'))',
      '& {',
      '  Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, OSArchitecture, LastBootUpTime | Format-List',
      "  Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model, @{n='RAM (GB)';e={[math]::Round($_.TotalPhysicalMemory / 1GB, 1)}} | Format-List",
      '  Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors | Format-List',
      "  Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | Select-Object DeviceID, @{n='GB';e={[math]::Round($_.Size / 1GB, 1)}}, @{n='GB free';e={[math]::Round($_.FreeSpace / 1GB, 1)}} | Format-Table -AutoSize",
      '  Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Select-Object InterfaceAlias, IPAddress | Format-Table -AutoSize',
      '} | Out-File -FilePath $Informe -Encoding utf8',
      `Write-Output "${guardado}: $Informe"`,
    );
    return l;
  }
  if (f === 'batch') {
    l.push(
      asignar(f, 'CARPETA', v.carpeta),
      'if not exist "%CARPETA%" mkdir "%CARPETA%"',
      `for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HHmm"') do set "FECHA=%%i"`,
      'set "INFORME=%CARPETA%\\informe-%COMPUTERNAME%-%FECHA%.txt"',
      'systeminfo > "%INFORME%"',
      'ipconfig /all >> "%INFORME%"',
      `echo ${guardado}: %INFORME%`,
      'endlocal',
      'exit /b 0',
    );
    return l;
  }
  const especificos =
    sistema === 'macos'
      ? [
          '  sw_vers',
          '  sysctl -n machdep.cpu.brand_string',
          '  echo "RAM: $(( $(sysctl -n hw.memsize) / 1073741824 )) GB"',
          '  vm_stat | head -n 10',
          '  df -h',
          "  ifconfig | grep 'inet '",
        ]
      : [
          '  if [ -r /etc/os-release ]; then . /etc/os-release; echo "${PRETTY_NAME:-}"; fi',
          '  lscpu 2>/dev/null | head -n 15',
          '  free -h',
          '  df -h -x tmpfs -x devtmpfs',
          '  ip -brief address 2>/dev/null',
        ];
  l.push(
    'set -u',
    asignar(f, 'CARPETA', v.carpeta),
    'mkdir -p "$CARPETA"',
    'INFORME="$CARPETA/informe-$(hostname)-$(date +%Y-%m-%d_%H%M).txt"',
    '{',
    '  date',
    '  uname -a',
    '  uptime',
    ...especificos,
    '} > "$INFORME" 2>&1',
    `echo "${guardado}: $INFORME"`,
  );
  return l;
}

const GENERADORES: Record<IdPlantillaScript, (c: Contexto) => string[]> = {
  copiaBd,
  datosPrueba,
  auditoriaLinux,
  limpiezaTemporales,
  respaldoCarpeta,
  sitioResponde,
  informeSistema,
};

/** Nombre propuesto del archivo, sin extensión. */
function nombreBase(id: IdPlantillaScript, v: Valores): string {
  switch (id) {
    case 'copiaBd':
      return `copia-${nombreSencillo(v.base, 'bd')}`;
    case 'datosPrueba':
      return `datos-${nombreSencillo(v.base, 'bd')}`;
    case 'auditoriaLinux':
      return 'auditoria-linux';
    case 'limpiezaTemporales':
      return 'limpiar-temporales';
    case 'respaldoCarpeta':
      return 'respaldo-carpeta';
    case 'sitioResponde':
      return 'comprobar-sitio';
    default:
      return 'informe-sistema';
  }
}

export interface PeticionPlantillaScript {
  plantilla?: unknown;
  sistema?: unknown;
  tipo?: unknown;
  parametros?: unknown;
  idioma?: unknown;
}

export interface ScriptGenerado {
  nombre: string;
  tipo: TipoScript;
  sistema: SistemaScript;
  contenido: string;
}

export type MotivoPlantillaScript = 'plantilla' | 'sistema' | 'tipo' | 'parametro';

export type ResultadoPlantillaScript =
  | { ok: true; script: ScriptGenerado; programacion: ProgramacionScript | null }
  | { ok: false; motivo: MotivoPlantillaScript; campo?: CampoPlantillaScript };

/** Genera el script de una plantilla, o dice qué parámetro no sirve. */
export function generarPlantilla(peticion: PeticionPlantillaScript): ResultadoPlantillaScript {
  const id = peticion.plantilla;
  if (typeof id !== 'string' || !(PLANTILLAS_SCRIPT as readonly string[]).includes(id)) {
    return { ok: false, motivo: 'plantilla' };
  }
  const def = DEFINICIONES_PLANTILLA[id as IdPlantillaScript];
  const sistema = peticion.sistema as SistemaScript;
  if (!def.sistemas.includes(sistema)) return { ok: false, motivo: 'sistema' };
  const tipo = peticion.tipo as TipoScript;
  if (typeof tipo !== 'string' || !tipoDelSistema(sistema, tipo))
    return { ok: false, motivo: 'tipo' };
  const p = validarParametrosScript(def.id, sistema, peticion.parametros);
  if (!p.ok) return { ok: false, motivo: 'parametro', campo: p.campo };
  const idioma = idiomaDe(typeof peticion.idioma === 'string' ? peticion.idioma : 'es');
  const lineas = GENERADORES[def.id]({
    f: familiaDe(tipo),
    sistema,
    tipo,
    v: p.valores,
    i: idioma,
  });
  const nombre = `${nombreBase(def.id, p.valores)}${extensionDe(tipo)}`;
  return {
    ok: true,
    script: { nombre, tipo, sistema, contenido: `${lineas.join('\n')}\n` },
    programacion: def.programable
      ? ordenProgramacion(sistema, tipo, rutaDeEjemplo(sistema, nombre), p.valores.hora, nombre)
      : null,
  };
}

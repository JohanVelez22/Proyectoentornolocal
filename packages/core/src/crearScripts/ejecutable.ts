/**
 * Convertir un .bat/.cmd/.ps1 en un .exe con icono, SOLO en Windows y sin descargar nada: se
 * compila un lanzador C# pequeño con el `csc.exe` del .NET Framework que ya trae Windows.
 *
 * El lanzador lleva el script incrustado como recurso. Al ejecutarse lo escribe en su propia
 * carpeta bajo `%LOCALAPPDATA%\WolfCore Dev\Lanzadores\` (nunca en %TEMP%), con una huella del
 * contenido en el nombre, y lo ejecuta con cmd o PowerShell por ruta absoluta de System32,
 * pasándole los argumentos y devolviendo su código de salida. No firma el código: algunos
 * antivirus marcan estos .exe como sospechosos (falso positivo), y la interfaz lo avisa.
 *
 * Aquí todo es puro (texto del lanzador, argumentos de csc, iconos); compilar lo hace el servicio.
 */

import type { TipoScript } from './tipos';

/** Tope del icono elegido (un .ico con varios tamaños ronda los 100–400 KB). */
export const MAX_BYTES_ICONO = 4 * 1024 * 1024;
/** Lado máximo de un PNG que se convierte en .ico (el formato no admite más). */
export const MAX_LADO_PNG_ICONO = 256;
/** Nombre del recurso del script dentro del .exe. */
export const RECURSO_SCRIPT = 'wolfcore.script';

/** Rutas posibles de csc.exe bajo la carpeta de Windows, por orden de preferencia. */
export function rutasCsc(raizWindows: string): string[] {
  const base = raizWindows.replace(/[\\/]+$/, '');
  return ['Framework64', 'Framework'].map(
    (fw) => `${base}\\Microsoft.NET\\${fw}\\v4.0.30319\\csc.exe`,
  );
}

/** Nombre interno del lanzador (título del .exe y de su carpeta): letras, números, guiones. */
export function nombreLanzador(nombreArchivo: string): string {
  const sinExt = nombreArchivo.replace(/\.[A-Za-z0-9]{1,8}$/, '');
  const limpio = sinExt
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return limpio === '' ? 'script' : limpio;
}

export interface OpcionesLanzador {
  tipo: Extract<TipoScript, 'bat' | 'cmd' | 'ps1'>;
  /** Nombre ya limpio (`nombreLanzador`). */
  nombre: string;
  /** true: se ve la consola; false: se ejecuta sin ventana. */
  consola: boolean;
}

/** Código fuente C# del lanzador (C# 5, el que compila el csc del .NET Framework 4). */
export function fuenteLanzador(o: OpcionesLanzador): string {
  const nombre = nombreLanzador(o.nombre);
  const powershell = o.tipo === 'ps1';
  return `// Lanzador creado con WolfCore Dev. Ejecuta el script incrustado y devuelve su código de salida.
using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;

[assembly: AssemblyTitle("${nombre}")]
[assembly: AssemblyProduct("${nombre}")]
[assembly: AssemblyDescription("Script launcher created with WolfCore Dev")]
[assembly: AssemblyVersion("1.0.0.0")]

internal static class Lanzador
{
    private static readonly string Recurso = "${RECURSO_SCRIPT}";
    private static readonly string Nombre = "${nombre}";
    private static readonly string Extension = ".${o.tipo}";
    private static readonly bool EsPowerShell = ${powershell ? 'true' : 'false'};
    private static readonly bool SinVentana = ${o.consola ? 'false' : 'true'};
    // Caracteres que cmd.exe interpreta aunque vayan entre comillas, o que cierran las comillas.
    private static readonly char[] PeligrososCmd = new char[] { '"', '%', '!', '^', '&', '|', '<', '>', '(', ')', '\\r', '\\n' };
    // En la ruta del script (siempre entre comillas) solo % y las comillas son un problema.
    private static readonly char[] PeligrososRuta = new char[] { '"', '%' };
    private static readonly string AvisoRuta =
        "WolfCore Dev: la carpeta del script tiene % en su nombre y Windows no da una ruta corta sin ese signo; no se puede ejecutar con seguridad. / The script folder name contains % and no safe short path exists.";
    private static readonly string AvisoArgumento =
        "WolfCore Dev: argumento rechazado. Con un script .bat o .cmd no se admiten \\" % ! ^ & | < > ( ) ni saltos de linea en los argumentos, porque cmd.exe podria ejecutarlos como otra orden. / Argument rejected: .bat/.cmd launchers do not accept \\" % ! ^ & | < > ( ) or line breaks.";

    [STAThread]
    private static int Main(string[] args)
    {
        try
        {
            byte[] datos = LeerRecurso();
            if (datos == null) return 9009;
            string ruta = EscribirScript(datos);
            string sistema = Environment.GetFolderPath(Environment.SpecialFolder.System);
            ProcessStartInfo inicio = new ProcessStartInfo();
            StringBuilder linea = new StringBuilder();
            if (EsPowerShell)
            {
                inicio.FileName = Path.Combine(sistema, @"WindowsPowerShell\\v1.0\\powershell.exe");
                linea.Append("-NoProfile -ExecutionPolicy Bypass -File ").Append(Citar(ruta));
                foreach (string a in args) linea.Append(' ').Append(Citar(a));
            }
            else
            {
                // cmd.exe no sigue las reglas de comillas de Windows (BatBadBut, CVE-2024-24576):
                // un argumento con & | < > ^ % ! ( ) o comillas podría colar otra orden. Se rechaza.
                foreach (string a in args)
                {
                    if (a.IndexOfAny(PeligrososCmd) >= 0)
                    {
                        if (!SinVentana) Console.Error.WriteLine(AvisoArgumento);
                        return 87;
                    }
                }
                // La ruta del script va SIEMPRE entre comillas, donde cmd toma ( ) & | < > ^ como
                // texto: una cuenta «Juan (casa)» funciona. Solo % se expandiría aun entre comillas
                // (y ! con la expansión retrasada, que /v:off apaga): entonces, la ruta corta 8.3.
                string rutaCmd = RutaParaCmd(ruta);
                if (rutaCmd == null)
                {
                    if (!SinVentana) Console.Error.WriteLine(AvisoRuta);
                    return 87;
                }
                inicio.FileName = Path.Combine(sistema, "cmd.exe");
                linea.Append("/d /v:off /c \\"\\"").Append(rutaCmd).Append('"');
                foreach (string a in args) linea.Append(' ').Append(Citar(a));
                linea.Append('"');
            }
            inicio.Arguments = linea.ToString();
            inicio.UseShellExecute = false;
            inicio.CreateNoWindow = SinVentana;
            inicio.WorkingDirectory = Environment.CurrentDirectory;
            using (Process proceso = Process.Start(inicio))
            {
                proceso.WaitForExit();
                return proceso.ExitCode;
            }
        }
        catch (Exception e)
        {
            if (!SinVentana) Console.Error.WriteLine(e.Message);
            return 1;
        }
    }

    private static byte[] LeerRecurso()
    {
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(Recurso))
        {
            if (s == null) return null;
            using (MemoryStream m = new MemoryStream())
            {
                s.CopyTo(m);
                return m.ToArray();
            }
        }
    }

    // Carpeta propia del lanzador (nunca %TEMP%): se reescribe solo si el contenido cambió.
    private static string EscribirScript(byte[] datos)
    {
        string huella;
        using (SHA256 sha = SHA256.Create())
        {
            huella = BitConverter.ToString(sha.ComputeHash(datos)).Replace("-", "").Substring(0, 16);
        }
        string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        string carpeta = Path.Combine(Path.Combine(Path.Combine(local, "WolfCore Dev"), "Lanzadores"), Nombre + "-" + huella);
        Directory.CreateDirectory(carpeta);
        string ruta = Path.Combine(carpeta, Nombre + Extension);
        if (!File.Exists(ruta) || !Iguales(File.ReadAllBytes(ruta), datos)) File.WriteAllBytes(ruta, datos);
        return ruta;
    }

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern uint GetShortPathName(string larga, StringBuilder corta, uint tamano);

    // La ruta tal cual si cmd no puede malinterpretarla entre comillas; si tiene % (o comillas),
    // su forma corta 8.3; null si tampoco esa sirve (volumen sin nombres cortos).
    private static string RutaParaCmd(string ruta)
    {
        if (ruta.IndexOfAny(PeligrososRuta) < 0) return ruta;
        StringBuilder corta = new StringBuilder(1024);
        uint n = GetShortPathName(ruta, corta, (uint)corta.Capacity);
        if (n == 0 || n >= corta.Capacity) return null;
        string r = corta.ToString();
        return r.IndexOfAny(PeligrososRuta) < 0 ? r : null;
    }

    private static bool Iguales(byte[] a, byte[] b)
    {
        if (a.Length != b.Length) return false;
        for (int i = 0; i < a.Length; i++) if (a[i] != b[i]) return false;
        return true;
    }

    // Cita un argumento con las reglas de Windows (CommandLineToArgvW).
    private static string Citar(string a)
    {
        if (a.Length > 0 && a.IndexOfAny(new char[] { ' ', '\\t', '"' }) < 0) return a;
        StringBuilder r = new StringBuilder("\\"");
        int barras = 0;
        foreach (char c in a)
        {
            if (c == '\\\\') { barras++; continue; }
            if (c == '"') { r.Append('\\\\', barras * 2 + 1).Append('"'); barras = 0; continue; }
            r.Append('\\\\', barras).Append(c);
            barras = 0;
        }
        r.Append('\\\\', barras * 2).Append('"');
        return r.ToString();
    }
}
`;
}

export interface ArchivosCompilacion {
  fuente: string;
  script: string;
  salida: string;
  icono?: string | null;
  consola: boolean;
}

/**
 * Argumentos de csc.exe, uno por elemento (se pasan con execFile, nunca por un shell). Con consola
 * visible es una aplicación de consola; sin ella, `winexe` (no abre ninguna ventana).
 */
export function argumentosCsc(a: ArchivosCompilacion): string[] {
  return [
    '/nologo',
    '/utf8output',
    '/codepage:65001',
    `/target:${a.consola ? 'exe' : 'winexe'}`,
    '/optimize+',
    '/platform:anycpu',
    `/out:${a.salida}`,
    `/resource:${a.script},${RECURSO_SCRIPT}`,
    ...(a.icono ? [`/win32icon:${a.icono}`] : []),
    a.fuente,
  ];
}

/* ───────────── Iconos ───────────── */

/** ¿Son estos bytes un .ico de verdad? Cabecera, número de imágenes y cada imagen dentro del archivo. */
export function esIcoValido(b: Uint8Array): boolean {
  if (b.length < 22 || b.length > MAX_BYTES_ICONO) return false;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (v.getUint16(0, true) !== 0 || v.getUint16(2, true) !== 1) return false;
  const n = v.getUint16(4, true);
  if (n < 1 || n > 64 || b.length < 6 + 16 * n) return false;
  for (let i = 0; i < n; i++) {
    const e = 6 + 16 * i;
    const tamano = v.getUint32(e + 8, true);
    const desde = v.getUint32(e + 12, true);
    if (tamano < 8 || desde < 6 + 16 * n || desde + tamano > b.length) return false;
  }
  return true;
}

const FIRMA_PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** Ancho y alto de un PNG (de su cabecera IHDR), o null si no es un PNG. */
export function medidasPng(b: Uint8Array): { ancho: number; alto: number } | null {
  if (b.length < 33 || !FIRMA_PNG.every((x, i) => b[i] === x)) return null;
  if (String.fromCharCode(b[12]!, b[13]!, b[14]!, b[15]!) !== 'IHDR') return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const ancho = v.getUint32(16);
  const alto = v.getUint32(20);
  return ancho > 0 && alto > 0 ? { ancho, alto } : null;
}

export type ResultadoIconoScript =
  { ok: true; ico: Buffer } | { ok: false; motivo: 'iconoInvalido' | 'pngGrande' };

/**
 * El .ico listo para csc: un .ico se comprueba tal cual; un PNG de hasta 256×256 se envuelve en un
 * .ico de una imagen (el formato admite PNG dentro desde Windows Vista).
 */
export function icoDesde(b: Uint8Array): ResultadoIconoScript {
  if (b.length > MAX_BYTES_ICONO) return { ok: false, motivo: 'iconoInvalido' };
  if (esIcoValido(b)) return { ok: true, ico: Buffer.from(b) };
  const m = medidasPng(b);
  if (!m) return { ok: false, motivo: 'iconoInvalido' };
  if (m.ancho > MAX_LADO_PNG_ICONO || m.alto > MAX_LADO_PNG_ICONO) {
    return { ok: false, motivo: 'pngGrande' };
  }
  const cabecera = Buffer.alloc(22);
  cabecera.writeUInt16LE(0, 0);
  cabecera.writeUInt16LE(1, 2);
  cabecera.writeUInt16LE(1, 4);
  cabecera.writeUInt8(m.ancho >= 256 ? 0 : m.ancho, 6);
  cabecera.writeUInt8(m.alto >= 256 ? 0 : m.alto, 7);
  cabecera.writeUInt8(0, 8);
  cabecera.writeUInt8(0, 9);
  cabecera.writeUInt16LE(1, 10);
  cabecera.writeUInt16LE(32, 12);
  cabecera.writeUInt32LE(b.length, 14);
  cabecera.writeUInt32LE(22, 18);
  return { ok: true, ico: Buffer.concat([cabecera, Buffer.from(b)]) };
}
